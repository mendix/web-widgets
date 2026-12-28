import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, realpathSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, relative } from "node:path";
import { after, describe, test } from "node:test";
import {
    getAtlasReleaseTags,
    getE2eTestProject,
    getFamilySpecDirs,
    planE2ePackages,
    runInEach
} from "../lib/families.mjs";

const root = realpathSync(mkdtempSync(join(tmpdir(), "run-e2e-families-")));
after(() => rmSync(root, { recursive: true, force: true }));

let fixtureCount = 0;

/** A package in a throwaway monorepo, shaped like an entry of `pnpm ls --json`. */
function createPackage({ name, packageJson = {}, specs = [], members = [] }) {
    const path = join(root, String(fixtureCount++), name.replace("@mendix/", ""));
    mkdirSync(path, { recursive: true });
    writeFileSync(join(path, "package.json"), JSON.stringify({ name, ...packageJson }));
    for (const spec of specs) {
        mkdirSync(dirname(join(path, "e2e", spec)), { recursive: true });
        writeFileSync(join(path, "e2e", spec), "");
    }
    for (const member of members) {
        mkdirSync(join(path, "node_modules", "@mendix"), { recursive: true });
        symlinkSync(member.path, join(path, "node_modules", member.name));
    }
    return { name, path };
}

const familyConfig = members => ({
    e2eTestProject: { githubUrl: "https://github.com/mendix/testProjects", branchName: "family" },
    mxpackage: { dependencies: members.map(member => member.name) }
});

const names = packages => packages.map(pkg => pkg.name).sort();

describe("getE2eTestProject", () => {
    test("prefers e2eTestProject over testProject", () => {
        const e2eTestProject = { githubUrl: "https://github.com/mendix/testProjects", branchName: "family" };
        const testProject = { githubUrl: "https://github.com/mendix/DataWidgets-module", branchName: "main" };

        assert.deepEqual(getE2eTestProject({ e2eTestProject, testProject }), e2eTestProject);
    });

    test("falls back to testProject", () => {
        const testProject = { githubUrl: "https://github.com/mendix/testProjects", branchName: "widget" };

        assert.deepEqual(getE2eTestProject({ testProject }), testProject);
    });
});

describe("getAtlasReleaseTags", () => {
    test("takes the Atlas releases the e2e test project pins", () => {
        const packageJson = {
            testProject: { branchName: "main", atlasCoreVersion: "3.17.0" },
            e2eTestProject: {
                branchName: "family",
                atlasCoreVersion: "4.5.1",
                atlasThemeTag: "atlasui-theme-files-2025-10-08"
            }
        };

        assert.deepEqual(getAtlasReleaseTags(packageJson), {
            coreTag: "atlas-core-v4.5.1",
            themeTag: "atlasui-theme-files-2025-10-08"
        });
    });

    test("takes the Atlas releases of the test project it's given, such as an e2e variant's", () => {
        const packageJson = { testProject: { branchName: "main", atlasCoreVersion: "4.5.1" } };
        const variantProject = {
            branchName: "main-mx10-atlas3",
            atlasCoreVersion: "3.22.1",
            atlasThemeTag: "atlasui-theme-files-2024-01-25"
        };

        assert.deepEqual(getAtlasReleaseTags(packageJson, variantProject), {
            coreTag: "atlas-core-v3.22.1",
            themeTag: "atlasui-theme-files-2024-01-25"
        });
    });

    test("falls back to the defaults for a test project that pins none", () => {
        assert.deepEqual(getAtlasReleaseTags({ testProject: { branchName: "main" } }), {
            coreTag: "atlas-core-v3.17.0",
            themeTag: "atlasui-theme-files-2024-01-25"
        });
    });
});

