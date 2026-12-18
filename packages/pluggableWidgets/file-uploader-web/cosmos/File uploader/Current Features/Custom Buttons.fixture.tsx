import { Demo } from "../../Demo";

const files = [
    { name: "annual-report.pdf", size: 482_000, mimeType: "application/pdf" },
    { name: "budget.csv", size: 12_400, mimeType: "text/csv" }
];

export default {
    "Two buttons": () => (
        <Demo
            options={{ customButtons: true, existing: files }}
            hint="The developer can replace the download and remove buttons with their own buttons, each running an action for the file. “Open details” is also the default action, so it runs when you click the entry itself."
        />
    )
};
