# Tree Node widget — domain model

## v1 vs v2

`TreeNode.tsx` (root dispatcher) routes by whether `parentAssociation` is configured:

- **`parentAssociation` set → v2** (`src/components/v2/`): self-referencing "infinite tree" mode. One widget instance renders the whole tree; each item's own association tells the engine its parent. Added in 3.11.0.
- **`parentAssociation` unset → v1** (`src/components/v1/`): manual-nesting mode. Each tree level is a separately-configured widget instance, nested inside the parent level's "children" slot in Studio Pro.

### `hasChildren` prop is v1-only, architecturally

`hasChildren: ListExpressionValue<boolean>` (XML caption "Has children") exists so a Studio Pro developer can declare per-item whether a node has children, when there's no other way to know (v1: no association, no structural signal). `TreeNode.editorConfig.ts:38-39` hides this property from Studio Pro whenever `parentAssociation` is configured — i.e. whenever v2 is in use. It has no XML default value, so on a v2 widget instance `props.hasChildren` is `undefined` at runtime, not just "possibly misconfigured." **v2 must never read `props.hasChildren` — it will crash.** (Confirmed live during WC-3564: `TypeError: Cannot read properties of undefined (reading 'get')`.)

For v2, "does this node have children" is derived structurally: `node.children.length > 0`, where `node.children` is populated by matching real association values across the full item set the datasource has delivered so far (`useIncrementalTreeData.ts`). `useInfiniteTreeNode.ts`'s preload mechanism fetches one level ahead of everything rendered, specifically so a node's own children are already known by the time that node is rendered as clickable — this is what keeps `node.children.length > 0` from being stale/late in practice.

There is no cheaper way to know this without fetching. Mendix's pluggable-widget `ListValue` API is one shared, filter-driven list — no per-item "does this have children" or count-only primitive exists for pluggable widgets. Answering "does node N have children" means asking the datasource for items whose parent is N and seeing what comes back; the preload mechanism exists because that's the only way this API surface allows for v2's configuration mode, not because of a missed optimization.

## `TreeNodeState.LOADING` (v2) — spinner, not a stored per-node fact (WC-3564)

Originally (pre-WC-3564) a freshly-created node started in `LOADING` and only left it once its own id reappeared in a _later_ datasource delivery — meant to avoid the expand icon "popping in" late for nodes that would turn out to have children. That resolution criterion was wrong: a microflow datasource always redelivers its full flattened result regardless of the filter passed to `setFilter`, so _any_ later delivery could match, not just one that actually answered a given node's question. Two bugs followed:

- Bug 1: with "Start expanded" = Yes, no later delivery route existed at all for the frozen microflow case — permanent spinner.
- Bug 2: with "Start expanded" = No, expanding any node caused a full redelivery that could wrongly resolve an unrelated, unexpanded node into a childless state — permanently killing its icon.

Fix: `LOADING` is no longer stored on the node at all. A node is created directly as `EXPANDED`/`COLLAPSED_WITH_JS` (per `startExpanded`) — never `LOADING`. The spinner is a pure render-time decision in `TreeNode.tsx`: show it when a node has no known children yet (`node.children.length === 0`) **and** `props.datasource.status === ValueStatus.Loading` — Mendix's own, real-time, first-party "is this datasource actually fetching right now" signal. No per-node bookkeeping, so nothing can be "stuck" (the flag is never persisted) and nothing about one node's resolution can affect another's (it's a single global flag, not a per-node mutation).

A node's expanded/collapsed state, on the other hand, _is_ stored — and is remembered across rebuilds. `useIncrementalTreeData.ts` keeps a `statesByIdRef` map of id → `TreeNodeState` and snapshots every node into it just before a rebuild clears the node map, so a re-created node comes back in the state it had rather than in the `startExpanded` default. This is needed because a rebuild happens far more often than "the configuration changed": `isConfigChanged` compares prop instances by reference and the Mendix client hands over fresh instances on every refresh, and any single item deletion legitimately trips the removed-ids check. Neither is avoidable, so the rebuild is made non-destructive instead. A remembered state deliberately beats `startExpanded` in both directions — a node the user collapsed under "Start expanded" = Yes must stay collapsed across a refresh. The map is never pruned: an id that disappears and comes back within the same session (a filter change, a microflow round-trip) is exactly the case it exists to serve.

Do not reintroduce a `LOADING` arm into that restore path. An earlier version of the state-restore work routed it through a helper whose "nothing remembered" arm returned `TreeNodeState.LOADING` — which is Bug 1's exact mechanism. The restore is a plain fallback: `statesByIdRef.current.get(nodeId) ?? (startExpanded ? EXPANDED : COLLAPSED_WITH_JS)`.

