import classNames from "classnames";
import { GUID } from "mendix";
import { ReactElement, ReactNode, useCallback, useState, version as reactVersion } from "react";
import { A11y, Autoplay, EffectFade, Keyboard, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperClass, SwiperSlide } from "swiper/react";
import { PaginationOptions, SwiperOptions } from "swiper/types";
import "swiper/css";
import "swiper/css/bundle";
import { SystemTexts } from "@mendix/widget-plugin-grid/system-texts/main";
import { Translations } from "../../typings/CarouselProps";

interface CarouselItem {
    id: GUID;
    content?: ReactNode;
}

// Hidden slides are inert, so their content can't be focused while they are aria-hidden. React 19 renders `inert`
// from a boolean; React 18 doesn't know the attribute and only renders it from a string.
const inertSlideProps = (parseInt(reactVersion, 10) >= 19 ? { inert: true } : { inert: "" }) as { inert?: boolean };

export interface CarouselProps {
    id: string;
    pagination: boolean;
    loop: boolean;
    animation?: boolean;
    autoplay?: boolean;
    delay?: number;
    slidesPerView?: number;
    slidesPerGroup?: number;
    navigation: boolean;
    className: string;
    tabIndex?: number | undefined;
    onClick?: () => void;
    items: CarouselItem[];
    texts: SystemTexts<Translations>;
}

function escapeAttribute(value: string): string {
    return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function Carousel(props: CarouselProps): ReactElement {
    const {
        items,
        pagination,
        loop,
        animation,
        autoplay,
        delay,
        slidesPerView,
        slidesPerGroup,
        navigation,
        className,
        tabIndex,
        id,
        onClick,
        texts
    } = props;
    const [activeIndex, setActiveIndex] = useState<number>(0);

    const getSlideId = useCallback(
        (item: CarouselItem | undefined): string => {
            return `carousel-slide-${id}-${item?.id}`;
        },
        [id]
    );

    const paginationOptions: PaginationOptions | boolean = pagination && {
        type: "bullets",
        clickable: true,
        renderBullet: (index, className) =>
            `<span role="button" aria-controls="${getSlideId(items[index])}" aria-label="${escapeAttribute(
                texts.translate("paginationBulletMessage", [`${index + 1}`])
            )}" class="${className}"></span>`
    };

    const perView = Math.max(1, slidesPerView ?? 1);
    const perGroup = Math.max(1, slidesPerGroup ?? 1);
    // Swiper's fade effect forces a single slide per view/group, so only use it for single-slide carousels.
    const isSingleSlide = perView === 1 && perGroup === 1;

    const options: SwiperOptions = {
        slidesPerView: perView,
        slidesPerGroup: perGroup,
        centeredSlides: isSingleSlide,
        loop,
        navigation,
        autoplay: autoplay ? { delay, stopOnLastSlide: true } : false,
        pagination: paginationOptions,
        ...(animation &&
            isSingleSlide && {
                effect: "fade",
                fadeEffect: { crossFade: true }
            }),
        modules: [A11y, Navigation, Pagination, EffectFade, Autoplay, Keyboard],
        a11y: {
            enabled: true,
            slideRole: "listitem",
            prevSlideMessage: texts.translate("prevSlideMessage"),
            nextSlideMessage: texts.translate("nextSlideMessage"),
            firstSlideMessage: texts.translate("firstSlideMessage"),
            lastSlideMessage: texts.translate("lastSlideMessage"),
            // Swiper fills in the slide number itself.
            paginationBulletMessage: texts.translate("paginationBulletMessage", ["{{index}}"])
        },
        keyboard: {
            enabled: true
        }
    };

    const isSlideVisible = (index: number): boolean => (index - activeIndex + items.length) % items.length < perView;

    const updateSwiperIndex = useCallback((swiper: SwiperClass) => {
        setActiveIndex(swiper.realIndex);
    }, []);

    return (
        <div className={classNames(className, "widget-carousel")} tabIndex={tabIndex}>
            <Swiper
                onActiveIndexChange={updateSwiperIndex}
                wrapperTag={"ul"}
                onClick={onClick}
                onSwiper={updateSwiperIndex}
                {...options}
            >
                {items?.map((item, index) => (
                    <SwiperSlide
                        key={item.id}
                        tag={"li"}
                        aria-hidden={!isSlideVisible(index)}
                        {...(isSlideVisible(index) ? {} : inertSlideProps)}
                        id={getSlideId(item)}
                    >
                        {item.content}
                    </SwiperSlide>
                ))}
            </Swiper>
        </div>
    );
}
