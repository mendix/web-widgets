import { CSSProperties, ReactElement } from "react";
import { Options, Readout, useActionLog, useRangeSlider } from "./useRangeSlider";
import { RangeSlider } from "../src/RangeSlider";
import type { RangeSliderContainerProps } from "../typings/RangeSliderProps";

export function ActionLog({ log }: { log: Array<{ id: number; name: string }> }): ReactElement {
    return (
        <div className="proto-value">
            <h4>Actions the widget ran</h4>
            {log.length === 0 ? (
                <p>None yet. Move a handle and wait half a second.</p>
            ) : (
                <ol className="proto-log">
                    {log.map(entry => (
                        <li key={entry.id}>{entry.name}</li>
                    ))}
                </ol>
            )}
        </div>
    );
}

export function Demo({
    overrides,
    options,
    withAction = false,
    boxStyle
}: {
    overrides?: Partial<RangeSliderContainerProps>;
    options?: Options;
    withAction?: boolean;
    /** The box around the widget, for a vertical slider that takes its height from its parent. */
    boxStyle?: CSSProperties;
}): ReactElement {
    const { log, action } = useActionLog();
    const { props, lower, upper } = useRangeSlider(
        { ...(withAction ? { onChange: action("On change") } : {}), ...overrides },
        options
    );
    return (
        <div className="proto-range-demo">
            <div style={boxStyle}>
                <RangeSlider {...props} />
            </div>
            <Readout lower={lower} upper={upper} />
            {withAction && <ActionLog log={log} />}
        </div>
    );
}
