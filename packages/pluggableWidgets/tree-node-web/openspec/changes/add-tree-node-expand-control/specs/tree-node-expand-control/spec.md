## ADDED Requirements

### Requirement: A user toggle runs the "On change" action once, with the new state

When "On change" is configured, the v2 Tree Node widget SHALL execute the node object's "On change" action exactly once per user-initiated expand or collapse, passing the action variable `expanded` with the node's new state. It SHALL execute only when the action's `canExecute` is true. User-initiated means a click on the header or icon (per "Open node when"), or Enter, Space, ArrowRight (expand) or ArrowLeft (collapse) on the tree item.

#### Scenario: Expanding by click runs the action with expanded = true

- **WHEN** the user expands a collapsed node by clicking it (header or icon, per "Open node when")
- **THEN** that node's object's "On change" action runs once with `expanded = true`

#### Scenario: Expanding by keyboard runs the action with expanded = true

- **WHEN** the user expands a collapsed node with Enter, Space or ArrowRight
- **THEN** that node's object's "On change" action runs once with `expanded = true`

#### Scenario: Collapsing runs the action with expanded = false

- **WHEN** the user collapses an expanded node by click, Enter, Space or ArrowLeft
- **THEN** that node's object's "On change" action runs once with `expanded = false`

#### Scenario: An action that cannot execute is not executed

- **WHEN** the user toggles a node whose "On change" action has `canExecute` false
- **THEN** the node still toggles, and the action is not executed

#### Scenario: Only the toggled node's action runs

- **WHEN** the user toggles node A
- **THEN** no other node's "On change" action is executed

### Requirement: A programmatic change never runs the "On change" action

The v2 Tree Node widget SHALL NOT execute "On change" when a node's expanded state changes for any reason other than user interaction. This includes a change to the expanded attribute, the initial state, a rebuild, or a data source reload.

#### Scenario: A microflow changing the attribute does not run the action

- **WHEN** a microflow or nanoflow changes a loaded node's expanded attribute, and the node expands or collapses to match
- **THEN** "On change" is not executed for that node or any other node

#### Scenario: The initial state does not run the action

- **WHEN** the tree loads with nodes expanded by their attribute or by "Start expanded"
- **THEN** "On change" is not executed

### Requirement: The data source reloads once after a node's action finishes

When a node's "On change" action, started by a user toggle, finishes executing, the v2 Tree Node widget SHALL call `datasource.reload()` once. Several actions that finish at the same time cause a single reload. Children committed by the action then appear under the node without a page refresh, for database and microflow data sources alike.

#### Scenario: Children created by the action appear after it finishes

- **WHEN** the user expands a node, and its "On change" action creates and commits children for it and then finishes
- **THEN** the widget reloads the data source once, and the new children appear under the node, expanded

#### Scenario: No reload while the action is still executing

- **WHEN** a node's "On change" action is still executing
- **THEN** the widget has not reloaded the data source because of it

#### Scenario: No reload without a user-started action

- **WHEN** no "On change" action was started by the user
- **THEN** the widget never calls `datasource.reload()`

### Requirement: The expanded attribute sets the initial expanded state

When "Expanded attribute" is configured, the v2 Tree Node widget SHALL create every node it has not seen before in the state its attribute value gives: expanded for true, collapsed for false. An empty or unavailable value falls back to the `startExpanded` default. "Start expanded" is not available in Studio Pro while "Expanded attribute" is set.

#### Scenario: Initial state follows the attribute

- **WHEN** the tree first loads with "Expanded attribute" configured
- **THEN** every loaded node with attribute true is expanded and every loaded node with attribute false is collapsed

#### Scenario: A node under a collapsed ancestor applies its attribute when it becomes visible

- **WHEN** a node's attribute is true but one of its ancestors is collapsed
- **THEN** the widget does not fetch that node's children or expand its ancestors, and once the user expands the ancestors, the node is shown expanded with its children

### Requirement: A change to the expanded attribute expands or collapses the node

When "Expanded attribute" is configured and the value the widget reads for a loaded node differs from the value it last read for that node, the v2 Tree Node widget SHALL expand the node (true) or collapse it (false), and fetch its children as for a user expand. A value equal to the one last read SHALL NOT change the node's state.

#### Scenario: A microflow expands a node

- **WHEN** a microflow or nanoflow sets a loaded, collapsed node's attribute to true
- **THEN** the node expands without user action, its children are fetched, and they render with correct expand affordances

#### Scenario: A microflow collapses a node

- **WHEN** a microflow or nanoflow sets a loaded, expanded node's attribute to false
- **THEN** the node collapses without user action

#### Scenario: Adding a child and expanding the parent in one microflow

- **WHEN** a microflow creates a child of node P and sets P's attribute to true
- **THEN** after it runs, P is expanded and the new child is visible

#### Scenario: A stale refresh does not undo a click

- **WHEN** the user expands a node, and a data source delivery that still carries the node's previous attribute value (false) arrives before the new value
- **THEN** the node stays expanded

#### Scenario: Collapsing a node leaves its descendants unchanged

- **WHEN** a node with expanded descendants is collapsed, by the user or through its attribute
- **THEN** the descendants' attribute values are unchanged, and re-expanding the node shows its subtree as it was

### Requirement: A user toggle does not write the expanded attribute; the app stores it from "On change"

The client API makes every attribute linked to a data source read-only for the widget. The v2 Tree Node widget SHALL NOT write the expanded attribute. On a user toggle it SHALL toggle the node locally and run "On change" with the new state, so the app can store that state in the attribute. When the app stores it, a later change of the attribute by the app SHALL apply as for any other change.

#### Scenario: Toggle does not write the attribute

- **WHEN** the user toggles a node and "Expanded attribute" is configured
- **THEN** the node toggles, the widget does not write the attribute, no error is shown, and "On change" runs with the new state

#### Scenario: The app stores the toggle, then changes it again

- **WHEN** the user collapses a node, "On change" sets its attribute to false, and a microflow later sets it to true
- **THEN** the node expands

### Requirement: The new properties are configurable only for the parent-association mode

The Tree Node widget SHALL show "Can expand", "Expanded attribute" and "On change" in Studio Pro only when "Parent association" is set. It SHALL hide "Start expanded" while "Expanded attribute" is set. When none of the three properties is configured, the v2 widget SHALL behave exactly as it did before they existed. The v1 (manual nesting) configuration and behavior are unchanged.

#### Scenario: v1 configuration does not show the new properties

- **WHEN** "Parent association" is empty
- **THEN** "Can expand", "Expanded attribute" and "On change" are hidden in Studio Pro

#### Scenario: Start expanded is hidden when the attribute is set

- **WHEN** "Parent association" and "Expanded attribute" are both set
- **THEN** "Start expanded" is hidden in Studio Pro

#### Scenario: Unconfigured properties keep previous behavior

- **WHEN** a v2 widget has none of the three new properties configured
- **THEN** expand affordances, spinner, expand state, keyboard handling and data source requests are identical to the previous version
