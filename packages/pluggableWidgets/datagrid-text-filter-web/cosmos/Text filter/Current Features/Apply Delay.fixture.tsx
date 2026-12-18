import { ReactElement, useMemo } from "react";
import { FilterGrid, textFilter } from "../../useTextFilter";

function Delayed({ delay }: { delay: number }): ReactElement {
    const filter = useMemo(() => textFilter({ delay }), [delay]);
    return (
        <>
            <p className="proto-idea">
                <strong>Apply after: {delay} ms.</strong>{" "}
                {delay === 0
                    ? "The list narrows with every key."
                    : `The list narrows ${delay} ms after the user stops typing, so a long database list isn't asked for after every key.`}{" "}
                Type a name and watch the rows.
            </p>
            <FilterGrid key={delay} filter={filter} />
        </>
    );
}

export default {
    "No delay": () => <Delayed delay={0} />,
    "500 ms, the default": () => <Delayed delay={500} />,
    "2 seconds": () => <Delayed delay={2000} />
};
