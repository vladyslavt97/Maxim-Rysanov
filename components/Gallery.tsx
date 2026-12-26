import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "framer-motion";
import type { Swiper as Slider } from "swiper";
import { EffectCoverflow } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import { biographyPortrait, downloadPhotos } from "@/lib/links";
import { Arrow } from "./Sections";
import { CloseButton, useModal } from "./Modal";
import Photo from "./Photo";

type GalleryPhoto = { src: string; alt: string };
// A landscape photo can fill twice the width of the 7:9 frame before cropping.
const photoSizes = "(max-width: 559px) 112vw, (max-width: 859px) 80vw, 41vw";

export default function Gallery({ photos }: { photos: GalleryPhoto[] }) {
    const modal = useModal();
    const slider = useRef<Slider | null>(null);
    const dots = useRef<HTMLDivElement>(null);
    const viewer = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    const [active, setActive] = useState(0);
    const [index, setIndex] = useState(0);
    const start = useRef<[number, number] | null>(null);
    const move = (step: number) => setIndex(i => (i + step + photos.length) % photos.length);

    useEffect(() => {
        const rail = dots.current;
        const dot = rail?.children[active] as HTMLButtonElement | undefined;
        if (!rail || !dot) return;
        rail.scrollLeft = dot.offsetLeft - (rail.clientWidth - dot.offsetWidth) / 2;
        if (rail.contains(document.activeElement)) dot.focus({ preventScroll: true });
    }, [active]);

    useEffect(() => {
        const target = viewer.current;
        if (!target) return;
        // A horizontal swipe belongs to the viewer. Native scroll inertia can swallow the next tap.
        function onMove(event: TouchEvent) {
            if (!start.current || event.touches.length !== 1 || !event.cancelable) return;
            const touch = event.touches[0];
            if (Math.abs(touch.clientX - start.current[0]) > Math.abs(touch.clientY - start.current[1])) {
                event.preventDefault();
            }
        }
        target.addEventListener("touchmove", onMove, { passive: false });
        return () => target.removeEventListener("touchmove", onMove);
    }, []);

    function select(i: number) {
        const swiper = slider.current;
        if (swiper && !swiper.animating) swiper.slideToLoop(i);
    }

    return (
        <>
            <a className="inline-action gallery-download" href={downloadPhotos}>Download photos <Arrow direction="down" /></a>
            <div className="photo-gallery" role="group" aria-roledescription="carousel" aria-label="Photographs"
                onKeyDown={event => {
                    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
                    event.preventDefault();
                    if (event.key === "ArrowLeft") slider.current?.slidePrev();
                    else slider.current?.slideNext();
                }}>
                <Swiper modules={[EffectCoverflow]} effect="coverflow" slidesPerView="auto"
                    centeredSlides grabCursor loop={photos.length >= 14} loopAdditionalSlides={3}
                    speed={reduceMotion ? 0 : 480}
                    coverflowEffect={{ rotate: 16, depth: 110, scale: .982, slideShadows: false }}
                    onSwiper={swiper => { slider.current = swiper; }}
                    onRealIndexChange={swiper => {
                        setActive(swiper.realIndex);
                        if (document.activeElement?.matches(".gallery-shot")) {
                            swiper.slides[swiper.activeIndex]?.querySelector("a")?.focus({ preventScroll: true });
                        }
                    }}>
                    {photos.map(({ src, alt }, i) => (
                        <SwiperSlide key={src}>
                            <a className="gallery-shot swiper-slide-transform" href={src} tabIndex={active === i ? 0 : -1}
                                aria-label={(active === i ? "Enlarge photo: " : "Select photo: ") + alt}
                                aria-haspopup={active === i ? "dialog" : undefined}
                                onClick={event => {
                                    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey) return;
                                    event.preventDefault();
                                    if (active !== i) return select(i);
                                    event.currentTarget.focus({ preventScroll: true });
                                    setIndex(i);
                                    modal.show();
                                }}>
                                <Photo fill src={src} alt={alt} draggable={false} sizes={photoSizes}
                                    unoptimized={src === biographyPortrait} />
                                <span className="gallery-reflection" aria-hidden="true">
                                    <Image fill src={src} alt="" draggable={false} sizes={photoSizes}
                                        unoptimized={src === biographyPortrait} />
                                </span>
                            </a>
                        </SwiperSlide>
                    ))}
                </Swiper>
                <div className="gallery-controls">
                    <button aria-label="Previous photograph" onClick={() => slider.current?.slidePrev()}><Arrow direction="up" /></button>
                    <div className="gallery-dots" ref={dots}>
                        {photos.map(({ src }, i) => (
                            <button key={src} aria-label={"Show photo " + (i + 1)}
                                aria-current={i === active ? "true" : undefined} tabIndex={i === active ? 0 : -1}
                                onClick={() => select(i)} />
                        ))}
                    </div>
                    <button aria-label="Next photograph" onClick={() => slider.current?.slideNext()}><Arrow direction="up" /></button>
                    <span className="sr-only" aria-live="polite">
                        {active + 1} of {photos.length}. {photos[active]?.alt}
                    </span>
                </div>
            </div>
            <dialog {...modal.props} className="lightbox" aria-label="Photo viewer"
                onKeyDown={event => {
                    modal.trapTab(event);
                    if (event.key === "ArrowLeft") move(-1);
                    if (event.key === "ArrowRight") move(1);
                }}>
                <div className="viewer">
                    <div className="viewer-head">
                        <span aria-live="polite">{index + 1} / {photos.length}</span>
                        <CloseButton label="Close photo" close={modal.close} />
                    </div>
                    <div className="large-photo" ref={viewer}
                        onTouchStart={e => {
                            const touch = e.touches[0];
                            start.current = e.touches.length === 1 ? [touch.clientX, touch.clientY] : null;
                        }}
                        onTouchCancel={() => { start.current = null; }}
                        onTouchEnd={e => {
                            if (!start.current) return;
                            const dx = e.changedTouches[0].clientX - start.current[0];
                            const dy = e.changedTouches[0].clientY - start.current[1];
                            if (Math.abs(dx) > Math.max(50, Math.abs(dy))) move(dx > 0 ? -1 : 1);
                            start.current = null;
                        }}>
                        {modal.open && <Photo key={photos[index].src} src={photos[index].src} alt={photos[index].alt}
                            fill unoptimized loading="eager" />}
                    </div>
                    <div className="viewer-controls">
                        <button aria-label="Previous photo" onClick={() => move(-1)}><Arrow direction="up" /></button>
                        <button aria-label="Next photo" onClick={() => move(1)}><Arrow direction="up" /></button>
                    </div>
                </div>
            </dialog>
        </>
    );
}
