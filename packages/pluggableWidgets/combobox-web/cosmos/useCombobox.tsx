import { Big } from "big.js";
import {
    ActionValue,
    EditableValue,
    ListAttributeValue,
    ListValue,
    ObjectItem,
    Option,
    ReferenceSetValue,
    ReferenceValue,
    SelectionMultiValue,
    SelectionSingleValue,
    ValueStatus
} from "mendix";
import { ReactElement, useEffect, useId, useMemo, useRef, useState } from "react";
import { useInMemoryDatasource } from "@mendix/component-tests/cosmos";
import {
    attrId,
    dynamic,
    EditableValueBuilder,
    ListAttributeValueBuilder,
    listExpression,
    listWidget
} from "@mendix/widget-plugin-test-utils";
import {
    Country,
    countries,
    formatActive,
    formatLanguage,
    formatPriority,
    identity,
    languages,
    priorities
} from "./countries";
import type { ComboboxContainerProps, OptionsSourceStaticDataSourceType } from "../typings/ComboboxProps";

const universeOfBoolean = [true, false];
const nameId = attrId("name");
const codeId = attrId("code");

const fields = { [nameId]: (country: Country) => country.name, [codeId]: (country: Country) => country.code };
const keyOf = (country: Country): string => country.code;

const items = new Map<string, ObjectItem>();

/** The object a Mendix app holds for a country. The id is what the data source gives its rows. */
export function itemOf(code: string): ObjectItem {
    if (!items.has(code)) {
        items.set(code, { id: `obj_${code}` } as ObjectItem);
    }
    return items.get(code)!;
}

const codeOf = (item: ObjectItem): string => item.id.slice(4);
const countryOf = (item: ObjectItem): Country => countries.find(country => country.code === codeOf(item))!;

function attribute(id: ListAttributeValue["id"], read: (country: Country) => string): ListAttributeValue<string> {
    const value = new ListAttributeValueBuilder<string>().withId(id).withType("String").build();
    value.get = item =>
        new EditableValueBuilder<string>()
            .withValue(read(countryOf(item)))
            .isReadOnly()
            .build();
    return value;
}

const nameAttribute = attribute(nameId, country => country.name);
const codeAttribute = attribute(codeId, country => country.code);
const nameExpression = listExpression<string>(item => countryOf(item).name);

export function CountryOption({ country }: { country: Country }): ReactElement {
    return (
        <span className="proto-country">
            <span className="proto-country-code">{country.code}</span>
            <span className="proto-country-text">
                <strong>{country.name}</strong>
                <small>{country.capital}</small>
            </span>
        </span>
    );
}

const optionContent = listWidget(item => <CountryOption country={countryOf(item)} />);

const staticValues: OptionsSourceStaticDataSourceType[] = languages.map(([value, caption]) => ({
    staticDataSourceValue: dynamic.available(value),
    staticDataSourceCaption: dynamic.available(caption),
    staticDataSourceCustomContent: (
        <span className="proto-country">
            <span className="proto-country-code">{value.toUpperCase()}</span>
            <strong>{caption}</strong>
        </span>
    )
}));

interface Flags {
    readOnly: boolean;
    validation?: string;
}

function useEditable<T extends string | boolean | Big | Date>(
    initial: T | undefined,
    { readOnly, validation }: Flags,
    format: (value: T | undefined) => string,
    universe?: T[]
): EditableValue<T> {
    const [value, setValue] = useState<T | undefined>(initial);
    // A new object for every change, as the Mendix client gives it.
    return useMemo(
        () =>
            ({
                value,
                displayValue: format(value),
                status: ValueStatus.Available,
                validation,
                readOnly,
                formatter: { format, parse: (text: string) => ({ valid: true, value: text }) },
                universe,
                isList: false,
                setValue: (next: T | undefined) => setValue(next),
                setTextValue: () => undefined,
                setValidator: () => undefined,
                setFormatter: () => undefined
            }) as unknown as EditableValue<T>,
        [value, readOnly, validation, format, universe]
    );
}

