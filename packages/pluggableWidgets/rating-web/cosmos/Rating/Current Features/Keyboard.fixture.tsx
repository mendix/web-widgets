import { ReactElement, useState } from "react";
import { Demo } from "../../Demo";

const keys = [
    [
        "Tab",
        "Moves focus to the selected star, or to the first star when none is selected, and shows a focus outline. A second Tab leaves the widget."
    ],
    ["Arrow right", "Moves focus to the next star. It does not change the score."],
    ["Arrow left", "Moves focus to the previous star. It does not change the score."],
    ["Space or Enter", "Gives the focused star's score. On the star that is already selected, it clears the score."],
    ["Any other key", "Does nothing."]
];

function Keyboard(): ReactElement {
    const [focused, setFocused] = useState<string>();
    const read = (): void => {
        const active = document.activeElement;
        setFocused(
            active?.getAttribute("role") === "radio" ? (active.getAttribute("aria-label") ?? undefined) : undefined
        );
    };
    return (
        <div onFocus={read} onKeyUp={read} onBlur={() => setFocused(undefined)}>
            <Demo value={2}>
                <div className="rating-box">
                    <h4>Focused star</h4>
                    <p>{focused ? `Star ${focused}` : "Click the widget or press Tab to focus a star."}</p>
                </div>
                <button type="button" className="btn btn-default">
                    Next control
                </button>
            </Demo>
            <table className="rating-keys">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>What happens</th>
                    </tr>
                </thead>
                <tbody>
                    {keys.map(([key, what]) => (
                        <tr key={key}>
                            <td>{key}</td>
                            <td>{what}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default Keyboard;
