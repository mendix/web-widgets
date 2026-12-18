import { ReactElement } from "react";
import { defaultSettings, type FilterSettings, SalaryGrid } from "../../numberFilter";

function DefaultValue({ settings, hint }: { settings: FilterSettings; hint: string }): ReactElement {
    return (
        <>
            <p className="proto-idea">{hint}</p>
            <SalaryGrid settings={settings} />
        </>
    );
}

const none: FilterSettings = { ...defaultSettings, defaultFilter: "greaterEqual" };
const atLeast: FilterSettings = { ...defaultSettings, defaultFilter: "greaterEqual", defaultValue: "60000" };
const exactly: FilterSettings = { ...defaultSettings, defaultFilter: "equal", defaultValue: "50500" };

export default {
    "No default value": () => (
        <DefaultValue settings={none} hint="The filter starts empty, so the grid shows every row." />
    ),
    "Default value, at least": () => (
        <DefaultValue
            settings={atLeast}
            hint="The developer set a default value of 60000 with Greater than or equal, so the grid starts filtered."
        />
    ),
    "Default value, equal": () => (
        <DefaultValue
            settings={exactly}
            hint="A default value of 50500 with Equal shows the rows with exactly that salary."
        />
    )
};
