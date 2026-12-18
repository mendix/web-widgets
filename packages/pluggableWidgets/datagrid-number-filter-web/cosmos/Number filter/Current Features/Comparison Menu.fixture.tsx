import { ReactElement, RefObject, useEffect, useRef } from "react";
import { defaultSettings, SalaryGrid } from "../../numberFilter";

const settings = { ...defaultSettings, defaultFilter: "greaterEqual" } as const;

// The menu is the filter's main visual, so the page opens it by pressing the real button, as a person would.
function useOpenMenu(): RefObject<HTMLDivElement | null> {
    const hostRef = useRef<HTMLDivElement>(null);
    useEffect(() => {
        let tries = 0;
        const timer = setInterval(() => {
            const button = hostRef.current?.querySelector<HTMLButtonElement>(".filter-selector-button");
            if (button) {
                button.click();
                clearInterval(timer);
            } else if (++tries > 40) {
                clearInterval(timer);
            }
        }, 100);
        return () => clearInterval(timer);
    }, []);
    return hostRef;
}

export default function ComparisonMenu(): ReactElement {
    const hostRef = useOpenMenu();
    return (
        <div ref={hostRef}>
            <p className="proto-idea">
                <strong>The comparison menu.</strong> When the filter is adjustable, the button before the input opens a
                list of comparisons: equal, not equal, greater or smaller (with or without equal), empty and not empty.
                It is open here so you can see it. The Filter Types page shows each comparison at work.
            </p>
            <SalaryGrid settings={settings} />
        </div>
    );
}
