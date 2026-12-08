import {
    createReport,
    findRepoRoot,
    firstMessageLine,
    readPackageName,
    repoPath,
    stripAnsi,
    writeReport
} from "./ctrf.mjs";

const STATUS = { passed: "passed", failed: "failed", skipped: "skipped", pending: "pending" };

function titlePath(task) {
    const names = [task.name];
    for (let parent = task.parent; parent && parent.type === "suite"; parent = parent.parent) {
        names.unshift(parent.name);
    }
    return names.join(" › ");
}

function errorFields(errors) {
    if (!errors?.length) {
        return {};
    }
    const trace = stripAnsi(errors.map(error => error.stack || error.message || String(error)).join("\n\n"));
    return { message: firstMessageLine(errors[0].message || trace), trace };
}

/**
 * Maps Vitest's test modules to CTRF tests.
 * Files that fail to load, failing `beforeAll`/`afterAll` hooks and unhandled errors become failed entries,
 * because they fail the run without a failed test.
 */
export function toCtrfTests(testModules, unhandledErrors, { packageName, repoRoot }) {
    const failure = (name, filePath, errors) => ({
        name,
        status: "failed",
        duration: 0,
        suite: packageName,
        extra: { package: packageName },
        ...(filePath ? { filePath } : {}),
        type: "component",
        ...errorFields(errors)
    });

    const tests = testModules.flatMap(testModule => {
        const filePath = repoPath(repoRoot, testModule.moduleId);
        const moduleErrors = testModule.errors();
        const fileFailure = moduleErrors.length ? [failure("Test file failed to run", filePath, moduleErrors)] : [];
        const suiteFailures = Array.from(testModule.children.allSuites())
            .filter(suite => suite.errors().length)
            .map(suite => failure(`${titlePath(suite)} › hook failed`, filePath, suite.errors()));
        const cases = Array.from(testModule.children.allTests(), test => {
            const result = test.result();
            const diagnostic = test.diagnostic();
            return {
                name: titlePath(test),
                status: STATUS[result.state] ?? "other",
                duration: Math.round(diagnostic?.duration ?? 0),
                suite: packageName,
                // `test.fails` marks a known bug: it passes while the bug is there.
                extra: { package: packageName, ...(test.options?.fails ? { knownBug: true } : {}) },
                filePath,
                ...(test.location ? { line: test.location.line } : {}),
                type: "component",
                retries: diagnostic?.retryCount ?? 0,
                flaky: diagnostic?.flaky ?? false,
                ...errorFields(result.errors)
            };
        });
        return [...fileFailure, ...suiteFailures, ...cases];
    });

    if (unhandledErrors.length) {
        tests.push(failure("Unhandled error during the test run", undefined, unhandledErrors));
    }
    return tests;
}

/** Writes `.ctrf/component.json` in the package that Vitest runs in. */
export default class VitestCtrfReporter {
    onInit(vitest) {
        this.packageDir = vitest.config.root;
        this.start = Date.now();
    }

    onTestRunEnd(testModules, unhandledErrors) {
        const tests = toCtrfTests(testModules, unhandledErrors, {
            packageName: readPackageName(this.packageDir),
            repoRoot: findRepoRoot(this.packageDir)
        });
        writeReport(
            this.packageDir,
            "component",
            createReport({ tool: "vitest", tests, start: this.start, stop: Date.now() })
        );
    }
}
