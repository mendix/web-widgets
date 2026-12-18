import { useEffect, useRef } from "react";

// The dev server sends no Content-Type for Word and Excel files, and the widget chooses its viewer from the type of
// a HEAD request, as a Mendix app answers it. While a viewer is on the page, HEAD requests for these files get the type.
const types: Record<string, string> = {
    docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
};

let users = 0;
let original: typeof window.fetch | undefined;

function acquire(): void {
    if (users++ > 0) {
        return;
    }
    const native = window.fetch;
    original = native;
    window.fetch = (input, init) => {
        const address = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
        const extension = new URL(address, window.location.href).pathname.split(".").pop() ?? "";
        if (types[extension] && (init?.method ?? "GET").toUpperCase() === "HEAD") {
            return Promise.resolve(new Response(null, { status: 200, headers: { "content-type": types[extension] } }));
        }
        return native(input, init);
    };
}

function release(): void {
    if (--users === 0 && original) {
        window.fetch = original;
        original = undefined;
    }
}

export function useSampleContentTypes(): void {
    const acquiredRef = useRef(false);
    if (!acquiredRef.current) {
        acquiredRef.current = true;
        acquire();
    }
    useEffect(() => release, []);
}
