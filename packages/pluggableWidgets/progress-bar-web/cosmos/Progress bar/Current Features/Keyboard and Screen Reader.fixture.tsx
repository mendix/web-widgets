import { ReactElement } from "react";
import { Demo } from "../../Demo";

const facts: Array<[string, string]> = [
    ["Role", "None. The bar is plain divs, not a progressbar."],
    ["ARIA values", "None. No current, minimum or maximum value is given to a screen reader."],
    ["Keyboard focus", "None. Tab skips the bar, and Enter and Space do nothing, even with an On click action."],
    ["Text label", "A label that is text is also set as the bar's title, for example 45%."]
];

export default function KeyboardAndScreenReader(): ReactElement {
    return (
        <Demo
            showLog
            action="run"
            showLabel
            labelType="percentage"
            values={{ current: 45, min: 0, max: 100 }}
            hint="What the widget gives to the keyboard and to a screen reader, checked on the markup it renders. Press Tab and then Enter or Space: the bar is never reached, so only a mouse click runs the action."
        >
            <table className="progress-facts">
                <tbody>
                    {facts.map(([name, text]) => (
                        <tr key={name}>
                            <th scope="row">{name}</th>
                            <td>{text}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </Demo>
    );
}
