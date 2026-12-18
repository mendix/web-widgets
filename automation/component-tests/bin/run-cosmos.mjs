#!/usr/bin/env node
// Opens the widget's fixtures (cosmos/**/*.fixture.tsx) in React Cosmos, with the component tests' Vite setup:
// the Atlas theme, the `mendix` mocks and the widget build's transform.
//   run-cosmos            start the Cosmos UI on http://localhost:5000
//   run-cosmos export     write a static Cosmos to <widget>/cosmos-export
//   run-cosmos catalogue  one Cosmos for the cosmos/ folders of every widget in the repository
//   run-cosmos catalogue export  write that catalogue as a static site to automation/component-tests/.catalogue/cosmos-export
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmSync, watch, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const packageRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const widgetsDir = join(packageRoot, "../../packages/pluggableWidgets");

// Cosmos needs one root folder, and it doesn't follow links. The catalogue generates one with a small file per widget
// fixture that re-exports the widget's own file, so a fixture still imports the widget's source and a pull of the
// repository updates what the catalogue shows. The Vite setup reads the theme from the package.json in the working
// directory, so the generated folder gets one that adds up the widgets'.
const catalogueDir = join(packageRoot, ".catalogue");
const catalogueRoot = join(catalogueDir, "cosmos");

function widgetsWithFixtures() {
    return readdirSync(widgetsDir)
        .sort()
        .map(name => ({ name, dir: join(widgetsDir, name) }))
        .filter(widget => existsSync(join(widget.dir, "cosmos")));
}

function fixtureFiles(dir) {
    return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const path = join(dir, entry.name);
        if (entry.isDirectory()) {
            return entry.name === "node_modules" ? [] : fixtureFiles(path);
        }
        return entry.name.includes(".fixture.") ? [path] : [];
    });
}

// Only a widget's folders are listed. Files beside them (its own About page and decorator) stay out of the catalogue.
function syncFixtureStubs() {
    const stubs = new Map();
    const owners = new Map();
    for (const widget of widgetsWithFixtures()) {
        const cosmosDir = join(widget.dir, "cosmos");
        for (const entry of readdirSync(cosmosDir, { withFileTypes: true })) {
            if (!entry.isDirectory() || entry.name === "node_modules") {
                continue;
            }
            if (owners.has(entry.name) && owners.get(entry.name) !== widget.name) {
                console.error(
                    `Two widgets have a cosmos/${entry.name} folder: ${owners.get(entry.name)} and ${widget.name}.`
                );
                process.exit(1);
            }
            owners.set(entry.name, widget.name);
            for (const file of fixtureFiles(join(cosmosDir, entry.name))) {
                stubs.set(
                    join(catalogueRoot, relative(cosmosDir, file)),
                    `export { default } from ${JSON.stringify(file)};\n`
                );
            }
        }
    }
    for (const [path, content] of stubs) {
        if (!existsSync(path) || readFileSync(path, "utf8") !== content) {
            mkdirSync(dirname(path), { recursive: true });
            writeFileSync(path, content);
        }
    }
    for (const path of fixtureFiles(catalogueRoot)) {
        if (!stubs.has(path) && basename(path) !== "About.fixture.tsx") {
            rmSync(path);
        }
    }
}

