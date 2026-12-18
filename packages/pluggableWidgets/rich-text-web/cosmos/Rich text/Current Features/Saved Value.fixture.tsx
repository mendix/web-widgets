import { Demo } from "../../Demo";

const colored = '<p>A <span style="color: rgb(230, 0, 0);">red</span> word and a <mark>highlight</mark>.</p>';

export default {
    "Styles inside the HTML": () => <Demo showSaved html={colored} overrides={{ styleDataFormat: "inline" }} />,
    "Styles as CSS classes": () => <Demo showSaved html={colored} overrides={{ styleDataFormat: "class" }} />
};
