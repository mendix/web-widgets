import { ReactElement } from "react";

export default function About(): ReactElement {
    return (
        <div className="proto-about">
            <h2>Widget catalogue</h2>
            <p>Each widget in the sidebar has the same three parts:</p>
            <ul>
                <li>
                    <strong>Overview</strong>: the widget as it works today, with its main settings in the control
                    panel.
                </li>
                <li>
                    <strong>Current Features</strong>: one page per feature that is already implemented.
                </li>
                <li>
                    <strong>Experimentation</strong>: design ideas for new features or improvements. These are
                    prototypes to discuss, not implemented behavior.
                </li>
            </ul>
        </div>
    );
}
