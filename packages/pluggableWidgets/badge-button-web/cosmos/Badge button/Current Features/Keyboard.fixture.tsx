import { ReactElement } from "react";
import { Demo } from "../../Demo";

function Keys(): ReactElement {
    return (
        <table className="badge-button-keys">
            <thead>
                <tr>
                    <th>Key</th>
                    <th>What happens</th>
                </tr>
            </thead>
            <tbody>
                <tr>
                    <td>Tab</td>
                    <td>Moves focus to the button</td>
                </tr>
                <tr>
                    <td>Enter</td>
                    <td>Runs the On click action once</td>
                </tr>
                <tr>
                    <td>Space</td>
                    <td>Runs the On click action once, when the key is released</td>
                </tr>
            </tbody>
        </table>
    );
}

export default {
    "Enter and Space": () => (
        <div className="badge-button-demo">
            <Keys />
            <Demo label="Messages" value="3" action="runs" showLog />
        </div>
    )
};
