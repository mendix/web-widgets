import { ReactElement } from "react";
import { Demo } from "../../Demo";

function Note({ children }: { children: string }): ReactElement {
    return (
        <div className="rating-box">
            <h4>What happens</h4>
            <p>{children}</p>
        </div>
    );
}

export default {
    Loading: () => (
        <Demo value={3} status="loading" showLog withAction>
            <Note>
                While the attribute loads the widget shows no stars selected, and a click does not change it or run the
                action.
            </Note>
        </Demo>
    ),
    Unavailable: () => (
        <Demo value={3} status="unavailable" showLog withAction>
            <Note>
                An unavailable attribute is shown as 0 and dimmed, and a click does not change the value or run the
                action.
            </Note>
        </Demo>
    )
};
