import { Demo } from "../../Demo";

export default {
    Loading: () => (
        <Demo hint="While the image attribute is loading, the widget shows an empty busy area." status="loading" />
    ),
    "No image": () => (
        <Demo hint="The attribute has no picture, so the widget says there is nothing to crop." status="empty" />
    ),
    "No image, own text": () => (
        <Demo
            hint="The developer sets the text of the empty state."
            status="empty"
            overrides={{ noImageCaption: "Upload a photo first, then crop it here." }}
        />
    ),
    "Read-only": () => (
        <Demo hint="A read-only attribute can be looked at, but nothing is saved when the box moves." readOnly />
    )
};
