import { Demo, Note } from "../../Demo";

export default {
    "Runs after each stroke": () => (
        <Demo showLog>
            <Note>The action runs each time the person lifts the pen, and gets the image as a parameter.</Note>
        </Demo>
    ),
    "Does not run when read-only": () => (
        <Demo showLog readOnly>
            <Note>The image attribute is read-only, so drawing is off and the action does not run.</Note>
        </Demo>
    )
};
