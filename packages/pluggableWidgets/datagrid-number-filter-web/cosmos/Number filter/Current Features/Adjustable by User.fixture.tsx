import { ReactElement } from "react";
import { defaultSettings, type FilterSettings, SalaryGrid } from "../../numberFilter";

function Adjustable({ settings, hint }: { settings: FilterSettings; hint: string }): ReactElement {
    return (
        <>
            <p className="proto-idea">{hint}</p>
            <SalaryGrid settings={settings} />
        </>
    );
}

const adjustable: FilterSettings = { ...defaultSettings, defaultFilter: "greaterEqual", adjustable: true };
const fixed: FilterSettings = { ...defaultSettings, defaultFilter: "greaterEqual", adjustable: false };

export default {
    "Adjustable by the user": () => (
        <Adjustable
            settings={adjustable}
            hint="The person can change the comparison with the button before the input."
        />
    ),
    "Fixed comparison": () => (
        <Adjustable
            settings={fixed}
            hint="The comparison is set by the developer (greater than or equal), and there is no button to change it."
        />
    )
};
