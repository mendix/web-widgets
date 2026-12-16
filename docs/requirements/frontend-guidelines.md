---
description:
globs:
alwaysApply: true
---

# Frontend Guidelines for Mendix Pluggable Widgets

This guide provides best practices for front-end development in Mendix pluggable widgets, focusing on styling, component structure, naming, and Atlas design system usage. The goal is to ensure consistent, maintainable widget development.

## CSS and SCSS Styling Guidelines

- **Use SCSS for Styles:** Write all widget styles in SCSS files to leverage variables, mixins, and integration with the overall theme.
- **No Inline Styles for Static Design:** Avoid using inline styles. Instead, assign CSS classes defined in SCSS or use Atlas classes.
- **Leverage Atlas UI Classes:** Utilize predefined Atlas classes (e.g., `btn`, `badge`) to ensure a consistent look.
- **Scoped vs Global Styles:** Prefix custom classes with the widget name (e.g., `.widget-combobox`) to avoid conflicts.
- **Responsive Design:** Use relative units and media queries to ensure the widget adapts gracefully to different screen sizes.
- **Avoid Deep Nesting:** Write clear, maintainable CSS without over-nesting or using `!important` unless absolutely necessary.
- **Design Properties and Conditional Classes:** Implement design properties via toggling classes based on user selections in Studio Pro.

## Naming Conventions (Files, Classes, and Components)

- **Component and File Names:** Use PascalCase for React component files (e.g., `ProgressBar.tsx`).
- **Widget Folder Naming:** Use lowercase names with hyphens ending with "web" (e.g., `badge-button-web`).
- **XML Keys and Attribute Names:** Use lowerCamelCase for XML property keys.
- **CSS Class Naming:** Follow a BEM-like convention for custom classes to maintain structure and clarity.

## Component Best Practices

- **Mendix Data API Usage:** Use Mendix API objects (EditableValue, ActionValue, etc.) correctly, checking conditions such as `canExecute` before calling actions.
- **State Management:** Use React state for UI-specific state and rely on Mendix props for persistent data. There are usages of Context and State management tools(mobx)
- **Performance Considerations:** Optimize renders, avoid heavy computations, and consider memoization.
- **Clean Up:** Ensure any event listeners or timers are cleaned up appropriately.
- **No Direct DOM Manipulation:** Use React's state and props to drive UI changes rather than direct DOM queries.
- **Accessibility:** Use semantic HTML, proper ARIA attributes, and ensure keyboard navigation is supported.

## Using Atlas UI and Theming

- **Consistent Look and Feel:** Ensure widgets integrate with Atlas UI by using default Atlas classes for common elements.
- **Custom Themes Support:** Build widgets so that they naturally adopt custom Atlas themes without hard-coded values.
- **Layout and Sizing:** Use flexible layouts (e.g., percentage widths, flexbox) that adapt to container sizes.
- **No Overriding Atlas Core Classes:** Do not override core Atlas classes; wrap widget elements if custom styling is needed.
- **Example – Consistent Button:** Use `<button class="btn btn-secondary" type="button">Click</button>` instead of custom-styled divs.

## Accessibility Requirements

- Follow WCAG 2.2 AA standards
- **Name the pattern, check every mode.** An interactive widget implements a WAI-ARIA Authoring Practices pattern (combobox, listbox, tabs, dialog, grid…). Name it, then check the rendered roles, states and properties against it in every mode the widget can be configured in: each selection mode, read-only, empty, loading, error. A setting that changes behavior usually changes what the pattern requires.
- **axe passing isn't conformance.** axe reports ARIA that is invalid, not a pattern that is incomplete.
- **Prefer semantic HTML over ARIA** - use native elements (`<button>`, `<nav>`, `<dialog>`) before adding ARIA attributes
    - First rule of ARIA: don't use ARIA if semantic HTML achieves the same result
    - Only add ARIA when the native element doesn't convey the right semantics (e.g., `role="menu"` for dropdown menus vs navigation links)
- Implement full keyboard navigation for interactive elements:
    - Arrow keys for menu/list navigation
    - Enter/Space for activation
    - Escape for dismissal
    - Tab for focus management
- Use roving tabindex pattern for lists/menus (active item: tabIndex=0, others: tabIndex=-1)
- For floating elements (menus, tooltips, popovers): use Floating UI's accessibility hooks
    - `useRole`, `useDismiss`, `useListNavigation`, `FloatingFocusManager`
- Test accessibility changes with unit tests (ARIA attributes, keyboard handlers), component tests where the browser decides the result (focus order, where focus lands, the active option scrolled into view), and E2E tests (navigation flows)
- **Contrast checking** - Minimum ratios: 4.5:1 for normal text, 3:1 for large text (AA standard) and GUI elements
- **Less is more** - avoid over-engineering accessibility; focus on what actually improves screen reader and keyboard user experience
