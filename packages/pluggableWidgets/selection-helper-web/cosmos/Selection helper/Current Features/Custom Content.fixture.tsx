import { ReactElement } from "react";
import { GalleryHost, Helper, helperProps } from "../../hosts";

const Page = ({ initialSelected }: { initialSelected: number }): ReactElement => (
    <GalleryHost helper={<Helper props={helperProps("custom")} />} initialSelected={initialSelected} />
);

export default {
    "Nothing selected": () => <Page initialSelected={0} />,
    "Some selected": () => <Page initialSelected={2} />,
    "Everything on the page selected": () => <Page initialSelected={4} />
};
