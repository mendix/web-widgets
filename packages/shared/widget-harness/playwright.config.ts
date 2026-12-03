import { defineConfig, devices } from "@playwright/test";

const runtimeUrl = process.env.MX_RUNTIME_URL;
if (!runtimeUrl) {
    throw new Error("Set MX_RUNTIME_URL to a running app, e.g. http://localhost:8280 (see README.md).");
}

export default defineConfig({
    testDir: "./e2e",
    fullyParallel: true,
    reporter: process.env.CI ? "github" : "list",
    use: { trace: "retain-on-failure" },
    projects: [{ name: "runtime", use: { ...devices["Desktop Chrome"], baseURL: runtimeUrl } }]
});
