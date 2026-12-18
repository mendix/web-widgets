import { ReactElement } from "react";
import RichText from "../../../src/RichText";
import type { OnChangeTypeEnum } from "../../../typings/RichTextProps";
import { SavedValue, useActionLog, useRichText } from "../../useRichText";

function Events({ onChangeType }: { onChangeType: OnChangeTypeEnum }): ReactElement {
    const { log, action } = useActionLog();
    const { props, saved } = useRichText({
        onChangeType,
        onLoad: action("On load"),
        onFocus: action("On enter"),
        onBlur: action("On leave"),
        onChange: action("On change")
    });
    return (
        <div style={{ maxWidth: 720 }}>
            <RichText {...props} />
            <div className="proto-value">
                <h4>Actions the widget ran</h4>
                {log.length === 0 ? (
                    <p>None yet. Click in the editor and type.</p>
                ) : (
                    <ol className="proto-log">
                        {log.map(entry => (
                            <li key={entry.id}>{entry.name}</li>
                        ))}
                    </ol>
                )}
            </div>
            <SavedValue html={saved} />
        </div>
    );
}

export default {
    "On change, when leaving": () => <Events onChangeType="onLeave" />,
    "On change, when data changes": () => <Events onChangeType="onDataChange" />
};
