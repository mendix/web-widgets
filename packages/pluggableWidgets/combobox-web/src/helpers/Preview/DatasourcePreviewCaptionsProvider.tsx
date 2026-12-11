import { ComponentType, ReactNode } from "react";
import { OptionsSourceAssociationCustomContentTypeEnum } from "../../../typings/ComboboxProps";
import { CaptionsProvider, OptionContent } from "../types";

export type PreviewContentRenderer = ComponentType<{ children: ReactNode; caption?: string }>;

/** Design mode: the option ids are the captions, and custom content is a dropzone for the value. */
export class DatasourcePreviewCaptionsProvider implements CaptionsProvider {
    readonly emptyCaption = "Combo box";
    readonly customContent?: OptionContent;

    constructor(
        Renderer: PreviewContentRenderer,
        customContentType: OptionsSourceAssociationCustomContentTypeEnum,
        valueId: string
    ) {
        if (customContentType !== "no") {
            this.customContent = id =>
                id === valueId ? (
                    <Renderer caption="CUSTOM CONTENT">
                        <div />
                    </Renderer>
                ) : undefined;
        }
    }

    get(id: string | null): string {
        return id || this.emptyCaption;
    }
}
