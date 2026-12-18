import { ReactElement } from "react";
import { BadgeButton } from "../../../src/BadgeButton";
import { Demo } from "../../Demo";
import { useBadgeButton } from "../../useBadgeButton";

function Row({ label, className, value }: { label: string; className: string; value: string }): ReactElement {
    const { props } = useBadgeButton({ label, value, className });
    return <BadgeButton {...props} />;
}

export default {
    "No class": () => <Demo label="Inbox" value="12" note="Without a class the widget gives the button btn-primary." />,
    Secondary: () => <Demo label="Inbox" value="12" className="btn-secondary" />,
    Success: () => <Demo label="Inbox" value="12" className="btn-success" />,
    Warning: () => <Demo label="Inbox" value="12" className="btn-warning" />,
    Danger: () => <Demo label="Inbox" value="12" className="btn-danger" />,
    "In a row": () => (
        <div className="badge-button-row">
            <Row label="Inbox" value="12" className="" />
            <Row label="Drafts" value="3" className="btn-secondary" />
            <Row label="Sent" value="48" className="btn-success" />
            <Row label="Spam" value="7" className="btn-warning" />
            <Row label="Trash" value="2" className="btn-danger" />
        </div>
    )
};
