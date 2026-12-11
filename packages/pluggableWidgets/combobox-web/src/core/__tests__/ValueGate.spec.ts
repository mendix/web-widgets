import { autorun } from "mobx";
import { GateProvider } from "@mendix/widget-plugin-mobx-kit/main";
import { valueGate } from "../ValueGate";

interface Props {
    attribute: { value: string };
    caption: { get(id: string): string };
    label: { value: string };
}

function setup(): { provider: GateProvider<Props>; props: Props; runs: { attribute: number; caption: number } } {
    const initial: Props = {
        attribute: { value: "a" },
        caption: { get: id => id },
        label: { value: "Label" }
    };
    const provider = new GateProvider<Props>(initial);
    const gate = valueGate(provider.gate, ["caption"]);
    const runs = { attribute: 0, caption: 0 };
    autorun(() => {
        if (gate.props.attribute) {
            runs.attribute++;
        }
    });
    autorun(() => {
        if (gate.props.caption) {
            runs.caption++;
        }
    });
    return { provider, props: initial, runs };
}

describe("valueGate", () => {
    it("re-runs a reader only when the value it reads arrives as a new object", () => {
        const { provider, props, runs } = setup();

        provider.setProps({ ...props, label: { value: "Other" } });
        expect(runs.attribute).toBe(1);

        provider.setProps({ ...props, attribute: { value: "b" } });
        expect(runs.attribute).toBe(2);
    });

    it("re-runs a reader of a per-push prop on every push, even when its object is the same", () => {
        const { provider, props, runs } = setup();

        provider.setProps({ ...props, label: { value: "Other" } });

        expect(runs.caption).toBe(2);
    });

    it("reads the latest values and supports destructuring and spreading", () => {
        const provider = new GateProvider<Props>({
            attribute: { value: "a" },
            caption: { get: id => id },
            label: { value: "Label" }
        });
        const gate = valueGate(provider.gate, ["caption"]);
        const next = { attribute: { value: "b" }, caption: { get: (id: string) => id }, label: { value: "New" } };

        provider.setProps(next);

        const { attribute, label } = gate.props;
        expect(attribute).toBe(next.attribute);
        expect(label).toBe(next.label);
        expect({ ...gate.props }).toEqual(next);
    });
});
