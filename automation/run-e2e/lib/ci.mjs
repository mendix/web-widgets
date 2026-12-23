import c from "ansi-colors";
import findFreePort from "find-free-port";
import { execSync } from "node:child_process";
import { globSync, readFileSync } from "node:fs";
import { createServer } from "node:net";
import { networkInterfaces } from "node:os";
import { fileURLToPath } from "node:url";
import p from "node:path";
import parseArgs from "yargs-parser";
import {
    createDeploymentBundle,
    getFullImageName,
    prepareImage,
    restoreWorkspaceOwnership,
    startPlaywright,
    startRuntime
} from "./docker-utils.mjs";
import { getFamilySpecDirs, runInEach } from "./families.mjs";
import { planE2eRuns } from "./variants.mjs";
import { packageMeta } from "./utils.mjs";
import { setupTestProject } from "./setup-test-project.mjs";
import { updateTestProject } from "./update-test-project.mjs";
import * as config from "./config.mjs";

// Path to the docker directory (contains docker-compose.yml + Dockerfiles)
const DOCKER_DIR = fileURLToPath(new URL("../docker", import.meta.url));
const COMPOSE_FILE = p.join(DOCKER_DIR, "docker-compose.yml");
const COMPOSE_HOSTNET_FILE = p.join(DOCKER_DIR, "docker-compose.hostnet.yml");

// Opt-in: run mxruntime on the host network instead of publishing a port.
// For machines where the host can't reach Docker bridge networks.
const HOST_NETWORK = ["1", "true"].includes(String(process.env.E2E_HOST_NETWORK).toLowerCase());
// Ports the runtime binds directly in host-network mode (see docker/m2ee.yml).
const HOST_NETWORK_RUNTIME_PORT = 8080;
const HOST_NETWORK_ADMIN_PORT = 8090;

// First external IPv4 address of this machine, so containers can reach the host.
function getHostIpAddress() {
    return Object.values(networkInterfaces())
        .flat()
        .find(iface => iface?.family === "IPv4" && !iface.internal)?.address;
}

export async function ci() {
    console.log(c.cyan("Run e2e tests in CI environment"));

    const parseArgsOptions = {
        string: ["mx-version", "variant"],
        boolean: ["update-project", "setup-project", "use-compose", "members", "variants"],
        default: {
            "update-project": true,
            "setup-project": true,
            // Docker Compose is the default; pass --no-use-compose for raw Docker.
            "use-compose": true,
            members: false,
            variants: true
        },
        configuration: {
            "boolean-negation": true,
            "camel-case-expansion": true
        }
    };

    const options = parseArgs(process.argv.slice(2), parseArgsOptions);
    const runs = planE2eRuns(packageMeta, {
        mendixVersion: await getMendixVersion(options),
        modernClient: Boolean(process.env.MODERN_CLIENT),
        versionMap: readVersionMap(),
        variant: options.variant,
        withVariants: options.variant === undefined && withVariants(options)
    });

    let freePort;
    let ip;
    if (HOST_NETWORK) {
        console.log(c.yellow("E2E_HOST_NETWORK is set: running mxruntime on the host network."));
        await assertPortsFree([HOST_NETWORK_RUNTIME_PORT, HOST_NETWORK_ADMIN_PORT]);
        freePort = HOST_NETWORK_RUNTIME_PORT;
        ip = "127.0.0.1";
    } else {
        freePort = await findFreePort(3000);
        ip = getHostIpAddress();
    }

    if (!ip) {
        throw new Error("Could not determine local ip address!");
    }

    try {
        execSync("docker info");
    } catch (e) {
        throw new Error("To run e2e test locally, make sure docker is running. Exiting now...", { cause: e });
    }

    // Each run downloads its own test project into tests/testProject, so the runs go one after the other. A failing
    // run doesn't skip the next: its results would be hidden until the first is fixed.
    const failed = [];
    for (const run of runs) {
        const label = run.variant ? `variant ${run.variant}` : "the package's test project";
        console.log(c.cyan(`Running the e2e specs against ${label} (Mendix ${run.mendixVersion})`));
        try {
            await runOnce(run, { options, ip, freePort });
        } catch (error) {
            console.error(error);
            failed.push(label);
        }
    }

    if (failed.length > 0) {
        throw new Error(`E2E tests failed for ${failed.join(", ")}.`);
    }
}

// The variants need their own test project, so they run only when run-e2e downloads it. RC runs test a new Mendix
// version, which the variants pin away from.
function withVariants(options) {
    if (!options.variants) {
        return false;
    }
    if (!options.setupProject) {
        console.log(c.yellow("--no-setup-project: running the package's test project only, not its e2e variants."));
        return false;
    }
    if (process.env.RC) {
        console.log(c.yellow("RC run: running the package's test project only, not its e2e variants."));
        return false;
    }
    return true;
}

async function runOnce(run, { options, ip, freePort }) {
    // Files left by a previous (possibly interrupted) run may be root-owned;
    // reclaim them so the test project can be cleaned up and re-downloaded.
    const mxbuildImage = await prepareImage("mxbuild", run.mendixVersion);
    restoreWorkspaceOwnership(mxbuildImage);

    if (options.setupProject) {
        await setupTestProject(run.testProject);
    }

    if (options.updateProject) {
        await updateTestProject(run.testProject);
    }

    const runTests = () => runPlaywright({ ip, freePort, members: options.members, run });
    if (options.useCompose) {
        await runWithCompose({ run, freePort, runTests });
    } else {
        await runWithDockerRaw({ run, ip, freePort, runTests });
    }
}

