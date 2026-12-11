import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import type { TestProject } from "vitest/node";
import { provideBrowser } from "../lib/browser-server.ts";

const root = fileURLToPath(new URL("../fake-harness/", import.meta.url));
const types: Record<string, string> = { ".html": "text/html", ".js": "text/javascript" };

/** Serves fake-harness/ on a free local port instead of a Mendix app. */
export default async function setup(project: TestProject): Promise<() => Promise<void>> {
    const http = createServer(async (req, res) => {
        const path = normalize(new URL(req.url ?? "/", "http://x").pathname).replace(/^(\.\.[/\\])+/, "");
        const file = join(root, path === "/" ? "index.html" : path);
        try {
            const body = await readFile(file);
            res.writeHead(200, { "content-type": types[extname(file)] ?? "application/octet-stream" }).end(body);
        } catch {
            res.writeHead(404).end();
        }
    });
    await new Promise<void>(resolve => http.listen(0, "127.0.0.1", resolve));
    const { port } = http.address() as AddressInfo;
    const browser = await provideBrowser(project, `http://127.0.0.1:${port}`);
    return async () => {
        await browser.close();
        await new Promise(resolve => http.close(resolve));
    };
}
