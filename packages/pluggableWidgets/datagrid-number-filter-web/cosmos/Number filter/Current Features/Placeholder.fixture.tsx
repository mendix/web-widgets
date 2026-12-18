import { ReactElement } from "react";
import { defaultSettings, type FilterSettings, SalaryGrid } from "../../numberFilter";

function Placeholder({ settings, hint }: { settings: FilterSettings; hint: string }): ReactElement {
    return (
        <>
            <p className="proto-idea">{hint}</p>
            <SalaryGrid settings={settings} />
        </>
    );
}

const none: FilterSettings = { ...defaultSettings, defaultFilter: "greaterEqual" };
const custom: FilterSettings = { ...defaultSettings, defaultFilter: "greaterEqual", placeholder: "Minimum salary" };

export default {
    "No placeholder": () => (
        <Placeholder settings={none} hint="The input is empty and gives no hint of what to type." />
    ),
    "With placeholder": () => (
        <Placeholder
            settings={custom}
            hint="The placeholder text tells a person what the input is for before they type."
        />
    )
};
