import { ReactElement } from "react";
import { DropdownSort } from "../../../src/DropdownSort";
import { SortDemo, useSortProps } from "../../SortDemo";

function Outside(): ReactElement {
    return <DropdownSort {...useSortProps()} />;
}

export default {
    "Outside the Gallery": () => <Outside />,
    "Two sort widgets in one Gallery": () => <SortDemo copies={2} />
};
