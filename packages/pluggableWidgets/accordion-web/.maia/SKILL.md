---
name: accordion
description: How to configure the Accordion widget (com.mendix.widget.web.accordion.Accordion). Use when adding or changing an accordion, collapsible sections, expandable panels, FAQ list, or show/hide groups of content with a clickable header.
---

# Accordion

A vertical list of groups. Each group has a header (text or widgets) and content that the user expands or collapses by clicking the header.

## When to use

- Use Accordion for several related sections where the user opens one or a few at a time, for example an FAQ or a long form split into steps.
- Use Accordion when a section's open state must come from an attribute or expression.
- Prefer the native group box for a single collapsible section.
- Prefer the native tab container when sections are peers the user switches between and only one is shown at a time without scrolling.
- Do not use Accordion to show a list of records. Use Gallery or Data grid 2; an Accordion's groups are fixed at design time.

## Recipes

### FAQ or sections with text headers

- `groups` = one item per section, each with:
    - `headerRenderMode` = `text`, `headerText` = the header text
    - `content` = the widgets of the section
- Keep `expandBehavior` = `singleExpanded` (default) to close the other groups when one opens. Use `multipleExpanded` to let several stay open.

### First group open on load

- On the first group: `initialCollapsedState` = `expanded`. Leave the others at `collapsed` (default).

### Open state from an attribute

- Place the Accordion inside a data view.
- On the group: `collapsed` = a Boolean attribute of the context object. `true` collapses, `false` expands. The widget writes the attribute when the user toggles.
- Optional: `onToggleCollapsed` runs when the attribute changes.

### Open state from an expression

- `initialCollapsedState` = `dynamic`, `initiallyCollapsed` = a Boolean expression, for example `$currentObject/IsArchived`, or `$currentObject/Status != MyModule.Status.Done` for an enumeration. Write an enumeration value as `Module.Enumeration.Value`, never as a quoted string: `'Done'` gives a consistency error.
- The group takes the expression's value again each time that value changes. A group the user opened or closed is reset then.

### Header with widgets (icon, badge, attribute value)

- `headerRenderMode` = `custom`, place the widgets in `headerContent`.

### Heavy content

- `loadContent` = `whenExpanded` on groups with large data sources. Content loads the first time the group opens.

### Sections that are always open

- `collapsible` = `false`. All groups show expanded and headers are not clickable.

## Rules

- `groups` needs at least one item.
- `headerText` and `headerHeading` apply only when `headerRenderMode` = `text`. `headerContent` applies only when `headerRenderMode` = `custom`.
- `initiallyCollapsed` applies only when `initialCollapsedState` = `dynamic`, and must return a Boolean.
- With `expandBehavior` = `singleExpanded`, at most one group may have `initialCollapsedState` = `expanded`. Otherwise set `expandBehavior` = `multipleExpanded`.
- With `collapsible` = `false`, these do not apply: `expandBehavior`, `animate`, `showIcon`, `icon`, `expandIcon`, `collapseIcon`, `animateIcon`, and the group state properties `initialCollapsedState`, `initiallyCollapsed`, `collapsed`, `onToggleCollapsed`.
- When `collapsed` is set, the attribute decides the state as soon as the data loads. `initialCollapsedState` only applies before that, so don't use it to override the attribute.
- `showIcon` = `no` hides the header icon; `icon`, `expandIcon`, `collapseIcon` and `animateIcon` then do not apply.
- `icon` applies only when `animateIcon` = `true`. `expandIcon` and `collapseIcon` apply only when `animateIcon` = `false`.
- `visible` is a Boolean expression that hides the whole group. `dynamicClass` is a String expression, for example `'widget-accordion-brand-primary'` (quoted). Atlas brand classes: `widget-accordion-brand-primary`, `-secondary`, `-success`, `-warning`, `-danger`.
- `headerText` is a text template. Write plain text; no quotes are needed.
- `advancedMode` only shows or hides properties in Studio (web). It has no effect at runtime and is hidden in Studio Pro. Leave it at its default.
