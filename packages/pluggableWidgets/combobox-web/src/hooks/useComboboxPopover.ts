import { CSSProperties } from "react";
import { useFloatingMenu } from "./useFloatingMenu";

export interface ComboboxPopover {
    setReference: (node: HTMLElement | null) => void;
    setFloating: (node: HTMLElement | null) => void;
    styles: CSSProperties;
    isPositioned: boolean;
}

/**
 * Positions the menu under the input with floating-ui: fixed strategy, bottom-start, flip,
 * height capped, width matched to the input. `alwaysOpen` is the editor preview's inline menu
 * and disables positioning entirely.
 */
export function useComboboxPopover(isOpen: boolean, options: { alwaysOpen?: boolean } = {}): ComboboxPopover {
    const { refs, floatingStyles, isPositioned } = useFloatingMenu(options.alwaysOpen ? false : isOpen);
    return { setReference: refs.setReference, setFloating: refs.setFloating, styles: floatingStyles, isPositioned };
}
