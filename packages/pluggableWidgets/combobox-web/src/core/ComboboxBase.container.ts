import { Container, injected } from "brandi";
import { generateUUID } from "@mendix/widget-plugin-platform/framework/generate-uuid";
import { ComboboxCore } from "./ComboboxCore";
import { ComboboxSetupService } from "./ComboboxSetup.service";
import { FilterInputEventService } from "./FilterInputEvent.service";
import { TextsService } from "./Texts.service";
import { CB_TOKENS as CB } from "./tokens";

injected(FilterInputEventService, CB.setupService, CB.gate, CB.config);
injected(TextsService, CB.gate);
injected(ComboboxCore, CB.selector, CB.config, CB.gate, CB.filterInputEvent, CB.texts);

/**
 * The bindings the widget and the editor preview share. It imports no selector: the runtime
 * selectors use Mendix client modules, such as `mendix/filters/builders`, that Studio Pro's
 * design mode does not provide, so the preview must not load them.
 */
export class ComboboxBaseContainer extends Container {
    id = `ComboboxContainer@${generateUUID()}`;

    constructor() {
        super();
        this.bind(CB.setupService).toInstance(ComboboxSetupService).inSingletonScope();
        this.bind(CB.filterInputEvent).toInstance(FilterInputEventService).inSingletonScope();
        this.bind(CB.texts).toInstance(TextsService).inSingletonScope();
        this.bind(CB.core).toInstance(ComboboxCore).inSingletonScope();
    }
}