## The incremental node map reuses nodes across updates — two things that has to re-derive

`useIncrementalTreeData.ts` does not rebuild the tree from `datasource.items` on each update; it keeps a node map and reuses nodes across deliveries. That is what makes v2's "children of anything expanded so far, accumulated over many filtered fetches" model work at all, but it means anything derived from a _delivery_ rather than from an _item_ has to be re-derived explicitly, or it silently keeps whatever the first delivery said. Two such things, both fixed under WC-3564:

- **Sibling and root order.** A node used to be appended to `rootsRef`/`parent.children` only on the first delivery its id appeared in; later deliveries took the "already exists" branch, which refreshes `item`/`title`/`parentId` but never touches sibling arrays. So a re-sorted datasource (the real case: a microflow updates the sequence attribute the datasource sorts on) left the tree in its first-load order until the widget remounted. Now an `orderById` map is built from the current delivery's indices and applied as a sort to `rootsRef` and every node's `children` at the _end_ of each update — placement itself is order-independent by design (a child can arrive before its parent, and gets re-placed when the parent shows up), so the end of the pass is the only point where the full delivery order is actually known. A node the current delivery does not mention sorts after every node it does, rather than being shuffled.
- **`items === undefined` is "not delivered yet", not "empty".** The hook used to read `items ?? []`, which made every known id look removed, tripped the removed-ids rebuild, and flashed "no data available" mid-refresh. It now returns early and keeps the tree. This is also what makes the `datasource.status`-driven spinner above correct during a load — the tree stays mounted, so there are real nodes to render a spinner on.

Contrast with v1, which is unaffected by both: it rebuilds from `datasource.items` on every update, so it re-derives order and emptiness for free.

## `useInfiniteTreeNode.ts`'s one-level-lookahead preload — derived from the tree, not accumulated from deliveries

**The rule, and it is the whole file:** for every node that is visible, or one expand away from visible, the widget must know whether it has children. So the parents whose children the datasource has to deliver are

```
desiredParents = { undefined }                      // the root level, always
               ∪ { N : N is visible }               // so N's children render
               ∪ { N : parent(N) is visible }       // so N's own icon is already correct
```

`deriveDesiredParentIds` (in `hooks/helpers.ts`, pure and unit-tested) computes that set from `treeData` on every datasource update and on every expand click. `useInfiniteTreeNode.ts` then calls `setFilter` — but only when the set differs from the last one it applied, compared by a sorted id key (`lastAppliedKeyRef`). That guard is the only state the hook keeps.

Two definitions carry weight:

- **"Visible" recurses through `COLLAPSED_WITH_CSS` as well as `EXPANDED`.** That state means a node was opened and then closed, so its subtree is still in the DOM, hidden by CSS — it still has to be kept correct. Recursing only through `EXPANDED` would shrink the set on a collapse, drop already-fetched grandchildren out of the result set, trip the removed-ids rebuild, and leave the re-expanded node's children iconless. `COLLAPSED_WITH_JS` (never opened) stops the recursion.
- **A root is a node with no parent at all (`parentId === undefined`).** An orphan — its parent exists but the current delivery does not carry it — is promoted to root level _for rendering_, but is deliberately not a root _for retrieval_. Treating orphans as roots would make the derived set depend on which items happen to be delivered, and the filter that changes what is delivered would then depend on that: a loop with no fixed point. Membership as defined depends on **ancestry only**, which is what makes the tree → filter → tree cycle provably terminating. Only objects the _current_ delivery carries go into the filter; a retained node's `ObjectItem` is a stale reference.

**This replaced three separate mechanisms**, all of which were the same idea reached by accumulating delivery history: `appendItems` (click-driven), bootstrap rounds 1+2 / the unbounded `startExpanded = Yes` cascade (update-driven), and a late-arrival sweep over `expandedIdsRef`. Each reached nodes the others could not, each carried its own gate, and together they kept five refs of "what have I fetched." The derivation subsumes all three — a click, a late arrival, and a root all change the tree, and the set is re-derived from the tree.

It also fixes what none of them could: **a replaced result set.** When an app-level constraint swaps the whole result set (the live repro: a gallery filtering the tree by department), history-based gates had already locked in, so the filter stayed frozen at the _first_ set's parents. Nodes from the new set arrived with no children, and therefore no icon, no `aria-expanded`, and no keyboard handler — completely inert, with no affordance to recover. A sibling widget with `startExpanded = Yes` looked correct only incidentally, because its unbounded cascade had already grown its filter wide enough to cover the new roots.

**One thing survives from the old shape**: the init block. On the very first pass there is no tree to derive from. Under `startExpanded = No` it applies the root-only filter and lets the derivation take over from the first real delivery; under `startExpanded = Yes` it applies **no** filter at all, because an unfiltered first delivery returns the whole (non-microflow) table in one retrieve, whereas starting from the root level would cost one retrieve per level of depth.

