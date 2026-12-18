import { sample, SampleName, sampleCaptions } from "./useImage";
import {
    choiceProperty,
    PaneProperty,
    PaneTab,
    parseWidgetXml,
    tabsFromDefinition
} from "../../gallery-web/cosmos/StudioPro";
import { check, getProperties } from "../src/Image.editorConfig";
import imageXml from "../src/Image.xml?raw";
import type {
    DatasourceEnum,
    DisplayAsEnum,
    HeightUnitEnum,
    ImageContainerProps,
    ImagePreviewProps,
    MaxHeightUnitEnum,
    MinHeightUnitEnum,
    OnClickTypeEnum,
    WidthUnitEnum
} from "../typings/ImageProps";

const definition = parseWidgetXml(imageXml);

export const imagePaneTitle = "Edit Image 'image1'";

export interface PaneSettings {
    datasource: DatasourceEnum;
    /** The sample the Image source or the Image URL holds. */
    picture: SampleName | "broken";
    icon: "glyph" | "image";
    isBackgroundImage: boolean;
    onClickType: OnClickTypeEnum;
    onClick: "nothing" | "microflow";
    alt: string;
    widthUnit: WidthUnitEnum;
    width: number;
    heightUnit: HeightUnitEnum;
    height: number;
    minHeightUnit: MinHeightUnitEnum;
    minHeight: number;
    maxHeightUnit: MaxHeightUnitEnum;
    maxHeight: number;
    iconSize: number;
    displayAs: DisplayAsEnum;
    responsive: boolean;
}

export const defaultSettings: PaneSettings = {
    datasource: "imageUrl",
    picture: "landscape",
    icon: "glyph",
    isBackgroundImage: false,
    onClickType: "enlarge",
    onClick: "nothing",
    alt: "A drawing of two mountains and a sun",
    widthUnit: "auto",
    width: 100,
    heightUnit: "auto",
    height: 100,
    minHeightUnit: "none",
    minHeight: 0,
    maxHeightUnit: "pixels",
    maxHeight: 250,
    iconSize: 14,
    displayAs: "fullImage",
    responsive: true
};

/** The settings as the widget's props, for the properties that hold plain values. */
export function settingsAsProps(settings: PaneSettings): Partial<ImageContainerProps> {
    const { datasource, isBackgroundImage, onClickType, widthUnit, width, heightUnit, height } = settings;
    const { minHeightUnit, minHeight, maxHeightUnit, maxHeight, iconSize, displayAs, responsive } = settings;
    return {
        datasource,
        isBackgroundImage,
        onClickType,
        widthUnit,
        width,
        heightUnit,
        height,
        minHeightUnit,
        minHeight,
        maxHeightUnit,
        maxHeight,
        iconSize,
        displayAs,
        responsive
    };
}

const pictureOptions: Array<[SampleName | "broken", string]> = [
    ["landscape", sampleCaptions.landscape],
    ["portrait", sampleCaptions.portrait],
    ["small", sampleCaptions.small],
    ["large", sampleCaptions.large],
    ["broken", "An address that does not load"]
];

/**
 * The Image's Studio Pro tabs with these settings. The tabs, groups and properties come from Image.xml, and
 * Image.editorConfig hides and checks them, so the pane follows the code as Studio Pro does. The pictures are
 * chosen from the samples of this catalogue, as Studio Pro would let a developer choose an image.
 */
export function imageTabs(settings: PaneSettings, onChange?: (patch: Partial<PaneSettings>) => void): PaneTab[] {
    const address = settings.picture === "broken" ? "" : sample(settings.picture);
    const icon: ImagePreviewProps["imageIcon"] =
        settings.icon === "glyph"
            ? { type: "glyph", iconClass: "glyphicon-star" }
            : { type: "image", imageUrl: sample("badge"), iconUrl: sample("badge") };
    const tabs = tabsFromDefinition<ImagePreviewProps>(
        definition,
        { ...settingsAsProps(settings), imageUrl: address },
        {
            summaries: { children: "(widgets)" },
            onChange: onChange && ((key, value) => onChange({ [key]: value } as Partial<PaneSettings>)),
            editor: { getProperties: (values, properties) => getProperties(values, properties, "desktop"), check },
            editorValues: {
                imageObject: { type: "static", imageUrl: address },
                imageUrl: address || sample("landscape"),
                imageIcon: icon,
                defaultImageDynamic: null
            }
        }
    ).filter(tab => tab.groups.length > 0);
    return tabs.map(tab => ({
        ...tab,
        groups: tab.groups.map(group => ({
            ...group,
            properties: group.properties.map((property): PaneProperty => {
                switch (property.key) {
                    case "imageObject":
                    case "imageUrl":
                        return {
                            ...choiceProperty(
                                property.key,
                                property.caption,
                                settings.picture,
                                pictureOptions,
                                onChange && (next => onChange({ picture: next }))
                            ),
                            description: property.description
                        };
                    case "imageIcon":
                        return {
                            ...choiceProperty(
                                "imageIcon",
                                property.caption,
                                settings.icon,
                                [
                                    ["glyph", "A glyph icon (star)"],
                                    ["image", "An image icon"]
                                ],
                                onChange && (next => onChange({ icon: next }))
                            ),
                            description: property.description
                        };
                    case "alternativeText":
                        return {
                            ...property,
                            staticText: undefined,
                            value: settings.alt,
                            onChange: onChange && (next => onChange({ alt: String(next) }))
                        };
                    case "onClick":
                        return {
                            ...choiceProperty(
                                "onClick",
                                property.caption,
                                settings.onClick,
                                [
                                    ["nothing", "Do nothing"],
                                    ["microflow", "Call a microflow"]
                                ],
                                onChange && (next => onChange({ onClick: next }))
                            ),
                            description: property.description
                        };
                    default:
                        return property;
                }
            })
        }))
    }));
}
