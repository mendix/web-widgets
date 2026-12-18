import { KeyboardEvent, ReactElement, useState } from "react";
import { Demo } from "../../Demo";

interface Pressed {
    key: string;
    cancelled: boolean;
}

const keys = [
    ["Tab", "Moves focus to the switch and shows a focus outline."],
    ["Space", "Turns the switch on or off."],
    ["Enter", "Does nothing."],
    ["Tab, with the switch focused", "Known issue: the focus stays on the switch. The widget cancels every key press."]
];

function Keyboard(): ReactElement {
    const [pressed, setPressed] = useState<Pressed>();
    // The widget handles the key first, so by the time it bubbles here the widget has cancelled it or not.
    const onKeyDown = (event: KeyboardEvent): void =>
        setPressed({ key: event.key === " " ? "Space" : event.key, cancelled: event.defaultPrevented });
    return (
        <div onKeyDown={onKeyDown}>
            <Demo label="Notifications">
                {() => (
                    <>
                        <div className="switch-box">
                            <h4>Last key pressed on the switch</h4>
                            <p>
                                {pressed
                                    ? `${pressed.key}, ${pressed.cancelled ? "the widget cancelled the browser's action" : "the browser acted as usual"}`
                                    : "Click the switch, then press a key."}
                            </p>
                        </div>
                        <button type="button" className="btn btn-default">
                            Next control
                        </button>
                    </>
                )}
            </Demo>
            <table className="switch-keys">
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
