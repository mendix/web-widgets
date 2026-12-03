import type { Page, Request } from "playwright";

/** Counts the page's requests to the Mendix client API (/xas/), so a spec can show that an action sent none. */
export function countXasRequests(page: Page): { readonly count: number; readonly bodies: string[] } {
    const bodies: string[] = [];
    const onRequest = (request: Request): void => {
        if (new URL(request.url()).pathname.startsWith("/xas/")) {
            bodies.push(request.postData() ?? "");
        }
    };
    page.on("request", onRequest);
    return {
        get count() {
            return bodies.length;
        },
        bodies
    };
}
