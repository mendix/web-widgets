# Changelog

All notable changes to this widget will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [7.0.1] Charts - 2026-12-03

### Fixed

- We fixed an issue where X-axis and Y-axis labels were not rendered correctly on charts.

### BarChart

#### Fixed

- We fixed an issue where an aggregation function did not combine the bars of the same category.

## [7.0.0] Charts - 2026-11-23

### AreaChart

#### Changed

- We updated the underlying charting library (Plotly.js) to version 4, which includes security fixes. Chart text colors on filled areas may be chosen slightly differently to improve contrast.

### BarChart

#### Changed

- We updated the underlying charting library (Plotly.js) to version 4, which includes security fixes. Chart text colors on filled areas may be chosen slightly differently to improve contrast.

### BubbleChart

#### Changed

- We updated the underlying charting library (Plotly.js) to version 4, which includes security fixes. Chart text colors on filled areas may be chosen slightly differently to improve contrast.

### ColumnChart

#### Changed

- We updated the underlying charting library (Plotly.js) to version 4, which includes security fixes. Chart text colors on filled areas may be chosen slightly differently to improve contrast.

### CustomChart

#### Changed

- We updated the underlying charting library (Plotly.js) to version 4, which includes security fixes. Chart text colors on filled areas may be chosen slightly differently to improve contrast.

