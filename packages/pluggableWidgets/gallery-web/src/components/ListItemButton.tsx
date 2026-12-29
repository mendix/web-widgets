import classNames from "classnames";
import { JSX, ReactElement } from "react";

export function ListItemButton(props: Omit<JSX.IntrinsicElements["div"], "ref">): ReactElement {
    return <div {...props} className={classNames("widget-gallery-item-button", props.className)} role="button" />;
}
