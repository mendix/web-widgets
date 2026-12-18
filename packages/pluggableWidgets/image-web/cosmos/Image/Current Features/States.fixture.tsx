import { Demo } from "../../Demo";

export default {
    "No picture": () => (
        <Demo
            source="image"
            pictureState="empty"
            hint="The Image source is available but holds no picture: the widget draws nothing at all."
        />
    ),
    Loading: () => (
        <Demo
            source="imageUrl"
            pictureState="loading"
            hint="The Image URL is still loading and holds no address yet: the widget draws nothing."
        />
    ),
    "Unavailable, no default image": () => (
        <Demo
            source="image"
            pictureState="unavailable"
            hint="The Image source is unavailable and there is no Default image: the widget draws nothing."
        />
    ),
    "Address that does not load": () => (
        <Demo
            picture="broken"
            alt="A drawing of two mountains and a sun"
            hint="The address does not return a picture. The widget still draws the img, and the browser has nothing to show but the alternative text."
        />
    )
};
