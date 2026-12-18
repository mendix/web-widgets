import { ReactElement } from "react";
import { SortDemo } from "../../SortDemo";

const keys: Array<[where: string, key: string, result: string]> = [
    ["Attribute field", "Enter or Space", "Opens the list, or closes it when it is open"],
    ["List", "Tab, Shift+Tab", "Moves through the items. Every item can take focus"],
    ["List item", "Enter or Space", "Chooses the item and closes the list"],
    ["List item", "Escape", "Closes the list and puts focus back on the attribute field"],
    ["Last list item", "Tab", "Closes the list and moves focus to the direction button"],
    ["First list item", "Shift+Tab", "Closes the list and puts focus back on the attribute field"]
];

export default function Keyboard(): ReactElement {
    return (
        <SortDemo
            below={
                <table className="proto-sort-keys">
                    <caption>Keys the widget handles</caption>
                    <thead>
                        <tr>
                            <th>Where</th>
                            <th>Key</th>
                            <th>What happens</th>
                        </tr>
                    </thead>
                    <tbody>
                        {keys.map(([where, key, result]) => (
                            <tr key={`${where}${key}`}>
                                <td>{where}</td>
                                <td>{key}</td>
                                <td>{result}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            }
        />
    );
}
