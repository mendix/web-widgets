import { Demo, Note } from "../../Demo";

export default {
    Empty: () => (
        <Demo>
            <Note>Ready to draw in.</Note>
        </Demo>
    ),
    "Read-only": () => (
        <Demo readOnly>
            <Note>The image attribute is read-only, so the box does not take a drawing.</Note>
        </Demo>
    ),
    "Validation message": () => (
        <Demo validation="A signature is required.">
            <Note>
                The image attribute has a validation message, which the widget shows over the box. The person can still
                draw.
            </Note>
        </Demo>
    ),
    Loading: () => (
        <Demo status="loading">
            <Note>The image attribute is still loading, and the box does not take a drawing yet.</Note>
        </Demo>
    ),
    Unavailable: () => (
        <Demo status="unavailable">
            <Note>The image attribute is not available, and the widget still takes a drawing.</Note>
        </Demo>
    )
};
