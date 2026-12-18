import { Big } from "big.js";
import { ReactElement } from "react";
import { Demo } from "../../Demo";

const keys: Array<[string, string]> = [
    ["Tab", "Moves the focus to the lower handle, then to the upper handle"],
    ["Right arrow or Up arrow", "Moves the focused handle up by one step"],
    ["Left arrow or Down arrow", "Moves the focused handle down by one step"],
    ["Page Up", "Moves the focused handle up by two steps"],
    ["Page Down", "Moves the focused handle down by two steps"],
    ["Home", "Moves the focused handle to the minimum, or as far as the other handle allows"],
    ["End", "Moves the focused handle to the maximum, or as far as the other handle allows"]
];

export default function Keyboard(): ReactElement {
    return (
        <div>
            <table className="proto-keys">
                <thead>
                    <tr>
                        <th>Key</th>
                        <th>What the widget does</th>
                    </tr>
                </thead>
                <tbody>
                    {keys.map(([key, text]) => (
                        <tr key={key}>
                            <td>{key}</td>
                            <td>{text}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            <p>The handles never cross. Here the step is 5, so one arrow press changes the value by 5.</p>
            <Demo overrides={{ stepValue: new Big(5), noOfMarkers: 4 }} options={{ lower: 30, upper: 70 }} />
        </div>
    );
}
