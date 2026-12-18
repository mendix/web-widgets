import { ReactElement, ReactNode, useState } from "react";
import { HTMLElement as HTMLElementWidget } from "../../../src/HTMLElement";
import { ActionLog, Demo, Hint } from "../../Demo";
import { useHtmlElement } from "../../useHtmlElement";

function Nested({ stop, hint }: { stop: boolean; hint: ReactNode }): ReactElement {
    const { props, log, clear } = useHtmlElement({
        className: "he-card",
        content: "Inner element with the event",
        events: [{ name: "onClick", stopPropagation: stop }]
    });
    const [outer, setOuter] = useState(0);
    return (
        <div className="he-demo">
            <Hint>{hint}</Hint>
            <div className="he-outer" onClick={() => setOuter(count => count + 1)}>
                <p>Outer element: reacted to {outer} clicks</p>
                <HTMLElementWidget {...props} />
            </div>
            <ActionLog log={log} onClear={clear} />
        </div>
    );
}

const checkbox = [{ name: "type", value: "checkbox" }];

export default {
    "On click": () => (
        <Demo
            showLog
            className="he-card"
            content="Click this element"
            events={[{ name: "onClick" }]}
            hint="An event runs its action once for each click."
        />
    ),
    "Action that cannot run": () => (
        <Demo
            showLog
            className="he-card"
            content="Click this element"
            events={[{ name: "onClick", action: "blocked" }]}
            hint="When the action cannot run, for example because the user has no access, the click does nothing."
        />
    ),
    "Event without an action": () => (
        <Demo
            showLog
            className="he-card"
            content="Click this element"
            events={[{ name: "onClick", action: "none" }]}
            hint="An event with no action does nothing."
        />
    ),
    "Prevent default: on": () => (
        <Demo
            showLog
            tagName="__customTag__"
            tagNameCustom="input"
            attributes={checkbox}
            events={[{ name: "onClick", preventDefault: true }]}
            hint="With Prevent default on, the browser's own reaction to the click is cancelled: this checkbox does not tick."
        />
    ),
    "Prevent default: off": () => (
        <Demo
            showLog
            tagName="__customTag__"
            tagNameCustom="input"
            attributes={checkbox}
            events={[{ name: "onClick", preventDefault: false }]}
            hint="With Prevent default off, the checkbox ticks as usual and the action runs too."
        />
    ),
    "Stop propagation: on": () => (
        <Nested
            stop
            hint="With Stop propagation on, a click on the inner element does not reach the element around it."
        />
    ),
    "Stop propagation: off": () => (
        <Nested stop={false} hint="With Stop propagation off, the click goes on to the element around it as well." />
    ),
    "Key press": () => (
        <Demo
            showLog
            tagName="span"
            className="he-card"
            content="Focus this element and press keys"
            attributes={[
                { name: "tabindex", value: "0" },
                { name: "role", value: "button" }
            ]}
            events={[{ name: "onKeyDown" }]}
            hint="The action runs for every key pressed while the element has focus. The widget does not tell the action which key it was."
        />
    ),
    "Mouse enter and leave": () => (
        <Demo
            showLog
            className="he-card"
            content="Move the pointer over this element"
            events={[{ name: "onMouseEnter" }, { name: "onMouseLeave" }]}
            hint="An element can have several events, each with its own action."
        />
    )
};
