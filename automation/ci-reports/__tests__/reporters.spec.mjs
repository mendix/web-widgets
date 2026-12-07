import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { firstMessageLine } from "../lib/ctrf.mjs";
import { toCtrfTests as fromJest } from "../lib/jest-reporter.mjs";
import { toCtrfTests as fromVitest } from "../lib/vitest-reporter.mjs";

const context = { packageName: "@mendix/badge-web", repoRoot: "/repo" };

function jestTest(overrides) {
    return {
        ancestorTitles: ["Badge"],
        title: "renders",
        status: "passed",
        duration: 5,
        failureMessages: [],
        ...overrides
    };
}

describe("Jest results", () => {
    test("become CTRF tests with the package as suite and a repo-relative path", () => {
        const tests = fromJest(
            {
                testResults: [
                    {
                        testFilePath: "/repo/packages/pluggableWidgets/badge-web/src/Badge.spec.tsx",
                        testResults: [
                            jestTest({ location: { line: 12, column: 5 } }),
                            jestTest({
                                title: "fails",
                                status: "failed",
                                failureMessages: [
                                    "Error: expect(received).toBe(expected)\n\nExpected: 3\nReceived: 2\n    at Object.<anonymous>"
                                ]
                            }),
                            jestTest({ title: "skipped", status: "pending" }),
                            jestTest({ title: "later", status: "todo" }),
                            jestTest({ title: "retried", invocations: 3 })
                        ]
                    }
                ]
            },
            context
        );

        assert.deepEqual(
            tests.map(({ name, status, flaky, retries }) => ({ name, status, flaky, retries })),
            [
                { name: "Badge › renders", status: "passed", flaky: false, retries: 0 },
                { name: "Badge › fails", status: "failed", flaky: false, retries: 0 },
                { name: "Badge › skipped", status: "skipped", flaky: false, retries: 0 },
                { name: "Badge › later", status: "pending", flaky: false, retries: 0 },
                { name: "Badge › retried", status: "passed", flaky: true, retries: 2 }
            ]
        );
        assert.equal(tests[0].suite, "@mendix/badge-web");
        assert.equal(tests[0].filePath, "packages/pluggableWidgets/badge-web/src/Badge.spec.tsx");
        assert.equal(tests[0].line, 12);
        assert.equal(tests[1].message, "expect(received).toBe(expected) · Expected: 3 · Received: 2");
    });

    test("keep the tests that ran when an afterAll hook fails, and add the hook failure", () => {
        const tests = fromJest(
            {
                testResults: [
                    {
                        testFilePath: "/repo/packages/x/src/Store.spec.ts",
                        testExecError: { message: "cleanup failed" },
                        failureMessage: "  ● Test suite failed to run\n\n    cleanup failed\n\n      at afterAll",
                        testResults: [
                            jestTest({}),
                            jestTest({ title: "fails", status: "failed", failureMessages: ["Error: nope"] })
                        ]
                    }
                ]
            },
            context
        );

        assert.deepEqual(
            tests.map(({ name, status, message }) => ({ name, status, message })),
            [
                { name: "Badge › renders", status: "passed", message: undefined },
                { name: "Badge › fails", status: "failed", message: "nope" },
                { name: "Test suite failed", status: "failed", message: "cleanup failed" }
            ]
        );
    });

    test("report a suite that fails to load as a failed test", () => {
        const [test] = fromJest(
            {
                testResults: [
                    {
                        testFilePath: "/repo/packages/x/src/Broken.spec.ts",
                        testExecError: { message: "Cannot find module" },
                        failureMessage:
                            "  ● Test suite failed to run\n\n    Cannot find module './nope'\n\n    > 1 | import './nope';",
                        testResults: []
                    }
                ]
            },
            context
        );

        assert.equal(test.status, "failed");
        assert.equal(test.filePath, "packages/x/src/Broken.spec.ts");
        assert.equal(test.message, "Cannot find module './nope'");
    });
});

function vitestModule(moduleId, tests, errors = [], suites = []) {
    return {
        moduleId,
        errors: () => errors,
        children: { allTests: () => tests.values(), allSuites: () => suites.values() }
    };
}

function vitestCase(name, state, { parent, errors, diagnostic } = {}) {
    return {
        name,
        parent: parent ?? { type: "module" },
        location: { line: 7, column: 1 },
        result: () => ({ state, errors }),
        diagnostic: () => diagnostic ?? { duration: 10.4, retryCount: 0, flaky: false }
    };
}

describe("Vitest results", () => {
    test("become CTRF tests named after their describe blocks", () => {
        const suite = { type: "suite", name: "Badge", parent: { type: "module" } };
        const tests = fromVitest(
            [
                vitestModule("/repo/packages/x/component-tests/Badge.spec.tsx", [
                    vitestCase("fits", "passed", { parent: suite }),
                    vitestCase("fails", "failed", {
                        parent: suite,
                        errors: [
                            {
                                message: "expected 1280 to be 1",
                                stack: "AssertionError: expected 1280 to be 1\n    at x"
                            }
                        ]
                    }),
                    vitestCase("retried", "passed", { diagnostic: { duration: 1, retryCount: 1, flaky: true } }),
                    { ...vitestCase("known bug", "passed"), options: { fails: true } }
                ])
            ],
            [],
            context
        );

        assert.deepEqual(
            tests.map(({ name, status, flaky }) => ({ name, status, flaky })),
            [
                { name: "Badge › fits", status: "passed", flaky: false },
                { name: "Badge › fails", status: "failed", flaky: false },
                { name: "retried", status: "passed", flaky: true },
                { name: "known bug", status: "passed", flaky: false }
            ]
        );
        assert.deepEqual(
            tests.map(test => test.extra.knownBug ?? false),
            [false, false, false, true]
        );
        assert.equal(tests[0].filePath, "packages/x/component-tests/Badge.spec.tsx");
        assert.equal(tests[0].duration, 10);
        assert.equal(tests[1].message, "expected 1280 to be 1");
    });

    test("report a failing hook of a nested suite as a failed test", () => {
        const suite = {
            type: "suite",
            name: "Badge",
            parent: { type: "module" },
            errors: () => [{ message: "beforeAll timed out" }]
        };
        const tests = fromVitest(
            [
                vitestModule(
                    "/repo/packages/x/component-tests/Badge.spec.tsx",
                    [vitestCase("fits", "skipped", { parent: suite })],
                    [],
                    [suite]
                )
            ],
            [],
            context
        );

        assert.deepEqual(
            tests.map(({ name, status, message }) => ({ name, status, message })),
            [
                { name: "Badge › hook failed", status: "failed", message: "beforeAll timed out" },
                { name: "Badge › fits", status: "skipped", message: undefined }
            ]
        );
    });

    test("report files that fail to load and unhandled errors as failed tests", () => {
        const tests = fromVitest(
            [vitestModule("/repo/packages/x/component-tests/Broken.spec.tsx", [], [{ message: "Failed to import" }])],
            [{ message: "ResizeObserver loop" }],
            context
        );

        assert.deepEqual(
            tests.map(({ name, status, message }) => ({ name, status, message })),
            [
                { name: "Test file failed to run", status: "failed", message: "Failed to import" },
                { name: "Unhandled error during the test run", status: "failed", message: "ResizeObserver loop" }
            ]
        );
    });
});

test("a failure message keeps the lines before the stack, without colors", () => {
    assert.equal(firstMessageLine("\u001b[31mError: boom\u001b[39m\n    at fn (file.js:1:1)\n    more"), "boom");
});
