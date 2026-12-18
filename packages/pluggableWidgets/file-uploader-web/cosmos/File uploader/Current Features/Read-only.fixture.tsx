import { Demo } from "../../Demo";

const files = [
    { name: "annual-report.pdf", size: 482_000, mimeType: "application/pdf" },
    { name: "budget.csv", size: 12_400, mimeType: "text/csv" }
];

export default {
    Files: () => (
        <Demo
            options={{ readOnlyMode: true, existing: files }}
            hint="In read-only mode there is no dropzone and files can't be removed. They can still be downloaded."
        />
    ),
    Images: () => (
        <Demo
            options={{
                readOnlyMode: true,
                uploadMode: "images",
                existing: [
                    { name: "office.png", size: 54_000, mimeType: "image/png", color: "#3a6ea5" },
                    { name: "team.png", size: 61_000, mimeType: "image/png", color: "#7a5aa6" }
                ]
            }}
            hint="Read-only images show their thumbnails."
        />
    )
};