describe("planE2ePackages", () => {
    test("keeps packages with e2e specs and drops the others", () => {
        const withSpecs = createPackage({ name: "@mendix/with-specs-web", specs: ["Widget.spec.js"] });
        const nestedSpecs = createPackage({ name: "@mendix/nested-specs-web", specs: ["sub/Widget.spec.mjs"] });
        const withoutSpecs = createPackage({ name: "@mendix/without-specs-web" });

        assert.deepEqual(names(planE2ePackages([withSpecs, nestedSpecs, withoutSpecs])), [
            "@mendix/nested-specs-web",
            "@mendix/with-specs-web"
        ]);
    });

    test("runs a family without e2e specs of its own", () => {
        const member = createPackage({ name: "@mendix/member-web", specs: ["Member.spec.js"] });
        const family = createPackage({ name: "@mendix/family", packageJson: familyConfig([member]) });

        assert.deepEqual(names(planE2ePackages([family])), ["@mendix/family"]);
    });

    test("leaves out members of a family that runs", () => {
        const member = createPackage({ name: "@mendix/member-web", specs: ["Member.spec.js"] });
        const other = createPackage({ name: "@mendix/other-web", specs: ["Other.spec.js"] });
        const family = createPackage({ name: "@mendix/family", packageJson: familyConfig([member]) });

        assert.deepEqual(names(planE2ePackages([member, other, family])), ["@mendix/family", "@mendix/other-web"]);
    });

    test("runs the members of a module that has no e2eTestProject on their own", () => {
        const member = createPackage({ name: "@mendix/member-web", specs: ["Member.spec.js"] });
        const module = createPackage({
            name: "@mendix/module",
            packageJson: { mxpackage: { dependencies: [member.name] } }
        });

        assert.deepEqual(names(planE2ePackages([member, module])), ["@mendix/member-web"]);
    });
});

describe("getFamilySpecDirs", () => {
    test("lists the family's own specs first, then each member with e2e specs", () => {
        const first = createPackage({ name: "@mendix/first-web", specs: ["First.spec.js"] });
        const second = createPackage({ name: "@mendix/second-web", specs: ["Second.spec.js"] });
        const noSpecs = createPackage({ name: "@mendix/no-specs-web" });
        const family = createPackage({
            name: "@mendix/family",
            packageJson: familyConfig([first, noSpecs, second]),
            specs: ["Family.spec.js"],
            members: [first, noSpecs, second]
        });

        const dirs = getFamilySpecDirs(family.path).map(dir => relative(root, dir));

        assert.deepEqual(
            dirs,
            [family.path, first.path, second.path].map(dir => relative(root, dir))
        );
    });

    test("fails when neither the family nor its members have e2e specs", () => {
        const member = createPackage({ name: "@mendix/no-specs-web" });
        const family = createPackage({
            name: "@mendix/family",
            packageJson: familyConfig([member]),
            members: [member]
        });

        assert.throws(() => getFamilySpecDirs(family.path), /no e2e specs/);
    });

    test("fails for a member that isn't installed in the family package", () => {
        const member = createPackage({ name: "@mendix/missing-web", specs: ["Missing.spec.js"] });
        const family = createPackage({ name: "@mendix/family", packageJson: familyConfig([member]) });

        assert.throws(() => getFamilySpecDirs(family.path), /@mendix\/missing-web/);
    });
});

describe("runInEach", () => {
    test("runs every dir when one of them fails, then reports the failed ones", () => {
        const ran = [];
        const run = dir => {
            ran.push(dir);
            if (dir === "b") {
                throw new Error("tests failed");
            }
        };

        assert.throws(
            () => runInEach(["a", "b", "c"], run),
            error => {
                assert.deepEqual(error.failedDirs, ["b"]);
                return true;
            }
        );
        assert.deepEqual(ran, ["a", "b", "c"]);
    });

    test("succeeds when every dir passes", () => {
        const ran = [];

        runInEach(["a", "b"], dir => ran.push(dir));

        assert.deepEqual(ran, ["a", "b"]);
    });
});
