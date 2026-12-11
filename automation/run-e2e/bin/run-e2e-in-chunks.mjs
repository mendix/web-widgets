#!/usr/bin/env node
/**
 * run-e2e-in-chunks.mjs
 *
 * Splits widget packages across N parallel CI runners using weighted bin-packing
 * so every runner gets a similar total test burden.
 *
 * Algorithm: greedy first-fit-decreasing (FFD):
 *   1. Weight each package by how long its e2e task took in CI (e2e-durations.json; the median for a package
 *      that isn't there). That is mostly building the widget and starting its app, so it hardly depends on the
 *      number of spec files. Refresh the file with update-e2e-durations.mjs.
 *   2. Sort heaviest-first.
 *   3. Assign each package to the bin with the lowest current weight.
 *
 * --print-matrix: instead of running tests, prints the GitHub Actions matrix JSON
 *   to stdout and exits. Used by the e2e-plan CI job to build a dynamic matrix
 *   sized to the packages in scope (PR: changed only; push: all): about
 *   PACKAGES_PER_CHUNK packages per chunk, at most MAX_CHUNKS, and no chunks
 *   when no package with e2e specs is in scope.
 *
 * --print-packages: prints the names of the packages in scope, one per line, and exits. A family
 *   (a module with its own test project) stands in for its members, as in a chunked run.
 *
 * Playwright sharding: pass --use-playwright-shard to enable Playwright's
 * native --shard flag within each per-widget run. Requires Playwright ≥ 1.31.
 */

import c from "ansi-colors";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import parseArgs from "yargs-parser";
import assert from "node:assert/strict";
import { planE2ePackages } from "../lib/families.mjs";

const MAX_CHUNKS = 8;
const DURATIONS = JSON.parse(readFileSync(join(import.meta.dirname, "..", "e2e-durations.json"), "utf-8")).packages;
const MEDIAN_DURATION = Object.values(DURATIONS).sort((a, b) => a - b)[Math.floor(Object.keys(DURATIONS).length / 2)];
// Each chunk spends ~2 minutes on setup and each package ~2 minutes on building and starting its app,
// so a chunk with a single package is mostly setup.
const PACKAGES_PER_CHUNK = 3;
// Changes that can't change an e2e result, so they don't select a package (or its dependents) on PRs.
const IGNORED_CHANGES = [
    "automation/ci-reports/**",
    "automation/component-tests/**",
    "packages/**/component-tests/**",
    "packages/**/__tests__/**",
    "packages/**/openspec/**",
    "packages/**/*.md"
];

