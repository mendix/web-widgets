import type { IconKind } from "./useRating";
import { choiceProperty, PaneTab, parseWidgetXml, tabsFromDefinition } from "../../gallery-web/cosmos/StudioPro";
import { check } from "../src/StarRating.editorConfig";
import ratingXml from "../src/StarRating.xml?raw";
import type { StarRatingPreviewProps } from "../typings/StarRatingProps";

const definition = parseWidgetXml(ratingXml);

export const ratingPaneTitle = "Edit Rating 'rating1'";

export interface PaneSettings {
    label: string;
    editability: "default" | "never";
    maximumStars: number;
    animation: boolean;
    icon: IconKind;
    emptyIcon: IconKind;
    onChange: "nothing" | "microflow";
}

export const defaultSettings: PaneSettings = {
    label: "How was your visit?",
    editability: "default",
    maximumStars: 5,
    animation: true,
    icon: "default",
    emptyIcon: "default",
    onChange: "nothing"
};

/** The errors Studio Pro would show for these settings. The widget has to be left as it was while there are any. */
export function problemsOf(settings: PaneSettings): ReturnType<typeof check> {
    return check({ maximumStars: settings.maximumStars } as StarRatingPreviewProps);
}

const selectedIcons: Array<[IconKind, string]> = [
    ["default", "Default star"],
    ["hearts", "Glyph: heart"],
    ["thumbs", "Glyph: thumbs up"],
    ["images", "Image: filled circle"]
];

const emptyIcons: Array<[IconKind, string]> = [
    ["default", "Default star outline"],
    ["hearts", "Glyph: empty heart"],
    ["thumbs", "Glyph: thumbs down"],
    ["images", "Image: empty ring"]
];

/**
 * The Rating's Studio Pro tabs. The General and Events tabs come from StarRating.xml. The two icon properties and the
 * action have no simple value, so they are choices here. Label and Editability are system properties, which Studio
 * Pro adds to every input widget, so they are built here.
 */
export function ratingTabs(
    settings: PaneSettings,
    onChange?: (key: keyof PaneSettings, value: string | number | boolean) => void
): PaneTab[] {
    const problems = problemsOf(settings);
    const general = tabsFromDefinition<StarRatingPreviewProps>(
        definition,
        { maximumStars: settings.maximumStars, animation: settings.animation },
        {
            summaries: { rateAttribute: "Task.Rating (Integer)" },
            onChange: onChange && ((key, value) => onChange(key as keyof PaneSettings, value))
        }
    )
        .filter(tab => tab.groups.length > 0)
        .map(tab => ({
            ...tab,
            groups: tab.groups.map(group => ({
                ...group,
                properties: group.properties.map(property => {
                    switch (property.key) {
                        case "icon":
                            return choiceProperty<IconKind>(
                                "icon",
                                property.caption,
                                settings.icon,
                                selectedIcons,
                                onChange && (next => onChange("icon", next))
                            );
                        case "emptyIcon":
                            return choiceProperty<IconKind>(
                                "emptyIcon",
                                property.caption,
                                settings.emptyIcon,
                                emptyIcons,
                                onChange && (next => onChange("emptyIcon", next))
                            );
                        case "onChange":
                            return choiceProperty(
                                "onChange",
                                property.caption,
                                settings.onChange,
                                [
                                    ["nothing", "Do nothing"],
                                    ["microflow", "Call a microflow"]
                                ],
                                onChange && (next => onChange("onChange", next))
                            );
                        case "maximumStars":
                            // The widget's own check names this property "maximumValue", so the problem is attached here.
                            return { ...property, problem: problems[0] };
                        default:
                            return property;
                    }
                })
            }))
        }));
    const common: PaneTab = {
        caption: "Common",
        groups: [
            {
                caption: "Label",
                properties: [
                    {
                        key: "label",
                        caption: "Caption",
                        value: settings.label,
                        onChange: onChange && (next => onChange("label", String(next)))
                    }
                ]
            },
            {
                caption: "Editability",
                properties: [
                    choiceProperty(
                        "editability",
                        "Editable",
                        settings.editability,
                        [
                            ["default", "Default"],
                            ["never", "Never"]
                        ],
                        onChange && (next => onChange("editability", next))
                    )
                ]
            }
        ]
    };
    return [...general, common];
}
