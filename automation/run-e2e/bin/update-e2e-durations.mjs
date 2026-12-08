#!/usr/bin/env node
/**
 * update-e2e-durations.mjs
 *
 * Measures how long each package's e2e task took in a CI run of BuildJobs.yml and writes them to
 * e2e-durations.json, which run-e2e-in-chunks.mjs uses to balance its chunks. Run it after a full run, such as a
 * push to main, when the chunks finish far apart. Needs the GitHub CLI (`gh`), logged in.
 *
 * Usage: node automation/run-e2e/bin/update-e2e-durations.mjs --run <run id>
 *
 * A chunk runs its packages one at a time and turbo logs each package's output when it finishes, so the time between
 * two of those logs is how long the later package took. The first package of a chunk also pays for the chunk's
 * one-time setup, so the difference between the medians of first and other packages is taken off.
 */

import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import parseArgs from "yargs-parser";

const DURATIONS_FILE = join(import.meta.dirname, "..", "e2e-durations.json");
const REPO = "mendix/web-widgets";

const median = values => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted[Math.floor(sorted.length / 2)];
};

function gh(...args) {
    return execFileSync("gh", args, { encoding: "utf-8", maxBuffer: 256 * 1024 * 1024 });
}

/** The time each package's e2e task took in one chunk's log, in the order they finished. */
export function parseChunkLog(log) {
    const lines = log.split("\n").map(line => line.split("\t").at(-1));
    const start = lines.find(line => line.includes("##[group]Run node ./automation/run-e2e/bin/run-e2e-in-chunks.mjs"));
    if (!start) {
        return [];
    }
    let previous = Date.parse(start.split(" ")[0]);
    const tasks = [];
    for (const line of lines) {
        const match = line.match(/^(\S+Z) ##\[group\](@mendix\/[\w-]+):e2e\s*$/);
        if (match) {
            const time = Date.parse(match[1]);
            tasks.push({ name: match[2], seconds: (time - previous) / 1000 });
            previous = time;
        }
    }
    return tasks;
}

function main() {
    const { run } = parseArgs(process.argv.slice(2), { string: ["run"] });
    if (!run) {
        throw new Error("Pass the id of a BuildJobs.yml run: --run <run id>");
    }

    const jobs = JSON.parse(gh("api", `repos/${REPO}/actions/runs/${run}/jobs?per_page=100`)).jobs.filter(job =>
        job.name.startsWith("E2E tests (")
    );
    const chunks = jobs.map(job => parseChunkLog(gh("run", "view", "--repo", REPO, "--job", String(job.id), "--log")));

    const firsts = chunks.filter(tasks => tasks.length).map(tasks => tasks[0].seconds);
    const others = chunks.flatMap(tasks => tasks.slice(1).map(task => task.seconds));
    if (!others.length) {
        throw new Error(`No e2e task timings in run ${run}; it needs chunks with more than one package.`);
    }
    const chunkSetup = Math.max(0, median(firsts) - median(others));

    const packages = Object.fromEntries(
        chunks
            .flatMap(tasks =>
                tasks.map((task, index) => [task.name, index === 0 ? task.seconds - chunkSetup : task.seconds])
            )
            .map(([name, seconds]) => [name, Math.max(1, Math.round(seconds))])
            .sort(([a], [b]) => a.localeCompare(b))
    );

    writeFileSync(
        DURATIONS_FILE,
        JSON.stringify({ measuredInRun: Number(run), chunkSetupSeconds: Math.round(chunkSetup), packages }, null, 4) +
            "\n"
    );
    console.log(`Wrote ${Object.keys(packages).length} package durations from run ${run} to ${DURATIONS_FILE}`);
}

if (import.meta.url === `file://${process.argv[1]}`) {
    main();
}
