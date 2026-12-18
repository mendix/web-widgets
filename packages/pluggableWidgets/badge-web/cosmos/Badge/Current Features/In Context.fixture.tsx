import { ReactElement } from "react";
import Badge from "../../../src/Badge";
import type { TypeEnum } from "../../../typings/BadgeProps";
import { Hint } from "../../Demo";
import { useBadge } from "../../useBadge";

function Inline({
    value,
    className,
    type = "badge"
}: {
    value: string;
    className: string;
    type?: TypeEnum;
}): ReactElement {
    const { props } = useBadge({ type, value, className });
    return <Badge {...props} />;
}

export default {
    "Next to a heading": () => (
        <div className="badge-demo badge-context">
            <Hint>The widget is inline, so it sits next to the text around it.</Hint>
            <h3>
                Inbox <Inline value="3" className="label-primary" />
            </h3>
            <h3>
                Quarterly report <Inline value="Draft" className="label-warning" type="label" />
            </h3>
        </div>
    ),
    "In a list": () => (
        <div className="badge-demo badge-context">
            <Hint>One badge or label per row shows the status of that row.</Hint>
            <ul>
                <li>
                    Invoice 1042 <Inline value="Paid" className="label-success" type="label" />
                </li>
                <li>
                    Invoice 1043 <Inline value="Overdue" className="label-danger" type="label" />
                </li>
                <li>
                    Invoice 1044 <Inline value="Sent" className="label-info" type="label" />
                </li>
            </ul>
        </div>
    ),
    "In a sentence": () => (
        <div className="badge-demo badge-context">
            <Hint>The text of the sentence keeps its own size and the badge sits on its line.</Hint>
            <p>
                You have <Inline value="5" className="label-danger" /> tasks that are due this week.
            </p>
        </div>
    )
};
