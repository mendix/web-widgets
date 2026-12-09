import { Big } from "big.js";
import type { ObjectItem } from "mendix";
import { ReactElement, useEffect, useMemo, useState } from "react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { Locator, page, userEvent } from "vitest/browser";
import { render, RenderResult } from "vitest-browser-react";
import { actionValue, dynamic, ListValueBuilder, obj } from "@mendix/widget-plugin-test-utils";
import { FileUploader } from "../src/FileUploader";
import { fetchMxObject, removeObject, saveFile } from "../src/utils/mx-data";
import type { FileUploaderContainerProps } from "../typings/FileUploaderProps";

// The Mendix client API (mx.data) behind the widget, mocked at the same module as in the unit tests.
vi.mock("../src/utils/mx-data", () => ({
    saveFile: vi.fn(),
    fetchMxObject: vi.fn(),
    removeObject: vi.fn(),
    fetchDocumentUrl: vi.fn(),
    fetchImageThumbnail: vi.fn(),
    fileHasContents: vi.fn(() => false)
}));

const MiB = 1024 * 1024;

function fileUploaderProps(overrides: Partial<FileUploaderContainerProps> = {}): FileUploaderContainerProps {
    return {
        name: "fileUploader1",
        class: "",
        uploadMode: "files",
        associatedFiles: new ListValueBuilder().withItems([]).build(),
        associatedImages: new ListValueBuilder().withItems([]).build(),
        readOnlyMode: false,
        createFileAction: actionValue(),
        createImageAction: actionValue(),
        allowedFileFormats: [],
        maxFilesPerUpload: dynamic.available(new Big(0)),
        maxFilesPerBatch: dynamic.available(new Big(0)),
        maxFileSize: 25,
        objectCreationTimeout: 10,
        dropzoneIdleMessage: dynamic.available("Drag and drop files here"),
        dropzoneAcceptedMessage: dynamic.available("All files can be uploaded."),
        dropzoneRejectedMessage: dynamic.available("Some files may not be uploadable."),
        uploadInProgressMessage: dynamic.available("Uploading..."),
        uploadQueuedMessage: dynamic.available("Waiting..."),
        uploadSuccessMessage: dynamic.available("Uploaded successfully."),
        uploadFailureGenericMessage: dynamic.available("An error occurred during uploading."),
        uploadFailureInvalidFileFormatMessage: dynamic.available("Only ### files are allowed."),
        uploadFailureFileIsTooBigMessage: dynamic.available("Files can be at most ### MB."),
        uploadFailureTooManyFilesMessage: dynamic.available("Too many files added."),
        uploadLimitReachedMessage: dynamic.available("Maximum file count of ### reached."),
        unavailableCreateActionMessage: dynamic.available("Can't upload files at this time."),
        downloadButtonTextMessage: dynamic.available("Download this file"),
        removeButtonTextMessage: dynamic.available("Remove this file"),
        retryButtonTextMessage: dynamic.available("Retry upload"),
        removeSuccessMessage: dynamic.available("Removed successfully."),
        removeErrorMessage: dynamic.available("An error occurred while removing this file."),
        enableCustomButtons: false,
        customButtons: [],
        ...overrides
    };
}

// Plays the runtime's part: the create action adds an empty file object to the data source,
// saving stores the file's content in it, and removing deletes it.
function WithRuntime({ props }: { props: FileUploaderContainerProps }): ReactElement {
    const [items, setItems] = useState<ObjectItem[]>([]);
    const createFileAction = useMemo(
        () => ({ ...actionValue(), execute: vi.fn(() => setItems(current => [...current, obj()])) }),
        []
    );
    const associatedFiles = useMemo(() => new ListValueBuilder().withItems(items).build(), [items]);
    useEffect(() => {
        vi.mocked(removeObject).mockImplementation(async item => setItems(current => current.filter(i => i !== item)));
    }, []);
    return <FileUploader {...props} createFileAction={createFileAction} associatedFiles={associatedFiles} />;
}

// Let a test hold the upload of file contents open, to see the widget while it is in progress.
let holdUploads: () => void;
let finishUploads: () => void;

beforeEach(() => {
    const saved = new Map<string, File>();
    let uploadsFinished = Promise.resolve();
    finishUploads = () => {};
    vi.mocked(saveFile).mockImplementation(async (item, file) => {
        saved.set(item.id, file);
        await uploadsFinished;
    });
    vi.mocked(fetchMxObject).mockImplementation(async item => {
        const file = saved.get(item.id)!;
        const attributes: Record<string, string | Big> = { Name: file.name, Size: new Big(file.size) };
        return {
            getGuid: () => item.id,
            getEntity: () => "System.FileDocument",
            get: n => attributes[n],
            get2: n => attributes[n]
        };
    });
    holdUploads = () => {
        uploadsFinished = new Promise(resolve => (finishUploads = resolve));
    };
});

async function renderFileUploader(props: FileUploaderContainerProps): Promise<RenderResult> {
    const screen = await render(
        <div style={{ width: 400, padding: 20 }}>
            <button>Before</button>
            <WithRuntime props={props} />
        </div>
    );
    await expect.element(screen.getByText("Drag and drop files here")).toBeVisible();
    return screen;
}

function dropzone(screen: RenderResult): HTMLElement {
    return screen.container.querySelector<HTMLElement>(".dropzone")!;
}

// Playwright can't drag files from the OS, so the test sends the drag events a browser sends for
// a file drag, each with a real DataTransfer holding real File objects.
function dragOver(target: HTMLElement, files: File[]): DataTransfer {
    const dataTransfer = new DataTransfer();
    files.forEach(file => dataTransfer.items.add(file));
    for (const type of ["dragenter", "dragover"]) {
        target.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer }));
    }
    return dataTransfer;
}

