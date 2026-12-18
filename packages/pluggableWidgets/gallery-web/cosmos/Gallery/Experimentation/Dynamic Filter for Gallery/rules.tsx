// Design prototype: rule-based ("dynamic") filtering for Gallery. Not the implementation; a way to agree on the UI first.
import {
    ReactElement,
    ReactNode,
    RefObject,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore
} from "react";
import { createPortal } from "react-dom";
import { useFixtureInput, useFixtureSelect } from "@mendix/component-tests/cosmos";
import { categories, Product, products } from "../../../products";
import { choiceProperty, PaneTab, yesNoProperty } from "../../../StudioPro";

type FieldKey = "name" | "category" | "price" | "rating" | "inStock";
type FieldType = "text" | "number" | "list";

interface Field {
    key: FieldKey;
    label: string;
    type: FieldType;
    values?: string[];
}

export const fields: Field[] = [
    { key: "name", label: "Name", type: "text" },
    { key: "category", label: "Category", type: "list", values: categories },
    { key: "price", label: "Price (€)", type: "number" },
    { key: "rating", label: "Rating", type: "number" },
    { key: "inStock", label: "In stock", type: "list", values: ["Yes", "No"] }
];

// The operators of the existing Data widgets filters.
export const operators: Record<FieldType, Array<[op: string, label: string]>> = {
    text: [
        ["contains", "Contains"],
        ["startsWith", "Starts with"],
        ["endsWith", "Ends with"],
        ["equal", "Equals"],
        ["notEqual", "Not equal"]
    ],
    number: [
        ["equal", "Equals"],
        ["notEqual", "Not equal"],
        ["greater", "Greater than"],
        ["greaterEqual", "Greater than or equal"],
        ["smaller", "Smaller than"],
        ["smallerEqual", "Smaller than or equal"]
    ],
    list: [
        ["equal", "Is"],
        ["notEqual", "Is not"]
    ]
};

export interface Rule {
    id: number;
    field: FieldKey;
    op: string;
    value: string;
}

// One AND-or-OR choice for all rules: mixing them would need brackets to be predictable.
export interface RuleSet {
    rules: Rule[];
    logic: "and" | "or";
}

export const fieldOf = (key: FieldKey): Field => fields.find(f => f.key === key)!;

let lastRuleId = 0;

export function newRule(field: FieldKey = "name", op = operators[fieldOf(field).type][0][0], value = ""): Rule {
    return { id: ++lastRuleId, field, op, value };
}

// A rule filters nothing until it has a value.
const isActive = (rule: Rule): boolean => rule.value.trim() !== "";

function test(product: Product, rule: Rule): boolean {
    const { type } = fieldOf(rule.field);
    const actual = product[rule.field];
    if (type === "number") {
        const expected = Number(rule.value);
        const n = actual as number;
        const results: Record<string, boolean> = {
            equal: n === expected,
            notEqual: n !== expected,
            greater: n > expected,
            greaterEqual: n >= expected,
            smaller: n < expected,
            smallerEqual: n <= expected
        };
        return Number.isNaN(expected) || results[rule.op];
    }
    const a = (typeof actual === "boolean" ? (actual ? "Yes" : "No") : String(actual)).toLowerCase();
    const b = rule.value.toLowerCase();
    const results: Record<string, boolean> = {
        contains: a.includes(b),
        startsWith: a.startsWith(b),
        endsWith: a.endsWith(b),
        equal: a === b,
        notEqual: a !== b
    };
    return results[rule.op];
}

export function matches(set: RuleSet): (product: Product) => boolean {
    const active = set.rules.filter(isActive);
    return product =>
        active.length === 0 ||
        (set.logic === "or" ? active.some(rule => test(product, rule)) : active.every(rule => test(product, rule)));
}

export function ruleText(rule: Rule): string {
    const field = fieldOf(rule.field);
    const op = operators[field.type].find(([key]) => key === rule.op)![1].toLowerCase();
    return `${field.label} ${op} ${field.type === "text" ? `“${rule.value}”` : rule.value}`;
}

