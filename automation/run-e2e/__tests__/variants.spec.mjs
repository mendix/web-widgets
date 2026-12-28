import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { getE2eVariants, getPlaywrightEnv, getPlaywrightProject, planE2eRuns } from "../lib/variants.mjs";

const testProject = { githubUrl: "https://github.com/mendix/testProjects", branchName: "widget-atlas4" };
const mx10Project = { githubUrl: "https://github.com/mendix/testProjects", branchName: "widget-mx10-atlas3" };
const versionMap = { 10: "10.24.0.73019", latest: "11.17.0" };
const ownRun = { mendixVersion: "11.17.0", modernClient: true, versionMap };

const mx10 = { name: "mx10-atlas3", mxVersion: "10", modernClient: false, testProject: mx10Project };
const packageJson = { name: "@mendix/widget-web", testProject, e2eVariants: [mx10] };

describe("planE2eRuns", () => {
    test("runs the package's own test project first, then each variant with its own version and client", () => {
        assert.deepEqual(planE2eRuns(packageJson, ownRun), [
            { variant: undefined, testProject, mendixVersion: "11.17.0", modernClient: true },
            { variant: "mx10-atlas3", testProject: mx10Project, mendixVersion: "10.24.0.73019", modernClient: false }
        ]);
    });

    test("runs only the package's own test project without variants", () => {
        assert.deepEqual(planE2eRuns(packageJson, { ...ownRun, withVariants: false }), [
            { variant: undefined, testProject, mendixVersion: "11.17.0", modernClient: true }
        ]);
    });

    test("runs only the variant asked for", () => {
        assert.deepEqual(planE2eRuns(packageJson, { ...ownRun, variant: "mx10-atlas3" }), [
            { variant: "mx10-atlas3", testProject: mx10Project, mendixVersion: "10.24.0.73019", modernClient: false }
        ]);
    });

    test("uses the family's test project for its own run", () => {
        const e2eTestProject = { githubUrl: "https://github.com/mendix/testProjects", branchName: "family" };
        const [run] = planE2eRuns({ ...packageJson, e2eTestProject }, ownRun);
        assert.deepEqual(run.testProject, e2eTestProject);
    });

    test("builds a variant without modernClient for the client its project is set to", () => {
        const variant = { ...mx10, modernClient: undefined };
        const [, run] = planE2eRuns({ ...packageJson, e2eVariants: [variant] }, ownRun);
        assert.equal(run.modernClient, false);
    });

    test("runs a package without variants once", () => {
        assert.equal(planE2eRuns({ name: "@mendix/plain-web", testProject }, ownRun).length, 1);
    });

    test("refuses a variant the package doesn't have, naming the ones it has", () => {
        assert.throws(
            () => planE2eRuns(packageJson, { ...ownRun, variant: "mx9" }),
            /no e2e variant "mx9".*mx10-atlas3/
        );
    });

    test("refuses a variant whose Mendix version isn't in mendix-versions.json", () => {
        const variant = { ...mx10, mxVersion: "12" };
        assert.throws(() => planE2eRuns({ ...packageJson, e2eVariants: [variant] }, ownRun), /has no "12"/);
    });
});

describe("getE2eVariants", () => {
    const withVariant = variant => ({ name: "@mendix/widget-web", e2eVariants: [variant] });

    test("accepts a complete variant", () => {
        assert.deepEqual(getE2eVariants(packageJson), [mx10]);
    });

    test("refuses a name that can't be part of a Playwright project and a folder name", () => {
        assert.throws(() => getE2eVariants(withVariant({ ...mx10, name: "Mx 10" })), /name must be lowercase/);
    });

    test("refuses the same name twice", () => {
        assert.throws(() => getE2eVariants({ e2eVariants: [mx10, mx10] }), /used twice/);
    });

    test("refuses a variant without a test project branch", () => {
        const variant = { ...mx10, testProject: { githubUrl: mx10Project.githubUrl } };
        assert.throws(() => getE2eVariants(withVariant(variant)), /githubUrl and branchName/);
    });

    test("refuses a variant without a Mendix version", () => {
        assert.throws(() => getE2eVariants(withVariant({ ...mx10, mxVersion: undefined })), /mxVersion/);
    });
});

describe("getPlaywrightProject", () => {
    test("is the browser for the package's own test project", () => {
        assert.equal(getPlaywrightProject("chromium", undefined), "chromium");
    });

    test("ends with the variant's name for a variant", () => {
        assert.equal(getPlaywrightProject("chromium", "mx10-atlas3"), "chromium-mx10-atlas3");
    });
});

describe("getPlaywrightEnv", () => {
    test("drops MODERN_CLIENT that the package's e2e script set, for a variant on the Dojo client", () => {
        const env = getPlaywrightEnv({ PATH: "/bin", MODERN_CLIENT: "--modern-web-client" }, mx10Run());
        assert.deepEqual(env, { PATH: "/bin", E2E_VARIANT: "mx10-atlas3" });
    });

    test("sets MODERN_CLIENT for a run on the React client and leaves out E2E_VARIANT", () => {
        const env = getPlaywrightEnv({ PATH: "/bin", E2E_VARIANT: "stale" }, { modernClient: true });
        assert.deepEqual(env, { PATH: "/bin", MODERN_CLIENT: "true" });
    });

    function mx10Run() {
        return { variant: "mx10-atlas3", modernClient: false };
    }
});
