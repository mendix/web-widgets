import { Demo, Note } from "../../Demo";

export default {
    "Default label": () => (
        <Demo>
            <Note>Aria label is Signature canvas, which is the default. Aria required is false.</Note>
        </Demo>
    ),
    "Label and required": () => (
        <Demo ariaLabel="Customer signature" ariaRequired>
            <Note>Aria label is Customer signature and Aria required is true.</Note>
        </Demo>
    ),
    "Drawing needs a pointer": () => (
        <Demo>
            <Note>
                The box takes a drawing from a pointer, such as a mouse. Pressing Tab, the arrow keys, Enter or Space
                does not draw.
            </Note>
        </Demo>
    )
};
