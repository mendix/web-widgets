## MODIFIED Requirements

### Requirement: Expand affordance visibility is driven by known children, not by a load-timing-sensitive stored state

The v2 Tree Node widget SHALL determine whether a node is expandable, and therefore whether it shows an expand affordance (chevron/icon), `aria-expanded`, a clickable header or icon, and keyboard expand/collapse, on every render from current facts only. A node is expandable when it currently has at least one child placed under it (`node.children.length > 0`). When "Can expand" is configured, a node is also expandable when "Can expand" evaluates to true for its object, unless the user expanded the node (and has not collapsed it since), the node is expanded, has no children, its "On change" action is not executing, and the data source is not loading (the expandable-but-empty fallback). Expandability MUST NOT be derived from the `hasChildren` widget property, which is unavailable in v2's configuration mode (`parentAssociation` set). It MUST NOT be derived from a stored per-node flag that a later, unrelated data source delivery could incorrectly mutate.

#### Scenario: A node with children shows an expand affordance

- **WHEN** a node has at least one child currently placed under it
- **THEN** the widget renders an expand affordance for that node

#### Scenario: A node with no known children shows no expand affordance (absent a spinner)

- **WHEN** "Can expand" is not configured, a node has no children currently placed under it, and the data source is not currently loading
- **THEN** the widget renders no expand affordance for that node

#### Scenario: Expanding one node does not affect a sibling's expand affordance

- **WHEN** a user expands node A, causing a data source redelivery that includes node B's id (node B was never expanded and has no relation to node A)
- **THEN** node B's expand affordance and underlying children are unchanged from before node A was expanded

#### Scenario: A node declared expandable with no children shows an expand affordance

- **WHEN** "Can expand" evaluates to true for a collapsed node that has no children in the data source
- **THEN** the node shows the expand icon, has `aria-expanded="false"`, and expands on click (per "Open node when") and on Enter, Space and ArrowRight

#### Scenario: A node declared expandable that turns out to be empty loses its affordance

- **WHEN** the user expanded a node declared expandable, its "On change" action (if any) has finished, the data source is no longer loading, and the node still has no children
- **THEN** the node shows neither an expand icon nor a spinner, and has no `aria-expanded` attribute

#### Scenario: A node opened by its attribute keeps its affordance

- **WHEN** "Can expand" evaluates to true for a node with no children, and the node is expanded by its expanded attribute or by "Start expanded" rather than by the user
- **THEN** the node shows its expand icon with `aria-expanded="true"`, collapses on click, icon click, Enter, Space or ArrowLeft (running "On change" with `false`), and on the next expand runs "On change" with `true`

#### Scenario: The affordance comes back when children arrive

- **WHEN** a node in the expandable-but-empty state later gets a child in the data source
- **THEN** the node shows its expand affordance, with `aria-expanded="true"`, and renders the child

#### Scenario: The affordance comes back when the node is collapsed

- **WHEN** a node in the expandable-but-empty state is collapsed (for example its expanded attribute is set to false) and "Can expand" still evaluates to true
- **THEN** the node shows its expand affordance with `aria-expanded="false"`

#### Scenario: "Can expand" false does not hide a node's real children

- **WHEN** "Can expand" evaluates to false for a node that has children in the data source
- **THEN** the node shows its expand affordance, as it does when "Can expand" is not configured

### Requirement: A loading spinner is shown only while the datasource is genuinely fetching, never as stored per-node state

The v2 Tree Node widget SHALL show a loading spinner in place of the expand affordance for a node in two cases. The first is a node with no known children yet, exactly while `datasource.status === ValueStatus.Loading`. The second is a node whose own "On change" action is executing, exactly while `onChange.get(item).isExecuting` is true, whether or not it has children. Both are render-time computations only. No per-node "is loading" flag is stored, so the spinner cannot become stuck and cannot be affected by an unrelated node's resolution.

#### Scenario: Spinner shown while the datasource is loading and children are unknown

- **WHEN** a node has no children placed under it yet and the data source's `status` is `Loading`
- **THEN** the widget shows a spinner in place of the expand affordance for that node

#### Scenario: Spinner clears once the datasource settles, regardless of outcome

- **WHEN** the data source's `status` transitions away from `Loading` and no node's "On change" action is executing
- **THEN** every node's spinner clears immediately, showing an expand affordance where the node is expandable, or no affordance at all where it is not

#### Scenario: Spinner never shows for a node that already has children, unless its action is executing

- **WHEN** a node already has at least one child placed under it and its "On change" action is not executing
- **THEN** the widget never shows a spinner for that node, regardless of `datasource.status`

#### Scenario: Spinner shows while the node's own action executes

- **WHEN** a node's "On change" action is executing
- **THEN** that node shows the spinner, and nodes whose actions are not executing do not show a spinner because of it

#### Scenario: A stalled or filter-ignoring datasource never produces a stuck spinner

- **WHEN** a microflow data source ignores `setFilter` and its `status` never transitions to `Loading` for a given fetch attempt
- **THEN** no node is left showing a spinner indefinitely as a result of that fetch attempt

### Requirement: A node's expanded or collapsed state survives a tree rebuild

The v2 Tree Node widget SHALL remember each node's expanded/collapsed state by item id and restore it when that node is re-created during a rebuild of the incremental node map, so a data source refresh never silently collapses the tree the user had opened. A remembered state MUST take precedence over the `startExpanded` default, in both directions. When "Expanded attribute" is configured, a node seen for the first time takes the attribute's value. On a rebuild, a remembered state is restored unless the attribute's value has changed since the widget last read it, in which case the new value is applied.

#### Scenario: Expansion survives new prop instances on refresh

- **WHEN** the Mendix client hands the widget new prop instances on a refresh (which the widget compares by reference and therefore treats as a configuration change, rebuilding the node map)
- **THEN** every re-created node comes back with the expanded/collapsed state it had before the rebuild, not with the `startExpanded` default

#### Scenario: Expansion of remaining nodes survives an item removal

- **WHEN** a single item is deleted from the data source, triggering a rebuild of the node map
- **THEN** the remaining nodes come back with the expanded/collapsed state they had before the removal

#### Scenario: A user-collapsed node stays collapsed even when "Start expanded" is Yes

- **WHEN** "Start expanded" is Yes, the user collapses a node, and a later refresh rebuilds the node map
- **THEN** that node comes back collapsed, because the remembered state wins over the `startExpanded` default

#### Scenario: A node never seen before still follows the configured default

- **WHEN** an item id appears that has no remembered state and "Expanded attribute" is not configured (a genuinely new node)
- **THEN** that node is created directly in the state `startExpanded` dictates (`EXPANDED` or `COLLAPSED_WITH_JS`), never in a stored `LOADING` state

#### Scenario: A local toggle the app does not store survives a rebuild

- **WHEN** "Expanded attribute" is configured, the app does not set it from "On change", the user expands a node whose attribute is false, and a later refresh rebuilds the node map
- **THEN** the node comes back expanded, because the attribute's value did not change
