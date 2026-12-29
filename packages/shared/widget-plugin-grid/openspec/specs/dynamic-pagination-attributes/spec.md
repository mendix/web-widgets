# dynamic-pagination-attributes Specification

## Purpose

TBD - created by archiving change dynamic-page-two-way-sync. Update Purpose after archive.

## Requirements

### Requirement: The page attribute is a two-way sync with the grid's current page

Data Grid 2 and Gallery SHALL keep the "Page" attribute (`dynamicPage`) and their current page in sync in both directions: a page change in the widget SHALL be written to the attribute, and a value given to the attribute from outside the widget SHALL move the widget to that page. The widget SHALL NOT write an older page over a value that was given to the attribute from outside. The attribute holds a 1-based page number in offset-based pagination, and the number of loaded pages in limit-based pagination ("load more" and virtual scrolling).

#### Scenario: Empty attribute gets the page after the first load

- **WHEN** a page opens with the attribute empty
- **AND** the attribute is loading and read-only at first, then becomes available and writable
- **THEN** the attribute SHALL hold the widget's current page (1) once it is writable
- **AND** it SHALL NOT stay empty

#### Scenario: Paging in the widget updates the attribute

- **WHEN** the user moves to another page (buttons, page number, or a page change made through the widget's own actions)
- **THEN** the attribute SHALL hold the new page

#### Scenario: A preset value moves the widget

- **WHEN** a page opens and the attribute already holds a value when it becomes writable (for example 3)
- **THEN** the widget SHALL show that page (page 3)
- **AND** the attribute SHALL keep that value; the widget SHALL NOT write its own initial page over it

#### Scenario: A value set from outside moves the widget

- **WHEN** a microflow, nanoflow or another widget sets the attribute while the widget is on another page
- **THEN** the widget SHALL move to that page
- **AND** the attribute SHALL keep the value that was set; it SHALL NOT be written back to the page the widget was on

#### Scenario: A new data view object brings its own page

- **WHEN** the object that holds the attribute is replaced (for example a data view gets a new object) and the new object's attribute holds a value
- **THEN** the widget SHALL move to that page and SHALL NOT write the previous page into the new object
- **AND** when the new object's attribute is empty, the widget SHALL write its current page into it

#### Scenario: Unchanged props do not rewrite the attribute

- **WHEN** the widget receives new props but neither its current page nor the attribute's value or writability changed
- **THEN** the widget SHALL NOT write the attribute

#### Scenario: Read-only attribute is never written

- **WHEN** the attribute is read-only (for example by entity access) or unavailable
- **THEN** the widget SHALL NOT write it, and SHALL still follow its value when it changes

### Requirement: Total count and item count attributes are written by the widget only

Data Grid 2 and Gallery SHALL write the total number of items (`totalCountValue`) and the number of loaded items (`dynamicItemCount`) to their attributes whenever these are known and change. These attributes are outputs: values set on them from outside SHALL NOT change the widget. While a count is not known yet, the widget SHALL NOT write it.

#### Scenario: Counts are written once known

- **WHEN** the first load finishes and the total count is known
- **THEN** the total count attribute SHALL hold it (for example 25), and the item count attribute SHALL hold the number of loaded items

#### Scenario: Unknown counts are not written

- **WHEN** a count is not known yet (the data source has not loaded, or the total count was not requested)
- **THEN** the widget SHALL NOT write that attribute
