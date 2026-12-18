import { Demo } from "../../Demo";

export default {
    "Full image": () => (
        <Demo
            props={{ displayAs: "fullImage" }}
            hint="Show Full image: the widget draws the picture at the address it was given."
        />
    ),
    Thumbnail: () => (
        <Demo
            props={{ displayAs: "thumbnail" }}
            hint="Show Thumbnail: the widget gives the picture the Atlas thumbnail frame and adds thumb=true to the address. The address here is a plain file, so the picture itself does not get smaller."
        />
    )
};