function useReference(initial: string | undefined, { readOnly, validation }: Flags): ReferenceValue {
    const [code, setCode] = useState(initial);
    return useMemo(
        () =>
            ({
                type: "Reference",
                value: code ? itemOf(code) : undefined,
                status: ValueStatus.Available,
                validation,
                readOnly,
                setValue: (next?: ObjectItem) => setCode(next ? codeOf(next) : undefined),
                setValidator: () => undefined
            }) as unknown as ReferenceValue,
        [code, readOnly, validation]
    );
}

function useReferenceSet(initial: string[], { readOnly, validation }: Flags): ReferenceSetValue {
    const [codes, setCodes] = useState(initial);
    return useMemo(
        () =>
            ({
                type: "ReferenceSet",
                value: codes.map(itemOf),
                status: ValueStatus.Available,
                validation,
                readOnly,
                setValue: (next?: ObjectItem[]) => setCodes((next ?? []).map(codeOf)),
                setValidator: () => undefined
            }) as unknown as ReferenceSetValue,
        [codes, readOnly, validation]
    );
}

// The widget sets a selection while it renders, and the Mendix client applies it afterwards.
const later =
    <T,>(set: (value: T) => void) =>
    (value: T): void =>
        queueMicrotask(() => set(value));

function useSingleSelection(): SelectionSingleValue {
    const [selection, setSelection] = useState<ObjectItem | undefined>();
    return useMemo(
        () =>
            ({
                type: "Single",
                selection,
                setSelection: later(setSelection),
                setKeepSelection: () => undefined
            }) as SelectionSingleValue,
        [selection]
    );
}

function useMultiSelection(initial: string[]): SelectionMultiValue {
    const [selection, setSelection] = useState(() => initial.map(itemOf));
    return useMemo(
        () =>
            ({
                type: "Multi",
                selection,
                setSelection: later(setSelection),
                setKeepSelection: () => undefined
            }) as SelectionMultiValue,
        [selection]
    );
}

/** An action that records a line when the widget runs it, to show that the event fired. */
export function loggedAction(name: string, log: (line: string) => void): ActionValue {
    return { canExecute: true, isExecuting: false, execute: () => log(name) } as ActionValue;
}

export function loggedSearchAction(log: (line: string) => void): ActionValue<{ filterInput: Option<string> }> {
    return {
        canExecute: true,
        isExecuting: false,
        execute: ({ filterInput }: { filterInput: Option<string> }) =>
            log(`On change of the search text: "${filterInput ?? ""}"`)
    } as ActionValue<{ filterInput: Option<string> }>;
}

export interface ComboboxSetup {
    /** Countries selected at first, by code. */
    selected?: string[];
    /** A reference set and a multiple selection, instead of a reference and a single selection. */
    multi?: boolean;
    /** The countries the data source has. */
    rows?: Country[];
    /** The status of the data source. */
    status?: ListValue["status"];
    readOnly?: boolean;
    /** A validation message on the value. */
    validation?: string;
    priority?: string;
    active?: boolean;
    language?: string;
}

/**
 * Complete Combo box props with the defaults of Combobox.xml: a Country data source, an enumeration, a boolean and a
 * few static values, and every value one a person can change. The widget reads the ones its `source` asks for.
 */
