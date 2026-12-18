// A mock of the Studio Pro properties of a widget, to show which settings a feature or a proposal comes with.
import { ReactElement, ReactNode, useId, useState } from "react";
import type { Problem, Properties } from "@mendix/pluggable-widgets-tools";
import "./prototype.css";

export interface PaneProperty {
    key: string;
    caption: string;
    description?: string;
    /** A choice: radio buttons, or a dropdown for more than three options. */
    options?: Array<{ value: string; caption: string }>;
    /** A number gives a number input, a string a text input. */
    value?: string | number;
    /** For values Studio Pro shows as a summary: a data source, an action, widgets. */
    staticText?: string;
    table?: { columns: string[]; rows: string[][] };
    /** What the widget's `check` reports for this property. */
    problem?: Problem;
    /** Without it the property is read-only. */
    onChange?(value: string | number): void;
}

export interface PaneGroup {
    caption: string;
    properties: PaneProperty[];
}

export interface PaneTab {
    caption: string;
    groups: PaneGroup[];
    /** A tab that doesn't exist in Studio Pro yet. */
    proposal?: boolean;
}

export function choiceProperty<T extends string>(
    key: string,
    caption: string,
    value: T,
    options: Array<[value: T, caption: string]>,
    onChange?: (value: T) => void
): PaneProperty {
    return {
        key,
        caption,
        value,
        options: options.map(([option, optionCaption]) => ({ value: option, caption: optionCaption })),
        onChange: onChange && (next => onChange(next as T))
    };
}

/** A feature the widget shows above its items, or not at all. */
export function placementProperty(
    key: string,
    caption: string,
    shown: boolean,
    onChange: (shown: boolean) => void,
    shownCaption = "Above items"
): PaneProperty {
    return choiceProperty(
        key,
        caption,
        shown ? "shown" : "none",
        [
            ["none", "None"],
            ["shown", shownCaption]
        ],
        next => onChange(next === "shown")
    );
}

export function yesNoProperty(
    key: string,
    caption: string,
    value: boolean,
    onChange?: (value: boolean) => void
): PaneProperty {
    return choiceProperty(
        key,
        caption,
        value ? "yes" : "no",
        [
            ["yes", "Yes"],
            ["no", "No"]
        ],
        onChange && (next => onChange(next === "yes"))
    );
}

interface WidgetProperty {
    key: string;
    type: string;
    caption: string;
    description: string;
    defaultValue: string | null;
    options: Array<{ value: string; caption: string }>;
}

export interface WidgetDefinition {
    name: string;
    tabs: Array<{ caption: string; groups: Array<{ caption: string; properties: WidgetProperty[] }> }>;
}

const childrenOf = (element: Element | undefined, tag: string): Element[] =>
    Array.from(element?.children ?? []).filter(child => child.tagName === tag);
const textOf = (element: Element, tag: string): string => childrenOf(element, tag)[0]?.textContent?.trim() ?? "";

/** Reads the tabs, groups and properties from a widget's XML, the file Studio Pro builds its dialog from. */
export function parseWidgetXml(xml: string): WidgetDefinition {
    const widget = new DOMParser().parseFromString(xml, "application/xml").documentElement;
    const property = (element: Element): WidgetProperty => ({
        key: element.getAttribute("key")!,
        type: element.getAttribute("type")!,
        caption: textOf(element, "caption"),
        description: textOf(element, "description"),
        defaultValue: element.getAttribute("defaultValue"),
        options: childrenOf(childrenOf(element, "enumerationValues")[0], "enumerationValue").map(option => ({
            value: option.getAttribute("key")!,
            caption: option.textContent!.trim()
        }))
    });
    const group = (element: Element): WidgetDefinition["tabs"][0]["groups"][0] => ({
        caption: element.getAttribute("caption") ?? "",
        properties: childrenOf(element, "property").map(property)
    });
    return {
        name: textOf(widget, "name"),
        tabs: childrenOf(childrenOf(widget, "properties")[0], "propertyGroup").map(tab => ({
            caption: tab.getAttribute("caption") ?? "",
            groups: [
                ...(childrenOf(tab, "property").length ? [{ ...group(tab), caption: "" }] : []),
                ...childrenOf(tab, "propertyGroup").map(group)
            ]
        }))
    };
}

function summary(type: string, value: unknown): string {
    const text = (value as { value?: unknown } | undefined)?.value;
    if (typeof text === "string" && text) {
        return text;
    }
    switch (type) {
        case "datasource":
            return "(data source)";
        case "widgets":
            return value ? "(widgets)" : "(empty)";
        case "action":
            return value ? "(action)" : "Do nothing";
        case "selection":
            return value ? "(selection)" : "None";
        case "attribute":
        case "association":
            return value ? "(attribute)" : "(none)";
        default:
            return value ? "(expression)" : "(empty)";
    }
}

