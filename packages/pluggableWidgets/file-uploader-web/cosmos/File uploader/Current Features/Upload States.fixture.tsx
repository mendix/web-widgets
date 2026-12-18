import { Demo } from "../../Demo";

export default {
    "Waiting for the server": () => (
        <Demo
            options={{ serverMode: "hold" }}
            autoAdd={["pdf"]}
            hint="While the file is on its way, the entry shows a moving bar. Use “Finish the held uploads” to let the server answer."
        />
    ),
    "Waiting in line": () => (
        <Demo
            options={{ serverMode: "hold", maxFilesPerBatch: 1 }}
            autoAdd={["photos"]}
            hint="With one upload at a time, the first file uploads and the others wait. Finishing the first one lets the next start."
        />
    ),
    Uploaded: () => (
        <Demo
            autoAdd={["pdf", "text"]}
            hint="Each file is created as an object, its content is stored, and the entry shows that it was uploaded. The action list shows the “On upload success” action."
        />
    ),
    "Upload failed": () => (
        <Demo
            options={{ serverMode: "fail" }}
            autoAdd={["pdf"]}
            hint="When the server refuses the file, the entry shows the error message and the “On upload failure” action runs. The module's default action for this is a delete action, so here it removes the object that was created for the file."
        />
    )
};
