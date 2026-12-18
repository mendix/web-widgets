#!/usr/bin/env node
// Adds the files every widget needs to appear in the widget catalogue (docs/widget-catalogue.md).
//   node bin/add-catalogue-widget.mjs <widget folder> "<name in the sidebar>" [--uses gallery-web,datagrid-web]
//   node bin/add-catalogue-widget.mjs rating-web "Rating"
//   node bin/add-catalogue-widget.mjs datagrid-text-filter-web "Text filter" --uses datagrid-web,gallery-web
// --uses lists the widgets whose source the pages import (a filter shown inside a Data grid, for example).
// It never overwrites a file that exists. The pages themselves (Overview, Current Features) are written by hand.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const usesIndex = process.argv.indexOf("--uses");
const hosts = usesIndex > -1 ? (process.argv[usesIndex + 1] ?? "").split(",").filter(Boolean) : [];
const [folder, name] = process.argv
    .slice(2)
    .filter((arg, index, all) => !arg.startsWith("--") && all[index - 1] !== "--uses");
if (!folder || !name) {
    console.error('Usage: add-catalogue-widget.mjs <widget folder, e.g. rating-web> "<name in the sidebar>"');
    process.exit(1);
}

const widgetDir = join(dirname(fileURLToPath(import.meta.url)), "../../../packages/pluggableWidgets", folder);
if (!existsSync(join(widgetDir, "package.json"))) {
    console.error(`No widget at ${widgetDir}`);
    process.exit(1);
}
const cosmosDir = join(widgetDir, "cosmos");
const stylesheet = `${folder.replace(/-web$/, "")}.css`;

// Pages that import another widget's source need that widget's typings and its `src/*` imports resolved.
const hostCompilerOptions = hosts.length
    ? {
          baseUrl: ".",
          paths: {
              "typings/*": hosts.map(host => `../../${host}/typings/*`),
              "src/*": hosts.map(host => `../../${host}/src/*`)
          }
      }
    : {};

const files = {
    "tsconfig.json": JSON.stringify(
        {
            extends: "../tsconfig.json",
            include: ["./", "../src", "../typings", ...hosts.map(host => `../../${host}/typings`)],
            exclude: ["../src/**/__tests__", "../src/**/*.spec.ts", "../src/**/*.spec.tsx"],
            compilerOptions: {
                module: "esnext",
                moduleResolution: "bundler",
                types: ["node"],
                noEmit: true,
                ...hostCompilerOptions
            }
        },
        null,
        4
    ),
    "raw.d.ts": 'declare module "*.xml?raw" {\n    const content: string;\n    export default content;\n}\n',
    "cosmos.decorator.tsx":
        'import { ReactElement, ReactNode } from "react";\n' +
        'import "../../gallery-web/cosmos/prototype.css";\n' +
        `import "./${stylesheet}";\n\n` +
        "export default function Canvas({ children }: { children: ReactNode }): ReactElement {\n" +
        '    return <div className="proto-canvas">{children}</div>;\n}\n',
    [stylesheet]: `/* Styles for the ${name} pages. Keep them to what the pages around the widget need, not the widget itself. */\n`,
    [`${name}/Experimentation/No ideas yet.fixture.tsx`]:
        'import { ReactElement } from "react";\n\n' +
        "export default function NoIdeasYet(): ReactElement {\n" +
        "    return (\n" +
        '        <div className="proto-about" style={{ maxWidth: 720 }}>\n' +
        `            <h3>No ideas for ${name} yet</h3>\n` +
        "            <p>\n" +
        "                This is where design ideas for the widget go: new features, or improvements to the ones it has. Each\n" +
        "                idea is a prototype to discuss with developers, not behavior that exists.\n" +
        "            </p>\n" +
        "            <p>To add one, create a folder next to this page for the feature, and a page per idea inside it:</p>\n" +
        `            <pre>{\`cosmos/${name}/Experimentation/<Feature name>/Idea 01.fixture.tsx\`}</pre>\n` +
        "            <p>\n" +
        "                Build the idea on the real widget, as the Gallery ideas do, and add a Proposal tab to the Studio Pro\n" +
        "                properties for the settings a developer would get. Delete this page when the first idea is in.\n" +
        "            </p>\n" +
        "        </div>\n    );\n}\n"
};

for (const [path, content] of Object.entries(files)) {
    const target = join(cosmosDir, path);
    if (existsSync(target)) {
        console.log(`kept     ${path}`);
        continue;
    }
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, content.endsWith("\n") ? content : `${content}\n`);
    console.log(`created  ${path}`);
}

const packagePath = join(widgetDir, "package.json");
const widgetPackage = JSON.parse(readFileSync(packagePath, "utf8"));
const scripts = widgetPackage.scripts;
let changed = false;
for (const [key, value] of [
    ["cosmos", "run-cosmos"],
    ["cosmos:export", "run-cosmos export"]
]) {
    if (!scripts[key]) {
        scripts[key] = value;
        changed = true;
    }
}
if (typeof scripts.lint === "string" && !scripts.lint.includes("cosmos/")) {
    scripts.lint = scripts.lint.replace(/ package\.json/, " cosmos/ package.json");
    changed = true;
}
if (changed) {
    writeFileSync(packagePath, `${JSON.stringify(widgetPackage, null, 4)}\n`);
    console.log("updated  package.json (cosmos scripts, lint)");
}
