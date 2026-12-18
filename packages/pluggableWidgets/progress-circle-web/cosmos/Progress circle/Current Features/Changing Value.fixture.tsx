import { ReactElement, useState } from "react";
import { ProgressCircle } from "../../../src/ProgressCircle";
import { Stage } from "../../Demo";
import { numberAttribute, useProgressCircle } from "../../useProgressCircle";

function ChangingValue(): ReactElement {
    const [done, setDone] = useState(30);
    const { props } = useProgressCircle({
        type: "dynamic",
        dynamicCurrentValue: numberAttribute(done),
        dynamicMinValue: numberAttribute(0),
        dynamicMaxValue: numberAttribute(100),
        showLabel: true,
        labelType: "percentage",
        style: { width: 160 }
    });
    return (
        <div className="proto-circle-demo">
            <p className="proto-idea">
                When the attribute changes, the ring moves to the new value with a short animation. The widget stays on
                the page and is not reloaded.
            </p>
            <Stage caption={`Task.Done = ${done}`}>
                <ProgressCircle {...props} />
            </Stage>
            <div className="proto-circle-controls">
                <button type="button" className="btn btn-default" onClick={() => setDone(Math.max(0, done - 10))}>
                    -10
                </button>
                <button type="button" className="btn btn-default" onClick={() => setDone(Math.min(100, done + 10))}>
                    +10
                </button>
                <button type="button" className="btn btn-default" onClick={() => setDone(0)}>
                    Reset
                </button>
            </div>
        </div>
    );
}

export default ChangingValue;
