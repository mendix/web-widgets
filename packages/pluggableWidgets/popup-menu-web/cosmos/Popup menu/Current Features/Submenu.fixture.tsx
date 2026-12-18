import { ReactElement } from "react";
import PopupMenu from "../../../src/PopupMenu";
import { ActionLog, Demo } from "../../Demo";
import { usePopupMenu } from "../../usePopupMenu";

function SubmenuPage(): ReactElement {
    const inner = usePopupMenu({
        position: "right",
        menuTrigger: <span className="popupmenu-sub-trigger">Share ›</span>,
        basic: [{ caption: "Copy link" }, { caption: "Send by email" }]
    });
    return (
        <Demo
            options={{
                advancedMode: true,
                custom: [
                    { label: "Rename", content: <span>Rename</span> },
                    { label: "Share", content: <PopupMenu {...inner.props} />, action: "none" },
                    { label: "Delete", content: <span>Delete</span> }
                ]
            }}
            hint="A Pop-up menu inside an item of another Pop-up menu is a submenu. Click Share, or press the right arrow on it, to open it; the left arrow closes it. Choosing a submenu item with the mouse runs it and closes the submenu, and the outer menu stays open. Choosing it with Enter closes both menus."
        >
            <ActionLog log={inner.log} hint="Nothing yet. Choose an item in the submenu." />
        </Demo>
    );
}

export default function Submenu(): ReactElement {
    return <SubmenuPage />;
}
