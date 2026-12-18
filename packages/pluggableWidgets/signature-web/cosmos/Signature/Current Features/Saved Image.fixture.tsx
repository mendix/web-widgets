import { Demo, Note } from "../../Demo";

export default {
    "Automatic file name": () => (
        <Demo>
            <Note>File name is empty, so the widget names the PNG signature_ and the date and time.</Note>
        </Demo>
    ),
    "Custom file name": () => (
        <Demo fileName="customer-signature">
            <Note>File name is customer-signature, and the widget adds .png.</Note>
        </Demo>
    ),
    "Has signature attribute": () => (
        <Demo showHasSignature>
            <Note>The Boolean attribute becomes true after a stroke. Setting it to false clears the drawing.</Note>
        </Demo>
    )
};
