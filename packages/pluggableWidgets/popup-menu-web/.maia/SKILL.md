---
name: pop-up-menu
description: How to configure the Pop-up menu widget (com.mendix.widget.web.popupmenu.PopupMenu). Use when adding or changing a pop-up menu, context menu, dropdown menu, actions menu, overflow or "more" (kebab, three dots) menu that opens from a button or other trigger.
---

# Pop-up menu

Floating menu that opens from trigger widgets on click or hover. Items are either text buttons and dividers (basic) or custom widget content (advanced).

## When to use

- Use Pop-up menu when a button or icon opens a short list of actions, for example "Edit / Duplicate / Delete" on a row or card.
- Use Pop-up menu for a nested submenu: place a second Pop-up menu inside a custom item.
- Prefer a plain action button when there is only one action.
- Prefer the Tooltip widget for help text on hover with no actions.
- Do not use Pop-up menu for app navigation. Use the native navigation tree or menu bar for that.
- Do not use Pop-up menu to pick a value for an attribute. Use Combo box for that.

## Choosing the item type

Decide `advancedMode` first. It selects which item list applies.

| The user wants...                                       | `advancedMode` | Then set      |
| ------------------------------------------------------- | -------------- | ------------- |
| Text actions, optionally with dividers and brand styles | `false`        | `basicItems`  |
| Items with icons, images, attribute values or a submenu | `true`         | `customItems` |

## Recipes

### Actions menu on a button

- Place the trigger widget (a button or icon) in `menuTrigger`. Give that button no action of its own.
- `advancedMode` = `false`
- `basicItems` = one item per action, each with `itemType` = `item`, `caption` = the text, `action` = the action to run
- Separate groups with an item of `itemType` = `divider`.
- Optional: `styleClass` = `dangerStyle` for a destructive action such as Delete.

### Open on hover

- `trigger` = `onhover`
- `hoverCloseOn` = `onHoverLeave` (default) closes when the pointer leaves; `onClickOutside` keeps the menu open until a click outside it.

### Items with icons or data

- Place the Pop-up menu inside a data view or list item that provides the object the items show.
- `advancedMode` = `true`
- `customItems` = one item per entry, with the widgets in `content` and the action in `action`.

### Submenu

- `advancedMode` = `true`
- In one item's `content`, place a second Pop-up menu with its own trigger and items.

### Menu cut off inside a scroll area or a list

- `clippingStrategy` = `fixed`

## Rules

- `menuTrigger` is required. Place at least one widget in it.
- With `advancedMode` = `false`, add at least one item to `basicItems`. Each item with `itemType` = `item` needs a `caption`.
- With `advancedMode` = `true`, add at least one item to `customItems`. `basicItems` is ignored.
- An item with `itemType` = `divider` uses no `caption`, `action`, `styleClass` or `visible`.
- `clickCloseOn` applies only when `trigger` = `onclick`. `hoverCloseOn` applies only when `trigger` = `onhover`.
- `clickCloseOn` = `onClickAnywhere` (default) closes the menu after an item is clicked. `onClickOutside` keeps it open after an item click.
- Put the click action on the item's `action`, not on widgets inside `content`. Clickable widgets inside `content` stop the menu from closing correctly and are not reachable with arrow keys.
- `visible` is an expression that must return a Boolean, for example `$currentObject/IsEditable`. Leave it at `true` to always show the item.
- `caption` is a text template. Write plain text; no quotes are needed.
- `menuToggle` shows only in Studio (web); Studio Pro hides it. Keep it `false` there: when `true`, the menu is open when the page loads.
- A menu whose items are all hidden by `visible` does not open.
- Items stay visible when the user has no access to their action. Hide them with `visible` if needed.