/** The exports of a widget's `editorConfig`: the code Studio Pro runs to hide properties and to report problems. */
export interface WidgetEditor<Values> {
    getProperties?(values: Values, defaultProperties: Properties): Properties;
    check?(values: Values): Problem[];
}

const keysIn = (groups: Properties): string[] =>
    groups.flatMap(group => [...(group.properties ?? []).map(p => p.key), ...keysIn(group.propertyGroups ?? [])]);

/**
 * The widget's Studio Pro tabs with the values the fixture passes to the widget. With `editor`, properties are
 * hidden and checked by the widget's own editorConfig, as in Studio Pro.
 */
export function tabsFromDefinition<Values>(
    definition: WidgetDefinition,
    values: Record<string, unknown>,
    {
        summaries = {},
        onChange,
        editor,
        editorValues
    }: {
        /** The text of properties that have no simple value, by key. */
        summaries?: Record<string, string>;
        onChange?(key: string, value: string | number | boolean): void;
        editor?: WidgetEditor<Values>;
        /** Values in the form the editorConfig gets them, where that differs from the widget's props. */
        editorValues?: Partial<Values>;
    } = {}
): PaneTab[] {
    const current = ({ key, type, defaultValue }: WidgetProperty): unknown => {
        const value = values[key] ?? defaultValue;
        if (type === "boolean") {
            return value === true || value === "true";
        }
        return type === "integer" || type === "decimal" ? Number(value ?? 0) : value;
    };
    const all = definition.tabs.flatMap(tab => tab.groups.flatMap(group => group.properties));
    const preview = { ...Object.fromEntries(all.map(p => [p.key, current(p)])), ...editorValues } as Values;
    const shown = editor?.getProperties?.(
        preview,
        definition.tabs.map(tab => ({
            caption: tab.caption,
            propertyGroups: tab.groups.map(group => ({
                caption: group.caption,
                properties: group.properties.map(({ key, caption, description }) => ({ key, caption, description }))
            }))
        }))
    );
    const visible = shown && new Set(keysIn(shown));
    const problems = editor?.check?.(preview) ?? [];

    const toPane = (property: WidgetProperty): PaneProperty => {
        const { key, type, caption, description, options } = property;
        const base = { key, caption, description, problem: problems.find(problem => problem.property === key) };
        const value = current(property);
        if (type === "boolean") {
            return {
                ...yesNoProperty(key, caption, value as boolean, onChange && (next => onChange(key, next))),
                ...base
            };
        }
        if (type === "enumeration") {
            return { ...base, options, value: String(value), onChange: onChange && (next => onChange(key, next)) };
        }
        if (type === "integer" || type === "decimal") {
            return { ...base, value: value as number, onChange: onChange && (next => onChange(key, Number(next))) };
        }
        if (type === "string") {
            return { ...base, value: String(value ?? ""), onChange: onChange && (next => onChange(key, next)) };
        }
        return { ...base, staticText: summaries[key] ?? summary(type, values[key]) };
    };
    return definition.tabs.map(tab => ({
        caption: tab.caption,
        groups: tab.groups
            .map(group => ({
                caption: group.caption,
                properties: group.properties.filter(p => !visible || visible.has(p.key)).map(toPane)
            }))
            .filter(group => group.properties.length > 0)
    }));
}

/** The problems that stop Studio Pro from running the app: errors, not warnings. */
export function errorsIn(tabs: PaneTab[]): Problem[] {
    return tabs
        .flatMap(tab => tab.groups.flatMap(group => group.properties))
        .flatMap(property => (property.problem ? [property.problem] : []))
        .filter(problem => (problem.severity ?? "error") === "error");
}

function Control({ property, id }: { property: PaneProperty; id: string }): ReactElement {
    const { options, value, onChange, staticText, caption } = property;
    const readOnly = !onChange;
    if (staticText !== undefined) {
        return <span className="proto-sp-static">{staticText}</span>;
    }
    if (options && options.length <= 3) {
        return (
            <div className="proto-sp-options" role="radiogroup" aria-label={caption}>
                {options.map(option => (
                    <label key={option.value}>
                        <input
                            type="radio"
                            name={id}
                            checked={option.value === value}
                            disabled={readOnly}
                            onChange={() => onChange?.(option.value)}
                        />
                        {option.caption}
                    </label>
                ))}
            </div>
        );
    }
    if (options) {
        return (
            <select
                className="proto-sp-input"
                aria-label={caption}
                value={value}
                disabled={readOnly}
                onChange={event => onChange?.(event.target.value)}
            >
                {options.map(option => (
                    <option key={option.value} value={option.value}>
                        {option.caption}
                    </option>
                ))}
            </select>
        );
    }
    const isNumber = typeof value === "number";
    return (
        <input
            className="proto-sp-input"
            type={isNumber ? "number" : "text"}
            aria-label={caption}
            value={value ?? ""}
            disabled={readOnly}
            onChange={event => onChange?.(isNumber ? Number(event.target.value) : event.target.value)}
        />
    );
}

