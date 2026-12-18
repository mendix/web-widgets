import { ReactElement } from "react";
import { Demo } from "../../Demo";

const rows = [
    ["Press the colour button", "Opens the picker, and closes it when it is open."],
    ["Click outside the picker", "Closes it."],
    ["ArrowDown, in the input box", "Opens the picker."],
    ["Escape", "Does nothing. The picker stays open."],
    ["Type in the input box", "Saves every key press and runs the On change action each time."]
];

function Keyboard(): ReactElement {
    return (
        <div>
            <Demo mode="input" open={false} showLog withAction />
            <table className="cp-keys">
                <thead>
                    <tr>
                        <th>Action</th>
                        <th>What the widget does</th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([action, result]) => (
                        <tr key={action}>
                            <td>{action}</td>
                            <td>{result}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default Keyboard;
