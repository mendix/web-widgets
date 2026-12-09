## ADDED Requirements

### Requirement: The page size attribute is a two-way sync with the grid's page size

Data Grid 2 and Gallery SHALL keep the "Page size" attribute (`dynamicPageSize`) and their page size in sync in both directions, under the same rules as the page attribute: an empty attribute gets the widget's page size once it is writable, a value given from outside sets the widget's page size, and the widget SHALL NOT write an older size over it. A value of 0 or less SHALL be ignored. The widget SHALL NOT stay at page size 0 because the attribute holds no usable size. The widgets have no page size control of their own, so the size written into an empty attribute is the only one they write.

#### Scenario: Empty page size attribute gets the configured page size

- **WHEN** a page opens with the page size attribute empty
- **AND** the attribute is loading and read-only at first, then becomes available and writable
- **THEN** once the attribute has loaded, the widget SHALL use its configured page size (for example 10) and load that many items
- **AND** once writable, the attribute SHALL hold that page size

#### Scenario: A page size set from outside is applied

- **WHEN** a microflow, nanoflow or another widget sets the page size attribute to a value greater than 0 (for example 5)
- **THEN** after a short delay (250 ms) the widget SHALL use that page size
- **AND** the attribute SHALL keep the value that was set; the widget SHALL NOT write it

#### Scenario: A preset page size is used and kept

- **WHEN** a page opens and the page size attribute already holds a value greater than 0 when it loads (for example 5)
- **THEN** the widget SHALL use that page size
- **AND** the attribute SHALL keep that value; the widget SHALL NOT write its configured page size over it

#### Scenario: A value of 0 or less is ignored

- **WHEN** the page size attribute holds 0 or less
- **THEN** the widget SHALL NOT use it and SHALL NOT overwrite it
- **AND** the widget SHALL keep its page size, or use its configured page size when it has none yet

#### Scenario: A cleared attribute gets the widget's page size

- **WHEN** something clears the page size attribute while the widget uses a page size (for example 5)
- **THEN** the widget SHALL keep that page size and write it into the attribute

#### Scenario: Read-only page size attribute is never written

- **WHEN** the page size attribute is read-only or unavailable
- **THEN** the widget SHALL NOT write it, SHALL use its configured page size while the attribute has no usable size, and SHALL still follow its value when it gets one greater than 0
