## Context

Tree Node v2 (`parentAssociation` set) builds its tree incrementally in `useIncrementalTreeData.ts` and keeps the data source filter in sync with `useInfiniteTreeNode.ts`, which pre-loads one level ahead of everything rendered. `CONTEXT.md` records the rules that came out of WC-3564, and this change must keep them:

- v2 never reads `props.hasChildren`. It is hidden in v2 and `undefined` at runtime.
- `LOADING` is a render-time spinner decision, never stored on a node.
- Expanded state is remembered per id in `statesByIdRef` across rebuilds. The remembered state beats `startExpanded`.
- The pre-load parent set is derived from the current tree, ancestry-only, never accumulated from delivery history.
- Any change to `setFilter` or reload timing needs live verification at depth ≥ 4.

Today a node is expandable only when `node.children.length > 0`, its state changes only through `onNodeClick`, and nothing outside the widget can observe or drive it.

## Goals / Non-Goals

**Goals:**

- Let the app declare per node that it can expand before any children exist (`canExpand`).
- Let the app read and drive each node's expanded state through a Boolean attribute (`expandedAttribute`). The widget reads it; the app writes it, including from "On change" to store user toggles (the client API makes datasource-linked attributes read-only).
- Run an action on user-initiated toggles only, with the new state as an action variable (`onChange`). Show per-node loading feedback while it runs, and reload the data source once when it finishes.
- Keep every 3.11.7+ behavior identical when none of the new properties is configured.

**Non-Goals:**

- v1 (manual nesting) mode.
- Changing the look-ahead pre-load or `deriveDesiredParentIds` (decided: keep look-ahead, see D7).
- Fetching or auto-expanding the ancestors of a deep node whose attribute is true.
- Widget-side detection of newly added children. "Expand after adding a child" is done by the app setting `Parent.Expanded = true`.
- "Expand all / collapse all" actions. They are a possible follow-up and are already achievable with the attribute.

## Decisions

### D1: Property shape and Studio Pro visibility

| Key                 | XML type                                                                                                                       | TS type (generated)                                   | Group            |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------- | ---------------- |
| `canExpand`         | `expression`, `dataSource="datasource"`, `required="false"`, return type Boolean                                               | `ListExpressionValue<boolean> \| undefined`           | Advanced tab     |
| `expandedAttribute` | `attribute`, `dataSource="datasource"`, `required="false"`, attribute type Boolean                                             | `ListAttributeValue<boolean> \| undefined`            | Advanced tab     |
| `onChange`          | `action`, `dataSource="datasource"`, `required="false"`, `<actionVariable key="expanded" caption="Expanded" type="Boolean" />` | `ListActionValue<{ expanded: boolean }> \| undefined` | New "Events" tab |

Captions follow the ticket: "Can expand", "Expanded attribute", "On change".

`getProperties`:

- `parentAssociation` empty: hide `canExpand`, `expandedAttribute`, `onChange`. This sits next to the existing `noDataMessage` hide.
- `expandedAttribute` set: hide `startExpanded`. The attribute is the single source of the initial state.

**Rejected: reusing `hasChildren` for "Can expand".** It is hidden in v2 and has no default, so it is `undefined` at runtime (WC-3564 crash). Changing that would also change its v1 meaning ("shows the children drop zone"). A separate, optional property keeps both modes honest.

**Verified at implementation:** the typings generator accepts `required="false"` on the expression and emits `canExpand?: ListExpressionValue<boolean>`. Whether Studio Pro 10.21 accepts it still needs a check when the test project is updated. If it does not, use `defaultValue="false"`; "always false" gives exactly the current behavior.

### D2: Expandability is a render-time decision, with an empty-node fallback that is also render-time

In `renderRecursiveNode`:

```
hasChildren   = node.children.length > 0
isExecuting   = onChange?.get(item).isExecuting ?? false
isExpanded    = treeNodeState === EXPANDED
settledEmpty  = isExpanded && isOpenedByUser && !hasChildren && !isExecuting && !isDatasourceLoading
isExpandable  = hasChildren || (canExpand?.get(item).value === true && !settledEmpty)
```

`isExpandable` replaces `hasChildren` for the icon, the `aria-expanded` presence, header/icon clickability, and the keyboard handler. The body (`ul role="group"`) still renders only when `hasChildren`. An expanded node with no children has nothing to render, and rendering an empty group would put an empty `role="group"` in the accessibility tree.

`isOpenedByUser` is true when the user's last toggle of the node was an expand (a set of ids in the component, not a field on the node). Added after QA (WC-3636 issue 2): a node opened by its attribute or by "Start expanded" ran no action, so nothing has asked for its children. Without this term it read as settled-empty on first render, had no icon, and could not be opened in icon-click mode or by keyboard. It now keeps its icon; collapsing and reopening it runs "On change" and loads its children.

The expandable-but-empty fallback has no stored "resolved empty" flag. Apart from `isOpenedByUser`, it reads only current facts: expanded, no children, nothing executing, data source not loading. This is the same principle as the WC-3564 `LOADING` fix: nothing persisted can get stuck. Consequences:

