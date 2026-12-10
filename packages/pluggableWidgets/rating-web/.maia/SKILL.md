---
name: rating
description: How to configure the Rating widget (com.mendix.widget.custom.starrating.StarRating), formerly Star Rating. Use when adding or changing a star rating, score, review stars, or a row of icons the user clicks to rate on a number attribute.
---

# Rating

Shows a row of icons (stars by default) and stores the number of selected icons in a number attribute. The user clicks an icon to rate; read-only, it displays the stored rating.

## When to use

- Use Rating when the user gives a score from 1 to a small maximum, for example 1 to 5 stars, or when a stored score should show as stars.
- Prefer Slider when the range is large or the value needs steps or decimals.

## Recipes

### Five-star rating

- `rateAttribute` = an Integer, Long or Decimal attribute of the context object
- `maximumStars` = `5` (default)

### Different icons or amount

- `maximumStars` = the number of icons, for example `10`
- `emptyIcon` = icon for unselected positions, `icon` = icon for selected positions. Leave both empty for the default star. Use a glyph icon or an image: an icon from an icon collection always shows as a star.
- `animation` = `false` turns off the click animation, and also the preview of the rating when the pointer hovers over the icons.

### Show a rating without editing

- Set Editability to never or to a condition. The icons then show the stored value and do not react to clicks.

### React to a new rating

- `onChange` = the action to run after the user clicks an icon. It runs after the attribute is set.

## Rules

- The widget needs a context object. `rateAttribute` must be Integer, Long or Decimal.
- `maximumStars` must be greater than 0. Studio Pro doesn't report 0, so check it yourself.
- The stored value is a whole number from 0 to `maximumStars`. Clicking the selected icon again sets the value to 0.
- A stored value above `maximumStars` shows as `maximumStars`.
