import { ReactElement } from "react";
import { GalleryHost, Helper, helperProps } from "../../hosts";

export default {
    "In a Gallery with multiple selection": (): ReactElement => (
        <GalleryHost helper={<Helper props={helperProps()} />} initialSelected={1} />
    ),
    "In a Gallery without multiple selection": (): ReactElement => (
        <GalleryHost helper={<Helper props={helperProps()} />} multi={false} />
    ),
    "Outside a Gallery or Data grid 2": (): ReactElement => <Helper props={helperProps()} />
};
