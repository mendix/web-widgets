import { beforeEach, vi } from "vitest";

// TakePicture reports errors, shows progress and stores the picture through the Mendix client global `mx`.
// Only the calls it makes are stubbed; specs read them through `mx.data.saveDocument.mock` and friends.
function mxStub() {
    return {
        ui: {
            error: vi.fn(),
            showProgress: vi.fn(() => 1),
            hideProgress: vi.fn()
        },
        data: {
            saveDocument: vi.fn((_guid: string, _name: string, _params: object, _blob: Blob, onSuccess: () => void) =>
                onSuccess()
            ),
            commit: vi.fn((options: { callback: () => void }) => options.callback())
        }
    };
}

declare global {
    var mx: ReturnType<typeof mxStub>;
}

beforeEach(() => {
    globalThis.mx = mxStub();
});
