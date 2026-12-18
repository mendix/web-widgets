import { ReactElement, useEffect, useMemo, useRef } from "react";
import { FilterGrid, textFilter } from "../../useTextFilter";

function Adjustable({ adjustable, open }: { adjustable: boolean; open: boolean }): ReactElement {
    const filter = useMemo(() => textFilter({ adjustable, delay: 100 }), [adjustable]);
    const hostRef = useRef<HTMLDivElement>(null);
    // The menu is the main visual, so it starts open: the same click a person makes on the comparison button.
    useEffect(() => {
        if (!open) {
            return;
        }
        const timer = setTimeout(
            () => hostRef.current?.querySelector<HTMLButtonElement>(".filter-selector-button")?.click(),
            400
        );
        return () => clearTimeout(timer);
    }, [open]);
    return (
        <>
            <p className="proto-idea">
                <strong>Adjustable by user: {adjustable ? "Yes" : "No"}.</strong>{" "}
                {adjustable
                    ? "A button next to the text opens a menu, so the user chooses how the text is compared."
                    : "The comparison stays the one the developer chose. The user can only type the text."}
            </p>
            <div ref={hostRef}>
                <FilterGrid key={String(adjustable)} filter={filter} />
            </div>
        </>
    );
}

export default {
    "Adjustable, menu open": () => <Adjustable adjustable open />,
    "Adjustable, menu closed": () => <Adjustable adjustable open={false} />,
    "Fixed comparison": () => <Adjustable adjustable={false} open={false} />
};
