---
name: carousel
description: How to configure the Carousel widget (com.mendix.widget.custom.carousel.Carousel). Use when adding or changing a carousel, slider, slideshow, image gallery that slides, banner rotator or swipeable cards.
---

# Carousel

Shows one slide per object of a data source, with arrows and pagination dots to move between slides. Each slide shows the widgets placed in `content`.

## When to use

- Use Carousel for a slideshow of images, banners or cards where the user sees one (or a few) at a time.
- Prefer Gallery when all items should be visible at once in a grid or list.
- Prefer the Image widget for a single image.
- Do not use Carousel for a value range input. Use Slider or Range slider for that.

## Recipes

### Image slideshow

- `dataSource` = a list of objects of an entity that specializes `System.Image` (database, association or microflow source).
- `content` = an Image widget bound to the current object's image.

### Cards with several visible at once

- `dataSource` = the objects, `content` = the card widgets
- `slidesPerView` = the number of slides shown together, for example `3`
- `slidesPerGroup` = how many slides move per click, often the same number

### Auto-rotating banner

- `autoplay` = `true`
- `delay` = the time per slide in milliseconds, for example `5000`
- Keep `loop` = `true` (default) so it starts over after the last slide.

### Act on the clicked slide

- Place a container or button inside `content` and set its action there. That action runs on the slide's object.

## Rules

- Set `dataSource`. Without it the widget shows a loading spinner and no slides.
- `delay` applies only when `autoplay` = `true`. It is in milliseconds.
- `animation` (fade between slides) applies only when `slidesPerView` and `slidesPerGroup` are both `1`. With more than one, slides align to the start and there is no fade.
- `onClickAction` is one action for the whole widget. It does not receive the clicked slide's object. Use an action inside `content` for per-slide actions.
- `showPagination` shows the dots, `navigation` shows the previous and next arrows.
