import { ReactElement } from "react";
import { Demo } from "../../Demo";

function Note({ children }: { children: string }): ReactElement {
    return (
        <div className="rating-box">
            <h4>How it works</h4>
            <p>{children}</p>
        </div>
    );
}

export default {
    "No rating yet": () => (
        <Demo>
            <Note>
                Click a star to give that score. Click the star that is already selected to clear the score to 0.
            </Note>
        </Demo>
    ),
    "A saved rating": () => (
        <Demo value={3}>
            <Note>Click another star to change the score. Click the third star again to clear it.</Note>
        </Demo>
    ),
    "A saved value above the amount": () => (
        <Demo value={8}>
            <Note>
                The attribute holds 8 but the widget has 5 stars, so it shows 5. The attribute keeps 8 until a star is
                clicked.
            </Note>
        </Demo>
    )
};
