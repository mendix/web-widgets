import { ComboboxCore } from "../core/ComboboxCore";
import { ComboboxSnapshot } from "../core/ComboboxSnapshot";
import { Selector } from "../helpers/types";

/**
 * What a selection View receives: the snapshot it renders from, and the Core for the
 * behaviour hooks that still read the selector directly (downshift and lazy loading). A later
 * commit replaces those hooks and drops `core`.
 */
export interface SelectionProps<S extends Selector> {
    core: ComboboxCore<S>;
    snapshot: ComboboxSnapshot;
    /** Editor preview only: render the menu inline and always open. */
    keepMenuOpen?: boolean;
}