// With --members, a family runs its own specs and its members' specs against the one runtime it started.
function runPlaywright({ ip, freePort, members, run }) {
    if (!members) {
        startPlaywright(ip, freePort, process.cwd(), run);
        return;
    }

    const dirs = getFamilySpecDirs(process.cwd());
    console.log(c.cyan(`Running the e2e specs of ${dirs.length} package(s) against one runtime`));
    runInEach(dirs, dir => startPlaywright(ip, freePort, dir, run));
}

// ---------------------------------------------------------------------------
// Compose-based orchestration
// Uses "docker compose up --wait" with Docker's built-in healthcheck
// instead of a manual mxbuild → startRuntime → poll loop.
// ---------------------------------------------------------------------------
async function runWithCompose({ run, freePort, runTests }) {
    const { mendixVersion } = run;
    // Ensure images exist (pulled from cache or built locally)
    await prepareImage("mxbuild", mendixVersion);
    await prepareImage("mxruntime", mendixVersion);

    const [projectFile] = globSync(config.mprFileGlob);
    if (!projectFile) {
        throw new Error(`No .mpr file found matching ${config.mprFileGlob}`);
    }

    const composeFiles = [COMPOSE_FILE, ...(HOST_NETWORK ? [COMPOSE_HOSTNET_FILE] : [])]
        .map(file => `-f "${file}"`)
        .join(" ");

    const mprRelPath = projectFile; // relative to process.cwd() → /source mount
    const workspace = process.cwd();

    const composeEnv = {
        ...process.env,
        MENDIX_VERSION: mendixVersion,
        WORKSPACE: workspace,
        MPR_PATH: mprRelPath,
        RUNTIME_PORT: String(freePort),
        // Empty builds for the client the project is set to.
        MODERN_CLIENT: run.modernClient ? "--modern-web-client" : ""
    };

    try {
        console.log(c.cyan("Starting mxbuild + mxruntime via Docker Compose..."));
        console.log(c.gray(`  compose file : ${COMPOSE_FILE}`));
        console.log(c.gray(`  workspace    : ${workspace}`));
        console.log(c.gray(`  mpr          : ${mprRelPath}`));
        console.log(c.gray(`  runtime port : ${freePort}`));
        if (HOST_NETWORK) {
            console.log(c.gray(`  network      : host`));
        }

        // Compose starts mxbuild first (via depends_on), then boots mxruntime.
        // Only wait on mxruntime – including mxbuild confuses Compose since its
        // clean exit is treated as a failure by --wait.
        execSync(`docker compose ${composeFiles} up --wait mxruntime`, { stdio: "inherit", env: composeEnv });

        console.log(c.green("Runtime is healthy. Starting Playwright..."));
        runTests();
    } finally {
        console.log(c.cyan("Tearing down Docker Compose services..."));
        execSync(`docker compose ${composeFiles} down --volumes --remove-orphans`, {
            stdio: "inherit",
            env: composeEnv
        });
        restoreWorkspaceOwnership(getFullImageName("mxbuild", mendixVersion));
    }
}

// ---------------------------------------------------------------------------
// Legacy raw-Docker orchestration (kept as fallback; use --no-use-compose)
// ---------------------------------------------------------------------------
async function runWithDockerRaw({ run, ip, freePort, runTests }) {
    const { mendixVersion } = run;
    let runtimeContainerId;
    try {
        const mxbuildImage = await prepareImage("mxbuild", mendixVersion);
        const mxruntimeImage = await prepareImage("mxruntime", mendixVersion);

        const [projectFile] = globSync(config.mprFileGlob);
        createDeploymentBundle(mxbuildImage, projectFile, { modernClient: run.modernClient });

        runtimeContainerId = await startRuntime(mxruntimeImage, mendixVersion, ip, freePort, {
            hostNetwork: HOST_NETWORK
        });
        runTests();
    } finally {
        if (runtimeContainerId) {
            execSync(`docker rm -f ${runtimeContainerId}`);
        }
        restoreWorkspaceOwnership(getFullImageName("mxbuild", mendixVersion));
    }
}

async function getMendixVersion(options) {
    console.log(`Getting mendix version...`);
    if (process.env.MENDIX_VERSION) {
        return process.env.MENDIX_VERSION;
    }

    const versionMap = readVersionMap();
    const { mxVersion } = options;
    if (mxVersion in versionMap) {
        return versionMap[mxVersion];
    }

    return versionMap.latest;
}

function readVersionMap() {
    return JSON.parse(readFileSync(config.mxVersionMapPath, "utf8"));
}

async function assertPortsFree(ports) {
    for (const port of ports) {
        const free = await new Promise(resolve => {
            const server = createServer()
                .once("error", () => resolve(false))
                .once("listening", () => server.close(() => resolve(true)))
                .listen(port);
        });
        if (!free) {
            throw new Error(`E2E_HOST_NETWORK needs port ${port} free for the Mendix runtime, but it is in use.`);
        }
    }
}
