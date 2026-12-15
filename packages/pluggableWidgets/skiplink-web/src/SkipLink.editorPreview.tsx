import { ReactElement } from "react";
import { SystemTextsService } from "@mendix/widget-plugin-grid/system-texts/main";
import { SkipLinkPreviewProps, Translations } from "../typings/SkipLinkProps";
import { skipLinkTextDefaults } from "./texts/system-texts.defaults";

const texts = new SystemTextsService<Translations>({ props: {} }, skipLinkTextDefaults);

export const preview = (props: SkipLinkPreviewProps): ReactElement => {
    if (props.renderMode === "xray") {
        return (
            <div style={{ position: "relative", height: 40 }}>
                <a href={`#${props.mainContentId}`} className={"widget-skip-link-preview"} style={props.styleObject}>
                    {texts.translate("linkText")}
                </a>
            </div>
        );
    } else {
        return (
            <a href={`#${props.mainContentId}`} className={"widget-skip-link-preview"} style={props.styleObject}>
                {texts.translate("linkText")}
            </a>
        );
    }
};

export function getPreviewCss(): string {
    return require("./ui/SkipLink.scss");
}
