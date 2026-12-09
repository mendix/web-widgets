import { Problem, Properties } from "@mendix/pluggable-widgets-tools";
import {
    container,
    RowLayoutProps,
    rowLayout,
    structurePreviewPalette,
    StructurePreviewProps,
    text
} from "@mendix/widget-plugin-platform/preview/structure-preview-api";
import { SkipLinkPreviewProps } from "../typings/SkipLinkProps";

// HTML allows any characters in an id except whitespace. A leading "#" is the usual mistake: "#main" never matches id="main".
const VALID_ID = /^[^\s#]+$/;
// The target ID of an additional link is an expression. Only a plain string literal, such as 'nav', can be checked here.
const STRING_LITERAL = /^\s*'((?:[^']|'')*)'\s*$/;

export function getProperties(defaultValues: Properties): Properties {
    return defaultValues;
}

export function check(values: SkipLinkPreviewProps): Problem[] {
    const errors: Problem[] = [];
    if (!values.linkText.trim()) {
        errors.push({
            property: "linkText",
            message: "Skip link text cannot be empty"
        });
    }
    if (values.mainContentId && !VALID_ID.test(values.mainContentId)) {
        errors.push({
            property: "mainContentId",
            message: `Target element ID '${values.mainContentId}' contains invalid characters`
        });
    }
    values.listContentId.forEach((item, index) => {
        const literal = STRING_LITERAL.exec(item.contentIdInList ?? "");
        const targetId = literal?.[1].replace(/''/g, "'");
        if (targetId && !VALID_ID.test(targetId)) {
            errors.push({
                property: `listContentId/${index + 1}/contentIdInList`,
                message: `Target element ID '${targetId}' contains invalid characters`
            });
        }
    });
    if (values.rootElementId && !VALID_ID.test(values.rootElementId)) {
        errors.push({
            property: "rootElementId",
            message: `Root element ID '${values.rootElementId}' contains invalid characters`
        });
    }
    return errors;
}

export function getPreview(values: SkipLinkPreviewProps, isDarkMode: boolean): StructurePreviewProps {
    const palette = structurePreviewPalette[isDarkMode ? "dark" : "light"];
    const labelFor = (label: string): string => [values.skipToPrefix, label].filter(Boolean).join(" ");
    const labels = [
        labelFor(values.linkText),
        ...values.listContentId.map(item => labelFor(item.linkTextInList || item.contentIdInList))
    ];

    const headerRow = rowLayout({
        columnSize: "grow",
        borders: true,
        backgroundColor: palette.background.topbarStandard
    })(container({ padding: 4 })(text({ fontColor: palette.text.secondary })("Skip link")));
    const linkRow = (label: string): RowLayoutProps =>
        rowLayout({ columnSize: "grow", borders: true })(
            container({ padding: 6 })(text({ fontSize: 14, fontColor: palette.text.primary })(label))
        );

    return container({ borders: true })(headerRow, ...labels.map(linkRow));
}