function drop(target: HTMLElement, dataTransfer: DataTransfer): void {
    target.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer }));
}

// Each file in the list shows its name as a tooltip.
function entry(screen: RenderResult, fileName: string): Locator {
    return screen.getByTitle(fileName, { exact: true });
}

const pdf = (name = "report.pdf", size = 1000): File => new File(["x".repeat(size)], name, { type: "application/pdf" });

describe("FileUploader", () => {
    test("highlights the drop zone while files are dragged over it and uploads the dropped files", async () => {
        holdUploads();
        const screen = await renderFileUploader(fileUploaderProps());
        expect(getComputedStyle(dropzone(screen)).borderTopStyle).toBe("dashed");

        const dataTransfer = dragOver(dropzone(screen), [pdf()]);

        await expect.element(screen.getByText("All files can be uploaded.")).toBeVisible();
        expect(getComputedStyle(dropzone(screen)).borderTopStyle).toBe("solid");

        drop(dropzone(screen), dataTransfer);

        await expect.element(entry(screen, "report.pdf")).toMatchTextContent("Uploading...");
        await expect.element(screen.getByText("Drag and drop files here")).toBeVisible();
        const progress = entry(screen, "report.pdf").element().querySelector(".progress-bar")!;
        expect(progress.getBoundingClientRect().width).toBeGreaterThan(0);
        expect(progress.getBoundingClientRect().height).toBeGreaterThan(0);

        finishUploads();

        await expect.element(entry(screen, "report.pdf")).toMatchTextContent("Uploaded successfully.");
        expect(entry(screen, "report.pdf").element().querySelector(".progress-bar")).toBeNull();
    });

    test("warns while a file of another type is dragged over and lists it with the allowed formats when dropped", async () => {
        const props = fileUploaderProps({
            allowedFileFormats: [
                {
                    configMode: "simple",
                    predefinedType: "pdfFile",
                    mimeType: "",
                    extensions: "",
                    typeFormatDescription: dynamic.available("")
                }
            ]
        });
        const screen = await renderFileUploader(props);
        const notes = new File(["notes"], "notes.txt", { type: "text/plain" });
        const idleBackground = getComputedStyle(dropzone(screen)).backgroundColor;

        const dataTransfer = dragOver(dropzone(screen), [notes]);

        await expect.element(screen.getByText("Some files may not be uploadable.")).toBeVisible();
        expect(getComputedStyle(dropzone(screen)).backgroundColor).not.toBe(idleBackground);

        drop(dropzone(screen), dataTransfer);

        await expect
            .element(entry(screen, "notes.txt"))
            .toMatchTextContent("Only PDF Document (.pdf) files are allowed.");
        expect(saveFile).not.toHaveBeenCalled();
    });

    test("rejects a file chosen in the file picker that is over the maximum size, and uploads the others", async () => {
        const screen = await renderFileUploader(fileUploaderProps({ maxFileSize: 1 }));
        const input = screen.container.querySelector<HTMLInputElement>("input[type=file]")!;

        await userEvent.upload(input, [pdf("small.pdf", 1000), pdf("large.pdf", 2 * MiB)]);

        await expect.element(entry(screen, "large.pdf")).toMatchTextContent("Files can be at most 1 MB.");
        await expect.element(entry(screen, "small.pdf")).toMatchTextContent("Uploaded successfully.");
        expect(saveFile).toHaveBeenCalledTimes(1);
    });

    test("can be reached with Tab and opens the file picker on Enter", async () => {
        const screen = await renderFileUploader(fileUploaderProps());
        const input = screen.container.querySelector<HTMLInputElement>("input[type=file]")!;
        const onPickerOpened = vi.fn((event: Event) => event.preventDefault());
        input.addEventListener("click", onPickerOpened);
        const idleBorder = getComputedStyle(dropzone(screen)).borderTopColor;

        await screen.getByRole("button", { name: "Before" }).click();
        await userEvent.keyboard("{Tab}");

        await expect.element(page.elementLocator(dropzone(screen))).toHaveFocus();
        expect(getComputedStyle(dropzone(screen)).borderTopColor).not.toBe(idleBorder);

        await userEvent.keyboard("{Enter}");

        expect(onPickerOpened).toHaveBeenCalledTimes(1);
    });

    test("cuts a long file name off with an ellipsis and keeps the remove button usable", async () => {
        const screen = await renderFileUploader(fileUploaderProps());
        const name = `${"quarterly-financial-report-".repeat(6)}final.pdf`;
        const input = screen.container.querySelector<HTMLInputElement>("input[type=file]")!;
        await userEvent.upload(input, [pdf(name)]);
        await expect.element(entry(screen, name)).toMatchTextContent("Uploaded successfully.");

        const fileEntry = entry(screen, name).element();
        const nameLine = fileEntry.querySelector<HTMLElement>(".entry-details-main-name")!;
        expect(nameLine.scrollWidth).toBeGreaterThan(nameLine.clientWidth);
        expect(getComputedStyle(nameLine).textOverflow).toBe("ellipsis");
        const remove = screen.getByRole("button", { name: "Remove this file" });
        expect(nameLine.getBoundingClientRect().right).toBeLessThanOrEqual(
            remove.element().getBoundingClientRect().left
        );
        expect(remove.element().getBoundingClientRect().right).toBeLessThanOrEqual(
            fileEntry.getBoundingClientRect().right
        );

        await remove.click();

        await expect.element(entry(screen, name)).not.toBeInTheDocument();
        expect(removeObject).toHaveBeenCalledTimes(1);
    });
});
