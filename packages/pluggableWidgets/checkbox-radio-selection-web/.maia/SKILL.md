---
name: option-selector
description: How to configure the Option Selector widget (com.mendix.widget.web.checkboxradioselection.CheckboxRadioSelection), formerly Check box / radio selector. Use when adding or changing a checkbox list, radio button group, radio buttons or check boxes for an association, enumeration, boolean, a list of objects, or a fixed set of values.
---

# Option Selector

Shows all options at once, as a radio button group (pick one) or a checkbox list (pick several). Options come from an association, an enumeration or boolean attribute, a database list, or a fixed list of static values.

## When to use

- Use Option Selector when the user picks from a short list and every option should be visible without opening a dropdown.
- Use Option Selector for an associated object (reference: radio buttons) or several (reference set: checkboxes).
- Use Option Selector for an enumeration attribute shown as radio buttons.
- Prefer Combo box when the list is long, grows with data, or needs search.
- Do not use Option Selector to browse, compare or act on records. Use Data grid 2 or Gallery for that.

## Choosing the data source

Decide `source` first. Every other property depends on it.

| The user wants to pick...                          | `source`   | Then set                                            |
| -------------------------------------------------- | ---------- | --------------------------------------------------- |
| An associated object (one, or several)             | `context`  | `optionsSourceType` = `association`                 |
| A value of an enumeration attribute                | `context`  | `optionsSourceType` = `enumeration`                 |
| A boolean attribute, as one checkbox or Yes/No     | `context`  | `optionsSourceType` = `boolean`                     |
| Objects from a list, without an association to set | `database` | `optionsSourceDatabaseDataSource`                   |
| One of a few fixed values written at design time   | `static`   | `staticAttribute` + `optionsSourceStaticDataSource` |

## Checkbox or radio button

The control follows from the selection, not from a setting:

- Reference association, enumeration, `static`, and `database` with `optionsSourceDatabaseItemSelection` = `Single`: radio buttons, one choice.
- Reference set association, and `database` with `optionsSourceDatabaseItemSelection` = `Multi`: checkboxes, several choices.
- Boolean is the only case with a choice. `controlType` = `checkbox` (default) shows one checkbox, checked for `true`. `controlType` = `radio` shows two radio buttons, one for each value.

If the user asks for checkboxes on an enumeration or a single reference, explain that the widget shows radio buttons there, or use a reference set.

## Recipes

### Pick one associated object

- `source` = `context`, `optionsSourceType` = `association`
- `attributeAssociation` = a reference from the context entity
- `optionsSourceAssociationDataSource` = the selectable objects
- `optionsSourceAssociationCaptionType` = `attribute`, `optionsSourceAssociationCaptionAttribute` = a String attribute of the target entity

### Pick several associated objects

- Same as above, but `attributeAssociation` = a reference set.

### Pick an enumeration value

- `source` = `context`, `optionsSourceType` = `enumeration`
- `attributeEnumeration` = the attribute
- No data source or caption is needed. Captions come from the enumeration.

### Yes/No as two radio buttons

- `source` = `context`, `optionsSourceType` = `boolean`
- `attributeBoolean` = the attribute
- `controlType` = `radio`. With the default, `checkbox`, the widget shows a single checkbox instead of two options.

### Pick from a list and store a plain value

- `source` = `database`
- `optionsSourceDatabaseDataSource` = the selectable objects
- `optionsSourceDatabaseItemSelection` = `Single`
- `optionsSourceDatabaseCaptionAttribute` = what to show
- `databaseAttributeString` = the String, Integer, Long or Enumeration attribute on the context object to write to
- `optionsSourceDatabaseValueAttribute` = the attribute of the selected object whose value is written

### Pick from a list without storing a value

- `source` = `database`, leave `databaseAttributeString` empty.
- `optionsSourceDatabaseItemSelection` = `Single` or `Multi`.
- React to the choice with `onChangeDatabaseEvent`, not `onChangeEvent`. Other widgets can listen to the selection.

### Pick from a fixed list of values

- `source` = `static`
- The widget must be inside a data view (or other context) that provides an object. `staticAttribute` = the attribute of that object that stores the chosen value. It can be String, Enumeration, Integer, Long, Boolean, Date and time, or Decimal.
- `optionsSourceStaticDataSource` = one item per option, each with:
    - `staticDataSourceValue`: a Mendix expression of the same type as `staticAttribute`. For a String attribute write a quoted literal, for example `'high'`, not `high`.
    - `staticDataSourceCaption`: the text shown to the user.
- If the page has no object to store the value on, one must be provided first. Tell the user which entity, attribute or microflow you add for this.

### Widgets instead of text for each option

- `optionsSourceCustomContentType` = `yes`
- Place the widgets in `optionsSourceAssociationCustomContent` (association), `optionsSourceDatabaseCustomContent` (database), or in `staticDataSourceCustomContent` of each static value.
- Not available for enumeration and boolean.

### Caption built from several attributes

- Set `optionsSourceAssociationCaptionType` or `optionsSourceDatabaseCaptionType` to `expression`, and write the expression in `optionsSourceAssociationCaptionExpression` or `optionsSourceDatabaseCaptionExpression`. It must return a String.

## Rules

- `source` = `context` and `source` = `static` need a context object, because the value is stored on it. `source` = `database` without a target attribute stores nothing.
- Set only the properties that belong to the chosen `source`. Properties of other sources are hidden and ignored.
- `controlType` applies only when `optionsSourceType` = `boolean`.
- With `optionsSourceDatabaseItemSelection` = `Multi`, `databaseAttributeString` and `optionsSourceDatabaseValueAttribute` do not apply.
- `optionsSourceDatabaseValueAttribute` applies only when `databaseAttributeString` is set.
- `onChangeEvent` applies to `context` and `static`. For `database`, use `onChangeDatabaseEvent`.
- `customEditability` and `customEditabilityExpression` apply only to `source` = `database` without `databaseAttributeString`. They replace the standard Editability setting there. In all other cases use the standard Editability setting.
- `customEditabilityExpression` applies only when `customEditability` = `conditionally`, and must return a Boolean.
- `readOnlyStyle` = `text` (default) shows only the selected captions when read-only; `bordered` shows disabled controls.
- In Studio Pro, `optionsSourceAssociationCaptionType` and the other association caption properties show only after `optionsSourceAssociationDataSource` is set. Set the data source first.
- Caption attributes must be of type String. Use a caption expression for anything else.