function Property({ property }: { property: PaneProperty }): ReactElement {
    const id = useId();
    if (property.table) {
        return (
            <div className="proto-sp-list">
                <table>
                    <thead>
                        <tr>
                            {property.table.columns.map(column => (
                                <th key={column}>{column}</th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {property.table.rows.map(row => (
                            <tr key={row.join()}>
                                {row.map((cell, index) => (
                                    // eslint-disable-next-line @eslint-react/no-array-index-key -- the cells of a row never reorder
                                    <td key={index}>{cell}</td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="proto-sp-list-buttons" aria-hidden>
                    <span>New</span>
                    <span>Edit</span>
                    <span>Delete</span>
                    <span>↑</span>
                    <span>↓</span>
                </div>
            </div>
        );
    }
    return (
        <div className="proto-sp-row">
            <span title={property.description || undefined}>{property.caption}</span>
            <Control property={property} id={id} />
            {property.problem && (
                <p className={`proto-sp-problem proto-sp-problem-${property.problem.severity ?? "error"}`}>
                    {property.problem.message}
                </p>
            )}
        </div>
    );
}

const openKey = "proto-studio-pro-open";

export function StudioPro({
    title,
    tabs,
    startTab,
    defaultOpen = false,
    children
}: {
    title: string;
    tabs: PaneTab[];
    startTab?: string;
    defaultOpen?: boolean;
    children: ReactNode;
}): ReactElement {
    // Remembered across fixtures, so the pane stays open while comparing ideas.
    const [open, setOpen] = useState(() => (localStorage.getItem(openKey) ?? String(defaultOpen)) === "true");
    const [selected, setSelected] = useState(startTab);
    const tab = tabs.find(candidate => candidate.caption === selected) ?? tabs[0];
    const toggle = (): void => {
        localStorage.setItem(openKey, String(!open));
        setOpen(!open);
    };
    return (
        <div className="proto-sp-host">
            <div className="proto-sp-toolbar">
                <button type="button" className="proto-sp-toggle" aria-expanded={open} onClick={toggle}>
                    <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden>
                        <path
                            d="M2 4h7M12 4h2M2 8h2M7 8h7M2 12h8M13 12h1"
                            stroke="currentColor"
                            strokeWidth="1.5"
                            strokeLinecap="round"
                        />
                        <circle cx="10.5" cy="4" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                        <circle cx="5.5" cy="8" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                        <circle cx="11.5" cy="12" r="1.5" stroke="currentColor" strokeWidth="1.5" />
                    </svg>
                    Studio Pro properties
                </button>
            </div>
            <div className={open ? "proto-sp-layout" : undefined}>
                <div>{children}</div>
                {open && (
                    <aside className="proto-sp" aria-label="Studio Pro properties (mock)">
                        <div className="proto-sp-title">{title}</div>
                        <div className="proto-sp-tabs" role="tablist">
                            {tabs.map(candidate => (
                                <button
                                    key={candidate.caption}
                                    type="button"
                                    role="tab"
                                    aria-selected={candidate === tab}
                                    onClick={() => setSelected(candidate.caption)}
                                >
                                    {candidate.caption}
                                    {candidate.proposal && <span className="proto-sp-proposal">Proposal</span>}
                                </button>
                            ))}
                        </div>
                        <div role="tabpanel" aria-label={tab.caption}>
                            {tab.groups.map(group => (
                                <div className="proto-sp-group" key={group.caption}>
                                    {group.caption && <h5>{group.caption}</h5>}
                                    {group.properties.map(property => (
                                        <Property key={property.key} property={property} />
                                    ))}
                                </div>
                            ))}
                        </div>
                        <p className="proto-sp-hint">
                            A mock of the Studio Pro properties, not the real dialog.
                            {tabs.some(candidate => candidate.proposal) &&
                                " Tabs marked Proposal don't exist yet; names aren't final."}
                        </p>
                    </aside>
                )}
            </div>
        </div>
    );
}
