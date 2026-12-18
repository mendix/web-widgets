import { ReactElement, useCallback, useEffect, useRef, useState } from "react";
import type { ServerMode } from "./fakeMendix";
import { defaultOptions, UploaderOptions, useFileUploader } from "./useFileUploader";
import { FileUploader } from "../src/FileUploader";

export type SampleKind = "pdf" | "text" | "csv" | "image" | "photos" | "video" | "word";

const MiB = 1024 * 1024;
let sampleNumber = 0;

function drawImage(name: string, color: string): Promise<File> {
    const canvas = document.createElement("canvas");
    canvas.width = 160;
    canvas.height = 120;
    const context = canvas.getContext("2d")!;
    context.fillStyle = color;
    context.fillRect(0, 0, 160, 120);
    context.fillStyle = "#fff";
    context.font = "16px sans-serif";
    context.fillText(name, 12, 64);
    return new Promise(resolve =>
        canvas.toBlob(blob => resolve(new File([blob!], name, { type: "image/png" })), "image/png")
    );
}

/** Small files made in memory, so no page needs a network. */
export async function makeSamples(kind: SampleKind): Promise<File[]> {
    const n = ++sampleNumber;
    switch (kind) {
        case "pdf":
            return [new File(["%PDF-1.4 sample ".repeat(80)], `contract-${n}.pdf`, { type: "application/pdf" })];
        case "text":
            return [new File(["Meeting notes\n".repeat(40)], `notes-${n}.txt`, { type: "text/plain" })];
        case "csv":
            return [new File(["name,amount\nAda,10\nGrace,20\n"], `sales-${n}.csv`, { type: "text/csv" })];
        case "word":
            return [
                new File(["word"], `proposal-${n}.docx`, {
                    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                })
            ];
        case "image":
            return [await drawImage(`photo-${n}.png`, "#3a6ea5")];
        case "photos":
            return Promise.all([
                drawImage(`beach-${n}.png`, "#2f8f83"),
                drawImage(`city-${n}.png`, "#7a5aa6"),
                drawImage(`forest-${n}.png`, "#5c8a3a")
            ]);
        case "video":
            return [new File([new ArrayBuffer(8 * MiB)], `demo-video-${n}.mp4`, { type: "video/mp4" })];
    }
}

/** Sends files through the widget's own file input, as choosing them in the file dialog does. */
export function chooseFiles(root: HTMLElement | null, files: File[]): boolean {
    const input = root?.querySelector<HTMLInputElement>("input[type=file]");
    if (!input) {
        return false;
    }
    const transfer = new DataTransfer();
    files.forEach(file => transfer.items.add(file));
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
    return true;
}

const buttons: Array<[SampleKind, string]> = [
    ["pdf", "Add a PDF"],
    ["text", "Add a text file"],
    ["csv", "Add a CSV"],
    ["photos", "Add 3 photos"],
    ["video", "Add an 8 MB video"]
];

const modes: Array<[ServerMode, string]> = [
    ["instant", "Saves at once"],
    ["hold", "Waits until I finish it"],
    ["fail", "Refuses every file"]
];

export function Demo({
    options,
    hint,
    autoAdd = [],
    controls = true,
    showAnnouncement = false
}: {
    options?: Partial<UploaderOptions>;
    hint?: string;
    /** Files chosen through the widget once it is on the page, so the page opens in the state it is about. */
    autoAdd?: SampleKind[];
    controls?: boolean;
    showAnnouncement?: boolean;
}): ReactElement {
    const { props, server, log } = useFileUploader({ ...defaultOptions, ...options });
    const rootRef = useRef<HTMLDivElement>(null);
    const [mode, setMode] = useState<ServerMode>(server.mode);
    const [announcement, setAnnouncement] = useState("");

    const add = useCallback(async (kind: SampleKind) => chooseFiles(rootRef.current, await makeSamples(kind)), []);

    useEffect(() => {
        const timer = setTimeout(async () => {
            for (const kind of autoAdd) {
                await add(kind);
            }
        }, 400);
        return () => clearTimeout(timer);
        // The files are chosen once, when the page opens.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        const region = rootRef.current?.querySelector("[role=status]");
        if (!region) {
            return;
        }
        const read = (): void => setAnnouncement((region.textContent ?? "").trim());
        read();
        const observer = new MutationObserver(read);
        observer.observe(region, { childList: true, characterData: true, subtree: true });
        return () => observer.disconnect();
    }, []);

    const choose = (next: ServerMode): void => {
        server.mode = next;
        setMode(next);
    };

    return (
        <div className="fu-demo">
            <div className="fu-main">
                {hint && <p className="proto-idea">{hint}</p>}
                <div ref={rootRef} className="fu-widget">
                    <FileUploader {...props} />
                </div>
                {showAnnouncement && (
                    <p className="fu-announcement">
                        <strong>Read out by a screen reader:</strong>{" "}
                        <span data-testid="announcement">{announcement || "(nothing yet)"}</span>
                    </p>
                )}
            </div>
            {controls && (
                <aside className="fu-panel" aria-label="Try it">
                    {!options?.readOnlyMode && (
                        <section>
                            <h5>Choose files</h5>
                            <p>Or drag files from your computer onto the dropzone.</p>
                            <div className="fu-buttons">
                                {buttons.map(([kind, label]) => (
                                    <button
                                        key={kind}
                                        type="button"
                                        className="btn btn-default"
                                        onClick={() => add(kind)}
                                    >
                                        {label}
                                    </button>
                                ))}
                            </div>
                        </section>
                    )}
                    <section>
                        <h5>The Mendix server</h5>
                        <div className="fu-modes" role="radiogroup" aria-label="The Mendix server">
                            {modes.map(([value, label]) => (
                                <label key={value}>
                                    <input
                                        type="radio"
                                        name="server-mode"
                                        checked={mode === value}
                                        onChange={() => choose(value)}
                                    />
                                    {label}
                                </label>
                            ))}
                        </div>
                        <button type="button" className="btn btn-default" onClick={() => server.release()}>
                            Finish the held uploads
                        </button>
                    </section>
                    {options?.withActions !== false && (
                        <section>
                            <h5>Actions that ran</h5>
                            <ul className="fu-log" aria-live="polite">
                                {log.length === 0 ? (
                                    <li>(none yet)</li>
                                ) : (
                                    log.map(entry => <li key={entry.id}>{entry.line}</li>)
                                )}
                            </ul>
                        </section>
                    )}
                </aside>
            )}
        </div>
    );
}
