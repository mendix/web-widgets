---
name: calendar
description: How to configure the Calendar widget (com.mendix.widget.web.calendar.Calendar). Use when adding or changing a calendar, scheduler, agenda, planner, appointment or booking view that shows objects with a start and end date in day, week, work week, month, agenda or year views.
---

# Calendar

Shows a list of objects as events on a calendar, in day, week, month and year views, plus work week and agenda in custom mode. Users can open, create, drag and resize events through actions.

## When to use

- Use Calendar when the user wants to see records with a start (and end) date laid out on days or a time grid: appointments, bookings, shifts, schedules.
- Use Calendar when users should create events by selecting a time slot, or move events by dragging.
- Prefer Data grid 2 or Gallery when the dates are only one column among many, or the user mainly searches and sorts records.
- Prefer a Date picker (a text box on a DateTime attribute) when the user only picks one date.

## Choosing the view mode

Decide `view` first.

| The user wants...                                           | `view`     | Then set                                                      |
| ----------------------------------------------------------- | ---------- | ------------------------------------------------------------- |
| A standard calendar with day, week, month and year buttons  | `standard` | `defaultViewStandard`                                         |
| Agenda or work week view, other buttons, or another toolbar | `custom`   | `toolbarItems`, `defaultViewCustom`, `customViewShow...` days |

## Recipes

### Show events from the database

- `databaseDataSource` = the event objects (database, microflow, nanoflow or association)
- `titleType` = `attribute`, `titleAttribute` = a String attribute
- `startAttribute`, `endAttribute` = DateTime attributes
- Optional: `allDayAttribute` = a Boolean attribute, `eventColor` = a String or Enumeration attribute holding a CSS color (`red`, `#FF0000`, `rgb(250,10,20)`)

### Open an event to edit it

- `onEditEvent` = for example Show page of an edit page, with the event object as parameter.
- The action runs when the user clicks a selected event again or double-clicks it. Enter works only in day and week views, and only after a click selected the event. In month view events can't get keyboard focus, so keyboard users can't open them.

### Create an event by selecting a time slot

- `editable` = `true` (default)
- `onCreateEvent` = a nanoflow or microflow that takes the variables `$startDate`, `$endDate` (DateTime) and `$allDay` (Boolean), creates the event object, and opens its edit page.

### Move or resize an event

- `onDragDropResize` = a microflow or nanoflow with the event object, using `$newStart` and `$newEnd` (and `$oldStart`, `$oldEnd`) to update and commit it.
- The calendar does not change the attributes itself. Without this action, a drop or resize is not saved.
- Resizing needs `editable` = `true`. Dragging does not: with `editable` = `false` users can still drag events and `onDragDropResize` still runs. When events must not move, check the editability in that action and don't commit.

### Load only events of the visible period

- `onViewRangeChange` = an action that receives `$rangeStart`, `$rangeEnd` (DateTime) and `$currentView` (String), for example to store the range on the context object or refresh the data source.
- It runs only when the user moves to another period or view, not for the first period shown. Give the range attributes start values that cover the first period, for example in the microflow that opens the page.

### Work week and agenda (custom toolbar)

- `view` = `custom`
- `toolbarItems` = one item per element, each with `itemType` and `position` (`left`, `center`, `right`). For example: `previous`, `today`, `next` on the left, `title` in the center, `day`, `work_week`, `month`, `agenda` on the right.
- `defaultViewCustom` = one of the views added as a toolbar item.
- Work week days: `customViewShowMonday` to `customViewShowSunday` (Monday to Friday by default).

### Open on a specific date

- Place the widget inside a data view, then `startDateAttribute` = a DateTime attribute of that object.

### Working hours only

- `minHour` = the first hour (0 to 23), `maxHour` = the last hour (1 to 24), for example `8` and `18`.
- Optional: `step` (minutes per slot, 1 to 60) and `timeslots` (slots per group, 1 to 4).

## Rules

- Set `titleAttribute` when `titleType` = `attribute`, and `titleExpression` (returns a String) when `titleType` = `expression`. When neither title property is set, events show "Untitled Event". An event whose title value is empty shows no title.
- Without `startAttribute` events show at the current time. Without `endAttribute` an event ends when it starts.
- `defaultViewStandard`, `yearDayClickViewStandard`, `timeFormat` and `topBarDateFormat` apply only when `view` = `standard`.
- `defaultViewCustom`, `yearDayClickViewCustom`, `toolbarItems` and the `customViewShow...` days apply only when `view` = `custom`.
- With `view` = `custom` and no `toolbarItems`, the calendar shows the day, week and month views.
- With `view` = `custom`, a view is available only when its button is in `toolbarItems`. If `defaultViewCustom` is not among them, the first available view is used. `yearDayClickViewCustom` must also be one of them, otherwise clicking a day in the year view does nothing.
- `caption`, `renderMode`, `buttonTooltip` and `buttonStyle` do not apply to a toolbar item with `itemType` = `title`.
- The `customView...Format` and `customViewText...` properties of a toolbar item apply only to view buttons (`day`, `week`, `work_week`, `month`, `agenda`), each to the views it names.
- `onCreateEvent` and resizing run only when `editable` returns true. Dragging is not blocked by it. `editable` must return a Boolean, for example `true` or `$currentObject/IsEditable`.
- `showEventDate` is a Boolean expression, not a checkbox.
- `timeFormat` and `topBarDateFormat` are date-fns patterns written as text, for example `HH:mm`.
- Dimensions: `height` applies unless `heightUnit` = `percentageOfWidth`. `minHeightUnit`, `minHeight`, `maxHeightUnit`, `maxHeight` and `overflowY` apply only when `heightUnit` = `percentageOfWidth`. `minHeight` needs `minHeightUnit` other than `none`; `maxHeight` and `overflowY` need `maxHeightUnit` other than `none`.
- `startDateAttribute` needs a context object.
