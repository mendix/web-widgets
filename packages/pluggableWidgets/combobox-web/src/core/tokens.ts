import { token } from "brandi";
import { DerivedPropsGate } from "@mendix/widget-plugin-mobx-kit/main";
import { ComboboxConfig } from "./Combobox.config";
import { ComboboxCore } from "./ComboboxCore";
import { ComboboxGateProps } from "./ComboboxGate";
import { ComboboxSetupService } from "./ComboboxSetup.service";
import { FilterInputEventService } from "./FilterInputEvent.service";
import { TextsService } from "./Texts.service";
import { Selector } from "../helpers/types";

const label = (name: string): string => `Combobox[${name}]`;

/** Tokens to resolve the combobox core and its parts from the container. */
export const CB_TOKENS = {
    config: token<ComboboxConfig>(label("@config:ComboboxConfig")),
    /** The latest Mendix values; the selectors and the core derive from them. */
    gate: token<DerivedPropsGate<ComboboxGateProps>>(label("@gate:mainGate")),
    setupService: token<ComboboxSetupService>(label("@service:setupService")),
    filterInputEvent: token<FilterInputEventService>(label("@service:filterInputEvent")),
    texts: token<TextsService>(label("@service:texts")),
    /** The selector family picked for this instance: the model seam the core derives from. */
    selector: token<Selector>(label("@store:selector")),
    core: token<ComboboxCore>(label("@core:ComboboxCore"))
};
