import { defineConfig } from "vitest/config";
import { sharedTestConfig } from "./vitest.shared.ts";

export default defineConfig({
    test: {
        ...sharedTestConfig,
        include: ["test/**/*.spec.ts"],
        globalSetup: ["./setup/fake-harness.global.ts"],
        testTimeout: 15_000
    }
});
