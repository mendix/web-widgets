import { existsSync, readdirSync, readFileSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { defaultAtlasCoreVersion, defaultAtlasThemeTag } from "./config.mjs";

/**
 * A family is a package with an `e2eTestProject`, such as a module. It runs the e2e specs of its own and of its
 * members (`mxpackage.dependencies`) against one test project, so the project is built and started once.
 */

/** The test project to run the e2e specs against: `e2eTestProject` when there is one, `testProject` otherwise. */
export function getE2eTestProject(packageJson) {
    return packageJson.e2eTestProject ?? packageJson.testProject;
}

/** The Atlas Core and Atlas theme releases that replace the ones in a test project: the package's e2e one by default. */
export function getAtlasReleaseTags(packageJson, testProject = getE2eTestProject(packageJson)) {
    return {
        coreTag: `atlas-core-v${testProject?.atlasCoreVersion ?? defaultAtlasCoreVersion}`,
        themeTag: testProject?.atlasThemeTag ?? defaultAtlasThemeTag
    };
}

/** The packages of `packages` (entries of `pnpm ls --json`) that run their own e2e task. */
export function planE2ePackages(packages) {
    const withPackageJson = packages.map(pkg => ({ pkg, packageJson: readPackageJson(pkg.path) }));
    const families = withPackageJson.filter(({ packageJson }) => isFamily(packageJson));
    const coveredByFamily = new Set(families.flatMap(({ packageJson }) => getMemberNames(packageJson)));

    return withPackageJson
        .filter(
            ({ pkg, packageJson }) => isFamily(packageJson) || (hasE2eSpecs(pkg.path) && !coveredByFamily.has(pkg.name))
        )
        .map(({ pkg }) => pkg);
}

/** The dirs to run Playwright in for the family in `familyDir`: its own, then each member's, if they have specs. */
export function getFamilySpecDirs(familyDir) {
    const memberDirs = getMemberNames(readPackageJson(familyDir)).map(name => {
        const link = join(familyDir, "node_modules", name);
        if (!existsSync(link)) {
            throw new Error(`Family member ${name} isn't installed in ${familyDir}. Add it to its dependencies.`);
        }
        return realpathSync(link);
    });

    const specDirs = [familyDir, ...memberDirs].filter(hasE2eSpecs);
    if (specDirs.length === 0) {
        throw new Error(`Family ${familyDir} has no e2e specs, neither its own nor in its members.`);
    }
    return specDirs;
}

/** Runs `run` for every dir, also after one fails, and then throws if any failed. */
export function runInEach(dirs, run) {
    const failedDirs = [];
    for (const dir of dirs) {
        try {
            run(dir);
        } catch (error) {
            console.error(error);
            failedDirs.push(dir);
        }
    }

    if (failedDirs.length > 0) {
        const error = new Error(`E2E tests failed in ${failedDirs.length} of ${dirs.length}: ${failedDirs.join(", ")}`);
        error.failedDirs = failedDirs;
        throw error;
    }
}

/** Whether the e2e/ dir of the package in `dir` has *.spec.{js,ts,cjs,mjs} files. */
export function hasE2eSpecs(dir) {
    const e2eDir = join(dir, "e2e");
    if (!existsSync(e2eDir)) {
        return false;
    }
    return readdirSync(e2eDir, { recursive: true }).some(file => /\.spec\.(js|ts|cjs|mjs)$/.test(file));
}

function isFamily(packageJson) {
    return packageJson.e2eTestProject !== undefined;
}

function getMemberNames(packageJson) {
    return packageJson.mxpackage?.dependencies ?? [];
}

function readPackageJson(dir) {
    return JSON.parse(readFileSync(join(dir, "package.json"), "utf-8"));
}
