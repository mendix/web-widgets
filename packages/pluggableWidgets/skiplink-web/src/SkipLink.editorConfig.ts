import { Properties } from "@mendix/pluggable-widgets-tools";
import {
    ContainerProps,
    RowLayoutProps,
    structurePreviewPalette,
    StructurePreviewProps,
    TextProps
} from "@mendix/widget-plugin-platform/preview/structure-preview-api";
import { skipLinkTextDefaults } from "./texts/system-texts.defaults";

export function getProperties(defaultValues: Properties): Properties {
    // No conditional properties for skiplink, but function provided for consistency
    return defaultValues;
}

export function getPreview(_values: unknown, isDarkMode: boolean): StructurePreviewProps | null {
    const palette = structurePreviewPalette[isDarkMode ? "dark" : "light"];
    const titleHeader: RowLayoutProps = {
        type: "RowLayout",
        columnSize: "grow",
        backgroundColor: palette.background.topbarStandard,
        borders: true,
        borderWidth: 1,
        children: [
            {
                type: "Container",
                padding: 4,
                children: [
                    {
                        type: "Text",
                        content: "SkipLink",
                        fontColor: palette.text.secondary
                    } as TextProps
                ]
            }
        ]
    };
    const linkContent: RowLayoutProps = {
        type: "RowLayout",
        columnSize: "grow",
        borders: true,
        padding: 0,
        children: [
            {
                type: "Container",
                padding: 6,
                children: [
                    {
                        type: "Text",
                        content: skipLinkTextDefaults.linkText,
                        fontSize: 14,
                        fontColor: palette.text.primary,
                        bold: true
                    } as TextProps
                ]
            }
        ]
    };
    return {
        type: "Container",
        borders: true,
        children: [titleHeader, linkContent]
    } as ContainerProps;
}
