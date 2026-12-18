import { ReactElement, useCallback, useState } from "react";
import { MountProbe } from "../../Demo";
import { Branch, catalogue } from "../../treeData";
import { defaultSettings, NestedTree } from "../../useTreeNode";

export default function ContentLoading(): ReactElement {
    const [loaded, setLoaded] = useState<Record<string, number>>({});
    const track = useCallback((delta: number, name: string): void => {
        setLoaded(current => ({ ...current, [name]: (current[name] ?? 0) + delta }));
    }, []);
    const extra = useCallback(
        (branch: Branch): ReactElement => <MountProbe name={branch.title} onChange={track} />,
        [track]
    );
    const names = Object.keys(loaded).filter(name => loaded[name] > 0);
    return (
        <div className="tn-demo">
            <p className="proto-idea">
                The content of a node is only built the first time the node opens. Open Furniture and the page counts
                its content as loaded. Close it again and the content stays loaded, only hidden.
            </p>
            <NestedTree branches={catalogue} settings={defaultSettings} extra={extra} />
            <div className="tn-box" aria-live="polite">
                <h4>Content the widget has built</h4>
                <p>{names.length === 0 ? "None yet. Open a node." : `${names.length}: ${names.join(", ")}`}</p>
            </div>
        </div>
    );
}
