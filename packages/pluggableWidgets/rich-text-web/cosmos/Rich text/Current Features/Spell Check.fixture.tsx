import { shortNote } from "../../content";
import { Demo } from "../../Demo";

const misspelled = "<p>Pleese send the invoise to the finanse team.</p>";

export default {
    Off: () => <Demo html={misspelled} overrides={{ spellCheck: false }} />,
    On: () => <Demo html={misspelled} overrides={{ spellCheck: true }} />,
    "On, correct text": () => <Demo html={shortNote} overrides={{ spellCheck: true }} />
};
