import { Demo } from "../../Demo";

export default {
    Image: () => (
        <Demo
            source="image"
            picture="landscape"
            hint="Image type Image: the widget draws the picture that the Image source holds, as an img."
        />
    ),
    "Image URL": () => (
        <Demo
            source="imageUrl"
            picture="portrait"
            parent={{ width: 240 }}
            hint="Image type Image URL: the widget draws the picture at the address in Image URL."
        />
    ),
    "Default image": () => (
        <Demo
            source="image"
            pictureState="unavailable"
            defaultPicture="default"
            hint="The Image source is unavailable here, so the widget draws the Default image instead."
        />
    ),
    "Icon, glyph": () => (
        <Demo
            source="icon"
            icon="glyph"
            alt="Favorite"
            props={{ iconSize: 48 }}
            hint="Image type Icon with a glyph icon: the widget draws a span that shows the glyph, at the Icon size."
        />
    ),
    "Icon, image": () => (
        <Demo
            source="icon"
            icon="image"
            alt="Round icon with a star"
            hint="Image type Icon with an icon that is an image: the widget draws it as a picture."
        />
    )
};