const phoneQuery = window.matchMedia("(max-width: 600px)");

function usePhone(): boolean {
    return useSyncExternalStore(
        onChange => {
            phoneQuery.addEventListener("change", onChange);
            return () => phoneQuery.removeEventListener("change", onChange);
        },
        () => phoneQuery.matches
    );
}

export type CombineRules = "AND or OR" | "AND only";

export interface RuleFilter {
    /** The rules that filter the items now. */
    active: Rule[];
    logic: RuleSet["logic"];
    rows: Product[];
    /** The rules in the open panel. They filter the items only after Apply. */
    editing: RuleSet;
    open: boolean;
    phone: boolean;
    allowOr: boolean;
    combine: CombineRules;
    setCombine(value: CombineRules): void;
    button: RefObject<HTMLButtonElement | null>;
    toggle(): void;
    edit(): void;
    close(): void;
    apply(): void;
    change(next: RuleSet): void;
    remove(id: number): void;
    clear(): void;
}

const sampleRules = (): RuleSet => ({
    logic: "and",
    rules: [newRule("price", "smaller", "150"), newRule("category", "equal", "Chairs")]
});

export function useRuleFilter(): RuleFilter {
    const [combine, setCombine] = useFixtureSelect<CombineRules>("combine rules", {
        options: ["AND or OR", "AND only"]
    });
    const [startFiltered] = useFixtureInput("start with filters", false);
    const allowOr = combine === "AND or OR";
    const phone = usePhone();
    const buttonRef = useRef<HTMLButtonElement>(null);

    const [stored, setStored] = useState<RuleSet>({ rules: [], logic: "and" });
    const [draft, setDraft] = useState<RuleSet | null>(null);
    const [wasStartFiltered, setWasStartFiltered] = useState(false);
    if (wasStartFiltered !== startFiltered) {
        setWasStartFiltered(startFiltered);
        setStored(startFiltered ? sampleRules() : { rules: [], logic: "and" });
        setDraft(null);
    }

    const logic = allowOr ? stored.logic : "and";
    const active = useMemo(() => stored.rules.filter(isActive), [stored]);
    const rows = useMemo(() => products.filter(matches({ rules: active, logic })), [active, logic]);
    const editing = draft ? { ...draft, logic: allowOr ? draft.logic : "and" } : { rules: [], logic };

    const close = (): void => {
        setDraft(null);
        setStored(set => ({ ...set, rules: set.rules.filter(isActive) }));
        buttonRef.current?.focus();
    };
    const edit = (): void => setDraft(draft ?? (active.length ? stored : { ...stored, rules: [newRule()] }));

    return {
        active,
        logic,
        rows,
        editing,
        open: draft !== null,
        phone,
        allowOr,
        combine,
        setCombine,
        button: buttonRef,
        toggle: () => (draft ? close() : edit()),
        edit,
        close,
        apply: () => {
            setStored({ ...editing, rules: editing.rules.filter(isActive) });
            setDraft(null);
            buttonRef.current?.focus();
        },
        change: setDraft,
        remove: id => {
            setStored(set => ({ ...set, rules: set.rules.filter(rule => rule.id !== id) }));
            setDraft(set => set && { ...set, rules: set.rules.filter(rule => rule.id !== id) });
        },
        clear: () => {
            if (!draft) {
                setStored(set => ({ ...set, rules: [] }));
            }
            setDraft(set => set && { ...set, rules: [newRule()] });
        }
    };
}

const closeIcon = (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
        <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
);

