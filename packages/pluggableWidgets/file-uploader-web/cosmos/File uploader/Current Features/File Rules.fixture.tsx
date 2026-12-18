import { Demo } from "../../Demo";

export default {
    "Only PDF": () => (
        <Demo
            options={{ formats: "pdf" }}
            autoAdd={["pdf", "text"]}
            hint="Files of another type are refused before they upload, with a message that names the allowed formats."
        />
    ),
    "CSV or Excel": () => (
        <Demo
            options={{ formats: "csvExcel" }}
            autoAdd={["csv", "pdf"]}
            hint="Several formats can be allowed together. The message lists all of them."
        />
    ),
    "Own format (JSON)": () => (
        <Demo
            options={{ formats: "custom" }}
            autoAdd={["text"]}
            hint="An advanced format has its own MIME type, extensions and description, which the message shows."
        />
    ),
    "Images only": () => (
        <Demo
            options={{ uploadMode: "images" }}
            autoAdd={["photos", "pdf"]}
            hint="In Images mode only images are accepted, and the uploaded images show a thumbnail."
        />
    ),
    "Maximum size 5 MB": () => (
        <Demo
            options={{ maxFileSize: 5 }}
            autoAdd={["pdf", "video"]}
            hint="A file over the maximum size is refused with a message that names the limit. The 8 MB video is too big here."
        />
    ),
    "Maximum 3 files": () => (
        <Demo
            options={{ maxFilesPerUpload: 3 }}
            autoAdd={["photos", "pdf"]}
            hint="Files over the maximum number are refused, and the dropzone says the limit is reached."
        />
    )
};
