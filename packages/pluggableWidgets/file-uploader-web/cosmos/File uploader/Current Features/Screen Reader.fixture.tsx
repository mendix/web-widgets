import { Demo } from "../../Demo";

export default {
    "After an upload": () => (
        <Demo
            showAnnouncement
            autoAdd={["pdf"]}
            hint="The widget keeps a hidden status region that a screen reader reads out. It says what happened to the file."
        />
    ),
    "After a removal": () => (
        <Demo
            showAnnouncement
            options={{ existing: [{ name: "annual-report.pdf", size: 482_000, mimeType: "application/pdf" }] }}
            hint="Remove the file with its button to hear the removal message. It is not shown in the list."
        />
    ),
    "When the limit is reached": () => (
        <Demo
            showAnnouncement
            options={{ maxFilesPerUpload: 2, serverMode: "hold" }}
            autoAdd={["photos"]}
            hint="Three photos are chosen at once but only two are allowed. The third is refused, and the limit message is announced. The uploads are held here so that later messages don't replace it."
        />
    )
};
