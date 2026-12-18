import { ReactElement } from "react";
import { Demo } from "../../Demo";

const keys: Array<[string, string, string]> = [
    [
        "Enter or Space",
        "Opens the menu and moves the focus to the first item",
        "Runs the item, closes the menu and returns the focus to the button"
    ],
    [
        "Arrow down",
        "Opens the menu and moves the focus to the first item",
        "Moves to the next item. After the last item it goes back to the first. Dividers are skipped"
    ],
    [
        "Arrow up",
        "Opens the menu and moves the focus to the last item",
        "Moves to the previous item. Before the first item it goes to the last"
    ],
    ["Home or End", "Nothing", "Moves to the first or the last item"],
    ["Escape", "Closes the menu if it is open", "Closes the menu and returns the focus to the button"],
    ["Shift and Tab", "Nothing", "Closes the menu and returns the focus to the button"]
];

function KeyTable(): ReactElement {
    return (
        <table className="popupmenu-keys">
            <thead>
                <tr>
                    <th>Key</th>
                    <th>On the button</th>
                    <th>Inside the menu</th>
                </tr>
            </thead>
            <tbody>
                {keys.map(([key, onButton, inMenu]) => (
                    <tr key={key}>
                        <td>{key}</td>
                        <td>{onButton}</td>
                        <td>{inMenu}</td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

export default {
    "Click to open": () => (
        <Demo
            open={false}
            readout
            options={{ trigger: "onclick" }}
            hint="Press Tab until the button has focus, then try the keys in the table."
        >
            <KeyTable />
        </Demo>
    )
};
