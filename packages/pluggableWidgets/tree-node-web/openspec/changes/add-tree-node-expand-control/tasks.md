## 1. Properties and Studio Pro (D1, D6)

- [x] 1.1 Add `canExpand` (expression, Boolean, `dataSource="datasource"`, `required="false"`) and `expandedAttribute` (attribute, Boolean, `dataSource="datasource"`, `required="false"`) to a new "Advanced" tab (last tab) in `src/TreeNode.xml`, together with the existing `animate` property.
- [x] 1.2 Add a new "Events" tab with `onChange` (action, `dataSource="datasource"`, `required="false"`, action variable `expanded` of type Boolean).
- [x] 1.3 (Done: the generator accepts the optional expression.) Build once so `typings/TreeNodeProps.d.ts` is regenerated. Do not edit it by hand. Confirm the three props come out optional with the types in D1. If an optional `expression` is not supported, switch `canExpand` to `defaultValue="false"` and record that in D1.
- [x] 1.4 `TreeNode.editorConfig.ts`: hide the three properties when `parentAssociation` is empty, and hide `startExpanded` when `expandedAttribute` is set.
- [x] 1.5 Unit test `getProperties` for both visibility rules (property present or absent in the returned properties).
- [x] 1.6 `package.json`: `marketplace.minimumMXVersion` → `10.21.0`.

## 2. Expandability and spinner (D2)

- [x] 2.1 Add a pure helper in `hooks/helpers.ts` (for example `isNodeExpandable`) implementing D2's rule from `hasChildren`, `canExpand` value, `isExpanded`, `isExecuting` and `isDatasourceLoading`.
- [x] 2.2 In `renderRecursiveNode`, use it for the icon, `aria-expanded`, header/icon clickability and `onKeyDownHandler`. Keep the body rendered only when the node has children.
- [x] 2.3 Spinner condition becomes `isActionPending || (!hasChildren && isDatasourceLoading)`, with pending from `useActionReload` (see D5; it covers `isExecuting` plus the gaps before and after it).
- [x] 2.4 Never read `props.hasChildren` in v2. `canExpand` is read only when it is configured.

## 3. Expanded attribute (D3)

- [x] 3.1 Add `expandedAttribute` to the effect inputs of `useIncrementalTreeData`, not to `isConfigChanged`.
- [x] 3.2 Add the `observedExpandedByIdRef` ref (survives rebuilds, never pruned).
- [x] 3.3 Node creation: `statesByIdRef.get(id) ?? fromAttribute(value) ?? startExpanded default`, and record the observed value.
- [x] 3.4 Every delivery: for each known node, apply a changed boolean value (`true` → `EXPANDED`; `false` → `COLLAPSED_WITH_CSS` if previously rendered expanded, else `COLLAPSED_WITH_JS`) and record it. Report whether any node was expanded this way.
- [x] 3.5 Children of a node expanded through its attribute are requested. No extra call was needed: the tree effect publishes a new `treeData`, and `useInfiniteTreeNodes` re-derives the filter from it.

## 4. User toggle and "On change" (D4)

- [x] 4.1 In `onNodeClick`: set the state, call `syncPreloadFilter()` on expand, then `onChange.get(item).execute({ expanded: next })` when `canExecute`. Do not update `observedExpandedByIdRef`.
- [x] 4.2 Confirm no other path (attribute sync, rebuild, init) can reach `execute`.

## 5. Reload after the action (D5)

- [x] 5.1 New hook `useActionReload`: track user-started actions through started → executing → reloading, and call `datasource.reload()` once per commit (D5).
- [x] 5.2 Drop pending ids whose item left the delivery.

## 6. Unit tests (behavior, per AGENTS.md "Testing")

