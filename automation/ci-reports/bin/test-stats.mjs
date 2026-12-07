#!/usr/bin/env node
// Sets the `details` step output to a one-line result of the CTRF reports, for the CI summary.
// Usage: test-stats "packages/*/*/.ctrf/unit.json"
import { globSync, readFileSync } from "node:fs";
import { setOutput } from "../lib/markdown.mjs";
import { statsLine, summarizeReports } from "../lib/stats.mjs";

const patterns = process.argv.slice(2);
const files = patterns.flatMap(pattern => globSync(pattern));
const reports = files.map(file => JSON.parse(readFileSync(file, "utf8")));
const line = files.length ? statsLine(summarizeReports(reports)) : "No affected packages: nothing to run";

console.log(`${files.length} reports: ${line}`);
setOutput("details", line);
