import { ReactElement } from "react";
import { Demo } from "../../Demo";

function Keys(): ReactElement {
    return (
        <div className="badge-box">
            <h4>Keys on a badge that has an action</h4>
            <table className="badge-keys">
                <tbody>
                    <tr>
                        <th scope="row">Tab</th>
                        <td>Moves the focus to the badge</td>
                    </tr>
                    <tr>
                        <th scope="row">Enter</th>
                        <td>Runs the action</td>
                    </tr>
                    <tr>
                        <th scope="row">Space</th>
                        <td>Runs the action</td>
                    </tr>
                </tbody>
            </table>
        </div>
    );
}

export default {
    "With an action": () => (
        <Demo
            showLog
            action="run"
            value="3 new"
            className="label-primary"
            hint="Press Tab to reach the badge, then Enter or Space."
        >
            <Keys />
        </Demo>
    ),
    "Without an action": () => (
        <Demo
            showLog
            value="3 new"
            className="label-primary"
            hint="Without an action, the badge is not a tab stop and no key does anything."
        />
    ),
    "Tab index 5": () => (
        <Demo
            showLog
            action="run"
            tabIndex={5}
            value="3 new"
            className="label-primary"
            hint="The Tab index of the widget sets the tab stop of the badge when it has an action."
        />
    )
};