function main() {
    const parseArgsOptions = {
        number: ["index", "chunks"],
        string: ["event-name"],
        boolean: ["use-playwright-shard", "debug-chunks", "print-matrix", "print-packages"],
        coerce: {},
        default: {
            chunks: MAX_CHUNKS,
            "event-name": "push",
            "use-playwright-shard": false,
            "debug-chunks": false,
            "print-matrix": false,
            "print-packages": false
        }
    };

    const options = parseArgs(process.argv.slice(2), parseArgsOptions);
    const eventName = options.eventName;

    // --print-packages: output the names of the packages in scope and exit.
    // Called by the RC nightly to run the e2e task of each.
    if (options.printPackages) {
        const packages = getPackages({ onlyChanged: eventName === "pull_request" });
        process.stdout.write(packages.map(pkg => `${pkg.name}\n`).join(""));
        return;
    }

    // --print-matrix: output the GitHub Actions matrix JSON and exit.
    // Called by the e2e-plan CI job to size the matrix to packages in scope.
    if (options.printMatrix) {
        const packages = getPackages({ onlyChanged: eventName === "pull_request" });
        const needed = Math.min(Math.ceil(packages.length / PACKAGES_PER_CHUNK), MAX_CHUNKS);
        console.error(
            `${packages.length} package(s) with e2e specs in ${needed} chunk(s): ${packages.map(pkg => pkg.name).join(", ")}`
        );
        const matrix = {
            index: Array.from({ length: needed }, (_, i) => i),
            include: Array.from({ length: needed }, (_, i) => ({
                index: i,
                chunks: needed,
                label: `${i + 1}/${needed}`
            }))
        };
        process.stdout.write(JSON.stringify(matrix) + "\n");
        return;
    }

    const index = validateParam(options.index, "index");
    const chunks = validateParam(options.chunks, "chunks");

    if (index < 0 || index >= chunks) {
        const message = `Out of range. Received: index - ${index}, chunks - ${chunks}`;
        throw new Error(message);
    }

    const packages = getPackages({ onlyChanged: eventName === "pull_request" });

    // -------------------------------------------------------------------------
    // Weighted bin-packing (FFD)
    // -------------------------------------------------------------------------
    // Sort heaviest first so large packages aren't left to overflow a single bin; by name on ties, so the plan and
    // every chunk compute the same bins.
    const sorted = [...packages].sort((a, b) => b.weight - a.weight || a.name.localeCompare(b.name));

    // Initialise chunk bins
    const bins = Array.from({ length: chunks }, () => ({ totalWeight: 0, packages: [] }));

    for (const pkg of sorted) {
        // Greedy: assign to the bin with the lowest current weight
        const targetBin = bins.reduce((min, bin) => (bin.totalWeight < min.totalWeight ? bin : min), bins[0]);
        targetBin.packages.push(pkg);
        targetBin.totalWeight += pkg.weight;
    }

    if (options.debugChunks) {
        printChunkDebugTable(bins);
    }

    const myPackages = bins[index].packages;

    if (myPackages.length === 0) {
        console.log(c.yellow(`Chunk ${index}: no packages assigned, skipping.`));
        printChunkSummary(bins, index);
        return;
    }

    printChunkSummary(bins, index);

    const filters = myPackages.map(pkg => `--filter=${pkg.name}`);

    // Without --continue, the first failing widget skips the rest of the chunk and hides their results.
    const command = [
        `pnpm`,
        `--workspace-root`,
        `exec`,
        `turbo run e2e`,
        `--concurrency=1`,
        `--continue=dependencies-successful`,
        ...filters
    ].join(" ");

    execSync(command, { stdio: "inherit" });
}

// ---------------------------------------------------------------------------
// Logging helpers
// ---------------------------------------------------------------------------
function printChunkSummary(bins, currentIndex) {
    const myBin = bins[currentIndex];
    console.log(
        c.cyan(`Chunk ${currentIndex}/${bins.length - 1}`) +
            c.gray(` | about ${Math.round(myBin.totalWeight / 60)} min | ${myBin.packages.length} package(s)`)
    );
    for (const pkg of myBin.packages) {
        console.log(`  ${c.white(pkg.name)} ${c.gray(`(about ${pkg.weight}s)`)}`);
    }
}

function printChunkDebugTable(bins) {
    console.log(c.bold("\n=== Chunk distribution (debug) ==="));
    for (const [i, bin] of bins.entries()) {
        const names = bin.packages.map(p => `${p.name}(${p.weight})`).join(", ");
        console.log(`  Chunk ${i} [total=${bin.totalWeight}]: ${names || "(empty)"}`);
    }
    const weights = bins.map(b => b.totalWeight);
    const max = Math.max(...weights);
    const min = Math.min(...weights);
    console.log(c.gray(`  imbalance: max=${max} min=${min} ratio=${(max / Math.max(min, 1)).toFixed(2)}x\n`));
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
main();

function validateParam(value, option) {
    const n = parseInt(value, 10);
    assert.notStrictEqual(n, NaN, `option ${option} should be integer`);
    assert.ok(n > -1, `option ${option} should be non negative`);
    return n;
}

function getPackages({ onlyChanged = false } = {}) {
    const sinceFilter = (() => {
        if (!onlyChanged) {
            return "";
        }
        const base = execSync("git merge-base origin/main HEAD", { encoding: "utf-8" }).trim();
        const ignored = IGNORED_CHANGES.map(pattern => `--changed-files-ignore-pattern "${pattern}"`);
        return [`--filter "...[${base}]"`, ...ignored].join(" ");
    })();
    // pnpm 12 treats a leading negative filter as "everything else", so the exclusion must follow the selector.
    const args = [`--recursive`, `--json`, `--depth -1`, sinceFilter, `--filter !web-widgets`].filter(v => !!v);
    const command = [`pnpm ls`, ...args].join(" ");

    const listing = execSync(command, { encoding: "utf-8" });
    return planE2ePackages(JSON.parse(listing === "" ? "[]" : listing)).map(pkg => ({
        ...pkg,
        weight: DURATIONS[pkg.name] ?? MEDIAN_DURATION
    }));
}
