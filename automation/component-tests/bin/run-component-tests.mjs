#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const vitestBin = join(dirname(require.resolve("vitest/package.json")), "vitest.mjs");
const tscBin = require.resolve("typescript/bin/tsc");
const config = join(packageRoot, "vitest.config.mjs");
const specsTsconfig = join(process.cwd(), "component-tests/tsconfig.json");

function run(bin, args) {
    const { status, error } = spawnSync(process.execPath, [bin, ...args], { stdio: "inherit" });
    if (error) {
        console.error(error.message);
    }
    return status ?? 1;
}

const args = process.argv.slice(2);
const watch = args[0] === "watch";

// Vite strips types without checking them, so a type error in a spec would otherwise pass silently.
if (!watch && existsSync(specsTsconfig)) {
    const status = run(tscBin, ["-p", specsTsconfig]);
    if (status !== 0) {
        process.exit(status);
    }
}

process.exit(run(vitestBin, [watch ? "watch" : "run", "--config", config, ...(watch ? args.slice(1) : args)]));
