---
description:
globs:
alwaysApply: true
---

# Widget Data Flow & Backend Integration

Although pluggable widgets are primarily client-side components, they operate within the Mendix ecosystem. This document explains how data flows between a widget and the Mendix runtime, and how events are handled.

## Widget XML Configuration and Mendix Runtime

- **Property Types and Mendix Data:**
    - **attribute:** Provided as an EditableValue object.
    - **textTemplate:** Passed as a DynamicValue<string>.
    - **objects/object:** Provided as a ListValue or ObjectValue.
    - **Simple types** (enumerations, strings, numbers, booleans): Passed as plain JS values. These are static props; see [Static props never change](#static-props-never-change).
    - **action:** Provided as an ActionValue with methods like `execute()`. **Exception:** when an action is linked to an attribute or association as its `onChange` handler (system-managed), the Mendix runtime invokes it automatically and it is **not** passed to the widget as a prop. Such actions are intentionally absent from the generated `*ContainerProps` typings — this is correct, not a sync issue.
- **Offline Capable:** XML can mark widgets as offline capable, meaning they are designed to work without a network connection.

## Data Flow: Reading and Updating Data

- **Initial Data Loading:** On page load, Mendix supplies data via props (e.g., EditableValue, DynamicValue). Widgets should render loading states if data is not yet available.
- **Two-Way Data Binding:** For interactive widgets, changes are pushed back using methods like `EditableValue.setValue()`.
- **Events and Actions:** User-triggered events call ActionValue's `execute()` method (after checking `canExecute`) to run Mendix microflows or nanoflows.

## Mendix Client and Widget Lifecycle

- **Instantiation:** Mendix creates the widget component on page load and passes the required props.
- **Re-rendering:** Changes in Mendix data trigger re-rendering via updated props. Each changed value arrives as a new object; see [Dynamic values are immutable snapshots](#dynamic-values-are-immutable-snapshots).
- **Destruction:** Widgets unmount when removed; cleanup (e.g., event listeners) should occur during unmount.
- **Communication with the Server:** Widgets trigger server-side logic indirectly via microflows or nanoflows, using data source properties when needed.

### Static props never change

Simple-type props (enumerations, strings, numbers, booleans) are **constants for the lifetime of a widget instance**. They never change between re-renders. They change only when the app developer reconfigures the app and redeploys, which means a completely new page load. Only dynamic values change between re-renders; see [Dynamic values are immutable snapshots](#dynamic-values-are-immutable-snapshots).

What this means:

- Read static props once, for example when a store or controller is constructed, and keep them as plain fields, never as observables.
- Never write a test that changes a static prop between renders, because that can't happen.

### Dynamic values are immutable snapshots

Every dynamic prop (EditableValue, DynamicValue, ListValue, ActionValue, SelectionValue, ReferenceValue, and the rest) is a read-only snapshot of its state at the moment of the render. The Mendix client never changes an object after passing it to the widget. When anything about a value changes, the widget re-renders and receives a **new** object for that prop. This covers changes to:

- the data, for example after `setValue`, `setSelection`, a microflow or another widget writing the same attribute
- the status, for example `loading` → `available` or `available` → `unavailable`
- its metadata: validation, read-only, formatter, `canExecute`, `isExecuting`, a list's limit, offset or filter

A new object means the value **may** have changed, not that it did:

- Usually an unchanged value keeps its object, and each prop is replaced on its own.
- Some events, such as a rollback or a refresh in the client, give every prop of the object a new object, even when its content is the same.
- A render doesn't mean new props: the widget can render again with the same props object, for example when its parent renders.

What this means for widget code:

- Read values from the current props. A reference to an older object keeps showing old data.
- `setValue` and `setSelection` don't change the object you call them on. The new value arrives as a new object in a later render.
- Use object identity as a trigger to re-read, for example as a React dependency or the input of a MobX computed (`observable.ref`). A change always brings a new object, but a new object may hold the same data.
- List attributes and expressions (`ListAttributeValue`, `ListExpressionValue`) can keep their object while `get(item)` returns new data, for example after a commit. Depend on the list and the item too, not only on the list attribute.
- Objects inside a value follow the same rule. For example, a list's items can be new objects after a reload, so compare items by `id`, not by reference.
- Uncommitted changes reach the values bound to an object, but not the lists that contain it. Until the change is committed and the list reloads, the list item shows the old data and the bound value shows the new. Match list items to a value by `id`, not by caption, and read the object's current state from the bound value.

Unit test mocks must behave the same way: give the widget a new object on the next render instead of changing the one it already has.

### Attributes linked to a data source are read-only

An attribute property linked to a data source (`dataSource="..."` in the XML) arrives as a `ListAttributeValue`. The `EditableValue` that `get(item)` returns is always read-only, and its `setValue` throws "This operation is not yet supported on attributes linked to a datasource". This holds in Mendix 10.24 to 11.17 (checked in running apps on 11.15 and 11.17), also for full objects and inside an editable data view, so a widget can't write an attribute of a list item.

Unit test mocks return writable values, so a feature that writes such an attribute passes its unit tests and does nothing in an app. Verify it in a running app (e2e). To change list items, let the user run an action on the item (`ListActionValue`) whose microflow or nanoflow makes the change.

## Example: DataGrid2 Interaction

- A DataGrid widget receives a ListValue for data.
- Sorting or row click events trigger ActionValues that may call microflows.
- Updates to the data source result in re-rendering of the widget.
