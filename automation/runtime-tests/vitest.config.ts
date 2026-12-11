import { defineConfig } from "vitest/config";
import { sharedTestConfig } from "./vitest.shared.ts";

export default defineConfig({
    test: {
        ...sharedTestConfig,
        include: ["specs/**/*.spec.ts"],
        globalSetup: ["./setup/runtime.global.ts"]
    }
});