function prepareCatalogue() {
    rmSync(catalogueDir, { recursive: true, force: true });
    mkdirSync(catalogueRoot, { recursive: true });
    writeFileSync(join(catalogueDir, ".gitignore"), "*\n");
    syncFixtureStubs();

    const widgets = widgetsWithFixtures().map(widget => ({
        ...widget,
        package: JSON.parse(readFileSync(join(widget.dir, "package.json"), "utf8"))
    }));
    const themesource = widgets.flatMap(widget =>
        (widget.package.componentTests?.themesource ?? []).map(path => resolve(widget.dir, path))
    );
    const shared = join(widgetsDir, "gallery-web/cosmos");
    writeFileSync(
        join(catalogueRoot, "About.fixture.tsx"),
        `import { ReactElement } from "react";\nimport { About } from ${JSON.stringify(join(shared, "About"))};\n\n` +
            `export default function AboutPage(): ReactElement {\n` +
            `    return <About paths={Object.keys(import.meta.glob("./**/*.fixture.tsx"))} />;\n}\n`
    );
    // The page Cosmos mounts the renderer in. A dev server creates it by itself, an export needs it, script tag included.
    writeFileSync(
        join(catalogueRoot, "index.html"),
        `<!DOCTYPE html>\n<html lang="en">\n  <head>\n    <meta charset="utf-8" />\n    <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n    <title>Widget catalogue</title>\n  </head>\n  <body>\n    <div id="root"></div>\n    <script type="module" src="/src/main.tsx"></script>\n  </body>\n</html>\n`
    );
    // A widget's decorator brings the style sheets of its pages. The catalogue wraps the pages once, so it loads the
    // style sheets of every widget here instead of nesting their decorators.
    const sheets = widgets.flatMap(widget =>
        readdirSync(join(widget.dir, "cosmos"))
            .filter(file => file.endsWith(".css"))
            .map(file => join(widget.dir, "cosmos", file))
    );
    writeFileSync(
        join(catalogueRoot, "cosmos.decorator.tsx"),
        `import { ReactElement, ReactNode } from "react";\n${sheets.map(sheet => `import ${JSON.stringify(sheet)};\n`).join("")}\n` +
            `export default function Canvas({ children }: { children: ReactNode }): ReactElement {\n` +
            `    return <div className="proto-canvas">{children}</div>;\n}\n`
    );
    writeFileSync(
        join(catalogueDir, "package.json"),
        JSON.stringify({
            name: "catalogue",
            testProject: widgets[0]?.package.testProject,
            componentTests: { themesource }
        })
    );

    // A fixture added to or removed from a widget while Cosmos runs shows up without a restart.
    let timer;
    for (const widget of widgets) {
        watch(join(widget.dir, "cosmos"), { recursive: true }, () => {
            clearTimeout(timer);
            timer = setTimeout(syncFixtureStubs, 200);
        });
    }
    return catalogueDir;
}

const [command, ...args] = process.argv.slice(2);
const catalogue = command === "catalogue";
const packageDir = catalogue ? prepareCatalogue() : process.cwd();
const rootDir = join(packageDir, "cosmos");

if (!existsSync(rootDir)) {
    console.error(`No cosmos/ folder in ${packageDir}. Add fixtures as cosmos/<Name>.fixture.tsx.`);
    process.exit(1);
}

const exporting = command === "export" || (catalogue && args[0] === "export");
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
    ...(process.env.COSMOS_PORT && { port: Number(process.env.COSMOS_PORT) }),
    // Where a static export is hosted, for example /web-widgets/ on GitHub Pages.
    ...(process.env.COSMOS_PUBLIC_URL && { publicUrl: process.env.COSMOS_PUBLIC_URL }),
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

const configDir = join(packageRoot, "node_modules/.cache/cosmos", basename(packageDir).replace(/^\./, ""));
mkdirSync(configDir, { recursive: true });
const configPath = join(configDir, "cosmos.config.json");
writeFileSync(configPath, JSON.stringify(config, null, 4));

const bin = join(
    dirname(require.resolve("react-cosmos/package.json")),
    exporting ? "bin/cosmos-export.js" : "bin/cosmos.js"
);
const child = spawn(
    process.execPath,
    [
        bin,
        "--config",
        configPath,
        ...(exporting ? (catalogue ? args.slice(1) : args) : catalogue ? args : [command, ...args].filter(Boolean))
    ],
    { stdio: "inherit", cwd: packageDir }
);
child.on("error", error => {
    console.error(error.message);
    process.exit(1);
});
child.on("exit", (status, signal) => process.exit(status ?? (signal ? 1 : 0)));
for (const signal of ["SIGINT", "SIGTERM"]) {
    process.on(signal, () => child.kill(signal));
}
