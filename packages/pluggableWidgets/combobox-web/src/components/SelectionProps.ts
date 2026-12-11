import { ComboboxSnapshot } from "../core/ComboboxSnapshot";

/** What a selection View receives: the snapshot it renders from, and nothing else. */
export interface SelectionProps {
    snapshot: ComboboxSnapshot;
    /** Editor preview only: render the menu inline and always open. */
    keepMenuOpen?: boolean;
    /** Extra class on the root element. */
    className?: string;
}
