---
name: fieldset
description: How to configure the Fieldset widget (com.mendix.widget.web.fieldset.Fieldset). Use when grouping related input fields in a form under a caption, for example an address, contact details or a form section with a legend.
---

# Fieldset

Container that groups related input widgets in a form and renders them as an HTML fieldset with an optional legend. Screen readers announce the legend with each field in the group.

## When to use

- Use Fieldset to group inputs that belong together in a form, for example the fields of one address, or contact details.
- Use nested Fieldsets for a subgroup inside a group.
- Prefer a native Container or Group box to group content that is not form input, or when the user asks for a collapsible section.

## Recipes

### Group address fields

- `legend` = fixed text such as "Address", or a text template with parameters
- `content` = the input widgets of the group, for example text boxes for street, postal code and city
- Place it inside the data view of the form, so the inputs in `content` get their object.

## Rules

- `content` is required. Place at least one widget in it.
- `legend` is a text template, not an expression. Write fixed text without quotes.
- With an empty `legend` no legend is rendered. Set one, since the legend is what makes the group accessible.
- The legend is text only. Do not try to place widgets in it.
- Fieldset provides no data context. The inputs in `content` use the context of the data view around the Fieldset.
