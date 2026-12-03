// Browser commands run in Node with Playwright's page. Specs call them through lib/pointer.mjs.

// Presses the mouse on the element (its middle, or `from` relative to its top-left corner), moves it by
// (dx, dy) in steps, and releases it. Real mouse events, so handlers that read screenX or listen on document see
// what a user would produce.
export async function dragBy(ctx, selector, dx, dy, from) {
    const frame = await ctx.frame();
    const box = await frame.locator(selector).boundingBox();
    if (!box) {
        throw new Error(`dragBy: ${selector} is not visible`);
    }
    const x = box.x + (from ? from.x : box.width / 2);
    const y = box.y + (from ? from.y : box.height / 2);
    await ctx.page.mouse.move(x, y);
    await ctx.page.mouse.down();
    await ctx.page.mouse.move(x + dx, y + dy, { steps: 10 });
    await ctx.page.mouse.up();
}

// Only the routes added here are removed again: Vitest registers routes of its own on the same page.
const stubs = new Map();

export async function stubRequests(ctx, source, flags, response) {
    const pattern = new RegExp(source, flags);
    const handler = route =>
        route.fulfill({
            status: response.status ?? 200,
            contentType: response.contentType,
            headers: response.headers,
            body: response.base64 ? Buffer.from(response.base64, "base64") : (response.body ?? "")
        });
    await ctx.page.route(pattern, handler);
    stubs.set(ctx.sessionId, [...(stubs.get(ctx.sessionId) ?? []), [pattern, handler]]);
}

export async function clearStubs(ctx) {
    for (const [pattern, handler] of stubs.get(ctx.sessionId) ?? []) {
        await ctx.page.unroute(pattern, handler);
    }
    stubs.delete(ctx.sessionId);
}
