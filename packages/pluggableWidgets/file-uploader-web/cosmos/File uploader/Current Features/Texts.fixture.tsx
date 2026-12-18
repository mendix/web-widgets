import { Demo } from "../../Demo";
import { dutchTexts } from "../../useFileUploader";

export default {
    English: () => (
        <Demo
            autoAdd={["pdf"]}
            options={{ formats: "pdf" }}
            hint="Every message and button label is a text the developer can change. These are the English defaults."
        />
    ),
    Dutch: () => (
        <Demo
            autoAdd={["pdf"]}
            options={{
                texts: dutchTexts,
                existing: [{ name: "jaarverslag.pdf", size: 482_000, mimeType: "application/pdf" }]
            }}
            hint="The widget ships with Dutch texts as well."
        />
    ),
    "Your own words": () => (
        <Demo
            autoAdd={["pdf"]}
            options={{
                formats: "pdf",
                texts: {
                    dropzoneIdleMessage: "Drop your contract here",
                    uploadSuccessMessage: "Got it, thank you!",
                    uploadFailureInvalidFileFormatMessage: "Only PDFs, please (###)."
                }
            }}
            hint="Any text can be replaced. Here the drop message, the success message and the refusal message are different. Add a text file with the button to see the refusal message."
        />
    )
};