function RuleBuilder({ filter }: { filter: RuleFilter }): ReactElement {
    const { editing: set, change, allowOr } = filter;
    const update = (id: number, patch: Partial<Rule>): void =>
        change({ ...set, rules: set.rules.map(rule => (rule.id === id ? { ...rule, ...patch } : rule)) });
    return (
        <div className="proto-rules">
            <p className="proto-rules-hint">
                Each rule is <b>field · operator · value</b>.{" "}
                {allowOr
                    ? "On the second rule, choose AND (all rules must match) or OR (any rule can match). It applies to all rules."
                    : "Items must match all rules (AND)."}
            </p>
            {set.rules.map((rule, index) => {
                const field = fieldOf(rule.field);
                const n = index + 1;
                const sameForAll = !allowOr ? "Only AND is allowed" : "Same as rule 2: all rules use one choice";
                return (
                    <div className="proto-rule" key={rule.id}>
                        {index === 0 ? (
                            <span className="proto-rule-where">Where</span>
                        ) : (
                            <select
                                className="proto-field"
                                aria-label={
                                    allowOr && index === 1
                                        ? "Combine all rules with AND or OR"
                                        : `Combined with ${set.logic.toUpperCase()}, same for all rules`
                                }
                                title={allowOr && index === 1 ? undefined : sameForAll}
                                disabled={!allowOr || index > 1}
                                value={set.logic}
                                onChange={e => change({ ...set, logic: e.target.value as RuleSet["logic"] })}
                            >
                                <option value="and">AND</option>
                                <option value="or">OR</option>
                            </select>
                        )}
                        <select
                            className="proto-field"
                            aria-label={`Field, rule ${n}`}
                            value={rule.field}
                            onChange={e => {
                                const key = e.target.value as FieldKey;
                                update(rule.id, { field: key, op: operators[fieldOf(key).type][0][0], value: "" });
                            }}
                        >
                            {fields.map(f => (
                                <option key={f.key} value={f.key}>
                                    {f.label}
                                </option>
                            ))}
                        </select>
                        <select
                            className="proto-field"
                            aria-label={`Operator, rule ${n}`}
                            value={rule.op}
                            onChange={e => update(rule.id, { op: e.target.value })}
                        >
                            {operators[field.type].map(([op, label]) => (
                                <option key={op} value={op}>
                                    {label}
                                </option>
                            ))}
                        </select>
                        {field.values ? (
                            <select
                                className="proto-field"
                                aria-label={`Value, rule ${n}`}
                                value={rule.value}
                                onChange={e => update(rule.id, { value: e.target.value })}
                            >
                                <option value="" disabled>
                                    Choose…
                                </option>
                                {field.values.map(value => (
                                    <option key={value}>{value}</option>
                                ))}
                            </select>
                        ) : (
                            <input
                                className="proto-field"
                                type={field.type === "number" ? "number" : "text"}
                                placeholder="Value"
                                aria-label={`Value, rule ${n}`}
                                value={rule.value}
                                onChange={e => update(rule.id, { value: e.target.value })}
                            />
                        )}
                        <button
                            type="button"
                            className="proto-icon-btn proto-rule-remove"
                            aria-label={`Remove rule ${n}`}
                            onClick={() => change({ ...set, rules: set.rules.filter(r => r.id !== rule.id) })}
                        >
                            {closeIcon}
                        </button>
                    </div>
                );
            })}
            <div className="proto-rules-actions">
                <button
                    type="button"
                    className="proto-btn proto-btn-outline proto-btn-sm"
                    onClick={() => change({ ...set, rules: [...set.rules, newRule()] })}
                >
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
                        <path d="M6 2.5v7M2.5 6h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                    </svg>
                    Add condition
                </button>
            </div>
        </div>
    );
}

export type PanelKind = "popover" | "drawer" | "dialog";

