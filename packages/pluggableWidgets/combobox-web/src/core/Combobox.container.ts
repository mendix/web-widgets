import { Container, injected } from "brandi";
import { GateProvider } from "@mendix/widget-plugin-mobx-kit/main";
import { generateUUID } from "@mendix/widget-plugin-platform/framework/generate-uuid";
import { ComboboxConfig } from "./Combobox.config";
import { ComboboxCore } from "./ComboboxCore";
import { ComboboxSetupService } from "./ComboboxSetup.service";
import { FilterInputEventService } from "./FilterInputEvent.service";
import { CB_TOKENS as CB } from "./tokens";
import { valueGate } from "./ValueGate";
import { ComboboxContainerProps } from "../../typings/ComboboxProps";
import { AssociationMultiSelector } from "../helpers/Association/AssociationMultiSelector";
import { AssociationSingleSelector } from "../helpers/Association/AssociationSingleSelector";
import { DatabaseMultiSelectionSelector } from "../helpers/Database/DatabaseMultiSelectionSelector";
import { DatabaseSingleSelectionSelector } from "../helpers/Database/DatabaseSingleSelectionSelector";
import { EnumBooleanSingleSelector } from "../helpers/EnumBool/EnumBoolSingleSelector";
import { StaticSingleSelector } from "../helpers/Static/StaticSingleSelector";
import { Selector } from "../helpers/types";

/** Read on every push: the client keeps these objects while their `get(item)` data changes. */
const LIST_ACCESSORS: ReadonlyArray<keyof ComboboxContainerProps> = [
    "optionsSourceAssociationCaptionAttribute",
    "optionsSourceAssociationCaptionExpression",
    "optionsSourceAssociationCustomContent",
    "optionsSourceDatabaseCaptionAttribute",
    "optionsSourceDatabaseCaptionExpression",
    "optionsSourceDatabaseValueAttribute",
    "optionsSourceDatabaseCustomContent",
    "optionsSourceStaticDataSource"
];

injected(EnumBooleanSingleSelector, CB.gate, CB.config);
injected(AssociationSingleSelector, CB.setupService, CB.gate, CB.config);
injected(AssociationMultiSelector, CB.setupService, CB.gate, CB.config);
injected(DatabaseSingleSelectionSelector, CB.setupService, CB.gate, CB.config);
injected(DatabaseMultiSelectionSelector, CB.setupService, CB.gate, CB.config);
injected(StaticSingleSelector, CB.gate, CB.config);
injected(FilterInputEventService, CB.setupService, CB.gate, CB.config);
injected(ComboboxCore, CB.selector, CB.config, CB.gate, CB.filterInputEvent);

type SelectorClass = new (...args: never[]) => Selector;

/** One selector class per family and mode. The datasource-backed ones register with the setup host. */
function selectorClass({ family, mode }: ComboboxConfig): SelectorClass {
    switch (family) {
        case "enumeration":
            return EnumBooleanSingleSelector;
        case "association":
            return mode === "single" ? AssociationSingleSelector : AssociationMultiSelector;
        case "database":
            return mode === "single" ? DatabaseSingleSelectionSelector : DatabaseMultiSelectionSelector;
        case "static":
            return StaticSingleSelector;
    }
}

/**
 * The composition root of one widget instance. Bindings that do not depend on props are declared
 * in the constructor; `init` binds the config, the props gate and the selector family, and
 * returns the container ready for `get(CB.core)`.
 */
export class ComboboxContainer extends Container {
    id = `ComboboxContainer@${generateUUID()}`;

    constructor() {
        super();
        this.bind(CB.setupService).toInstance(ComboboxSetupService).inSingletonScope();
        this.bind(CB.filterInputEvent).toInstance(FilterInputEventService).inSingletonScope();
        this.bind(CB.core).toInstance(ComboboxCore).inSingletonScope();
    }

    init(dependencies: { props: ComboboxContainerProps; config: ComboboxConfig }): this {
        const { props, config } = dependencies;
        const provider = new GateProvider<ComboboxContainerProps>(props);

        this.bind(CB.config).toConstant(config);
        this.bind(CB.gate).toConstant(valueGate(provider.gate, LIST_ACCESSORS));
        this.bind(CB.selector).toInstance(selectorClass(config)).inSingletonScope();

        this.setProps = next => {
            if (next !== provider.gate.props) {
                provider.setProps(next);
            }
        };

        // Create the core, and with it the selector, upfront so that their setup components are
        // registered before the host runs setup.
        this.get(CB.core);

        return this;
    }

    /** Pushes the latest container props through the gate. A props object already seen is ignored. */
    setProps = (_props: ComboboxContainerProps): void => {
        throw new Error(`${this.id} is not initialized yet`);
    };
}
