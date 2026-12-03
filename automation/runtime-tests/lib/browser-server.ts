import { chromium, type BrowserServer } from "playwright";
import type { TestProject } from "vitest/node";

declare module "vitest" {
    export interface ProvidedContext {
        wsEndpoint: string;
        baseURL: string;
    }
}

/** Starts the run's one browser and hands its address and the app's address to the test workers. */
export async function provideBrowser(project: TestProject, baseURL: string): Promise<BrowserServer> {
    const server = await chromium.launchServer({ headless: true });
    project.provide("wsEndpoint", server.wsEndpoint());
    project.provide("baseURL", baseURL);
    return server;
}