- Breaking: Plotly.js 4 removed Mapbox map traces (use `scattermap`, `choroplethmap` and `densitymap` instead), changed how color strings are parsed (for example `rgb()` with fractional values and `hsv()` colors are no longer valid), removed the Chart Studio configuration options (`showLink`, `linkText`, `sendData`, `showSources`, `showEditInChartStudio`), and changed the defaults of `layout.geo.fitbounds` and `splom.axis.matches`. Review any custom Plotly JSON in your charts. See the [Plotly.js v4 migration guide](https://plotly.com/javascript/guides/migrating-to-v4/).

### HeatMap

#### Changed

- We updated the underlying charting library (Plotly.js) to version 4, which includes security fixes. Chart text colors on filled areas may be chosen slightly differently to improve contrast.

### LineChart

#### Changed

- We updated the underlying charting library (Plotly.js) to version 4, which includes security fixes. Chart text colors on filled areas may be chosen slightly differently to improve contrast.

### PieChart

#### Changed

- We updated the underlying charting library (Plotly.js) to version 4, which includes security fixes. Chart text colors on filled areas may be chosen slightly differently to improve contrast.

### TimeSeries

#### Changed

- We updated the underlying charting library (Plotly.js) to version 4, which includes security fixes. Chart text colors on filled areas may be chosen slightly differently to improve contrast.

## [6.4.0] Charts - 2026-10-28

### AreaChart

#### Added

- We added a "Refresh time (in seconds)" property that periodically reloads the chart data.

#### Fixed

- We fixed an issue where the chart in design mode overlapped other widgets on the page. The design mode preview now follows the configured width and height and stays within its parent.

### BarChart

#### Added

- We added a "Refresh time (in seconds)" property that periodically reloads the chart data.

#### Fixed

- We fixed an issue where the chart in design mode overlapped other widgets on the page. The design mode preview now follows the configured width and height and stays within its parent.

### BubbleChart

#### Added

- We added a "Refresh time (in seconds)" property that periodically reloads the chart data.

#### Fixed

- We fixed an issue where the chart in design mode overlapped other widgets on the page. The design mode preview now follows the configured width and height and stays within its parent.

### ColumnChart

#### Added

- We added a "Refresh time (in seconds)" property that periodically reloads the chart data.

#### Fixed

- We fixed an issue where the chart in design mode overlapped other widgets on the page. The design mode preview now follows the configured width and height and stays within its parent.

### HeatMap

#### Added

- We added a "Refresh time (in seconds)" property that periodically reloads the chart data.

#### Fixed

- We fixed an issue where the chart in design mode overlapped other widgets on the page. The design mode preview now follows the configured width and height and stays within its parent.

### LineChart

#### Added

- We added a "Refresh time (in seconds)" property that periodically reloads the chart data.

#### Fixed

- We fixed an issue where the chart in design mode overlapped other widgets on the page. The design mode preview now follows the configured width and height and stays within its parent.

### PieChart

#### Added

- We added a "Refresh time (in seconds)" property that periodically reloads the chart data.

#### Fixed

- We fixed an issue where the chart in design mode overlapped other widgets on the page. The design mode preview now follows the configured width and height and stays within its parent.

### TimeSeries

#### Added

- We added a "Refresh time (in seconds)" property that periodically reloads the chart data.

#### Fixed

- We fixed an issue where the chart in design mode overlapped other widgets on the page. The design mode preview now follows the configured width and height and stays within its parent.

## [6.3.2] Charts - 2026-07-27

### [6.3.2] CustomChart

#### Fixed

- We fixed an issue where the "Modeler Layout" and "Modeler Configuration" panels in the chart playground were empty.

### [6.3.2] ChartPlayground

#### Changed

- We restored the code editor in the playground with syntax highlighting and invalid-JSON feedback.

## [6.3.1] Charts - 2026-05-07

### Changed

- We disabled code-mirror from playground widget for compatibility. Only basic editor is available now. Charts widget not affected. This might impact developer experience when using playground.

## [6.3.0] Charts - 2026-02-17

### [6.3.0] CustomChart

#### Breaking changes

- We changed how "Static" data and "Source attribute" data are merged. Previously, traces were appended as separate chart elements. Now, traces are merged by index, where source attribute values override static values for the same trace position. This enables proper customization of chart traces through dynamic data.

#### Fixed

- We fixed an issue when conditional visibility enabled charts wouldn't re-draw as expected when the data changes.

## [6.2.3] Charts - 2025-10-10

### [1.2.3] CustomChart

#### Changed

- We changed the event data to return more properties instead of only bbox coordinates.

## [6.2.2] Charts - 2025-09-21

### [1.2.2] CustomChart

#### Fixed

- We fixed an issue where event data attribute wouldn't successfully get its value set.

## [6.2.1] Charts - 2025-07-15

### [6.2.1] AreaChart

#### Changed

- We updated shared charts dependency.

### [6.2.1] BarChart

#### Changed

- We updated shared charts dependency.

### [6.2.1] BubbleChart

#### Changed

- We updated shared charts dependency.

### [6.2.1] ColumnChart

#### Changed

- We updated shared charts dependency.

### [1.2.1] CustomChart

#### Fixed

- We fixed an issue with incorrect parsing and merging of layout and data properties.

### [6.2.1] HeatMap

#### Fixed

- We fixed on click events by correctly adding datasource and allow to listen to selection.

### [6.2.1] LineChart

#### Changed

- We updated shared charts dependency.

### [6.2.1] PieChart

#### Changed

- We updated shared charts dependency.

### [6.2.1] TimeSeries

#### Changed

- We updated shared charts dependency.

### [2.1.1] ChartPlayground

#### Changed

- We updated shared charts dependency.

## [6.2.0] Charts - 2025-06-03

### [6.2.0] AreaChart

#### Fixed

- We fixed an issue with aggregate being removed on plotly 3.0

### [6.2.0] BarChart

#### Fixed

- We fixed an issue with aggregate being removed on plotly 3.0

### [6.2.0] BubbleChart

#### Fixed

- We fixed an issue with aggregate being removed on plotly 3.0

### [6.2.0] ColumnChart

#### Fixed

- We fixed an issue with aggregate being removed on plotly 3.0

### [1.2.0] CustomChart

#### Changed

- We increase the version to update shared code.

### [6.2.0] LineChart

#### Fixed

- We fixed an issue with aggregate being removed on plotly 3.0

### [6.2.0] PieChart

#### Changed

- We increase the version to update shared code.

### [6.2.0] TimeSeries

#### Fixed

- We fixed an issue with aggregate being removed on plotly 3.0

## [6.0.1] Charts - 2025-05-14

### [1.0.1] CustomChart

#### Fixed

- We fixed an issue with static layout configuration not applying properly for some properties.

## [6.0.0] Charts - 2025-02-28

### Changed

- We updated plotly.js library to version 3.0.

### Added

- We add a new widget called custom charts.

### [6.0.0] AreaChart

#### Changed

- We updated plotly.js library to version 3.0.

### [6.0.0] BarChart

#### Changed

- We updated plotly.js library to version 3.0.

### [6.0.0] BubbleChart

#### Changed

- We updated plotly.js library to version 3.0.

### [6.0.0] ColumnChart

#### Changed

- We updated plotly.js library to version 3.0.

### [1.0.0] CustomChart

#### Added

- We introduce custom chart.

### [6.0.0] HeatMap

#### Changed

- We updated plotly.js library to version 3.0.

### [6.0.0] LineChart

#### Changed

- We updated plotly.js library to version 3.0.

### [6.0.0] PieChart

#### Changed

- We updated plotly.js library to version 3.0.

### [6.0.0] TimeSeries

#### Changed

- We updated plotly.js library to version 3.0.

### [2.0.0] ChartPlayground

#### Changed

- We updated plotly.js library to version 3.0.

## [5.1.2] Charts - 2025-01-21

### [5.2.0] PieChart

#### Fixed

- We add listen to widget functionality on pie chart selection.

## [5.1.1] Charts - 2024-12-12

### [5.1.1] PieChart

#### Fixed

- We fixed an issue on pie chart onClick when multiple points are added to the same item.

## [5.1.0] Charts - 2024-10-28

### Changed

- We changed bundling to make plotly scannable by package scanners.

### [5.1.0] AreaChart

#### Changed

- We changed bundling to make plotly scannable by package scanners.

### [5.1.0] BarChart

#### Changed

- We changed bundling to make plotly scannable by package scanners.

### [5.1.0] BubbleChart

#### Changed

- We changed bundling to make plotly scannable by package scanners.

### [5.1.0] ColumnChart

#### Changed

- We changed bundling to make plotly scannable by package scanners.

### [5.1.0] HeatMap

#### Changed

- We changed bundling to make plotly scannable by package scanners.

### [5.1.0] LineChart

#### Changed

- We changed bundling to make plotly scannable by package scanners

### [5.1.0] PieChart

#### Changed

- We changed bundling to make plotly scannable by package scanners.

### [5.1.0] TimeSeries

#### Changed

- We changed bundling to make plotly scannable by package scanners.

### [1.1.0] ChartPlayground

#### Changed

- We changed bundling to make plotly scannable by package scanners.

## [5.0.3] Charts - 2024-10-15

### [5.0.1] AreaChart

#### Fixed

- We fixed an issue where the widget is not automatically resized inside a pop up dialog.

### [5.0.1] BarChart

#### Fixed

- We fixed an issue where the widget is not automatically resized inside a pop up dialog.

### [5.0.1] BubbleChart

#### Fixed

- We fixed an issue where the widget is not automatically resized inside a pop up dialog.

### [5.0.1] ColumnChart

#### Fixed

- We fixed an issue where the widget is not automatically resized inside a pop up dialog.

### [5.0.1] HeatMap

#### Fixed

- We fixed an issue where the widget is not automatically resized inside a pop up dialog.

### [5.0.1] LineChart

#### Fixed

- We fixed an issue where the widget is not automatically resized inside a pop up dialog.

### [5.0.2] PieChart

#### Fixed

- We fixed an issue where the widget is not automatically resized inside a pop up dialog.

### [5.0.1] TimeSeries

#### Fixed

- We fixed an issue where the widget is not automatically resized inside a pop up dialog.

### [1.0.1] ChartPlayground

#### Fixed

- We fixed an issue where the widget is not automatically resized inside a pop up dialog.

## [5.0.2] Charts - 2024-09-19

### [5.0.1] PieChart

#### Fixed

- We fixed an issue where Pie chart on click event was not working properly, not executing the on click action.

## [5.0.1] Charts - 2024-07-02

### Changed

- We changed build instructions to produce smaller widget mpk.

## [5.0.0] Charts - 2024-06-14

### Breaking changes

- We have removed the "Enable developer mode" property. As of version 5, the playground has become a pluggable widget called "Chart playground." This separation minimizes production code loaded to the client. To enable developer mode, simply drag and drop the playground to the chart you want to edit.

- We migrated from "Ace" code editor to the "CodeMirror" editor. The new editor comes with better defaults and is compatible with both legacy and new widget runtime.

## [4.2.4] Charts - 2023-11-30

### Fixed

- We fixed chart's custom configuration not properly merged for arrays.

## [4.2.3] Charts - 2023-11-21

### [3.1.3] AreaChart

#### Fixed

- We fixed an issue where it was not possible to select entity attributes in the "line color" expression editor. In versions of the widget before 4.0, after configuring the data source, entity attributes were available in the "line color" expression editor. With this fix, entity attributes are accessible in the expression editor again for all "line color", "marker color", and "fill color" settings.

### [3.1.3] BarChart

#### Fixed

- We fixed an issue where it was not possible to select entity attributes in the "bar color" expression editor. In versions of the widget before 4.0, after configuring the data source, entity attributes were available in the "bar color" expression editor. With this fix, entity attributes are accessible in the expression editor again for "bar color" setting.

### [3.1.3] BubbleChart

#### Fixed

- We fixed an issue where it was not possible to select entity attributes in the "marker color" expression editor. In versions of the widget before 4.0, after configuring the data source, entity attributes were available in the "marker color" expression editor. With this fix, entity attributes are accessible in the expression editor again for "marker color" settings.

### [3.1.3] ColumnChart

#### Fixed

- We fixed an issue where it was not possible to select entity attributes in the "column color" expression editor. In versions of the widget before 4.0, after configuring the data source, entity attributes were available in the "column color" expression editor. With this fix, entity attributes are accessible in the expression editor again for "column color" setting.

### [3.1.2] PieChart

#### Fixed

- We fixed an issue where it was not possible to select entity attributes in the "slice color" expression editor. In versions of the widget before 4.0, after configuring the data source, entity attributes were available in the "slice color" expression editor. With this fix, entity attributes are accessible in the expression editor again for "slice color" setting.

## [4.2.2] Charts - 2023-10-27

### Fixed

- We fixed an error that was happening when the data source with the aggregation function had an "on click" action. Note: If a data point is aggregated (a single data point on the chart represents multiple entities), only the last entity is passed as a parameter to the associated microflow or nanoflow.

## [4.2.1] Charts - 2023-09-27

### [3.1.2] AreaChart

#### Fixed

- We removed redundant code to improve widget load time in the browser.

### [3.1.2] BarChart

#### Fixed

- We removed redundant code to improve widget load time in the browser.

### [3.1.2] BubbleChart

#### Fixed

- We removed redundant code to improve widget load time in the browser.

### [3.1.2] ColumnChart

#### Fixed

- We removed redundant code to improve widget load time in the browser.

### [3.1.1] HeatMap

#### Fixed

- We removed redundant code to improve widget load time in the browser.

### [3.1.2] LineChart

#### Fixed

- We removed redundant code to improve widget load time in the browser.

### [3.1.1] PieChart

#### Fixed

- We removed redundant code to improve widget load time in the browser.

### [3.1.2] TimeSeries

#### Fixed

- We removed redundant code to improve widget load time in the browser.

## [4.2.0] Charts - 2023-08-16

### Fixed

- We fixed an issue where, in 4.0, parameters related to on-click actions were missing. In versions of the widget before 4.0, when you added an on click action to the widget, additional parameters were passed. These parameters are now being passed again.

### Breaking changes

- After updating the widget(s) to this version, a few properties will lose their configured values. The following properties should be reconfigured manually (if they were configured before): `Line color` (Line chart), `Marker color` (Line chart), `On click action` (all widgets except Pie chart and Heat map).

### [3.1.1] LineChart

#### Fixed

- We fixed an issue where it was not possible to select entity attributes in the "line color" expression editor. In versions of the widget before 4.0, after configuring the data source, entity attributes were available in the "line color" expression editor. With this fix, entity attributes are accessible in the expression editor again for both "line color" and "marker color" settings.

## [4.1.0] Charts - 2023-06-06

### [3.1.0] AreaChart

#### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

### [3.1.0] BarChart

#### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

### [3.1.0] BubbleChart

#### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

### [3.1.0] ColumnChart

#### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

### [3.1.0] HeatMap

#### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

### [3.1.0] LineChart

#### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

### [3.1.0] PieChart

#### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

### [3.1.0] TimeSeries

#### Changed

- We updated page explorer's caption to display datasource.

- We updated the light and dark icons and tiles for the widget.

## [4.0.4] Charts - 2023-04-13

### Changed

- Before, if some items in a series for a chart were missing an association value, the chart might not display properly. However, this issue has been resolved. Now, if an item in the series is missing an association value, it will be grouped under a new label called "(empty)".

## [4.0.3] Charts - 2023-01-09

### Changed

- Update `fast-json-patch` dependency.

## [4.0.2] Charts - 2022-11-22

### Security

- Updade d3-color library to 3.1.0 to prevent ReDoS

## [4.0.1] Charts - 2022-11-10

### Changed

- Data series that have null values now handled correctly.

## [4.0.0] Charts - 2022-10-27

### Breaking changes

- We removed all deprecated chart widgets. If your app uses deprecated chart widgets, you must manually replace them with new ones.

## [2.0.0] Charts - 2021-09-28

### Added

- We added a toolbox category and toolbox tile image for Studio & Studio Pro.

## [1.4.12] Charts - 2021-08-04

### Fixed

- We fixed an issue with sorting using XPath and attribute over-association (Ticket #105229).

### Removed

- We've removed deprecated APIs warnings

## [1.4.11] Charts - 2021-04-28

### Fixed

- Fixed an issue where grouped legends were not working.

- Maintain compatibility with Mendix client in MX 7, 8 and 9.

- Fix localized date handling.

### Changed

- Update `plotly.js` dependency.

- Update `react-ace` dependency and switch `brace` for `ace-builds`.

### Security

- Patch `lodash` vulnerability.

- Update `fast-json-patch` dependency.

## Older releases

See [marketplace](https://marketplace.mendix.com/link/component/105695) notes.