/** The panel always belongs to the Gallery. On a phone every kind becomes a bottom sheet. */
export function FilterPanel({
    filter,
    kind,
    title = "Filter products"
}: {
    filter: RuleFilter;
    kind: PanelKind;
    title?: string;
}): ReactElement | null {
    const panelRef = useRef<HTMLDivElement>(null);
    const titleId = useId();
    const shown = !filter.open ? null : filter.phone ? "sheet" : kind;
    const { close, button: buttonRef } = filter;

    useEffect(() => {
        if (shown) {
            panelRef.current?.querySelector<HTMLElement>("select, input")?.focus();
        }
        if (shown !== "popover") {
            return;
        }
        const closeOnOutsideClick = (event: MouseEvent): void => {
            const target = event.target as Node;
            if (!panelRef.current?.contains(target) && !buttonRef.current?.contains(target)) {
                close();
            }
        };
        document.addEventListener("mousedown", closeOnOutsideClick);
        return () => document.removeEventListener("mousedown", closeOnOutsideClick);
        // eslint-disable-next-line react-hooks/exhaustive-deps -- runs when the panel opens or changes kind, not on every rule change
    }, [shown]);

    if (!shown) {
        return null;
    }
    const content = (
        <div
            ref={panelRef}
            className={`proto-panel proto-panel-${shown}`}
            role="dialog"
            aria-modal={shown !== "popover"}
            aria-labelledby={titleId}
            onKeyDown={e => {
                if (e.key === "Escape") {
                    close();
                }
            }}
        >
            {shown === "sheet" && <div className="proto-panel-grabber" aria-hidden />}
            <div className="proto-panel-head">
                <h3 id={titleId}>{title}</h3>
                <span>Nothing changes until you apply</span>
                <button type="button" className="proto-icon-btn" aria-label={`Close ${title}`} onClick={close}>
                    {closeIcon}
                </button>
            </div>
            <RuleBuilder filter={filter} />
            <div className="proto-panel-foot">
                <button
                    type="button"
                    className={shown === "popover" ? "proto-link-btn" : "proto-btn"}
                    onClick={filter.clear}
                >
                    Clear all
                </button>
                <button
                    type="button"
                    className={`proto-btn proto-btn-primary${shown === "popover" ? " proto-btn-sm" : ""}`}
                    onClick={filter.apply}
                >
                    Apply
                </button>
            </div>
        </div>
    );
    if (shown === "popover") {
        return content;
    }
    // The Gallery header is a CSS container, which would trap a fixed panel inside it.
    return createPortal(
        <>
            <div className={`proto-backdrop${shown === "drawer" ? " proto-backdrop-light" : ""}`} onClick={close} />
            {content}
        </>,
        document.body
    );
}

export function FilterButton({
    filter,
    caption = "Filter",
    variant = "default"
}: {
    filter: RuleFilter;
    caption?: string;
    variant?: "default" | "primary" | "floating";
}): ReactElement {
    const count = filter.active.length;
    return (
        <button
            ref={filter.button}
            type="button"
            className={`btn btn-${variant === "default" ? "default" : "primary"} proto-filter-btn${variant === "floating" ? " proto-floating-btn" : ""}`}
            aria-expanded={filter.open}
            aria-haspopup="dialog"
            onClick={filter.toggle}
        >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path d="M2 3.5h12M4.5 8h7M7 12.5h2" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            {caption}
            {count > 0 && (
                <span className="proto-badge">
                    {count}
                    <span className="sr-only"> active</span>
                </span>
            )}
        </button>
    );
}

export type ActiveDisplay = "chips" | "summary line" | "count on the button only";

/** The Gallery shows what is filtered, but only while filtering. */
export function ActiveFilters({
    filter,
    display
}: {
    filter: RuleFilter;
    display: ActiveDisplay;
}): ReactElement | null {
    const count = filter.active.length;
    if (count === 0 || display === "count on the button only") {
        return null;
    }
    if (display === "summary line") {
        return (
            <div className="proto-filtered" role="status">
                <span className="proto-dot" aria-hidden />
                Filtered · {count} {count === 1 ? "filter" : "filters"}
                <button type="button" className="btn btn-link" onClick={filter.clear}>
                    Clear
                </button>
            </div>
        );
    }
    return (
        <div className="proto-chips" role="group" aria-label="Active filters">
            {filter.active.map((rule, index) => {
                const text = `${index > 0 ? `${filter.logic.toUpperCase()} · ` : ""}${ruleText(rule)}`;
                return (
                    <span className="proto-chip" key={rule.id}>
                        <button type="button" aria-label={`Edit filter: ${text}`} onClick={filter.edit}>
                            {text}
                        </button>
                        <button
                            type="button"
                            aria-label={`Remove filter: ${text}`}
                            onClick={() => filter.remove(rule.id)}
                        >
                            ×
                        </button>
                    </span>
                );
            })}
            <button type="button" className="btn btn-link" onClick={filter.clear}>
                Clear all
            </button>
        </div>
    );
}

