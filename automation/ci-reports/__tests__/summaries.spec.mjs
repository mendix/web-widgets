import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { parseStage, renderCiSummary } from "../lib/ci-summary.mjs";
import { codeBlock } from "../lib/markdown.mjs";
import { statsLine, summarizeReports } from "../lib/stats.mjs";
import { collectTasks, renderTurboSummary } from "../lib/turbo.mjs";

function turboTask(pkg, task, exitCode, cacheStatus = "MISS") {
    return {
        taskId: `${pkg}#${task}`,
        task,
        package: pkg,
        cache: { status: cacheStatus },
        execution: exitCode === undefined ? undefined : { startTime: 1_000, endTime: 66_000, exitCode },
        logFile: `${pkg}/.turbo/turbo-${task}.log`
    };
}

describe("turbo summary", () => {
    test("counts the selected task per package and lists every failed task with its log", () => {
        const allRows = collectTasks([
            {
                tasks: [
                    turboTask("@mendix/a-web", "test", 0, "HIT"),
                    turboTask("@mendix/b-web", "test", 1),
                    turboTask("@mendix/c-web", "test", undefined),
                    turboTask("@mendix/shared", "build", 2)
                ]
            }
        ]);
        const logs = {
            "@mendix/b-web/.turbo/turbo-test.log": "\u001b[31mFAIL\u001b[39m b.spec.ts\n::error file=b.spec.ts::boom",
            "@mendix/shared/.turbo/turbo-build.log": "tsc error"
        };

        const { markdown, details, failed } = renderTurboSummary({
            title: "Unit tests",
            allRows,
            taskNames: ["test"],
            readLog: file => logs[file]
        });

        assert.equal(failed, 2);
        assert.equal(details, "2 tasks failed · 3 packages");
        assert.match(markdown, /\| `test` \| 3 \| 1 \| 1 \| 1 \| 1 \|/);
        assert.match(markdown, /<code>@mendix\/shared<\/code> · <code>build<\/code>/);
        assert.match(markdown, /FAIL b\.spec\.ts/);
        assert.match(markdown, /tsc error/);
        assert.ok(!markdown.includes("\u001b"), "log colors are stripped");
        assert.ok(!markdown.includes("::error"), "workflow commands are left out of logs");
    });

    test("keeps the latest result of a task that ran twice", () => {
        const first = turboTask("@mendix/a-web", "lint", 1);
        const second = {
            ...turboTask("@mendix/a-web", "lint", 0),
            execution: { startTime: 2_000, endTime: 3_000, exitCode: 0 }
        };

        assert.deepEqual(
            collectTasks([{ tasks: [second] }, { tasks: [first] }]).map(row => row.status),
            ["passed"]
        );
    });

    test("says so when no package was affected", () => {
        const { details } = renderTurboSummary({ title: "Build", allRows: [], readLog: () => undefined });
        assert.equal(details, "No affected packages: nothing to run.");
    });

    test("shows each package's test counts, failing packages first", () => {
        const allRows = collectTasks([
            { tasks: [turboTask("@mendix/a-web", "test", 0, "HIT"), turboTask("@mendix/b-web", "test", 1)] }
        ]);
        const stats = {
            "@mendix/a-web": { tests: 1200, passed: 1199, failed: 0, skipped: 1, flaky: 0 },
            "@mendix/b-web": { tests: 10, passed: 8, failed: 2, skipped: 0, flaky: 1 }
        };

        const { markdown } = renderTurboSummary({
            title: "Unit tests per package",
            allRows,
            taskNames: ["test"],
            readLog: () => undefined,
            readTestStats: row => stats[row.package]
        });

        const packageRows = markdown.split("\n").filter(line => line.startsWith("| @mendix/"));
        assert.deepEqual(packageRows, [
            "| @mendix/b-web | ❌ | 10 | 8 | 2 | · | 1 |",
            "| @mendix/a-web | ✅ ⚡ | 1,200 | 1,199 | · | 1 | · |"
        ]);
    });
});

describe("CI summary", () => {
    const stages = ["static-checks=Static checks", "unit-tests=Unit tests", "e2e:e2e-report=E2E tests"].map(parseStage);

    test("fails on any failed or cancelled job, listed as a stage or not", () => {
        const { markdown, failed } = renderCiSummary({
            needs: {
                "static-checks": { result: "success", outputs: { details: "34 packages" } },
                "unit-tests": { result: "failure", outputs: { details: "10 tests · ❌ 1" } },
                "e2e-plan": { result: "cancelled", outputs: {} },
                e2e: { result: "success", outputs: {} },
                "e2e-report": { result: "success", outputs: { details: "5 tests · ✅ 5" } }
            },
            stages,
            sha: "0123456789abcdef"
        });

        assert.deepEqual(failed, ["unit-tests", "e2e-plan"]);
        assert.match(markdown, /## CI summary for 0123456/);
        assert.match(markdown, /2 stages failed/);
        assert.match(markdown, /\| ❌ \| Unit tests \| 10 tests · ❌ 1 \|/);
        assert.match(markdown, /\| ✅ \| E2E tests \| 5 tests · ✅ 5 \|/);
        assert.match(markdown, /\| 🚫 \| `e2e-plan` \|/);
    });

    test("passes when stages succeeded or were skipped", () => {
        const { markdown, failed } = renderCiSummary({
            needs: {
                "static-checks": { result: "success", outputs: {} },
                "unit-tests": { result: "success", outputs: {} },
                e2e: { result: "skipped", outputs: {} },
                "e2e-report": { result: "skipped", outputs: {} }
            },
            stages
        });

        assert.deepEqual(failed, []);
        assert.match(markdown, /All stages passed/);
        assert.match(markdown, /\| ⏭️ \| E2E tests \| Not run \|/);
    });

    test("rejects a stage without a label", () => {
        assert.throws(() => parseStage("unit-tests"), /Invalid stage/);
    });
});

test("test stats count flaky tests and the packages they come from", () => {
    const report = tests => ({ results: { tests } });
    const stats = summarizeReports([
        report([
            { status: "passed", suite: "@mendix/a" },
            { status: "passed", suite: "@mendix/a", flaky: true },
            { status: "failed", suite: "@mendix/b" }
        ]),
        report([{ status: "skipped", suite: "@mendix/c" }])
    ]);

    assert.equal(statsLine(stats), "4 tests in 3 packages · ✅ 2 · ❌ 1 · ⏭️ 1 · 🔁 1 flaky");
    assert.equal(statsLine(summarizeReports([])), "No tests ran");
});

test("test stats take the package of E2E tests from their file, not their suite", () => {
    const e2e = (spec, suite) => ({
        status: "passed",
        suite,
        filePath: `/home/runner/work/web-widgets/web-widgets/packages/pluggableWidgets/${spec}`
    });
    const stats = summarizeReports([
        {
            results: {
                tests: [
                    e2e("datagrid-web/e2e/DataGrid.spec.js", "chromium > DataGrid.spec.js > sorting"),
                    e2e("datagrid-web/e2e/DataGrid.spec.js", "chromium > DataGrid.spec.js > filtering"),
                    e2e("badge-web/e2e/Badge.spec.js", "chromium > Badge.spec.js > Badge")
                ]
            }
        }
    ]);

    assert.equal(stats.packages, 2);
});

test("a code block can hold backticks without closing early", () => {
    assert.equal(codeBlock("a ``` b"), "````text\na ``` b\n````");
});
