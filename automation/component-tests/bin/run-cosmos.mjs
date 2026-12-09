#!/usr/bin/env node
// Opens the widget's fixtures (cosmos/**/*.fixture.tsx) in React Cosmos, with the component tests' Vite setup:
// the Atlas theme, the `mendix` mocks and the widget build's transform.
//   run-cosmos          start the Cosmos UI on http://localhost:5000
//   run-cosmos export   write a static Cosmos to <widget>/cosmos-export
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const packageDir = process.cwd();
const rootDir = join(packageDir, "cosmos");

if (!existsSync(rootDir)) {
    console.error(`No cosmos/ folder in ${packageDir}. Add fixtures as cosmos/<Name>.fixture.tsx.`);
    process.exit(1);
}

const [command, ...args] = process.argv.slice(2);
const exporting = command === "export";
const config = {
    rootDir,
    plugins: [
        join(realpathSync(join(packageRoot, "node_modules/react-cosmos-plugin-vite")), "cosmos.plugin.json"),
        join(packageRoot, "lib/cosmos/ui-plugin/cosmos.plugin.json")
    ],
    globalImports: [join(packageRoot, "lib/cosmos/setup.mjs")],
    // Cosmos joins this to rootDir.
    vite: { configPath: relative(rootDir, join(packageRoot, "lib/cosmos/vite.config.mjs")) },
    exportPath: join(packageDir, "cosmos-export"),
    // Cosmos listens on every interface by default.
    host: "localhost",
    ui: {
        responsivePreview: {
            // Atlas breakpoints: phone below 768px, tablet up to 991px, desktop from 992px.
            devices: [
                { label: "Phone", width: 500, height: 800 },
                { label: "Tablet", width: 800, height: 800 },
                { label: "Desktop", width: 1280, height: 800 }
            ]
        }
    }
};

const configDir = join(packageRoot, "node_modules/.cache/cosmos", basename(packageDir));
mkdirSync(configDir, { recursive: true });
const configPath = join(configDir, "cosmos.config.json");
writeFileSync(configPath, JSON.stringify(config, null, 4));

const bin = join(
    dirname(require.resolve("react-cosmos/package.json")),
    exporting ? "bin/cosmos-export.js" : "bin/cosmos.js"
);
const { status, error } = spawnSync(
    process.execPath,
    [bin, "--config", configPath, ...(exporting ? args : [command, ...args].filter(Boolean))],
    {
        stdio: "inherit"
    }
);
if (error) {
    console.error(error.message);
}
process.exit(status ?? 1);
