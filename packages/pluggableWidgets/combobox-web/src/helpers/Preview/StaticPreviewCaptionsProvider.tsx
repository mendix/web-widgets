import {
    OptionsSourceStaticDataSourcePreviewType,
    StaticDataSourceCustomContentTypeEnum
} from "../../../typings/ComboboxProps";
import { CaptionsProvider, OptionContent } from "../types";

/** Design mode: the entry captions, with a dropzone per entry for custom content. */
export class StaticPreviewCaptionsProvider implements CaptionsProvider {
    readonly customContent?: OptionContent;

    constructor(
        private readonly entries: OptionsSourceStaticDataSourcePreviewType[],
        customContentType: StaticDataSourceCustomContentTypeEnum,
        public readonly emptyCaption: string
    ) {
        if (customContentType !== "no") {
            this.customContent = id => {
                const Renderer = this.entries[Number(id)]?.staticDataSourceCustomContent?.renderer;
                return Renderer ? (
                    <Renderer caption={`Custom content for ${this.get(id)}`}>
                        <div />
                    </Renderer>
                ) : undefined;
            };
        }
    }

    get(id: string | null): string {
        if (id === null) {
            return this.emptyCaption;
        }
        return this.entries[Number(id)]?.staticDataSourceCaption || "Combo box";
    }
}
