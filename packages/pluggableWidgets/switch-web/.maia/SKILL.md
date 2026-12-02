---
name: switch
description: How to configure the Switch widget (com.mendix.widget.custom.switch.Switch). Use when adding or changing a switch, toggle, toggle switch or on/off control for a Boolean attribute.
---

# Switch

On/off toggle for one Boolean attribute. Clicking the switch, its label, or pressing Space flips the value.

## When to use

- Use Switch for a Boolean setting that takes effect as an on/off state, for example "Notifications enabled".
- Prefer a native Check box when the user asks for a check box, or for a yes/no answer in a form that is submitted with a Save button.
- Prefer Option Selector or Combo box when the attribute is an enumeration, or when both values need a visible caption.

## Recipes

### Toggle a Boolean attribute

- Place the Switch inside a data view or other data container that provides the object.
- `booleanAttribute` = a Boolean attribute of that object
- Optional: `Label` = the caption shown next to the switch.

### Save or react on every toggle

- Same as above, plus `action` = a microflow or nanoflow, for example one that commits the object.
- `action` runs after the attribute value has changed.

## Rules

- `booleanAttribute` is required and accepts only Boolean attributes. For any other type, use another widget.
- The switch is read-only when the attribute is read-only or `Editability` makes it so. It then ignores clicks and does not run `action`.
- Appearance comes from design properties on the Appearance tab: Device style (iOS or Android, default iOS) and Style (brand color). They are not widget properties.
