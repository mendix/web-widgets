import { action, computed, makeObservable, observable, reaction } from "mobx";
import { BasicSortStore, ListAttributeId } from "../types/store";

/** Texts of the sort select. Read on every use, so an observable source keeps the options up to date. */
export interface SortSelectTexts {
    readonly emptyOptionCaption: string;
}

export class SingleSortController {
    private readonly _sortOrderStore: BasicSortStore;
    private readonly texts: SortSelectTexts;

    direction: "asc" | "desc" = "asc";

    constructor(spec: { store: BasicSortStore; texts: SortSelectTexts }) {
        const { store, texts } = spec;
        this.texts = texts;
        this._sortOrderStore = store;

        const [instruction] = store.sortOrder;
        if (instruction) {
            [, this.direction] = instruction;
        }

        makeObservable<this, "_setDirection">(this, {
            options: computed,
            selected: computed,
            direction: observable,
            toggleDirection: action,
            select: action,
            _setDirection: action
        });
    }

    get options(): Array<{ caption: string; value: string }> {
        const empty = { caption: this.texts.emptyOptionCaption, value: "none" };
        return [empty, ...this._sortOrderStore.options];
    }

    get selected(): ListAttributeId | null {
        const [instruction] = this._sortOrderStore.sortOrder;
        return instruction ? instruction[0] : null;
    }

    private _setDirection = (direction: "asc" | "desc" | null): void => {
        if (direction === null) {
            return;
        }
        this.direction = direction;
    };

    toggleDirection = (): void => {
        this.direction = this.direction === "asc" ? "desc" : "asc";
        if (this.selected) {
            this._sortOrderStore.setSortOrder([this.selected, this.direction]);
        }
    };

    select = (value: string): void => {
        if (value === "none") {
            this._sortOrderStore.setSortOrder();
        } else {
            this._sortOrderStore.setSortOrder([value as ListAttributeId, this.direction]);
        }
    };

    setup(): () => void {
        // Sync direction with the store
        return reaction(() => {
            const [instruction] = this._sortOrderStore.sortOrder;
            return instruction ? instruction[1] : null;
        }, this._setDirection);
    }
}