**What a result-set replacement actually costs, measured live** (`treenodev2_advanced`, department gallery, filter read off `extraXpath` per `runtimeOperation`): per widget per switch, one retrieve still carries the _previous_ parent list — the app-level constraint changes before the widget can re-derive, which is unavoidable — then the filter drops to `[not(...Category_Parent/...Category)]` alone, then roots + one level, then one more. Four retrieves, and the list _resets_ on every switch rather than growing, because the rebuild empties `treeData` and the derived set falls back to `{undefined}`. That reset is the self-healing property the old accumulating maps could not have.

Convergence for the microflow case (where `setFilter` is ignored and the full flattened result comes back regardless): the tree is already full, so the derived set is stable, one `setFilter` is issued and ignored, the next delivery is identical, and the key guard suppresses everything after that. Strictly better than the old cascade's "stop when a round finds nothing new."

**Lesson, still worth keeping in mind** — it is why this section reads the way it does. The pre-D6 code went through four attempts, and each one failed in a way inspection and mocked unit tests could not catch: a fire-count cap locked in while `datasource.items` was still transiently empty during load (root-caused only with per-widget-tagged debug logging, since three tree widgets mount on that page at once); a content-gated 2-round cap fixed that but was too shallow against 4-tier data; an unbounded cascade fixed depth but was still blind to a replaced result set. The through-line: **derive what you need from current state, don't log what you have done.** Every one of those bugs was a stale record of history. And still — any change to `setFilter` timing or call count here needs live verification against a real repro project at real depth, because mocks do not reproduce the transient loading window or a real association graph.

## "Can expand", the expanded attribute and "On change" (v2 only)

Three optional properties, shown in Studio Pro only when `parentAssociation` is set. With none of them configured, v2 behaves exactly as before. OpenSpec change: `add-tree-node-expand-control`.

### Expandability is decided at render time, including "turned out empty"

`isNodeExpandable` (`hooks/helpers.ts`) replaces `node.children.length > 0` for the icon, `aria-expanded`, clickability and the keyboard handler. A node is expandable when it has children, or when `canExpand` is true for its object, **unless** it is expanded, has no children, has no pending action, and the datasource is not loading. That last clause is the expandable-but-empty fallback, and it is deliberately not a stored flag: a "this node resolved empty" bit is exactly the kind of per-node record of history that caused WC-3564's stuck states. Consequence, accepted on purpose: a node that stays expanded and empty shows no icon even if `canExpand` is still true. The icon comes back when children arrive or the node is collapsed (for example through its attribute).

The body (`ul role="group"`) still renders only when the node has children, so an expanded empty node does not put an empty group in the accessibility tree.

A header click on a leaf still flips its stored state, as in 3.11.x, but it is not an expand or collapse: it writes no attribute and runs no action.

### The expanded attribute is applied only when its value is new information

`useIncrementalTreeData` keeps `observedExpandedByIdRef`: the attribute value it last **read from the data**, per id, kept across rebuilds and never pruned (same reasoning as `statesByIdRef`). On each delivery, a value equal to the last observed one is ignored, and a different one is applied (`true` → `EXPANDED`, `false` → `COLLAPSED_WITH_CSS`, or `COLLAPSED_WITH_JS` if the node was never rendered open). A user toggle writes the attribute with `setValue` but never touches that map. That one rule gives three properties:

- A stale delivery still carrying the old value cannot undo a click whose write has not landed.
- A read-only attribute (where nothing is written) does not undo local toggles on every rebuild. "The attribute always wins" would, because rebuilds happen on almost every refresh.
- Programmatic changes need no event-source bookkeeping: the attribute path never calls `onNodeClick`, so it can never run "On change".

`expandedAttribute` is an input of the tree effect but **not** part of `TreeConfigRef`/`isConfigChanged`: a new instance arrives on every attribute value change, and that must not count as a configuration change.

The pre-load filter is unchanged. An attribute can expand a node that is not visible (an ancestor is collapsed). `deriveDesiredParentIds` only recurses through visible nodes, so that node's children are fetched when its ancestors open, not before. Attribute values come from the data, never from the filter's output, so the tree → filter → tree cycle still terminates.

### "On change" and the reload: an edge detector over prop instances

`ActionValue.execute()` returns nothing. The only way to know an action finished is to watch new prop instances. `useActionReload` tracks each **user-started** action per id through `started → executing → reloading`:

- `started → reloading` when a new `onChange` instance reports it idle without ever having been seen executing (an action too fast to observe).
- `executing → reloading` when `isExecuting` turns false. `datasource.reload()` is called once per commit, however many actions finished in it.
- `reloading` ends when a new `items` array arrives and the datasource is not loading.

