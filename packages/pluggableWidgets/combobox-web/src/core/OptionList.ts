import { ComboboxOptionSnapshot } from "./ComboboxSnapshot";

/**
 * One option list of the snapshot across passes. An option whose caption and selected flag are
 * unchanged keeps its object, and the list keeps its array while no option changed, so a View
 * can skip unchanged rows by reference.
 */
export class OptionList {
    private current: readonly ComboboxOptionSnapshot[] = [];

    share(next: readonly ComboboxOptionSnapshot[]): readonly ComboboxOptionSnapshot[] {
        const previous = new Map(this.current.map(option => [option.id, option]));
        let unchanged = next.length === this.current.length;
        const shared = next.map((option, index) => {
            const kept = previous.get(option.id);
            const result = kept && kept.caption === option.caption && kept.selected === option.selected ? kept : option;
            unchanged &&= result === this.current[index];
            return result;
        });
        if (!unchanged) {
            this.current = shared;
        }
        return this.current;
    }
}
