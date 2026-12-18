import pdfjsWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import archive from "./samples/archive.zip?url";
import brokenPdf from "./samples/broken.pdf?url";
import contacts from "./samples/contacts.csv?url";
import gradient from "./samples/gradient.png?url";
import handbook from "./samples/handbook.pdf?url";
import notes from "./samples/notes.txt?url";
import report from "./samples/report.docx?url";
import settings from "./samples/settings.json?url";
import traffic from "./samples/traffic.xlsx?url";

export interface Sample {
    name: string;
    uri: string;
}

// A Mendix app gives the widget an absolute address, and the widget builds a URL from it to download the file.
const absolute = (path: string): string => new URL(path, window.location.href).href;

export const samples = {
    pdf: { name: "handbook.pdf", uri: absolute(handbook) },
    docx: { name: "report.docx", uri: absolute(report) },
    xlsx: { name: "traffic.xlsx", uri: absolute(traffic) },
    txt: { name: "notes.txt", uri: absolute(notes) },
    csv: { name: "contacts.csv", uri: absolute(contacts) },
    json: { name: "settings.json", uri: absolute(settings) },
    png: { name: "gradient.png", uri: absolute(gradient) },
    brokenPdf: { name: "broken.pdf", uri: absolute(brokenPdf) },
    archive: { name: "archive.zip", uri: absolute(archive) },
    missing: { name: "missing.pdf", uri: absolute("/cosmos-samples/does-not-exist.pdf") }
} satisfies Record<string, Sample>;

export type SampleKey = keyof typeof samples;

export const documentKinds: Array<[SampleKey, string]> = [
    ["pdf", "PDF (handbook.pdf)"],
    ["docx", "Word (report.docx)"],
    ["xlsx", "Excel (traffic.xlsx)"],
    ["txt", "Text (notes.txt)"],
    ["csv", "CSV (contacts.csv)"],
    ["json", "JSON (settings.json)"],
    ["png", "Image (gradient.png)"]
];

export const pdfjsWorkerUrl = absolute(pdfjsWorker);