- [x] 6.1 `TreeNodeV2.spec.tsx`, event: click (header and icon modes), Enter, Space, ArrowRight and ArrowLeft each execute once with the right `expanded` value. `canExecute` false → not executed. Changing the attribute value between renders → not executed.
- [x] 6.2 Spinner: shown while the clicked node's `isExecuting` is true, and not on a sibling. Cleared when execution ends and the data source is not loading.
- [x] 6.3 Reload: `reload` not called while executing, called exactly once after `isExecuting` goes false, called once when two nodes finish in the same render, and never called without a user toggle.
- [x] 6.4 `canExpand`: true on a childless node → icon, `aria-expanded="false"`, keyboard and click expand. Expanded + settled + empty → no icon and no `aria-expanded`. Children arriving → affordance back. Not configured → identical to the existing specs (they stay green unchanged).
- [x] 6.5 Attribute: initial state follows the value. A changed value expands or collapses with no action executed. An unchanged value after a click does not undo it. A stale delivery with the old value does not undo it. A toggle never writes the attribute. Without write-back from the app, the toggle works, the action still runs, and the toggle survives a rebuild. With write-back, a later "Expand all" applies.
- [x] 6.6 Attribute true under a collapsed ancestor: the node's children are not requested in `setFilter` until the ancestor is expanded, then the node renders expanded.
- [x] 6.7 Regression: all existing v2 specs (`TreeNodeV2.spec.tsx`, `useIncrementalTreeData.spec.ts`, `useInfiniteTreeNode.spec.ts`, `helpers.spec.ts`) pass unchanged. The WC-3564 refresh and re-sort cases still keep expand state.
- [x] 6.8 Each new test passes the "break the behavior" check: run it once against a deliberately broken implementation (for example execute twice, or skip the reload) and confirm it fails.

## 7. Test project `tree-node-web/v2-atlas4` (via `mxcli`)

- [ ] 7.1 Page (a), external API mock: "Can expand" bound to an attribute, and "On change" calling a microflow that creates children after a delay.
- [ ] 7.2 Page (b), controlled state: "Expanded attribute", plus buttons for expand node, collapse node, and add child + expand parent.
- [ ] 7.3 Page (c): the (a) setup with a microflow data source.
- [ ] 7.4 A no-delay nanoflow variant for D5's fast-action risk.

## 8. E2E (Playwright, per `docs/requirements/e2e-test-guidelines.md`)

- [ ] 8.1 Lazy-load flow: expand → spinner → children appear. Empty result → icon removed.
- [ ] 8.2 Programmatic expand and collapse from buttons. No action executed (assert through a counter or message on the page).
- [ ] 8.3 Add child + auto-expand parent.
- [ ] 8.4 Keyboard toggles fire the action. Accessibility check on the tree.

## 9. Live verification (`CONTEXT.md`)

- [ ] 9.1 At depth ≥ 4 with retrieve logging: confirm `setFilter` call count and content are unchanged with and without the new properties.
- [ ] 9.2 Confirm the one reload per finished action, including the no-delay case. Check for any icon gap between execution end and reload (D2 risk).

## 10. Docs and records

- [x] 10.1 `CHANGELOG.md` `[Unreleased]`: Added (three properties, user-facing wording) and Changed (minimum Mendix version 10.21).
- [x] 10.2 No manual entry in `packages/modules/data-widgets/CHANGELOG.md`: the release appends the widget changelog to it automatically.
- [x] 10.3 `CONTEXT.md`: sections on expandability with "Can expand" (the settled-empty fallback), the attribute's "last observed value" rule, and the reload edge detector. Add a decisions log entry.
- [ ] 10.4 Docs page in `gjulivan_docs` (Tree Node): the new properties, plus how-tos for lazy loading and controlled state.
- [ ] 10.5 On merge: archive this change and sync the specs into `openspec/specs/`.

## 8. QA round 1 (WC-3636, 2026-12-10)

- [x] 8.1 Issue 1: remove the attribute write on a user toggle (datasource-linked attributes are read-only in the client API); document that the app stores toggles from "On change" (XML description, changelog, `CONTEXT.md`).
- [x] 8.2 Issue 2: limit the empty-node fallback to nodes the user opened, so a node opened by its attribute or "Start expanded" keeps its icon and can be closed and reopened by click, icon click and keyboard.
- [x] 8.3 Unit tests for 8.1 and 8.2, checked against the previous implementation (8 fail there).
- [x] 8.4 Live check in `SampleProject/TreeNodeExpandControl` (`verify/qa-repro.cjs`, 24 checks; the unfixed build fails all 9 issue 2 checks).
