import {
    createReport,
    findRepoRoot,
    firstMessageLine,
    readPackageName,
    repoPath,
    stripAnsi,
    writeReport
} from "./ctrf.mjs";

const STATUS = {
    passed: "passed",
    failed: "failed",
    pending: "skipped",
    skipped: "skipped",
    disabled: "skipped",
    todo: "pending",
    focused: "other"
};

/**
 * Maps Jest's aggregated results to CTRF tests.
 * A suite error (a file that fails to load, or a failing `afterAll` hook) becomes one more failed entry, next to the
 * tests that did run; otherwise a file that fails to load would not show up at all.
 */
export function toCtrfTests(aggregatedResults, { packageName, repoRoot }) {
    return aggregatedResults.testResults.flatMap(suite => {
        const filePath = repoPath(repoRoot, suite.testFilePath);
        const tests = suite.testResults.map(test => {
            const status = STATUS[test.status] ?? "other";
            const retries = Math.max(0, (test.invocations ?? 1) - 1);
            const trace = stripAnsi(test.failureMessages.join("\n\n"));
            return {
                name: [...test.ancestorTitles, test.title].join(" › "),
                status,
                duration: test.duration ?? 0,
                suite: packageName,
                extra: { package: packageName },
                filePath,
                ...(test.location ? { line: test.location.line } : {}),
                type: "unit",
                retries,
                flaky: status === "passed" && retries > 0,
                ...(trace ? { message: firstMessageLine(trace), trace } : {})
            };
        });
        if (!suite.testExecError) {
            return tests;
        }
        const trace = stripAnsi(suite.failureMessage || suite.testExecError.stack || suite.testExecError.message || "");
        const name = tests.length ? "Test suite failed" : "Test suite failed to run";
        return [
            ...tests,
            {
                name,
                status: "failed",
                duration: 0,
                suite: packageName,
                extra: { package: packageName },
                filePath,
                type: "unit",
                message: firstMessageLine(trace),
                trace
            }
        ];
    });
}

/** Writes `.ctrf/unit.json` in the package that Jest runs in. Add it with `--reporters=<path to this file>`. */
export default class JestCtrfReporter {
    onRunComplete(_testContexts, aggregatedResults) {
        const packageDir = process.cwd();
        const tests = toCtrfTests(aggregatedResults, {
            packageName: readPackageName(packageDir),
            repoRoot: findRepoRoot(packageDir)
        });
        writeReport(
            packageDir,
            "unit",
            createReport({ tool: "jest", tests, start: aggregatedResults.startTime, stop: Date.now() })
        );
    }
}
