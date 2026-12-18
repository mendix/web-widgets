import { ReactElement, useEffect, useRef } from "react";
import { Demo } from "../../Demo";

/** Moves the pointer over the fourth star the way the browser does, so the preview is visible without a mouse. */
function Hovering({ animation }: { animation: boolean }): ReactElement {
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        ref.current?.querySelectorAll(".rating-item")[3]?.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    }, []);
    return (
        <div ref={ref}>
            <Demo value={2} animation={animation} />
        </div>
    );
}

export default {
    "Animation on, move the pointer over the stars": () => <Demo value={2} animation />,
    "Animation off, move the pointer over the stars": () => <Demo value={2} animation={false} />,
    "Animation on, the pointer is over the fourth star": () => <Hovering animation />,
    "Animation off, the pointer is over the fourth star": () => <Hovering animation={false} />
};