export function useCombobox(
    overrides: Partial<ComboboxContainerProps> = {},
    {
        selected = [],
        multi = false,
        rows = countries,
        status,
        readOnly = false,
        validation,
        ...initial
    }: ComboboxSetup = {}
): ComboboxContainerProps {
    const id = `comboBox${useId().replace(/:/g, "")}`;
    const flags = useMemo<Flags>(() => ({ readOnly, validation }), [readOnly, validation]);
    const { datasource: inMemory } = useInMemoryDatasource(rows, { key: keyOf, fields, status });
    // A Mendix list starts with no limit, and the widget's lazy loading relies on that; the in-memory one starts at 0.
    const startedRef = useRef(false);
    useEffect(() => {
        if (!startedRef.current) {
            startedRef.current = true;
            inMemory.setLimit(undefined);
        }
    }, [inMemory]);
    const datasource = useMemo(
        () => ({ ...inMemory, limit: inMemory.limit ?? Infinity, sortOrder: [[nameId, "asc"]] }) as ListValue,
        [inMemory]
    );
    const priority = useEditable<string>(initial.priority, flags, formatPriority, priorities);
    const active = useEditable<boolean>(initial.active, flags, formatActive, universeOfBoolean);
    const language = useEditable<string>(initial.language, flags, formatLanguage);
    const storedCode = useEditable<string>(selected[0], flags, identity);
    const reference = useReference(selected[0], flags);
    const referenceSet = useReferenceSet(selected, flags);
    const singleSelection = useSingleSelection();
    const multiSelection = useMultiSelection(selected);

    return {
        name: "comboBox",
        id,
        tabIndex: 0,
        source: "context",
        optionsSourceType: "association",
        // Studio Pro passes the one attribute the developer picked; the widget takes the enumeration first.
        attributeEnumeration: (overrides.optionsSourceType === "boolean"
            ? undefined
            : priority) as EditableValue<string>,
        attributeBoolean: (overrides.optionsSourceType === "boolean" ? active : undefined) as EditableValue<boolean>,
        optionsSourceDatabaseDataSource: datasource,
        optionsSourceDatabaseItemSelection: multi ? multiSelection : singleSelection,
        optionsSourceAssociationCaptionType: "attribute",
        optionsSourceDatabaseCaptionType: "attribute",
        optionsSourceAssociationCaptionAttribute: nameAttribute,
        optionsSourceDatabaseCaptionAttribute: nameAttribute,
        optionsSourceAssociationCaptionExpression: nameExpression,
        optionsSourceDatabaseCaptionExpression: nameExpression,
        databaseAttributeString: multi ? undefined : storedCode,
        optionsSourceDatabaseValueAttribute: codeAttribute,
        attributeAssociation: multi ? referenceSet : reference,
        optionsSourceAssociationDataSource: datasource,
        staticAttribute: language,
        optionsSourceStaticDataSource: staticValues,
        emptyOptionText: dynamic.available("Select a country"),
        noOptionsText: dynamic.available("No countries found"),
        clearable: true,
        optionsSourceAssociationCustomContentType: "no",
        optionsSourceAssociationCustomContent: optionContent,
        optionsSourceDatabaseCustomContentType: "no",
        optionsSourceDatabaseCustomContent: optionContent,
        staticDataSourceCustomContentType: "no",
        showFooter: false,
        menuFooterContent: (
            <div className="proto-menu-footer">
                <span>{rows.length} countries</span>
                <a
                    className="proto-menu-footer-add"
                    href="https://docs.mendix.com/appstore/widgets/combobox/"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    + Add a new country
                </a>
            </div>
        ),
        selectionMethod: "checkbox",
        selectedItemsStyle: "text",
        selectAllButton: false,
        selectAllButtonCaption: dynamic.available("Select all"),
        customEditability: "default",
        customEditabilityExpression: dynamic.available(true),
        readOnlyStyle: "text",
        onEnterEvent: undefined,
        onLeaveEvent: undefined,
        onChangeFilterInputEvent: undefined,
        ariaRequired: dynamic.available(false),
        ariaLabel: undefined,
        clearButtonAriaLabel: dynamic.available("Clear selection"),
        removeValueAriaLabel: dynamic.available("Remove value"),
        a11ySelectedValue: dynamic.available("Selected value:"),
        a11yOptionsAvailable: dynamic.available("Options available:"),
        a11yNoOptions: dynamic.available("No options available"),
        a11yInstructions: dynamic.available("Use the arrow keys to choose an option, and Enter to select it."),
        lazyLoading: true,
        loadingType: "spinner",
        selectedItemsSorting: "none",
        filterType: "contains",
        filterInputDebounceInterval: 200,
        ...overrides
    };
}
