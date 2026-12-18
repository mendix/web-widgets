import { PaneProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/VideoPlayer.editorConfig";
import videoPlayerXml from "../src/VideoPlayer.xml?raw";
import type { VideoPlayerContainerProps, VideoPlayerPreviewProps } from "../typings/VideoPlayerProps";

const definition = parseWidgetXml(videoPlayerXml);

export const videoPlayerPaneTitle = "Edit Video Player 'videoPlayer1'";

const textProperties = ["videoUrl", "posterUrl", "iframeTitle", "urlExpression", "posterExpression"];

/**
 * The Video player's Studio Pro tabs with these settings. The tabs, groups and properties come from VideoPlayer.xml,
 * and VideoPlayer.editorConfig hides and checks them, so the pane follows the code as Studio Pro does. The web
 * addresses and the title are text here, where Studio Pro has a text template or an expression.
 */
export function videoPlayerTabs(
    settings: Record<string, unknown>,
    onChange?: (key: string, value: string | number | boolean) => void
): PaneTab[] {
    const tabs = tabsFromDefinition<VideoPlayerPreviewProps>(definition, settings, {
        onChange,
        editor: {
            getProperties: (values, properties) =>
                getProperties(values as unknown as VideoPlayerContainerProps, properties, "web"),
            check
        }
    }).filter(tab => tab.groups.length > 0);
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                if (onChange && textProperties.includes(property.key)) {
                    return {
                        ...property,
                        staticText: undefined,
                        value: String(settings[property.key] ?? ""),
                        onChange: next => onChange(property.key, String(next))
                    };
                }
                return property;
            })
        }))
    }));
}
