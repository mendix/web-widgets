import { KeyboardEvent, ReactElement, useId, useMemo, useState } from "react";
import { useFixtureInput } from "@mendix/component-tests/cosmos";
import { fieldOf, fields, filterableAttributes, IdeaNote, matches, newRule, operators, Rule, ruleText } from "./rules";
import { Gallery } from "../../../../src/Gallery";
import { galleryPaneTitle, galleryTabs, withProposal } from "../../../galleryPane";
import { products } from "../../../products";
import { placementProperty, StudioPro } from "../../../StudioPro";
import { useGallery } from "../../../useGallery";

interface Suggestion {
    kind: "field" | "operator" | "value" | "search" | "hint";
    value: string;
    label: string;
}

interface Draft {
    field?: Rule["field"];
    op?: string;
}

function suggestionsFor(draft: Draft, text: string): Suggestion[] {
    const typed = text.trim();
    const has = (label: string): boolean => label.toLowerCase().includes(typed.toLowerCase());
    if (!draft.field) {
        const found: Suggestion[] = fields
            .filter(f => has(f.label))
            .map(f => ({ kind: "field", value: f.key, label: f.label }));
        return typed ? [...found, { kind: "search", value: typed, label: `Search “${typed}”` }] : found;
    }
    const field = fieldOf(draft.field);
    if (!draft.op) {
        return operators[field.type]
            .filter(([, label]) => has(label))
            .map(([op, label]) => ({ kind: "operator", value: op, label }));
    }
    if (field.values) {
        return field.values.filter(has).map(value => ({ kind: "value", value, label: value }));
    }
    return typed
        ? [{ kind: "value", value: typed, label: `Use “${typed}”` }]
        : [{ kind: "hint", value: "", label: "Type a value, then press Enter" }];
}

export default function TokenSearch(): ReactElement {
    const [tokens, setTokens] = useState<Rule[]>([]);
    const [draft, setDraft] = useState<Draft>({});
    const [text, setText] = useState("");
    const [listOpen, setListOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [shown, setShown] = useFixtureInput("show smart search", true);
    const listId = useId();
    const [placeholder, setPlaceholder] = useFixtureInput("placeholder", "Type a field (Category, Price…) or search");

    const rows = useMemo(() => products.filter(matches({ rules: tokens, logic: "and" })), [tokens]);
    const props = useGallery(rows);
    const suggestions = suggestionsFor(draft, text);
    const active = Math.min(activeIndex, suggestions.length - 1);
    const stage = !draft.field ? "1 Field" : !draft.op ? "2 Operator" : "3 Value";

    const choose = (suggestion: Suggestion | undefined): void => {
        if (!suggestion || suggestion.kind === "hint") {
            return;
        }
        if (suggestion.kind === "field") {
            setDraft({ field: suggestion.value as Rule["field"] });
        } else if (suggestion.kind === "operator") {
            setDraft({ ...draft, op: suggestion.value });
        } else {
            const rule =
                suggestion.kind === "search"
                    ? newRule("name", "contains", suggestion.value)
                    : newRule(draft.field, draft.op, suggestion.value);
            setTokens([...tokens, rule]);
            setDraft({});
        }
        setText("");
        setActiveIndex(0);
        setListOpen(true);
    };

    const onKeyDown = (event: KeyboardEvent): void => {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            setListOpen(true);
            setActiveIndex((active + step + suggestions.length) % Math.max(1, suggestions.length));
        } else if (event.key === "Enter") {
            event.preventDefault();
            choose(suggestions[active]);
        } else if (event.key === "Escape") {
            setListOpen(false);
        } else if (event.key === "Backspace" && text === "") {
            if (draft.op) {
                setDraft({ field: draft.field });
            } else if (draft.field) {
                setDraft({});
            } else {
                setTokens(tokens.slice(0, -1));
            }
        }
    };

    const box = (
        <div className="proto-tokenbox">
            {tokens.map(token => (
                <span className="proto-chip" key={token.id}>
                    {ruleText(token)}
                    <button
                        type="button"
                        aria-label={`Remove filter: ${ruleText(token)}`}
                        onClick={() => setTokens(tokens.filter(t => t.id !== token.id))}
                    >
                        ×
                    </button>
                </span>
            ))}
            {draft.field && (
                <span className="proto-token-draft">
                    {fieldOf(draft.field).label}{" "}
                    {draft.op && operators[fieldOf(draft.field).type].find(([op]) => op === draft.op)![1].toLowerCase()}{" "}
                    …
                </span>
            )}
            <input
                type="text"
                role="combobox"
                aria-expanded={listOpen}
                aria-controls={listId}
                aria-autocomplete="list"
                aria-activedescendant={listOpen && suggestions.length ? `${listId}-${active}` : undefined}
                aria-label="Filter products: type a field name or search text"
                placeholder={tokens.length ? "Add another filter…" : placeholder}
                value={text}
                onChange={e => {
                    setText(e.target.value);
                    setActiveIndex(0);
                    setListOpen(true);
                }}
                onFocus={() => setListOpen(true)}
                onBlur={() => setListOpen(false)}
                onKeyDown={onKeyDown}
            />
            {tokens.length > 0 && (
                <button type="button" className="btn btn-link" onClick={() => setTokens([])}>
                    Clear
                </button>
            )}
            {listOpen && suggestions.length > 0 && (
                <div className="proto-suggest">
                    <div className="proto-suggest-stage" aria-hidden>
                        {stage}
                    </div>
                    <ul id={listId} role="listbox" aria-label="Suggestions">
                        {suggestions.map((suggestion, index) => (
                            <li
                                key={suggestion.kind + suggestion.value}
                                id={`${listId}-${index}`}
                                role="option"
                                aria-selected={index === active && suggestion.kind !== "hint"}
                                aria-disabled={suggestion.kind === "hint"}
                                // Keeps the focus in the input, so picking with the mouse doesn't close the list.
                                onMouseDown={e => e.preventDefault()}
                                onClick={() => choose(suggestion)}
                            >
                                {suggestion.label}
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </div>
    );
    const tabs = withProposal(galleryTabs(props), {
        caption: "Smart search",
        groups: [
            {
                caption: "Smart search",
                properties: [
                    placementProperty("search", "Show smart search", shown, setShown),
                    {
                        key: "placeholder",
                        caption: "Placeholder",
                        value: placeholder,
                        onChange: value => setPlaceholder(String(value))
                    },
                    { key: "freeText", caption: "Plain text searches", staticText: "Name" }
                ]
            },
            {
                caption: "Searchable attributes",
                properties: [{ key: "attributes", caption: "Searchable attributes", table: filterableAttributes }]
            }
        ]
    });
    return (
        <StudioPro title={galleryPaneTitle} tabs={tabs} startTab="Smart search">
            <IdeaNote title="Idea 06 · Smart search with tokens.">
                One input: type a field, pick an operator and a value, and the rule becomes a token. Plain text searches
                the name. Compact and fast for experts, but harder to discover.
            </IdeaNote>
            <Gallery {...props} filtersPlaceholder={shown ? box : undefined} />
        </StudioPro>
    );
}
