import { ReactElement } from "react";

/** Sample content for a custom menu item, built from plain markup as a developer would build it from widgets. */
export function PersonItem({ name, role }: { name: string; role: string }): ReactElement {
    return (
        <div className="popupmenu-item-content">
            <strong>{name}</strong>
            <small>{role}</small>
        </div>
    );
}
