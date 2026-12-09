import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { parseStage, renderCiSummary } from "../lib/ci-summary.mjs";
import { codeBlock } from "../lib/markdown.mjs";
import { statsLine, summarizeReports } from "../lib/stats.mjs";
import { buildStageSummary, renderTestSummary } from "../lib/test-summary.mjs";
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
});

describe("CI summary", () => {
    const stages = ["static-checks=Static checks", "unit-tests=Unit tests", "e2e:e2e-report=E2E tests"].map(parseStage);

    test("reports failed and cancelled jobs apart, listed as a stage or not", () => {
        const { markdown, failed, cancelled, problems } = renderCiSummary({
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

        assert.deepEqual(failed, ["unit-tests"]);
        assert.deepEqual(cancelled, ["e2e-plan"]);
        assert.equal(problems, "Unit tests failed; e2e-plan was cancelled");
        assert.match(markdown, /## CI summary for 0123456/);
        assert.match(markdown, /❌ \*\*1 stage failed\*\* · 🚫 \*\*1 stage cancelled\*\*/);
        assert.match(markdown, /\| ❌ \| Unit tests \| 10 tests · ❌ 1 \|/);
        assert.match(markdown, /\| ✅ \| E2E tests \| 5 tests · ✅ 5 \|/);
        assert.match(markdown, /\| 🚫 \| `e2e-plan` \| Cancelled \|/);
    });

    test("passes when stages succeeded or were skipped", () => {
        const { markdown, failed, cancelled, problems } = renderCiSummary({
            needs: {
                "static-checks": { result: "success", outputs: {} },
                "unit-tests": { result: "success", outputs: {} },
                e2e: { result: "skipped", outputs: {} },
                "e2e-report": { result: "skipped", outputs: {} }
            },
            stages
        });

        assert.deepEqual(failed, []);
        assert.deepEqual(cancelled, []);
        assert.equal(problems, "");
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

describe("test summary", () => {
    const unit = (pkg, name, status, extra = {}) => ({
        name,
        status,
        duration: 5,
        suite: pkg,
        extra: { package: pkg },
        filePath: `packages/pluggableWidgets/${pkg.slice(8)}/src/X.spec.ts`,
        ...extra
    });
    const report = tests => ({ results: { summary: { start: 0, stop: 1000 }, tests } });

    test("has one row per package, failing packages first, and a total", () => {
        const allRows = collectTasks([
            {
                tasks: [
                    turboTask("@mendix/a-web", "test", 0, "HIT"),
                    turboTask("@mendix/b-web", "test", 1),
                    turboTask("@mendix/c-web", "test", 1)
                ]
            }
        ]);
        const reports = [
            report([unit("@mendix/a-web", "renders", "passed"), unit("@mendix/a-web", "skips", "skipped")]),
            report([
                unit("@mendix/b-web", "renders", "passed", { flaky: true, retries: 1 }),
                unit("@mendix/b-web", "fails", "failed", {
                    message: "expected 1 to be 2",
                    trace: [
                        "Error: expected 1 to be 2",
                        "    at Object.toBe (/home/runner/work/web-widgets/web-widgets/packages/x-web/src/X.spec.ts:3:9)",
                        "    at run (/home/runner/work/web-widgets/web-widgets/node_modules/jest-circus/build/x.js:1:1)"
                    ].join("\n")
                })
            ])
        ];
        const logs = { "@mendix/c-web/.turbo/turbo-test.log": "TS2322: Type 'string' is not assignable" };

        const { markdown, details } = renderTestSummary({
            title: "Unit tests",
            reports,
            allRows,
            taskNames: ["test"],
            readLog: file => logs[file]
        });

        const tableRows = markdown.split("\n").filter(line => /^\| ([a-c]-web|\*\*Total)/.test(line));
        assert.deepEqual(
            tableRows.map(line => line.replace(/ \| [^|]+ \|$/, " |")),
            [
                "| b-web | ❌ | 2 | 1 | 1 | · | 1 |",
                "| c-web | ❌ | · | · | · | · | · |",
                "| a-web | ✅ ⚡ | 2 | 1 | · | 1 | · |",
                "| **Total** | ❌ | **4** | **2** | **1** | **1** | **1** |"
            ]
        );
        assert.equal(markdown.match(/Summary|Vitest Test Report/g), null, "no second summary");
        assert.match(markdown, /1 of 4 tests failed\*\* in 2 of 3 packages/);
        assert.match(markdown, /<code>b-web<\/code> · fails/);
        assert.match(markdown, /`packages\/pluggableWidgets\/b-web\/src\/X\.spec\.ts`/);
        assert.match(
            markdown,
            /at Object\.toBe \(packages\/x-web\/src\/X\.spec\.ts:3:9\)/,
            "stack frames are repo-relative"
        );
        assert.doesNotMatch(markdown, /jest-circus/, "stack frames of dependencies are left out");
        assert.match(markdown, /TS2322/, "the log of a package that failed without a failed test");
        assert.doesNotMatch(
            markdown,
            /b-web<\/code> · <code>test<\/code>/,
            "no log for a package whose failed tests are listed"
        );
        assert.equal(details, "4 tests in 2 packages · ✅ 2 · ❌ 1 · ⏭️ 1 · 🔁 1 flaky · ❌ 1 task failed");
    });

    test("groups E2E tests by the package folder in their path, named with their describe blocks", () => {
        // As playwright-ctrf-json-reporter 0.3 writes them: the name alone, the path in `suite`.
        const e2e = (spec, status) => ({
            name: "sorts the rows",
            status,
            duration: 1000,
            suite: ["chromium", spec.split("/").at(-1), "Data grid", "sorting"],
            filePath: `/home/runner/work/web-widgets/web-widgets/packages/pluggableWidgets/${spec}`
        });
        const { markdown } = renderTestSummary({
            title: "E2E tests",
            reports: [
                report([
                    e2e("datagrid-web/e2e/A.spec.js", "passed"),
                    e2e("datagrid-web/e2e/B.spec.js", "failed"),
                    e2e("badge-web/e2e/C.spec.js", "passed")
                ])
            ]
        });

        assert.deepEqual(
            markdown
                .split("\n")
                .filter(line => /^\| (datagrid|badge)/.test(line))
                .map(line => line.split(" | ").slice(0, 3).join(" | ")),
            ["| datagrid-web | ❌ | 2", "| badge-web | ✅ | 1"]
        );
        assert.match(markdown, /`packages\/pluggableWidgets\/datagrid-web\/e2e\/B\.spec\.js`/);
        assert.match(markdown, /<code>datagrid-web<\/code> · Data grid › sorting › sorts the rows/);
    });

    test("says so when nothing ran", () => {
        assert.equal(
            renderTestSummary({ title: "E2E tests", reports: [] }).details,
            "No affected packages: nothing to run"
        );
    });

    test("counts known bugs (`test.fails`) in the headline", () => {
        const tests = [unit("@mendix/a-web", "bug", "passed", { extra: { package: "@mendix/a-web", knownBug: true } })];
        const { markdown } = renderTestSummary({ title: "Component tests", reports: [report(tests)] });
        assert.match(markdown, /🐞 1 known bug \(`test.fails`\)/);
    });

    test("gives the stage result as data: packages, failed and flaky tests, and tasks that failed without a test", () => {
        const allRows = collectTasks([
            {
                tasks: [
                    turboTask("@mendix/a-web", "test", 0, "HIT"),
                    turboTask("@mendix/b-web", "test", 1),
                    turboTask("@mendix/c-web", "test", 1)
                ]
            }
        ]);
        const reports = [
            report([
                unit("@mendix/a-web", "renders", "passed", { flaky: true, retries: 2 }),
                unit("@mendix/b-web", "fails", "failed", {
                    line: 3,
                    filePath: "/home/runner/work/web-widgets/web-widgets/packages/pluggableWidgets/b-web/src/X.spec.ts",
                    message: "\u001b[31mexpected 1 to be 2\u001b[39m\n    at Object.toBe (X.spec.ts:3:9)"
                })
            ])
        ];

        const stage = buildStageSummary({ reports, allRows, taskNames: ["test"] });

        assert.deepEqual(stage.totals, { tests: 2, passed: 1, failed: 1, skipped: 0, flaky: 1, packages: 2 });
        assert.deepEqual(
            stage.packages.map(({ name, status, cached }) => [name, status, cached]),
            [
                ["b-web", "failed", false],
                ["c-web", "failed", false],
                ["a-web", "passed", true]
            ]
        );
        assert.deepEqual(stage.failedTests, [
            {
                package: "b-web",
                title: "fails",
                file: "packages/pluggableWidgets/b-web/src/X.spec.ts",
                line: 3,
                message: "expected 1 to be 2"
            }
        ]);
        assert.deepEqual(
            stage.flakyTests.map(({ package: name, title, retries }) => [name, title, retries]),
            [["a-web", "renders", 2]]
        );
        assert.deepEqual(stage.failedTasks, [{ package: "c-web", task: "test" }]);
    });

    test("names packages in the stage result by their folder, which a package's name can differ from", () => {
        const allRows = collectTasks([
            {
                tasks: [
                    {
                        ...turboTask("@mendix/app-events-web", "test", 1),
                        directory: "packages/pluggableWidgets/events-web"
                    }
                ]
            }
        ]);
        const failing = unit("@mendix/app-events-web", "fires the action", "failed", {
            filePath: "packages/pluggableWidgets/events-web/src/Events.spec.ts"
        });

        const stage = buildStageSummary({ reports: [report([failing])], allRows, taskNames: ["test"] });
        const broken = buildStageSummary({ reports: [], allRows, taskNames: ["test"] });

        assert.deepEqual(
            stage.packages.map(item => item.name),
            ["events-web"]
        );
        assert.equal(stage.failedTests[0].package, "events-web");
        assert.deepEqual(broken.failedTasks, [{ package: "events-web", task: "test" }]);
    });
});
