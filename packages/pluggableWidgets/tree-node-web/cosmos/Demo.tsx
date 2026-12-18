import { ReactElement, ReactNode, useEffect, useRef, useState } from "react";
import { Branch, catalogue } from "./treeData";
import { NestedTree, TreeSettings } from "./useTreeNode";

/** A page with the widget, a hint on what it shows, and the settings of that page. */
export function Demo({
    hint,
    settings,
    branches = catalogue,
    extra,
    children
}: {
    hint: string;
    settings: TreeSettings;
    branches?: Branch[];
    extra?: (branch: Branch) => ReactNode;
    children?: ReactNode;
}): ReactElement {
    return (
        <div className="tn-demo">
            <p className="proto-idea">{hint}</p>
            {children ?? <NestedTree branches={branches} settings={settings} extra={extra} />}
        </div>
    );
}

interface ItemReadout {
    depth: number;
    label: string;
    role: string;
    expanded: string;
    tabIndex: string;
    hidden: boolean;
}

function readItems(root: HTMLElement): ItemReadout[] {
    return Array.from(root.querySelectorAll<HTMLElement>("li[role=treeitem]")).map(item => {
        let depth = 0;
        for (let parent = item.parentElement; parent && parent !== root; parent = parent.parentElement) {
            if (parent.matches("li[role=treeitem]")) {
                depth += 1;
            }
        }
        return {
            depth,
            label: item.querySelector(".widget-tree-node-branch-header-value")?.textContent?.trim() ?? "",
            role: item.getAttribute("role") ?? "",
            expanded: String(item.getAttribute("aria-expanded")),
            tabIndex: String(item.getAttribute("tabindex")),
            hidden: Boolean(
                item.closest("[aria-hidden=true], .widget-tree-node-branch-hidden, .widget-tree-node-v2-body-collapsed")
            )
        };
    });
}

/** What the widget's own markup says about each node, read from the DOM as it changes. */
export function Readout({ children, title }: { children: ReactNode; title: string }): ReactElement {
    const rootRef = useRef<HTMLDivElement>(null);
    const [items, setItems] = useState<ItemReadout[]>([]);
    useEffect(() => {
        const root = rootRef.current;
        if (!root) {
            return;
        }
        const update = (): void => setItems(readItems(root));
        update();
        const observer = new MutationObserver(update);
        observer.observe(root, { attributes: true, childList: true, subtree: true });
        return () => observer.disconnect();
    }, []);
    return (
        <div ref={rootRef}>
            {children}
            <div className="tn-box" aria-live="off">
                <h4>{title}</h4>
                <table>
                    <thead>
                        <tr>
                            <th>Node</th>
                            <th>role</th>
                            <th>aria-expanded</th>
                            <th>tabindex</th>
                            <th>Reachable</th>
                        </tr>
                    </thead>
                    <tbody>
                        {items.map(item => (
                            <tr key={`${item.depth}-${item.label}`}>
                                <td style={{ paddingLeft: item.depth * 16 }}>{item.label}</td>
                                <td>{item.role}</td>
                                <td>{item.expanded}</td>
                                <td>{item.tabIndex}</td>
                                <td>{item.hidden ? "hidden" : "yes"}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/** Counts how often its content is mounted, to show when the widget loads the content of a node. */
export function MountProbe({
    name,
    onChange
}: {
    name: string;
    onChange(delta: number, name: string): void;
}): ReactElement {
    useEffect(() => {
        onChange(1, name);
        return () => onChange(-1, name);
    }, [name, onChange]);
    return <p className="tn-probe">Content of {name} is loaded.</p>;
}
