---
name: write-maia-skill
description: Write or update the Maia skill file (.maia/SKILL.md) of one pluggable widget, the file Studio Pro's Maia agent reads from the widget .mpk to choose, place and configure the widget. Use when asked to add, write, update or review Maia guidance for a widget.
---

# Write Maia skill

Studio Pro's AI agent, Maia, reads the `.maia/` folder inside a widget `.mpk`. The file there tells Maia **when to use the widget and how to configure it** for what a user asks: in page generation, in changes to an existing widget, and when it judges whether a requested configuration is valid.

You write `packages/pluggableWidgets/<widget>/.maia/SKILL.md` for **one** widget per run. `combobox-web/.maia/SKILL.md` is the reference example. Read it before you start.

## Invocation

```
/write-maia-skill [<widget>]
```

`<widget>` is a folder under `packages/pluggableWidgets/` (for example `switch-web`). If it is missing or matches no folder, ask. Do not guess.

## What the file is for

Maia already has the widget schema: property keys, types, captions, descriptions, defaults. **Do not restate the schema.** A property table copied from the XML adds tokens and nothing else. The file adds what the schema can't say:

1. **When to use the widget, and when to use another one.** This drives page generation.
2. **Recipes:** a user's goal, in the user's words, mapped to the exact property values to set.
3. **Rules:** properties that depend on each other, combinations that are invalid, values that only apply in some modes, and what the page must provide (context object, data source, association).

Write for an agent that configures the widget, not for a person reading docs. Every line should change what Maia does.

## Hard rules

- **Write only `.maia/` files of the chosen widget.** Do not change source, XML, editorConfig, docs, `CHANGELOG.md` or `package.json`. `.maia` is not shown to app users, so it needs no changelog entry.
- **Every property key and value comes from the widget XML.** Write keys exactly as in the XML, in backticks. Never invent a key, never write a caption in place of a key.
- **Every rule comes from code or docs you read.** If the editorConfig, the XML, or the component code doesn't show a rule, don't write it. If you are unsure, leave it out and list it under "Open questions" in your reply.
- **The widget must ship `.maia`.** Its `rollup.config.*` must use `@mendix/rollup-web-widgets/copyFiles`. If it doesn't, stop and tell the user: wiring the build is a separate change.
- **No git writes.** The user decides when to commit.

## 1. Read the sources

From `packages/pluggableWidgets/<widget>/`, read in this order:

| Source                                               | What to take from it                                                                                                                                                                                                                  |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/<Widget>.xml`                                   | Widget `id` and name, property keys, types, enumeration values, defaults, `required`, which properties need a context (`needsEntityContext`, `attribute`, `association`)                                                              |
| `src/<Widget>.editorConfig.ts`                       | **Rules.** Each `hidePropertiesIn` / `hidePropertyIn` call is "property X only applies when Y". Each message pushed in `check()` is an invalid combination. Translate both into plain Rules, one line each.                           |
| `AGENTS.md`, `README.md`                             | Purpose, main modes                                                                                                                                                                                                                   |
| `openspec/specs/**`                                  | Declared behaviour, edge cases                                                                                                                                                                                                        |
| The docs page                                        | **When to use** and **recipes.** Find it under `$MX_DOCS_PATH`, else `../gjulivan_docs` next to this repo, at `content/en/docs/marketplace/platform-supported-content/widgets/`. If you can't find it, say so and work from the rest. |
| `e2e/*.spec.js`, the widget's branch in testProjects | Realistic configurations, if the reader needs an example of a common setup                                                                                                                                                            |
| `src/components/**`, `src/<Widget>.tsx`              | Only to confirm a rule you are unsure of, for example what happens when an optional property is empty                                                                                                                                 |

### Traps found in testing with Maia

The first files were tested in a Mendix 11.17 app: with `mx check`, the widgets' editor checks and a browser. Most of the wrong rules came from these traps:

- **Hide rules can be per platform.** A `hidePropertiesIn` inside `if (platform === "web")` applies only in Studio (web). In Studio Pro (`desktop`) those properties always show. Don't tell Maia to set a property "so the others show in Studio Pro" unless the hide call runs on both platforms.
- **A check that exists may not fire.** Before writing "Studio Pro reports …", confirm that the `check()` compares the right key (not a renamed one), handles letter case, and pushes its message on the right property path. If it doesn't, write the rule as something Maia must check itself.
- **XML defaults apply only when Studio Pro adds the widget.** A widget written by a tool stores no action for an action it omits. In a recipe, set the actions and data sources it relies on explicitly.
- **File and image values are stored later.** A widget that sets an image or file (cropper, signature, uploader) changes it in the browser. It is stored only when an action runs on the page, with or without a commit. Name that action in the recipe.
- **Captions and descriptions are not behavior.** Confirm a count, unit, limit or default in the component code, for example whether a marker count means ticks or intervals.
- **Expressions follow Mendix syntax.** Write an enumeration value as `Module.Enumeration.Value`, never as a quoted string. A String attribute a user cleared holds `''`, not `empty`.

## 2. Decide the shape

Find the **one decision that everything else depends on**. For Combo box it is `source`. For most widgets it is a mode enumeration or the data source type. Put it first, as a table from "the user wants…" to the value to set.

A simple widget (a badge, a progress bar) may need only **When to use**, two or three **Recipes**, and **Rules**. Don't add sections to fill the template.

## 3. Write the file

Start from [template.md](template.md). Then:

- **Frontmatter `name`:** the widget name in lowercase, words joined by hyphens (`progress-bar`).
- **Frontmatter `description`:** one or two sentences: what the widget is, its widget `id` from the XML (required, the check script enforces it), and the user words that should trigger it ("dropdown, select, picker…"). At most 1024 characters.
- **When to use:** "Use … when …" and "Prefer <other widget> when …". Name the alternatives Maia would otherwise pick: a native Mendix widget, or another widget from this repo.
- **Recipes:** title each one with the user's goal ("Pick several associated objects"), then a list of `key` = `value` lines. Write `key` = `value` with both sides in backticks so the check script can validate the value.
- **Rules:** one rule per line, starting with the condition. Prefer "Set X only when Y" over "X is hidden if not Y".
- **Expressions and text templates:** say what type the expression must return, and show a literal correctly quoted (`'value'`), since that is a common mistake.
- **Style:** short sentences, present tense, no marketing words, no "simply" or "just". Keep the file under 200 lines. If a widget truly needs more, put detail in a second file in `.maia/` and link it from `SKILL.md`.

## 4. Verify

From the repository root:

```bash
node automation/scripts/check-maia.mjs <widget>
```

It checks the frontmatter, that the description contains the widget id, that every backticked identifier is a property key, system property or enumeration value of the widget, and that every `key` = `value` pair uses a valid value. Fix every error. A warning on a single lowercase word is fine when the word is an example value (Combo box's `frodo`). Fix it otherwise.

Then read the file once as Maia would. For each recipe, ask: if I set exactly these properties on an empty widget, does it work, and does the editorConfig show no error? If not, add the missing property or rule.

## 5. Report

Reply with:

- the file path and line count
- the check script result
- the sources you used, and the docs page path, or why there was none
- **Open questions:** rules you suspected but could not confirm from code. The user decides whether to add them.

Testing the file with Maia needs Studio Pro, which isn't available to agents here. Remind the user to try two or three of the recipes as Maia prompts before merging.
