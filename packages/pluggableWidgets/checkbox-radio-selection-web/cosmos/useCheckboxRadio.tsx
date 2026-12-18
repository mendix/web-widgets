import { Big } from "big.js";
import {
    ActionValue,
    EditableValue,
    ListAttributeValue,
    ListValue,
    ObjectItem,
    ReferenceSetValue,
    ReferenceValue,
    SelectionMultiValue,
    SelectionSingleValue,
    ValueStatus
} from "mendix";
import { ReactElement, useId, useMemo, useState } from "react";
import {
    attrId,
    dynamic,
    EditableValueBuilder,
    list,
    ListAttributeValueBuilder,
    listExpression,
    listWidget
} from "@mendix/widget-plugin-test-utils";
import {
    Country,
    countries,
    formatAccepted,
    formatLanguage,
    formatPriority,
    identity,
    languages,
    priorities
} from "./data";
import type {
    CheckboxRadioSelectionContainerProps,
    OptionsSourceStaticDataSourceType
} from "../typings/CheckboxRadioSelectionProps";

const universeOfBoolean = [true, false];
const nameId = attrId("name");
const codeId = attrId("code");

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

function useSingleSelection(initial: string | undefined): SelectionSingleValue {
    const [selection, setSelection] = useState<ObjectItem | undefined>(() => (initial ? itemOf(initial) : undefined));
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

export interface CheckboxRadioSetup {
    /** Countries selected at first, by code. */
    selected?: string[];
    /** A reference set and a multiple selection, instead of a reference and a single selection. */
    multi?: boolean;
    /** The countries the data source has. */
    rows?: Country[];
    readOnly?: boolean;
    /** A validation message on the value. */
    validation?: string;
    priority?: string;
    accepted?: boolean;
    language?: string;
}

/**
 * Complete Checkbox and radio selection props with the defaults of CheckboxRadioSelection.xml: a Country data source,
 * an enumeration, a boolean and a few static values, and every value one a person can change. The widget reads the
 * ones its `source` and `optionsSourceType` ask for.
 */
export function useCheckboxRadio(
    overrides: Partial<CheckboxRadioSelectionContainerProps> = {},
    {
        selected = [],
        multi = false,
        rows = countries,
        readOnly = false,
        validation,
        ...initial
    }: CheckboxRadioSetup = {}
): CheckboxRadioSelectionContainerProps {
    const id = `checkboxRadio${useId().replace(/:/g, "")}`;
    const flags = useMemo<Flags>(() => ({ readOnly, validation }), [readOnly, validation]);
    const datasource = useMemo(() => list(rows.map(country => itemOf(country.code))) as ListValue, [rows]);
    const priority = useEditable<string>(initial.priority, flags, formatPriority, priorities);
    const accepted = useEditable<boolean>(initial.accepted, flags, formatAccepted, universeOfBoolean);
    const language = useEditable<string>(initial.language, flags, formatLanguage);
    const storedCode = useEditable<string>(selected[0], flags, identity);
    const reference = useReference(selected[0], flags);
    const referenceSet = useReferenceSet(selected, flags);
    const singleSelection = useSingleSelection(selected[0]);
    const multiSelection = useMultiSelection(selected);

    return {
        name: "checkboxRadioSelection",
        id,
        tabIndex: 0,
        source: "context",
        optionsSourceType: "association",
        attributeEnumeration: priority,
        attributeBoolean: accepted,
        attributeAssociation: multi ? referenceSet : reference,
        optionsSourceAssociationDataSource: datasource,
        optionsSourceAssociationCaptionType: "attribute",
        optionsSourceAssociationCaptionAttribute: nameAttribute,
        optionsSourceAssociationCaptionExpression: nameExpression,
        optionsSourceDatabaseDataSource: datasource,
        optionsSourceDatabaseItemSelection: multi ? multiSelection : singleSelection,
        optionsSourceDatabaseValueAttribute: codeAttribute,
        databaseAttributeString: multi ? undefined : storedCode,
        optionsSourceDatabaseCaptionType: "attribute",
        optionsSourceDatabaseCaptionAttribute: nameAttribute,
        optionsSourceDatabaseCaptionExpression: nameExpression,
        staticAttribute: language,
        optionsSourceStaticDataSource: staticValues,
        noOptionsText: dynamic.available("No options available"),
        optionsSourceCustomContentType: "no",
        optionsSourceAssociationCustomContent: optionContent,
        optionsSourceDatabaseCustomContent: optionContent,
        controlType: "checkbox",
        groupName: undefined,
        customEditability: "default",
        customEditabilityExpression: dynamic.available(true),
        readOnlyStyle: "text",
        onChangeEvent: undefined,
        ariaRequired: dynamic.available(false),
        ariaLabel: undefined,
        ...overrides
    };
}
