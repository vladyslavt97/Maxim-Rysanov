import Image, { getImageProps } from "next/image";
import { useCallback, useEffect, useRef, useState, type SyntheticEvent } from "react";
import { useReducedMotion } from "framer-motion";
import { FiCheck, FiZoomIn, FiZoomOut } from "react-icons/fi";
import { SiDropbox } from "react-icons/si";
import type { Swiper as Slider } from "swiper";
import { EffectCoverflow } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { GalleryPhoto } from "@/lib/gallery";
import { biographyPortrait, downloadPhotos } from "@/lib/links";
import { Arrow } from "./Sections";
import { CloseButton, useModal } from "./Modal";
import Photo from "./Photo";
import { usePhotoZoom } from "./usePhotoZoom";

// A landscape photo can fill twice the width of the 7:9 frame before cropping.
const photoSizes = "(max-width: 559px) min(90vw, 390px), (max-width: 859px) min(65vw, 390px), min(41vw, 600px)";

// Use Next's 2x rendition (1920px) even on high-DPI phones. The camera originals
// can take over 120 MiB each to decode. Pinching should never request a larger file.
function viewerSource(src: string) {
    return getImageProps({ src, alt: "", width: 960, height: 960 }).props.src;
}

function PhotoCaption({ photo }: { photo?: GalleryPhoto }) {
    if (!photo) return null;
    return (
        <>
            {photo.photographer ? <>Photo by {photo.photographer}</> : photo.eventCredit}
            {photo.filename && <span className="photo-filename">{photo.filename}</span>}
        </>
    );
}

function PhotoDownload() {
    const [opened, setOpened] = useState(false);
    const label = "Download photos on Dropbox (opens in a new tab)";

    useEffect(() => {
        if (!opened) return;
        // Give visitors time to see the confirmation when they return from Dropbox.
        let timer: number;
        function resetWhenVisible() {
            window.clearTimeout(timer);
            if (!document.hidden) timer = window.setTimeout(() => setOpened(false), 3000);
        }
        resetWhenVisible();
        document.addEventListener("visibilitychange", resetWhenVisible);
        return () => {
            window.clearTimeout(timer);
            document.removeEventListener("visibilitychange", resetWhenVisible);
        };
    }, [opened]);

    return (
        <div className="gallery-download">
            <a href={downloadPhotos} target="_blank" rel="noopener noreferrer" aria-label={label} title={label}
                data-opened={opened || undefined}
                onClick={() => setOpened(true)}
                onAuxClick={event => { if (event.button === 1) setOpened(true); }}>
                <span aria-hidden="true" className="download-label">
                    <SiDropbox className="dropbox-mark" />
                    <span>Download<span className="download-detail"> photos</span></span>
                    <Arrow />
                </span>
                <span aria-hidden="true" className="download-confirmation">
                    <FiCheck />
                    <span>Dropbox<span className="download-detail"> opened</span></span>
                </span>
            </a>
            <span className="sr-only" role="status">{opened && "Dropbox opened in a new tab."}</span>
        </div>
    );
}

