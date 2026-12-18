import { Demo } from "../../Demo";

const files = [
    { name: "annual-report.pdf", size: 482_000, mimeType: "application/pdf" },
    { name: "budget.csv", size: 12_400, mimeType: "text/csv" },
    { name: "minutes.txt", size: 2_300, mimeType: "text/plain" }
];

const images = [
    { name: "office.png", size: 54_000, mimeType: "image/png", color: "#3a6ea5" },
    { name: "team.png", size: 61_000, mimeType: "image/png", color: "#7a5aa6" },
    { name: "launch.png", size: 48_000, mimeType: "image/png", color: "#2f8f83" }
];

export default {
    Files: () => (
        <Demo
            options={{ existing: files }}
            hint="Files that are already saved show up when the page opens. Each one has a download button and a remove button."
        />
    ),
    Images: () => (
        <Demo
            options={{ uploadMode: "images", existing: images }}
            hint="In Images mode the saved images show a thumbnail."
        />
    )
};
