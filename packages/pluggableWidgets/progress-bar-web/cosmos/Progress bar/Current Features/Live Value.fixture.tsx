import { ReactElement, useState } from "react";
import { ProgressBar } from "../../../src/ProgressBar";
import { Hint } from "../../Demo";
import { useProgressBar } from "../../useProgressBar";

export default function LiveValue(): ReactElement {
    const [current, setCurrent] = useState(30);
    const { props } = useProgressBar({
        type: "dynamic",
        showLabel: true,
        labelType: "percentage",
        values: { current, min: 0, max: 100 }
    });
    const change = (by: number): void => setCurrent(value => Math.min(100, Math.max(0, value + by)));
    return (
        <div className="progress-demo">
            <Hint>
                When the attribute changes, the widget gets the new value and the bar grows or shrinks to match. Use the
                slider or the buttons to change Task.Progress.
            </Hint>
            <ProgressBar {...props} />
            <label className="progress-field">
                <span>Task.Progress</span>
                <input
                    type="range"
                    min={0}
                    max={100}
                    value={current}
                    onChange={event => setCurrent(Number(event.target.value))}
                />
                <output>{current}</output>
            </label>
            <div className="progress-buttons">
                <button type="button" className="btn btn-default" onClick={() => change(-10)}>
                    − 10
                </button>
                <button type="button" className="btn btn-default" onClick={() => change(10)}>
                    + 10
                </button>
                <button type="button" className="btn btn-default" onClick={() => setCurrent(0)}>
                    Reset
                </button>
            </div>
        </div>
    );
}
