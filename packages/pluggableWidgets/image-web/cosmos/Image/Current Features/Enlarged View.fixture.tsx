import { Demo } from "../../Demo";

const closing = "Press Escape, click the close button, or click outside the picture to close it.";

export default {
    "Enlarged picture": () => (
        <Demo
            openOnLoad
            picture="portrait"
            onClickType="enlarge"
            hint={`The enlarged view is open, as it is after a click on the picture. It shows the picture at its own size, and scales it down only when it does not fit the window. ${closing}`}
        />
    ),
    "Large picture, scaled to fit": () => (
        <Demo
            openOnLoad
            picture="large"
            onClickType="enlarge"
            hint="This picture is 1600 pixels wide, larger than the window, so the enlarged view scales it down to fit."
        />
    ),
    "Small picture, enlarged": () => (
        <Demo
            openOnLoad
            picture="small"
            onClickType="enlarge"
            props={{ widthUnit: "pixels", width: 300, responsive: false }}
            hint="This picture is 120 pixels wide but shown 300 pixels wide on the page. The enlarged view is never smaller than the picture on the page."
        />
    ),
    "Closed, click to open": () => (
        <Demo onClickType="enlarge" hint={`The enlarged view is closed. Click the picture to open it. ${closing}`} />
    ),
    "Icon, enlarged": () => (
        <Demo
            openOnLoad
            source="icon"
            icon="glyph"
            onClickType="enlarge"
            props={{ iconSize: 48 }}
            hint="An icon can be enlarged too. The enlarged view shows the icon."
        />
    )
};
