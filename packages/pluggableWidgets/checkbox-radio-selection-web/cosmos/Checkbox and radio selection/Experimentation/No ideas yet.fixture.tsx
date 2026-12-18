import { ReactElement } from "react";

export default function NoIdeasYet(): ReactElement {
    return (
        <div className="proto-about" style={{ maxWidth: 720 }}>
            <h3>No ideas for Checkbox and radio selection yet</h3>
            <p>
                This is where design ideas for the widget go: new features, or improvements to the ones it has. Each
                idea is a prototype to discuss with developers, not behavior that exists.
            </p>
            <p>To add one, create a folder next to this page for the feature, and a page per idea inside it:</p>
            <pre>{`cosmos/Checkbox and radio selection/Experimentation/<Feature name>/Idea 01.fixture.tsx`}</pre>
            <p>
                Build the idea on the real widget, as the Gallery ideas do, and add a Proposal tab to the Studio Pro
                properties for the settings a developer would get. Delete this page when the first idea is in.
            </p>
        </div>
    );
}
