export interface StubbedResponse {
    status?: number;
    contentType?: string;
    headers?: Record<string, string>;
    /** Text body. */
    body?: string;
    /** Binary body, base64-encoded (an image or a video). */
    base64?: string;
}

/**
 * Answers every request whose URL matches the pattern with this response, for the rest of the test.
 * Use it for map tiles, embeds and other remote content; the runner removes the stubs after each test.
 */
export function stubRequests(pattern: RegExp, response?: StubbedResponse): Promise<void>;

declare module "vitest/browser" {
    interface BrowserCommands {
        stubRequests(source: string, flags: string, response: StubbedResponse): Promise<void>;
        clearStubs(): Promise<void>;
    }
}