- After the user expands a lazy node, the sequence is: spinner while `isExecuting` → spinner while the reload runs (`!hasChildren && isDatasourceLoading`) → children, or no icon.
- The icon comes back when children arrive, or when the node stops being expanded (an attribute set to false) while `canExpand` is still true.
- **Deviation from the ticket's wording**, recorded on purpose: the ticket says the icon comes back "if Can expand … changes later." With a render-time rule, a node that stays expanded and empty shows no icon even if `canExpand` re-evaluates to true. Bringing the icon back while the node is still expanded would show a "collapse" affordance on a node with nothing under it. A stored flag would bring back exactly the class of stale-state bug `CONTEXT.md` warns about. Reopen this if product wants a retry affordance.
- **Gap risk, mitigated in implementation:** between the click and the first `isExecuting` prop, and between the action finishing and the reload's `Loading` status, the node would briefly read as settled-empty and lose its icon. D5 keeps the node "pending" from the click until the reload has delivered, and the spinner (and `isExpandable`) treat pending as executing. That pending set is in-flight bookkeeping, not node state.

Spinner condition becomes `isExecuting || (!hasChildren && isDatasourceLoading)`. `isExecuting` comes from `onChange.get(item)` at render, as the ticket requires, and is never stored on the node.

### D3: Expanded-state resolution: remembered local state, overlaid by observed attribute changes

There are three sources of a node's state: the attribute (when configured), the remembered per-id state (`statesByIdRef`), and `startExpanded`. The ticket says the attribute takes "precedence over statesByIdRef and startExpanded" and is "applied only on value change." Taken literally, "precedence on every rebuild" breaks the case where the app does not store toggles: the user toggles locally, the attribute stays false (the widget cannot write it), and the next rebuild (which happens on almost every refresh, see `CONTEXT.md`) would undo the toggle. So precedence is defined as **"the attribute wins whenever its value is new information"**:

1. New `observedExpandedByIdRef: Map<string, boolean | undefined>` ref in `useIncrementalTreeData`. It holds the attribute value the widget last _read from the data_. Like `statesByIdRef`, it survives rebuilds and is never pruned.
2. **Node creation:** `state = statesByIdRef.get(id) ?? fromAttribute(value) ?? (startExpanded ? EXPANDED : COLLAPSED_WITH_JS)`. A node seen for the first time takes the attribute value directly, so there is no flash of the default.
3. **Every delivery, for every known node:** read `value = expandedAttribute.get(item).value`. If `value !== observedExpandedByIdRef.get(id)`, record it, and if it is a boolean, apply it:
    - `true` → `EXPANDED`
    - `false` → `COLLAPSED_WITH_CSS` if the node was ever rendered expanded, otherwise `COLLAPSED_WITH_JS`. This matches what a click does today, so `deriveDesiredParentIds` sees the same states it would after a click.
4. **User toggle:** update the node state; never write the attribute (the client API makes every `ListAttributeValue` read-only; confirmed live, WC-3636 QA issue 1). **Do not** touch `observedExpandedByIdRef`. When the app stores the toggle from "On change", the new value is observed on the next delivery and applied as a no-op (it already matches). A stale delivery that still carries the old value equals `observedExpandedByIdRef`, so it is ignored. This is how "a stale refresh doesn't overwrite a click in flight" is met without timing assumptions.
5. **App does not store toggles:** the toggle works locally. The attribute value never changes, so step 3 never fires, and the local toggle survives rebuilds through `statesByIdRef`. Accepted limit (WC-3636 QA issue 3): a microflow that sets a value the attribute already holds changes nothing observable, so "Collapse all" skips a node the user opened and "Expand all" skips one they closed.
6. `value === undefined` (attribute not available yet, or empty) is recorded but never applied.

The attribute is read by the same effect that builds the tree. A change to an object's attribute value hands the widget a new `expandedAttribute` instance, so that instance goes into the effect's inputs. It must **not** go into `isConfigChanged`, which would turn every toggle into a rebuild. The rebuild is non-destructive, but it costs a full re-placement and it is not a config change.

After step 3 applies any `true`, the hook signals the component to call `syncPreloadFilter()`. This is the "children are fetched as for a user expand" requirement. It is the same call `onNodeClick` makes today.

Collapse never touches descendants, either in state or in the attribute. Re-expanding restores the subtree as it was. This already holds, because a collapse changes only the clicked node's `treeNodeState`.

**Rejected: a separate `useExpandedAttributeSync` hook with its own effect.** It would run after the tree effect, so a node created with `startExpanded` and corrected one effect later renders once in the wrong state. It would also need its own copy of the node map.

### D4: `onChange` fires only from user interaction, after state and attribute are updated

`onNodeClick` is reached only from the header/icon click handlers and `onKeyDownHandler` (Enter, Space, ArrowRight, ArrowLeft), so it is by construction the user-interaction path. The order inside it is:

