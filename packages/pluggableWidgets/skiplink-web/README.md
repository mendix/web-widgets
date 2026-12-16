# Skip Link

Adds skip links for keyboard accessibility. The links are hidden until one of them is focused and let users jump directly to the main content, or to other parts of the page such as the navigation.

## Usage

1. Add the Skip Link widget to your page, preferably in a layout.
2. Set **Link text** and **Target element ID** for the main skip link.
3. Optionally, add more links under **Additional skip links**.
4. Make sure each target element on the page has the ID you configured.

The widget inserts the skip links as the first child of the `#root` element, so they are the first stop when users press Tab. If that element is not on the page, they are added to the page body instead.

## Properties

- **Link text**: Text of the main skip link, shown after the prefix (default: "main content").
- **Target element ID**: ID of the element that receives focus. If empty, the widget focuses the first `<main>` element on the page.
- **Skip links**: Additional skip links, each with its own link text and target element ID.
- **Skip to prefix**: Text added before each link text (default: "Skip to", which gives "Skip to main content").
- **Root element ID** (Advanced tab): ID of the element the skip links are added to (default: "root"). Change it only if your app renders into a different element. If it is empty or not found, the body is used.

All texts are translatable. If a target element is not found on the page, focus stays on the skip link and an error is logged in the browser console.

## Styling

The links sit in a box near the top of the page, 116px from the start edge. Set the `--widget-skip-link-offset` custom property to move it. The focus ring is drawn inside the white box, so it keeps its contrast on any page background.
