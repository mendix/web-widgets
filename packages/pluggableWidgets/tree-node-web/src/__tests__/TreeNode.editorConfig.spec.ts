import { Properties } from "@mendix/pluggable-widgets-tools";
import { TreeNodePreviewProps } from "../../typings/TreeNodeProps";
import { getProperties } from "../TreeNode.editorConfig";

const ALL_KEYS = [
    "advancedMode",
    "datasource",
    "parentAssociation",
    "headerType",
    "openNodeOn",
    "headerContent",
    "headerCaption",
    "hasChildren",
    "startExpanded",
    "canExpand",
    "expandedAttribute",
    "children",
    "animate",
    "onChange",
    "showIcon",
    "expandedIcon",
    "collapsedIcon",
    "animateIcon",
    "noDataMessage"
] as const;

const NEW_V2_KEYS = ["canExpand", "expandedAttribute", "onChange"];

function defaultValues(overrides: Partial<TreeNodePreviewProps> = {}): TreeNodePreviewProps {
    const dropZone = { widgetCount: 0, renderer: () => null };
    return {
        className: "",
        class: "",
        style: "",
        readOnly: false,
        renderMode: "design",
        translate: (text: string) => text,
        advancedMode: false,
        datasource: null,
        parentAssociation: "",
        headerType: "text",
        openNodeOn: "headerClick",
        headerContent: dropZone,
        headerCaption: "",
        hasChildren: "true",
        startExpanded: false,
        canExpand: "",
        expandedAttribute: "",
        children: dropZone,
        animate: true,
        onChange: null,
        showIcon: "left",
        expandedIcon: undefined,
        collapsedIcon: undefined,
        animateIcon: true,
        noDataMessage: "",
        ...overrides
    };
}

function allProperties(): Properties {
    return [
        {
            caption: "All",
            propertyGroups: [
                {
                    caption: "Flat",
                    properties: ALL_KEYS.map(key => ({ key, caption: key, description: "", type: "string" }))
                }
            ]
        }
    ];
}

function visibleKeys(overrides: Partial<TreeNodePreviewProps> = {}): string[] {
    const properties = getProperties(defaultValues(overrides), allProperties(), "desktop");
    return properties[0].propertyGroups![0].properties!.map(prop => prop.key);
}

describe("TreeNode editor config", () => {
    it("hides Can expand, Expanded attribute and On change without a parent association", () => {
        const visible = visibleKeys({ parentAssociation: "" });
        NEW_V2_KEYS.forEach(key => expect(visible).not.toContain(key));
    });

    it("shows Can expand, Expanded attribute and On change with a parent association", () => {
        expect(visibleKeys({ parentAssociation: "Parent" })).toEqual(expect.arrayContaining(NEW_V2_KEYS));
    });

    it("hides Start expanded when an expanded attribute is set", () => {
        expect(visibleKeys({ parentAssociation: "Parent", expandedAttribute: "Expanded" })).not.toContain(
            "startExpanded"
        );
    });

    it("shows Start expanded when no expanded attribute is set", () => {
        expect(visibleKeys({ parentAssociation: "Parent", expandedAttribute: "" })).toContain("startExpanded");
    });
});
