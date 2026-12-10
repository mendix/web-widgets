import type { ListAttributeValue, ListValue, ObjectItem } from "mendix";
import { ListValueBuilder } from "../builders/ListValueBuilder.js";

type Filter = NonNullable<ListValue["filter"]>;
type Operand = { type: "attribute"; attributeId: string } | { type: "literal"; value: unknown };

export interface ListValueServerOptions {
    /** The list attributes a filter can refer to; the server reads item values through them. */
    attributes?: ReadonlyArray<ListAttributeValue<any>>;
    /** The limit before the widget sets one. Defaults to no limit. */
    limit?: number;
    /** Holds every change as a `loading` list until `respond()`, as the client does while it reloads. */
    deferred?: boolean;
}

/**
 * A fake datasource that answers `setFilter` and `setLimit` as the Mendix client does: `view()`
 * returns the list the widget would get next, its items filtered and limited. A filter is read in
 * the shape of the `mendix/filters/builders` mock; string functions ignore case, as the client's
 * do. The view keeps its identity until something changes.
 */
export class ListValueServer {
    filter: ListValue["filter"] = undefined;
    limit: number;
    pending = false;
    private current?: ListValue;

    constructor(
        public readonly items: ObjectItem[],
        private readonly options: ListValueServerOptions = {}
    ) {
        this.limit = options.limit ?? Infinity;
    }

    /** The items the current filter matches, before the limit. */
    get matching(): ObjectItem[] {
        const { filter } = this;
        return filter ? this.items.filter(item => this.test(filter, item)) : this.items;
    }

    view(): ListValue {
        this.current ??= this.build();
        return this.current;
    }

    /** Ends a deferred reload: the next view is available again. */
    respond(): void {
        this.pending = false;
        this.current = undefined;
    }

    private change(): void {
        this.pending = this.options.deferred === true;
        this.current = undefined;
    }

    private build(): ListValue {
        const builder = new ListValueBuilder();
        const matching = this.matching;
        if (this.pending) {
            builder.isLoading();
        } else {
            builder.withItems(matching.slice(0, this.limit)).withHasMore(matching.length > this.limit);
        }
        builder.withLimit(this.limit);
        const list = builder.build();
        (list.setFilter as jest.Mock).mockImplementation((filter: ListValue["filter"]) => {
            this.filter = filter;
            this.change();
        });
        (list.setLimit as jest.Mock).mockImplementation((limit: number | undefined) => {
            this.limit = limit ?? Infinity;
            this.change();
        });
        return { ...list, filter: this.filter };
    }

    private test(filter: Filter, item: ObjectItem): boolean {
        const condition = filter as unknown as { name: string; args?: Filter[]; arg1?: Operand; arg2?: Operand };
        switch (condition.name) {
            case "and":
                return condition.args!.every(arg => this.test(arg, item));
            case "or":
                return condition.args!.some(arg => this.test(arg, item));
        }
        const left = this.read(condition.arg1!, item);
        const right = this.read(condition.arg2!, item);
        const text = (value: unknown): string => String(value ?? "").toLowerCase();
        switch (condition.name) {
            case "=":
                return text(left) === text(right);
            case "!=":
                return text(left) !== text(right);
            case "contains":
                return text(left).includes(text(right));
            case "starts-with":
                return text(left).startsWith(text(right));
            case "ends-with":
                return text(left).endsWith(text(right));
            default:
                throw new Error(`ListValueServer does not apply the "${condition.name}" filter`);
        }
    }

    private read(operand: Operand, item: ObjectItem): unknown {
        if (operand.type === "literal") {
            return operand.value;
        }
        const attribute = this.options.attributes?.find(attr => attr.id === operand.attributeId);
        if (!attribute) {
            throw new Error(`ListValueServer has no attribute ${operand.attributeId}; pass it in "attributes"`);
        }
        return attribute.get(item).value;
    }
}
