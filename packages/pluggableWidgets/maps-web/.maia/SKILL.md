---
name: maps
description: How to configure the Maps widget (com.mendix.widget.custom.Maps.Maps). Use when adding or changing a map, location map, Google Maps, OpenStreetMap, Mapbox, HERE map, markers or pins for addresses or coordinates.
---

# Maps

Shows a map with markers from Google Maps, OpenStreetMap, Mapbox or HERE. Markers are fixed locations written at design time, or a list of objects from a data source, placed by address or by latitude and longitude.

## When to use

- Use Maps when the user wants to see one or more locations on a map.
- Use Maps with a marker list when the locations come from the database, for example all stores or all deliveries.
- Do not use Maps to let the user type or pick an address. Use a text box for that.

## Choosing the map provider

Decide `mapProvider` first. It decides which keys are needed and which controls apply.

| The user wants...                        | `mapProvider` | Then set                   |
| ---------------------------------------- | ------------- | -------------------------- |
| Google Maps (default)                    | `googleMaps`  | `apiKeyExp`, `googleMapId` |
| A map without an API key (OpenStreetMap) | `openStreet`  | nothing                    |
| Mapbox                                   | `mapBox`      | `apiKeyExp`                |
| HERE maps                                | `hereMaps`    | `apiKeyExp`                |

If the user does not name a provider and has no API key, suggest `openStreet`.

## Recipes

### Show one fixed location

- Add one item to `markers`.
- `locationType` = `latlng`, `latitude` and `longitude` = decimal numbers as text, for example 51.9225 and 4.47917.
- Or `locationType` = `address`, `address` = for example Rotterdam, Netherlands. This needs a geocoding key (see Rules).
- Optional: `title` (shown when the marker is clicked), `onClick`. With every provider except `googleMaps`, `onClick` runs only when the user clicks the title in the pop-up, so set a `title` too.

### Show locations from the database

- Add one item to `dynamicMarkers`.
- `markersDS` = the objects to show.
- `locationType` = `latlng`, `latitude` and `longitude` = Decimal attributes of that entity.
- Or `locationType` = `address`, `address` = a String attribute.
- Optional: `title` = a String attribute, `onClickAttribute` = an action on the clicked object. Outside `googleMaps` it runs from the title in the pop-up, as for fixed markers.

### Custom marker icon

- In a `markers` item: `markerStyle` = `image`, `customMarker` = the image.
- In a `dynamicMarkers` item: `markerStyleDynamic` = `image`, `customMarkerDynamic` = the image.

### Show the user's own position

- `showCurrentLocation` = `true`

### Fixed size or start zoom

- `widthUnit` + `width`, `heightUnit` + `height` work as pairs. Default is 100% wide, height 75% of the width.
- `heightUnit` = `pixels` for a fixed height, for example `height` = 400.
- `zoom` = `automatic` (default) fits all markers. `world`, `continent`, `city`, `street` or `buildings` sets a fixed start zoom, centered on the markers. Then not every marker is necessarily in view.

## Rules

- Every `mapProvider` except `openStreet` needs `apiKeyExp`, an expression that returns a String. Write a literal key in quotes: `'AIza...'`. Better: a constant or attribute, so the key is not in the page.
- `googleMapId` is required when `mapProvider` = `googleMaps`.
- Do not set `apiKey` or `geodecodeApiKey`. They are deprecated static keys; use `apiKeyExp` and `geodecodeApiKeyExp`.
- When any marker has `locationType` = `address`, set `geodecodeApiKeyExp` to a Google Geocoding API key (String expression), for every provider. Without it Studio Pro shows an error. When it is empty at runtime, no marker is shown at all, including `latlng` markers.
- `locationType` = `address` uses only `address`. `locationType` = `latlng` needs both `latitude` and `longitude`, and `address` must be empty: a `latlng` marker that still holds an address is dropped. Latitude is -90 to 90, longitude -180 to 180.
- A `dynamicMarkers` item needs `markersDS`.
- `markerStyle` = `image` needs `customMarker`; `markerStyleDynamic` = `image` needs `customMarkerDynamic`.
- With no markers the map centers on a default location. With one marker it centers on it. With several it fits them all, but only when `zoom` = `automatic`.
- `optionStreetView`, `mapTypeControl`, `fullScreenControl` and `rotateControl` apply only to `googleMaps`. `attributionControl` applies to all other providers.
- With `googleMaps`, `optionDrag` = `false` also turns off `optionScroll`.
- You can add items to both `markers` and `dynamicMarkers`. All markers show on the same map.
