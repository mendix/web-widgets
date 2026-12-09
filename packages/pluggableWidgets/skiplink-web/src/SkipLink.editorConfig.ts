import { Problem, Properties } from "@mendix/pluggable-widgets-tools";
import {
    ContainerProps,
    RowLayoutProps,
    structurePreviewPalette,
    StructurePreviewProps,
    TextProps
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
    const labelFor = (text: string): string => [values.skipToPrefix, text].filter(Boolean).join(" ");
    const labels = [
        labelFor(values.linkText),
        ...values.listContentId.map(item => labelFor(item.LinkTextInList || item.contentIdInList))
    ];

    const row = (content: string, header = false): RowLayoutProps => ({
        type: "RowLayout",
        columnSize: "grow",
        borders: true,
        backgroundColor: header ? palette.background.topbarStandard : undefined,
        children: [
            {
                type: "Container",
                padding: header ? 4 : 6,
                children: [
                    {
                        type: "Text",
                        content,
                        fontSize: header ? undefined : 14,
                        fontColor: header ? palette.text.secondary : palette.text.primary
                    } as TextProps
                ]
            }
        ]
    });

    return {
        type: "Container",
        borders: true,
        children: [row("Skip link", true), ...labels.map(label => row(label))]
    } as ContainerProps;
}
