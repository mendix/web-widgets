import { ReactElement } from "react";
import { defaultSettings, type FilterSettings, SalaryGrid } from "../../numberFilter";

function Delay({ settings, hint }: { settings: FilterSettings; hint: string }): ReactElement {
    return (
        <>
            <p className="proto-idea">{hint}</p>
            <SalaryGrid settings={settings} />
        </>
    );
}

const delay = (ms: number): FilterSettings => ({ ...defaultSettings, defaultFilter: "greaterEqual", delay: ms });
const none = delay(0);
const standard = delay(500);
const slow = delay(2000);

export default {
    "No delay": () => <Delay settings={none} hint="Type a number: the grid filters as soon as you type." />,
    "500 ms, the default": () => (
        <Delay
            settings={standard}
            hint="Type a number: the grid waits half a second after the last key before it filters."
        />
    ),
    "2 seconds": () => (
        <Delay
            settings={slow}
            hint="Type a number: the grid waits two seconds after the last key. Typing again restarts the wait."
        />
    )
};