export function IdeaNote({ title, children }: { title: string; children: ReactNode }): ReactElement {
    return (
        <p className="proto-idea">
            <strong>{title}</strong> {children}
        </p>
    );
}

type Bound<T> = [value: T, onChange: (value: T) => void];

const operatorSummary: Record<FieldType, string> = {
    text: "Contains, Starts with, Ends with, Equals, Not equal",
    number: "=, ≠, >, ≥, <, ≤",
    list: "Is, Is not"
};
const attributeType: Record<FieldKey, string> = {
    name: "String",
    category: "Enumeration",
    price: "Decimal",
    rating: "Decimal",
    inStock: "Boolean"
};

export const filterableAttributes = {
    columns: ["Attribute", "Label", "Operators"],
    rows: fields.map(field => [
        `${field.key[0].toUpperCase()}${field.key.slice(1)} (${attributeType[field.key]})`,
        field.label,
        operatorSummary[field.type]
    ])
};

const panelCaptions: Record<PanelKind, string> = {
    popover: "Next to the button",
    drawer: "Side drawer",
    dialog: "Dialog"
};

export type Trigger = "bar" | "floating" | "own";

/**
 * The proposed "Dynamic filtering" tab of the Gallery, bound to the settings of the fixture. It hides what doesn't
 * apply, as Studio Pro does.
 */
export function dynamicFilteringTab({
    enabled,
    trigger,
    filter,
    panel,
    panelKinds,
    display,
    position,
    caption
}: {
    enabled: Bound<boolean>;
    trigger: Bound<Trigger>;
    filter: RuleFilter;
    panel: Bound<PanelKind>;
    panelKinds: PanelKind[];
    display: Bound<ActiveDisplay>;
    position: Bound<"right" | "left">;
    caption: Bound<string>;
}): PaneTab {
    const enable = { caption: "Dynamic filtering", properties: [yesNoProperty("enabled", "Enable", ...enabled)] };
    if (!enabled[0]) {
        return { caption: "Dynamic filtering", groups: [enable] };
    }
    return {
        caption: "Dynamic filtering",
        groups: [
            enable,
            {
                caption: "Filterable attributes",
                properties: [{ key: "attributes", caption: "Filterable attributes", table: filterableAttributes }]
            },
            {
                caption: "Trigger",
                properties: [
                    choiceProperty(
                        "trigger",
                        "Show trigger",
                        trigger[0],
                        [
                            ["bar", "Button above items"],
                            ["floating", "Floating button"],
                            ["own", "None (use the Open dynamic filter action)"]
                        ],
                        trigger[1]
                    ),
                    ...(trigger[0] === "bar"
                        ? [
                              choiceProperty(
                                  "position",
                                  "Button position",
                                  position[0],
                                  [
                                      ["left", "Left"],
                                      ["right", "Right"]
                                  ],
                                  position[1]
                              )
                          ]
                        : []),
                    ...(trigger[0] === "own"
                        ? []
                        : [
                              {
                                  key: "caption",
                                  caption: "Button caption",
                                  value: caption[0],
                                  onChange: (value: string | number) => caption[1](String(value))
                              }
                          ])
                ]
            },
            {
                caption: "Behaviour",
                properties: [
                    choiceProperty(
                        "panel",
                        "Open panel as",
                        panel[0],
                        panelKinds.map(kind => [kind, panelCaptions[kind]]),
                        panel[1]
                    ),
                    choiceProperty(
                        "combine",
                        "Combine rules",
                        filter.combine,
                        [
                            ["AND or OR", "AND or OR (user picks one for all rules)"],
                            ["AND only", "AND only"]
                        ],
                        filter.setCombine
                    ),
                    choiceProperty(
                        "display",
                        "Show active filters",
                        display[0],
                        [
                            ["chips", "Chips above items (only while filtering)"],
                            ["summary line", "One “Filtered · Clear” line"],
                            ["count on the button only", "Count on the button only"]
                        ],
                        display[1]
                    )
                ]
            }
        ]
    };
}
