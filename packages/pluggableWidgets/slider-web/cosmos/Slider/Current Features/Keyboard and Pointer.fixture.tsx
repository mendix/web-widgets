import { ReactElement } from "react";
import { Demo } from "../../useSlider";

const keys: Array<[string, string]> = [
    ["Tab", "Moves focus to the handle (not when the value is read-only)"],
    ["Arrow right, Arrow up", "Adds one step"],
    ["Arrow left, Arrow down", "Subtracts one step"],
    ["Page up", "Adds two steps"],
    ["Page down", "Subtracts two steps"],
    ["Home", "Goes to the minimum"],
    ["End", "Goes to the maximum"]
];

export default function KeyboardAndPointer(): ReactElement {
    return (
        <>
            <table className="proto-slider-keys">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>What it does</th>
                    </tr>
                </thead>
                <tbody>
                    {keys.map(([key, effect]) => (
                        <tr key={key}>
                            <td>
                                <kbd>{key}</kbd>
                            </td>
                            <td>{effect}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <Demo
                hint="Drag the handle with the pointer, click the track to jump to the nearest step, or focus the handle and use the keys."
                overrides={{ tooltipAlwaysVisible: true }}
            />
        </>
    );
}
