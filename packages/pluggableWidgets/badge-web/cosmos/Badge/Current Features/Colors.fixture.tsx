import { ReactElement } from "react";
import Badge from "../../../src/Badge";
import type { TypeEnum } from "../../../typings/BadgeProps";
import { colorClasses } from "../../badgePane";
import { Hint } from "../../Demo";
import { useBadge } from "../../useBadge";

function Swatch({ type, className }: { type: TypeEnum; className: string }): ReactElement {
    const { props } = useBadge({ type, className, value: className || "no class" });
    return <Badge {...props} />;
}

function Colors({ type }: { type: TypeEnum }): ReactElement {
    return (
        <div className="badge-demo">
            <Hint>
                The widget has no colour setting. A developer puts an Atlas class in the Class property, and the badge
                and the label take its colour. In this Atlas theme label-default and label-secondary share a colour, and
                label-inverse looks like the default blue.
            </Hint>
            <dl className="badge-rows">
                {["", ...colorClasses].map(name => (
                    <div key={name || "none"} style={{ display: "contents" }}>
                        <dt>{name ? `Class: ${name}` : "No class"}</dt>
                        <dd>
                            <Swatch type={type} className={name} />
                        </dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

export default {
    Badge: () => <Colors type="badge" />,
    Label: () => <Colors type="label" />
};
