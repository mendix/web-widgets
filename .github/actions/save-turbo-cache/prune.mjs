// Keeps only the turbo cache artifacts of the tasks in this job's run summaries (`turbo run --summarize`), and sets
// the `save` step output. The restored cache holds artifacts of earlier commits too; saving them all would grow the
// cache with every commit, until GitHub evicts it.
// Usage: node prune.mjs <cache dir> <run summaries dir>
import { appendFileSync, existsSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { join } from "node:path";

const [cacheDir, runsDir] = process.argv.slice(2);
const setOutput = (name, value) =>
    process.env.GITHUB_OUTPUT && appendFileSync(process.env.GITHUB_OUTPUT, `${name}=${value}\n`);

const summaries = existsSync(runsDir) ? readdirSync(runsDir).filter(file => file.endsWith(".json")) : [];
if (!summaries.length || !existsSync(cacheDir)) {
    console.log("No turbo run summaries or cache: nothing to save.");
    setOutput("save", "false");
    process.exit(0);
}

const hashes = new Set(
    summaries.flatMap(file => JSON.parse(readFileSync(join(runsDir, file), "utf8")).tasks?.map(task => task.hash) ?? [])
);

let kept = 0;
let removed = 0;
let bytes = 0;
for (const file of readdirSync(cacheDir)) {
    const path = join(cacheDir, file);
    // Artifacts are <hash>.tar.zst with <hash>-meta.json and <hash>-manifest.json next to them.
    if (hashes.has(file.split(/[.-]/)[0])) {
        kept++;
        bytes += statSync(path).size;
    } else {
        rmSync(path, { recursive: true, force: true });
        removed++;
    }
}

console.log(`Kept ${kept} files (${(bytes / 1048576).toFixed(1)} MB) of ${hashes.size} tasks, removed ${removed}.`);
setOutput("save", kept > 0 ? "true" : "false");
