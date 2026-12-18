import { Demo, SampleContent } from "../../Demo";

export default {
    "Content on a background": () => (
        <Demo
            background
            content={<SampleContent />}
            parent={{ width: 420 }}
            props={{ heightUnit: "pixels", height: 200 }}
            hint="With Background image on, the picture is the background of a box, and the widgets a developer places in it show on top."
        />
    ),
    "Clickable background": () => (
        <Demo
            showLog
            background
            content={<SampleContent />}
            onClickType="action"
            action="run"
            parent={{ width: 420 }}
            props={{ heightUnit: "pixels", height: 200 }}
            hint="A click on the background runs the On click action."
        />
    ),
    "Enlarge does not apply": () => (
        <Demo
            showLog
            background
            content={<SampleContent />}
            onClickType="enlarge"
            parent={{ width: 420 }}
            props={{ heightUnit: "pixels", height: 200 }}
            hint="The enlarged view does not apply to a background image. Clicking it does not open it."
        />
    )
};
