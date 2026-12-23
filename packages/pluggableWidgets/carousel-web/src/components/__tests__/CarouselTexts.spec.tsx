import "@testing-library/jest-dom";
import { render } from "@testing-library/react";
import { GUID } from "mendix";
import { ReactElement, ReactNode } from "react";
import { SwiperOptions } from "swiper/types";
import { mockTexts } from "@mendix/widget-plugin-grid/system-texts/testing";
import { carouselTextDefaults } from "../../texts/system-texts.defaults";
import { Carousel, CarouselProps } from "../Carousel";

jest.mock("swiper/css", () => ({}));
jest.mock("swiper/css/bundle", () => ({}));
jest.mock("swiper/modules", () => ({}));

const swiperOptions = jest.fn<void, [SwiperOptions]>();

jest.mock("swiper/react", () => ({
    Swiper: ({ children, ...options }: SwiperOptions & { children: ReactNode }): ReactElement => {
        swiperOptions(options);
        return <ul>{children}</ul>;
    },
    SwiperSlide: ({ children }: { children: ReactNode }): ReactElement => <li>{children}</li>
}));

const dutchTexts = mockTexts(carouselTextDefaults, {
    paginationBulletMessage: "Ga naar dia {1}",
    prevSlideMessage: "Vorige dia",
    nextSlideMessage: "Volgende dia",
    firstSlideMessage: "Dit is de eerste dia",
    lastSlideMessage: "Dit is de laatste dia"
});

const defaultProps: CarouselProps = {
    id: "Carousel",
    className: "",
    items: [
        { id: "1" as GUID, content: <div>test1</div> },
        { id: "2" as GUID, content: <div>test2</div> }
    ],
    pagination: true,
    loop: false,
    navigation: true,
    texts: dutchTexts
};

function lastOptions(): SwiperOptions {
    return swiperOptions.mock.calls[swiperOptions.mock.calls.length - 1][0];
}

function renderBullet(options: SwiperOptions, index: number): HTMLElement {
    const pagination = options.pagination;
    if (typeof pagination !== "object" || !pagination.renderBullet) {
        throw new Error("Carousel passed no bullet renderer to Swiper");
    }
    const host = document.createElement("div");
    host.innerHTML = pagination.renderBullet(index, "swiper-pagination-bullet");
    return host.firstElementChild as HTMLElement;
}

describe("Carousel system texts", () => {
    beforeEach(() => {
        swiperOptions.mockClear();
    });

    it("gives Swiper the translated navigation and slide messages", () => {
        render(<Carousel {...defaultProps} />);

        expect(lastOptions().a11y).toMatchObject({
            prevSlideMessage: "Vorige dia",
            nextSlideMessage: "Volgende dia",
            firstSlideMessage: "Dit is de eerste dia",
            lastSlideMessage: "Dit is de laatste dia"
        });
    });

    it("gives Swiper the bullet message with Swiper's own slide number placeholder", () => {
        render(<Carousel {...defaultProps} />);

        expect(lastOptions().a11y).toMatchObject({ paginationBulletMessage: "Ga naar dia {{index}}" });
    });

    it("labels each bullet with the translated message and the slide number starting at 1", () => {
        render(<Carousel {...defaultProps} />);

        expect(renderBullet(lastOptions(), 0)).toHaveAttribute("aria-label", "Ga naar dia 1");
        expect(renderBullet(lastOptions(), 1)).toHaveAttribute("aria-label", "Ga naar dia 2");
    });

    it("keeps a bullet label with quotes and markup inside the aria-label attribute", () => {
        const texts = mockTexts(carouselTextDefaults, { paginationBulletMessage: 'Dia "{1}" <b>&' });
        render(<Carousel {...defaultProps} texts={texts} />);

        const bullet = renderBullet(lastOptions(), 0);
        expect(bullet).toHaveAttribute("aria-label", 'Dia "1" <b>&');
        expect(bullet).toHaveAttribute("role", "button");
        expect(bullet.children).toHaveLength(0);
    });

    it("uses the texts of the new language after a re-render", () => {
        const { rerender } = render(<Carousel {...defaultProps} texts={mockTexts(carouselTextDefaults)} />);
        expect(lastOptions().a11y).toMatchObject({ nextSlideMessage: "Next slide" });
        expect(renderBullet(lastOptions(), 0)).toHaveAttribute("aria-label", "Go to slide 1");

        rerender(<Carousel {...defaultProps} texts={dutchTexts} />);

        expect(lastOptions().a11y).toMatchObject({ nextSlideMessage: "Volgende dia" });
        expect(renderBullet(lastOptions(), 0)).toHaveAttribute("aria-label", "Ga naar dia 1");
    });
});