1. Compute `next = !isExpanded`. Set `treeNodeState` (the existing logic). If the node is not expandable (a header click on a leaf), stop here: the stored state still flips as in 3.11.x, but no action runs.
2. Record the node in `openedByUserIdsRef` on expand, remove it on collapse (D2).
3. When expanding, call `syncPreloadFilter()` (unchanged).
4. `const action = onChange?.get(item)`. If `action?.canExecute`, call `action.execute({ expanded: next })` and start tracking it (D5).
5. `forceRender`.

The attribute-sync path in D3 never calls `onNodeClick` or `execute`. That is the guarantee behind "onChange does not run on programmatic change."

There is no `isExecuting` guard: a second toggle while the action runs updates the state and executes again (Mendix's own `disabledDuringExecution` handling applies). Blocking the toggle would make the UI ignore input with no feedback. Revisit if live testing shows overlapping executions are a problem for the lazy-load pattern.

### D5: Reload once after a node's action finishes: an edge detector, not node state

`ActionValue.execute()` returns nothing, so the end of an action is only visible through new prop instances. Hook `useActionReload(datasource, onChange)` returns `trackExecution(item)` and `isActionPending(item)`, and tracks each **user-started** action per id through three phases:

- `started`, set by `onNodeClick` after `execute`. It becomes `executing` when `isExecuting` is seen true. If a **new** `onChange` instance already reports the action idle, the action was too fast to observe and it goes straight to `reloading`. An unchanged instance means the client has not reported anything yet, so the hook keeps waiting.
- `executing` becomes `reloading` when `isExecuting` turns false.
- On entering `reloading`, `datasource.reload()` is called **once** per commit, however many ids finished in it. The entry records the `items` array at that moment and ends when a new array arrives and the datasource is not loading.

An id whose item left the current delivery is dropped. Every phase change arrives as a new `onChange` or `datasource` instance, so the effect depends on exactly those two. While an id is pending, the node shows the spinner (D2).

**Risk:** this relies on the Mendix client handing over a new `onChange` instance when `isExecuting` changes, and a new `items` array after `reload()`. Jest cannot prove either. If one does not hold, a node can keep its spinner. Live verification must cover a delayed microflow, a no-delay nanoflow and a microflow datasource.

The reload causes a rebuild. States survive through `statesByIdRef` and attribute bookkeeping survives through `observedExpandedByIdRef`, so nothing collapses.

### D6: `minimumMXVersion` raised to 10.21.0

Action variables need Mendix 10.21 (per the ticket). The widget's `package.json` goes from `9.17.0` to `10.21.0`. The Data Widgets module already declares `10.24.0.73019`, so module users see no change. This is a breaking change for standalone users below 10.21, who stay on 3.11.x. It is called out in the changelog.

### D7: The pre-load filter is unchanged

`deriveDesiredParentIds` and the `setFilter` timing are not modified (decided with the user: keep look-ahead). The derived set still depends only on ancestry and `treeNodeState`. The attribute can change `treeNodeState`, but only from values in the data, never from the filter's output, and only when a value changes (D3). The tree → filter → tree cycle therefore still reaches a fixed point: a delivery caused by a filter change carries the same attribute values, so it applies nothing new.

A node with attribute `true` under a collapsed ancestor is created `EXPANDED`. It is in the set only as a look-ahead child of a visible node and is never in a recursion level, so its children are not fetched until its ancestors are expanded. That is exactly the "not yet loaded" behavior in the ticket, with no new code.

For lazy-load nodes the look-ahead still issues the `parent = N` retrieve, which returns nothing until the action creates children. That costs one retrieve and is accepted. Skipping it when `canExpand` is configured is a possible follow-up that needs live verification.

## Risks / Trade-offs

- **Prop-instance assumptions** (D5): reload and spinner clearing depend on the client handing over new `onChange` and `items` instances. Covered by unit tests for each phase, including the "too fast to observe" case; the runtime assumption needs live verification.
- **Breaking minimum version** (D6): standalone users below 10.21 cannot upgrade. Documented in the changelog. The module is unaffected.
- **Deviation from the ticket's "icon comes back if Can expand changes"** (D2): an expanded, settled-empty node shows no icon until it is collapsed or gets children. Product should confirm.
- **Precedence refinement** (D3): "attribute wins on change, remembered state otherwise" rather than "attribute always wins". This is required for the read-only case. Reviewers should check it against the ticket's acceptance criteria. Every listed criterion is still met.
- **Mock limits:** Jest can model `isExecuting` and `status` transitions, but not the real loading window or a real association graph (`CONTEXT.md`). Live verification at depth ≥ 4 with retrieve logging is part of done.

## Migration Plan

- No data or model migration. All three properties are optional and default to "not configured", which is the 3.11.x behavior.
- Standalone Tree Node on Mendix < 10.21: stay on the previous version.
- Rollback: revert the widget. Pages that configured the new properties will show a widget definition update in Studio Pro.

## Open Questions

- Resolved: look-ahead is kept (D7). The node opens immediately with a spinner (D2, D4). Property names follow the ticket (D1).
- Product: accept the D2 deviation (no retry icon on an expanded, settled-empty node)?
- Studio Pro check: optional `expression` support at 10.21 (D1).
