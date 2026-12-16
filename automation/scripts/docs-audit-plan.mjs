#!/usr/bin/env node
/**
 * docs-audit-plan.mjs
 *
 * Lists the released widgets whose docs the Docs Audit workflow checks, and splits them into
 * matrix groups. Widgets that ship in one Marketplace package (a module, or Charts) stay in one
 * group, because they share docs pages.
 *
 * A package is released when its CHANGELOG.md has a dated version heading, such as
 * "## [1.2.0] - 2026-01-31". Its widgets are the package itself, if it is a widget, plus the
 * `@mendix/*-web` widgets it lists as dependencies or dev dependencies.
 *
 * Usage:
 *   node automation/scripts/docs-audit-plan.mjs [--only <names>] [--group-size <n>]
 *
 * --only:       comma- or space-separated widget or package folder names, for example
 *               "combobox-web, data-widgets". Default: every released widget.
 * --group-size: the most widgets per group, for packages that are not split (default 8).
 *
 * Each package carries `minimumStudioPro` (from `marketplace.minimumMXVersion`) and, when the git
 * history is there, `minimumStudioProSince`: the first released version that needed that minimum.
 *
 * Prints the groups as JSON. In GitHub Actions it also sets the `matrix` and `count` outputs
 * and writes the list to the job summary.
 */

import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parseArgs } from "node:util";

const ROOT = new URL("../..", import.meta.url).pathname;
const RELEASED_HEADING = /^## \[\d+\.\d+\.\d+\][^\n]* - \d{4}-\d{2}-\d{2}\s*$/m;

const { values } = parseArgs({
    options: {
        only: { type: "string", default: "" },
        "group-size": { type: "string", default: "8" }
    }
});
const groupSize = Number(values["group-size"]);
if (!Number.isInteger(groupSize) || groupSize < 1) {
    throw new Error(`--group-size must be a positive integer, got "${values["group-size"]}"`);
}
const only = new Set(values.only.split(/[\s,]+/).filter(Boolean));

function readPackages(dir) {
    const base = join(ROOT, "packages", dir);
    return readdirSync(base, { withFileTypes: true })
        .filter(entry => entry.isDirectory() && existsSync(join(base, entry.name, "package.json")))
        .map(entry => {
            const path = join(base, entry.name);
            const changelog = join(path, "CHANGELOG.md");
            return {
                folder: entry.name,
                path: `packages/${dir}/${entry.name}`,
                json: JSON.parse(readFileSync(join(path, "package.json"), "utf8")),
                released: existsSync(changelog) && RELEASED_HEADING.test(readFileSync(changelog, "utf8"))
            };
        });
}

const git = (...args) => execFileSync("git", args, { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const studioProVersion = version => version?.split(".").slice(0, 3).join(".");

// Docs name the first release that needed the current minimum Studio Pro version, not the latest
// release. Walks package.json back while the minimum stays the same. Without the history (a
// shallow clone), returns undefined and the audit leaves the version in the docs as it is.
function minimumSince(pkg) {
    const minimum = studioProVersion(pkg.json.marketplace?.minimumMXVersion);
    if (!minimum || git("rev-parse", "--is-shallow-repository").trim() === "true") {
        return undefined;
    }
    const changelog = readFileSync(join(ROOT, pkg.path, "CHANGELOG.md"), "utf8");
    const released = version =>
        new RegExp(`^## \\[${version.replaceAll(".", "\\.")}\\][^\\n]* - \\d{4}-\\d{2}-\\d{2}`, "m").test(changelog);
    let since;
    // No --follow: every package.json looks alike, so rename detection jumps to other packages.
    for (const commit of git("log", "--format=%H", "--", `${pkg.path}/package.json`).split("\n").filter(Boolean)) {
        let json;
        try {
            json = JSON.parse(git("show", `${commit}:${pkg.path}/package.json`));
        } catch {
            break;
        }
        if (studioProVersion(json.marketplace?.minimumMXVersion) !== minimum) {
            break;
        }
        if (released(json.version)) {
            since = json.version;
        }
    }
    return since;
}

const widgets = readPackages("pluggableWidgets");
const widgetByName = new Map(widgets.map(widget => [widget.json.name, widget]));

const bundledWidgets = pkg =>
    Object.keys({ ...pkg.json.dependencies, ...pkg.json.devDependencies })
        .map(name => widgetByName.get(name))
        .filter(Boolean)
        .map(widget => widget.folder);

const modules = readPackages("modules");
const bundled = new Set([...modules, ...widgets].flatMap(bundledWidgets));

// `private` in package.json only means "not on npm", so it says nothing about the Marketplace.
const units = [...modules, ...widgets.filter(widget => !bundled.has(widget.folder))]
    .filter(pkg => pkg.json.marketplace && pkg.released)
    .map(pkg => {
        const members = bundledWidgets(pkg);
        if (pkg.path.startsWith("packages/pluggableWidgets/")) {
            members.unshift(pkg.folder);
        }
        return { name: pkg.folder, path: pkg.path, version: pkg.json.version, pkg, widgets: members };
    })
    .filter(unit => unit.widgets.length > 0)
    .map(({ pkg, ...unit }) => ({
        ...unit,
        minimumStudioPro: studioProVersion(pkg.json.marketplace.minimumMXVersion),
        minimumStudioProSince: minimumSince(pkg)
    }))
    .filter(unit => only.size === 0 || only.has(unit.name) || unit.widgets.some(widget => only.has(widget)))
    .map(unit =>
        only.size === 0 || only.has(unit.name)
            ? unit
            : { ...unit, widgets: unit.widgets.filter(widget => only.has(widget)) }
    )
    .sort((a, b) => a.name.localeCompare(b.name));

const unknown = [...only].filter(name => !units.some(unit => unit.name === name || unit.widgets.includes(name)));
if (unknown.length > 0) {
    throw new Error(`Not a released widget or package: ${unknown.join(", ")}`);
}

const groups = [];
let packed = [];
const flush = () => {
    if (packed.length > 0) {
        groups.push({ name: packed.map(unit => unit.name).join(" "), units: packed });
        packed = [];
    }
};
for (const unit of units) {
    if (unit.widgets.length > 1) {
        groups.push({ name: unit.name, units: [unit] });
        continue;
    }
    if (packed.reduce((sum, item) => sum + item.widgets.length, 0) + unit.widgets.length > groupSize) {
        flush();
    }
    packed.push(unit);
}
flush();

const matrix = groups.map((group, index) => ({
    id: `group-${index + 1}`,
    title: group.units.length === 1 ? group.name : `${group.units[0].name} … ${group.units.at(-1).name}`,
    units: group.units
}));

console.log(JSON.stringify(matrix, null, 2));

if (process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, `matrix=${JSON.stringify(matrix)}\ncount=${matrix.length}\n`);
}
if (process.env.GITHUB_STEP_SUMMARY) {
    const lines = ["### Docs audit plan", "", "| Group | Package | Version | Widgets |", "| --- | --- | --- | --- |"];
    for (const group of matrix) {
        for (const unit of group.units) {
            lines.push(`| ${group.id} | ${unit.name} | ${unit.version} | ${unit.widgets.join(", ")} |`);
        }
    }
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${lines.join("\n")}\n`);
}
