```markdown
---
name: <widget-name>
description: How to configure the <Widget caption> widget (<widget id from the XML>). Use when adding or changing <what users call it: words and synonyms Maia should match>.
---

# <Widget caption>

<One or two sentences: what the widget shows or lets the user do, and its main modes.>

## When to use

- Use <Widget> when <situation>.
- Use <Widget> when <situation>.
- Prefer <other widget> when <situation>.
- Do not use <Widget> to <common misuse>. Use <alternative> for that.

## Choosing <the main decision>

Decide `<mainProperty>` first. Every other property depends on it.

| The user wants...    | `<mainProperty>` | Then set         |
| -------------------- | ---------------- | ---------------- |
| <goal in user words> | `<value>`        | `<key>`, `<key>` |

## Recipes

### <User goal>

- `<mainProperty>` = `<value>`
- `<key>` = <what to bind it to>
- Optional: `<key>`, `<key>`

## Rules

- <Condition>: <what to set or not set>.
- Set only the properties that belong to the chosen `<mainProperty>`. Properties of other modes are hidden and ignored.
```

Delete sections that don't apply. A widget with no mode choice has no "Choosing" section.
