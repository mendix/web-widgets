---
name: timeline
description: How to configure the Timeline widget (com.mendix.widget.web.timeline.Timeline). Use when adding or changing a timeline, event history, activity feed, audit trail, changelog or vertical list of dated events.
---

# Timeline

Vertical list of events from a data source, optionally split into groups with a date header (day, month or year). Two modes: basic (title, description, time and icon from properties) and custom (drop zones for free modeling).

## When to use

- Use Timeline to show dated events in order: an order history, activity log, status changes, milestones.
- Prefer List view or Gallery for records that are not events in time, or when the user needs to filter or select.
- Prefer Data grid 2 when the user needs to sort, filter or compare events in columns.

## Choosing the mode

Decide `customVisualization` first.

| The user wants...                                       | `customVisualization` | Then set                                                                                                |
| ------------------------------------------------------- | --------------------- | ------------------------------------------------------------------------------------------------------- |
| Each event as title, text and time, with one icon       | `false`               | `title`, optional `description`, `timeIndication`, `icon`                                               |
| Own layout per event (images, buttons, per-event icons) | `true`                | widgets in `customTitle`, `customDescription`, `customEventDateTime`, `customIcon`, `customGroupHeader` |

## Recipes

### Activity log grouped by day

- `data` = the events, sorted on the date attribute
- `customVisualization` = `false`
- `title` = text template, for example `{1}` with the event name attribute
- `timeIndication` = text template with the event time
- `groupEvents` = `true`, `groupAttribute` = the event's Date and time attribute
- `groupByKey` = `day`, `groupByDayOptions` = `fullDate`

### Milestones per month or year

- Same as above, with `groupByKey` = `month` and `groupByMonthOptions` = `monthYear`, or `groupByKey` = `year`.
- In basic and custom mode, the year in month and year headers is the week-based year. Events in the last days of December can land under the next year, for example 30 Dec 2025 under "Dec 2026". Tell the user when events around the new year matter, or use `groupByKey` = `day`.

### One flow without headers

- `groupEvents` = `false`. `groupAttribute` is then not needed.

### Free layout per event

- `customVisualization` = `true`
- Place widgets in `customTitle`, `customEventDateTime`, `customDescription`. Each drop zone has the event object as context.
- Optional: `customIcon` for a per-event icon (for example an image or a status badge), `customGroupHeader` for the group header.

### Clickable events

- `onClick` = an action on the event, for example show a page with the event object.
- Keyboard users can't reach or activate a clickable event. When the action matters, use `customVisualization` = `true` and place a button in one of the drop zones instead.

## Rules

- `customVisualization` = `false`: `title` is required.
- `groupEvents` = `true` (default): `groupAttribute` is required and must be a Date and time attribute of the data source entity.
- The widget does not sort. Sort `data` on the group attribute, or groups and events show in data source order.
- Events with the same header text share one group. With `groupByDayOptions` = `dayName` all Mondays fall in one group; use `fullDate` when events span more than a week.
- `groupByDayOptions` applies only with `groupByKey` = `day`, `groupByMonthOptions` only with `groupByKey` = `month`. Both apply only when `customVisualization` = `false`. In custom mode headers use day = full date, month = month and year, year = year.
- `ungroupedEventsPosition` sets where events with an empty group attribute go: `beginning` or `end` (default).
- `customVisualization` = `true`: `title`, `description`, `timeIndication`, `icon` are ignored. `false`: the `custom*` drop zones are ignored.
- `title`, `description` and `timeIndication` are text templates; to show an attribute, use a parameter (`{1}`), not a quoted expression.
- `icon` is one icon for all events. Without it a circle is shown.
