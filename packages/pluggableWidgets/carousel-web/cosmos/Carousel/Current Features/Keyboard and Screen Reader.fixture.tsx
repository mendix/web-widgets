import { ReactNode } from "react";
import { Demo } from "../../Demo";
import { Place } from "../../useCarousel";

const withButton = (place: Place): ReactNode => (
    <div className="carousel-slide" style={{ background: place.color }} data-place={place.name}>
        <strong>{place.name}</strong>
        <span>{place.text}</span>
        <button type="button" className="btn btn-default">
            Read more about {place.name}
        </button>
    </div>
);

export default {
    Keys: () => (
        <Demo hint="Click on the page, not on the carousel, then press the Left and Right arrow keys: each press moves one slide. PageDown also moves on; Home and End do nothing. On a focused arrow or dot, Enter and Space work." />
    ),
    "Tab order": () => (
        <Demo
            render={withButton}
            hint="Each slide has a button. Press Tab: it reaches the button of the slide in view, then Previous slide, Next slide and the dots. The buttons of the slides out of view are skipped."
        />
    ),
    "Names for a screen reader": () => (
        <Demo
            labels
            hint="The arrows are called Previous slide and Next slide. The dots are called Go to slide 0, Go to slide 1 and so on: they count from 0, which the widget's own test records as a known bug. Only the slides in view are available to a screen reader."
        />
    )
};
