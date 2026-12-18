import { ReactElement } from "react";
import { DatagridHost, Helper, helperProps } from "../../hosts";

const Page = ({ custom, initialSelected }: { custom?: boolean; initialSelected: number }): ReactElement => (
    <DatagridHost
        helper={<Helper props={helperProps(custom ? "custom" : "checkbox")} />}
        initialSelected={initialSelected}
    />
);

export default {
    "Check box, nothing selected": () => <Page initialSelected={0} />,
    "Check box, some selected": () => <Page initialSelected={2} />,
    "Check box, everything on the page selected": () => <Page initialSelected={4} />,
    "Custom content, some selected": () => <Page custom initialSelected={2} />
};