export default function Gallery({ photos }: { photos: GalleryPhoto[] }) {
    const modal = useModal();
    const slider = useRef<Slider | null>(null);
    const dots = useRef<HTMLDivElement>(null);
    const reduceMotion = useReducedMotion();
    const [active, setActive] = useState(0);
    const [index, setIndex] = useState(0);
    const [radius, setRadius] = useState(photos.length);
    // This 855 × 853 PNG fits the viewer at its original resolution. If the
    // direct request fails, retry through Next's image optimizer in both views.
    const [directPng, setDirectPng] = useState<string | null>("/gallery/012-conducting-the-strings.png");
    const move = useCallback((step: number) => {
        setIndex(i => (i + step + photos.length) % photos.length);
    }, [photos.length]);
    const current = modal.open ? photos[index] : null;
    const { frame, zoomed, toggleZoom } = usePhotoZoom(current?.src, move);

    function imageProps(src: string, enlarged = false) {
        if (src === directPng) {
            return { src, unoptimized: true, onErrorCapture: () => setDirectPng(null) };
        }
        if (enlarged) return { src: viewerSource(src), unoptimized: true };
        return { src, sizes: photoSizes, unoptimized: src === biographyPortrait };
    }

    // Keep Swiper's slides and focus targets, but only decode nearby covers and reflections.
    function measureSlides(swiper: Slider) {
        const width = swiper.slides[0]?.offsetWidth;
        if (width) setRadius(Math.ceil(swiper.width / (2 * width)) + 1);
    }

    function showPreview(i: number) {
        const distance = Math.abs(i - active);
        return !modal.open && Math.min(distance, photos.length - distance) <= radius;
    }

    useEffect(() => {
        const rail = dots.current;
        const dot = rail?.children[active] as HTMLButtonElement | undefined;
        if (!rail || !dot) return;
        rail.scrollLeft = dot.offsetLeft - (rail.clientWidth - dot.offsetWidth) / 2;
        if (rail.contains(document.activeElement)) dot.focus({ preventScroll: true });
    }, [active]);

    function select(i: number) {
        const swiper = slider.current;
        if (swiper && !swiper.animating) swiper.slideToLoop(i);
    }

    return (
        <>
            <PhotoDownload />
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
                    onSwiper={swiper => { slider.current = swiper; measureSlides(swiper); }}
                    onResize={measureSlides}
                    onRealIndexChange={swiper => {
                        setActive(swiper.realIndex);
                        if (document.activeElement?.matches(".gallery-shot")) {
                            swiper.slides[swiper.activeIndex]?.querySelector("a")?.focus({ preventScroll: true });
                        }
                    }}>
                    {photos.map(({ src, alt, position }, i) => (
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
                                {showPreview(i) && <>
                                    <Photo fill {...imageProps(src)} alt={alt} draggable={false}
                                        style={position ? { objectPosition: position } : undefined} />
                                    <span className="gallery-reflection" aria-hidden="true">
                                        <Image fill {...imageProps(src)} alt="" draggable={false}
                                            style={position ? { objectPosition: position } : undefined} />
                                    </span>
                                </>}
                            </a>
                        </SwiperSlide>
                    ))}
                </Swiper>
                <p className="photo-credit" aria-live="polite" aria-atomic="true">
                    <span className="sr-only">{active + 1} of {photos.length}. {photos[active]?.alt}. </span>
                    <PhotoCaption photo={photos[active]} />
                </p>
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
                        <button className="viewer-zoom" type="button" onClick={toggleZoom}
                            aria-label={zoomed ? "Reset zoom" : "Zoom in"}>
                            {zoomed ? <FiZoomOut aria-hidden="true" /> : <FiZoomIn aria-hidden="true" />}
                        </button>
                        <CloseButton label="Close photo" close={modal.close} />
                    </div>
                    <div className="large-photo" ref={frame} data-zoomed={zoomed || undefined}>
                        {current && <Photo key={current.src} {...imageProps(current.src, true)} alt={current.alt}
                            fill loading="eager" draggable={false}
                            onLoadCapture={({ currentTarget: image }: SyntheticEvent<HTMLImageElement>) => {
                                image.style.setProperty("--photo-ratio", String(image.naturalWidth / image.naturalHeight));
                            }} />}
                    </div>
                    <div className="viewer-controls">
                        <button aria-label="Previous photo" onClick={() => move(-1)}><Arrow direction="up" /></button>
                        <span className="photo-credit" aria-live="polite">
                            <PhotoCaption photo={photos[index]} />
                        </span>
                        <button aria-label="Next photo" onClick={() => move(1)}><Arrow direction="up" /></button>
                    </div>
                </div>
            </dialog>
        </>
    );
}
