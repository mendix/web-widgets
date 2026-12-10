---
name: events
description: How to configure the Events widget (com.mendix.widget.web.events.Events). Use when adding an action that runs on page load, popup open, after a delay, repeatedly on a timer (polling, auto refresh), or when an attribute value changes.
---

# Events

Invisible widget that runs an action when it loads (once, after a delay, or repeatedly on an interval) and when a watched attribute changes value.

## When to use

- Use Events when an action must run when a page, popup or section loads, without a user click.
- Use Events when an action must run every N milliseconds, for example to refresh or poll data.
- Use Events when an action must run whenever an attribute changes, wherever the change comes from.
- Prefer the On change action of an input widget (Text box, Drop-down, Combo box) when only edits in that input matter.
- Do not use Events to run logic before the page opens. Use a microflow or nanoflow that opens the page for that.

## Recipes

### Run an action on page load

- Place the widget at the top of the page (or inside the popup, data view or section whose load should trigger it).
- `onComponentLoad` = the action (for example a nanoflow or microflow call)
- Keep `componentLoadDelay` = `0` to run immediately.

### Run an action after a delay

- `onComponentLoad` = the action
- `componentLoadDelay` = the delay in milliseconds, for example `3000`

### Repeat an action on a timer (polling, auto refresh)

- `onComponentLoad` = the action
- `componentLoadRepeat` = `true`
- `componentLoadRepeatInterval` = the interval in milliseconds (default `30000`)
- `componentLoadDelay` sets the wait before the first run.

### Delay or interval from data

- `componentLoadDelayParameterType` = `expression`, `componentLoadDelayExpression` = an Integer expression in milliseconds.
- Same for the interval: `componentLoadRepeatIntervalParameterType` = `expression`, `componentLoadRepeatIntervalExpression`.

### Run an action when an attribute changes

- Place the widget inside a data view (or list item) of the entity that owns the attribute.
- `onEventChangeAttribute` = the attribute to watch
- `onEventChange` = the action
- Keep `onEventChangeDelay` = `0`. With any delay, from a number or an expression, the change action does not run reliably: it is lost when another change or a save follows within the delay, and of two delayed Events widgets only the first runs.

## Rules

- Both events can be configured on one widget. Each one runs only when its action is set.
- `componentLoadRepeatInterval`, `componentLoadRepeatIntervalParameterType` and `componentLoadRepeatIntervalExpression` apply only when `componentLoadRepeat` = `true`.
- With a parameter type of `number`, set the fixed value property (`componentLoadDelay`, `componentLoadRepeatInterval`, `onEventChangeDelay`). With `expression`, set the matching `...Expression` property instead.
- Delay and interval expressions must return an Integer in milliseconds. The timer does not start until the expression has a value.
- When a delay or interval expression changes value, the timer restarts and the load action runs again. Use a fixed number when the action must run only once.
- With `componentLoadRepeat` = `true`, the next run waits until the previous action has finished.
- The load action runs each time the widget loads, for example each time its popup opens.
- `onEventChange` does not run for the first value the attribute has when the widget loads. It runs only on later changes.
- The load event works without a context object. Place the widget in a data view when it watches an attribute with `onEventChangeAttribute`.