While an id is in any phase, the node shows the spinner. This covers the gap between the click and the first `isExecuting` prop, and the gap between the action finishing and the reload's `Loading` status. Without it, the empty-node fallback above would briefly drop the icon and `aria-expanded`. This is in-flight bookkeeping, cleared as soon as the round trip completes; it is not node state.

**Live-verify (not reproducible in Jest):** that the Mendix client really hands over a new `onChange` instance when `isExecuting` changes, and a new `items` array after `reload()`. If either does not hold, a node can keep its spinner. Check with a delayed microflow, a no-delay nanoflow, and a microflow datasource, at depth ≥ 4.

## Decisions log

- 2026-09-15 (WC-3564): initially decided to wire up `props.hasChildren` as the icon-visibility source. **Reverted after live testing crashed the widget** — discovered `hasChildren` is architecturally unavailable in v2 (see above). Corrected to derive `hasChildren` from `node.children.length > 0` (the pre-existing, structurally-correct signal) and drive the spinner from `datasource.status` instead of any per-node stored state.
- 2026-09-15 (WC-3564, found during manual verification): discovered and fixed two further pre-existing bugs in `useInfiniteTreeNode.ts`'s one-level-lookahead preload (see above) — bundled into the same change with explicit user sign-off, since found/understood/fixed during the same verification pass. The second one required three attempts: a fire-count-based cap broke live testing and was reverted; a content-based 2-round cap fixed that but was itself too shallow against deeper data; an unbounded content-gated cascade, scoped to `startExpanded = Yes` only (confirmed via explicit question — user rejected applying it to `startExpanded = No` too, since that would eagerly prefetch descendants of still-collapsed, not-yet-visible branches), fixed it correctly at real depth, verified live.
- 2026-09-17 (WC-3564): folded the parallel branch `tmp/treenode-fix1` into this change rather than merging it separately. It fixed two more v2 bugs (datasource order never re-applied; every node collapsing on refresh) plus the late-arrival preload gap, but rewrote the same two functions this change rewrote, so reconciling them was a design decision rather than a merge conflict resolution. Re-applied as fresh commits on top of this change instead of rebasing, because a conflict resolution would have silently landed a shape neither design intended.
- 2026-09-17 (WC-3564): dropped the parallel branch's `resolveRestoredState` helper when folding in its expansion-state fix. Its "nothing remembered" arm returned `TreeNodeState.LOADING`, reintroducing Bug 1's exact mechanism, and its "remembered is `LOADING`" arm was dead code once `LOADING` stopped being stored. Replaced by a plain `?? ` fallback on the node-creation branch.
- 2026-09-22 (WC-3564, found live): replaced the whole delivery-history preload machinery in `useInfiniteTreeNode.ts` (`appendItems`, bootstrap rounds, the `startExpanded = Yes` cascade, the late-arrival sweep, five refs) with a set derived from the tree on every pass (see above). Trigger: a gallery filtering the tree by department replaced the result set, and every node in the new set rendered with no expand affordance at all, because the filter was still frozen at the first set's parents. Rejected adding a fourth heuristic ("was the result set replaced?") — `incoming ∩ previous === ∅` is wrong the moment two departments share an item, and it would have been one more record of history in a mechanism whose every bug so far was a stale record of history. Root defined strictly as `parentId === undefined` (user's call, option 2.a): an orphan renders at root level but is not a root for retrieval, which is what keeps the tree → filter → tree cycle terminating.
- 2026-09-22 (WC-3564): `deriveDesiredParentIds` deliberately takes no `startExpanded` argument, although the task list specified one. `treeNodeState` already encodes it (a node is created `EXPANDED` under `startExpanded = Yes`), so reading the prop again would double-source the same truth and let the two disagree after a user collapse.
- 2026-09-17 (WC-3564): removed a stale `NOT YET IMPLEMENTED` requirement from the change's `tree-node-expand-state` spec. It described the reverted first attempt at the bootstrap fix and contradicted the unbounded-cascade requirement in the same file, which the final attempt delivered.
- 2026-12-01 (`add-tree-node-expand-control`): added "Can expand", "Expanded attribute" and "On change" for v2; `minimumMXVersion` raised to 10.21 for action variables. Kept the one-level look-ahead unchanged rather than skipping it when "Can expand" is set (user's call): skipping changes `setFilter` behavior and needs live verification first. Refined the ticket's "attribute takes precedence over remembered state" into "attribute applies when its observed value changes", because the literal rule undoes local toggles on a read-only attribute at every rebuild. The node opens immediately on click with a spinner, rather than waiting for the action (user's call).
