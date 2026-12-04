/* global process, console, URL */
// Builds the coverage page from coverage.json and serves it on localhost.
//
//   pnpm run coverage                 # http://localhost:4310 (COVERAGE_PORT overrides; the next free port is used)
//   pnpm run coverage -- --no-open    # don't open a browser
//
// The page is rebuilt on every request, so edits to coverage.json show on reload.
import { execFileSync, spawn } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const work = mkdtempSync(join(tmpdir(), "runtime-tests-coverage-"));
const page = join(work, "coverage.html");
const firstPort = Number(process.env.COVERAGE_PORT ?? 4310);
const openBrowser = !process.argv.includes("--no-open");

function build() {
    execFileSync("python3", ["-I", join(here, "build-page.py"), page], { stdio: ["ignore", "ignore", "inherit"] });
    return readFileSync(page);
}

// Fail at once on a broken coverage.json instead of on the first request.
build();

const server = createServer((req, res) => {
    if (req.url !== "/" && req.url !== "/index.html") {
        res.writeHead(404).end("Not found");
        return;
    }
    try {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
        res.end(build());
    } catch (error) {
        res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" }).end(String(error));
    }
});

function listen(port, triesLeft) {
    server.once("error", error => {
        if (error.code === "EADDRINUSE" && triesLeft > 0) {
            listen(port + 1, triesLeft - 1);
        } else {
            console.error(`Cannot listen on port ${port}: ${error.message}`);
            process.exit(1);
        }
    });
    server.listen(port, "127.0.0.1", () => {
        const url = `http://localhost:${port}`;
        console.log(`Coverage page: ${url}  (Ctrl+C to stop)`);
        if (openBrowser) {
            const opener = process.platform === "darwin" ? "open" : process.platform === "win32" ? "start" : "xdg-open";
            spawn(opener, [url], { stdio: "ignore", detached: true, shell: process.platform === "win32" })
                .on("error", () => {})
                .unref();
        }
    });
}

function stop() {
    server.close();
    rmSync(work, { recursive: true, force: true });
    process.exit(0);
}
process.on("SIGINT", stop);
process.on("SIGTERM", stop);

listen(firstPort, 10);
