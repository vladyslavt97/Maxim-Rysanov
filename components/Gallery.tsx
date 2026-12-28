import { variants } from "@/lib/images";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "framer-motion";
import { FiCheck, FiZoomIn, FiZoomOut } from "react-icons/fi";
import { SiDropbox } from "react-icons/si";
import type { Swiper as Slider } from "swiper";
import { EffectCoverflow } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import type { GalleryPhoto } from "@/lib/gallery";
import { downloadPhotos } from "@/lib/links";
import { Arrow } from "./Sections";
import { CloseButton, useModal } from "./Modal";
import Photo from "./Photo";
import { usePhotoZoom } from "./usePhotoZoom";

// The carousel crops to 7:9. A wide original needs more pixels to fill the frame.
function previewSizes(ratio: number) {
    const crop = Math.max(1, ratio * 9 / 7);
    return `(max-width: 559px) and (orientation: portrait) ${Math.ceil(56 * crop)}vw, ` +
        `(max-width: 859px) and (orientation: portrait) ${Math.ceil(40 * crop)}vw, ` +
        `min(${Math.ceil(20.5 * crop)}vw, ${Math.ceil(41 * crop)}svh)`;
}

function ViewerPhoto({ photo }: { photo: GalleryPhoto }) {
    // Choose once on open so pinch zoom and rotation never replace the decoded image.
    const [choices] = useState(() => {
        const mobile = window.matchMedia("(pointer: coarse), (max-width: 859px)").matches;
        const safe = variants(photo.src).filter(({ width }) => !mobile || width ** 2 / photo.ratio <= 8_000_000);
        if (!safe.length) return [photo.src];
        const fitted = Math.min(window.innerWidth, window.innerHeight * photo.ratio);
        const target = fitted * Math.max(2, window.devicePixelRatio);
        const best = safe.findIndex(item => item.width >= target);
        return safe.slice(0, best < 0 ? safe.length : best + 1).reverse().map(item => item.url);
    });
    const [attempt, setAttempt] = useState(0);

    return (
        <Photo src={choices[attempt]} alt={photo.alt} fill loading="eager" fetchPriority="high" draggable={false}
            onError={() => setAttempt(i => Math.min(i + 1, choices.length - 1))}
            loadingFallback={
                <span className="viewer-placeholder" role="status">
                    <span className="photo-spinner" aria-hidden="true" />
                    <span className="sr-only">Loading photo</span>
                </span>
            }
            errorFallback={
                <span className="viewer-placeholder" role="status">
                    <span className="viewer-error">Unable to load the full image.</span>
                </span>
            } />
    );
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
    // Bound the initial HTML too, before Swiper measures the visible slides.
    const [radius, setRadius] = useState(5);
    const move = useCallback((step: number) => {
        setIndex(i => (i + step + photos.length) % photos.length);
    }, [photos.length]);
    const current = modal.open ? photos[index] : null;
    const { frame, zoomed, toggleZoom } = usePhotoZoom(current?.src, move);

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

    if (!photos.length) {
        return <><PhotoDownload /><p className="gallery-empty" role="status">No photos available.</p></>;
    }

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
                    {photos.map(({ src, alt, position, ratio }, i) => (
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
                                {showPreview(i) ? <>
                                    <Photo fill src={src} sizes={previewSizes(ratio)} alt={alt} draggable={false}
                                        errorFallback={<span className="gallery-unavailable">Photo unavailable</span>}
                                        style={position ? { objectPosition: position } : undefined} />
                                    <span className="gallery-reflection" aria-hidden="true">
                                        <Photo fill src={src} sizes={previewSizes(ratio)}
                                            alt="" draggable={false} loadingFallback={null}
                                            style={position ? { objectPosition: position } : undefined} />
                                    </span>
                                </> : (
                                    <noscript>
                                        <Photo fill src={src} alt={alt} sizes={previewSizes(ratio)}
                                            style={position ? { objectPosition: position } : undefined} />
                                    </noscript>
                                )}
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
                        {current && <a className="viewer-original inline-action" href={current.src}
                            target="_blank" rel="noopener noreferrer" aria-label="Open original photo in a new tab">
                            Original <Arrow />
                        </a>}
                        <button className="viewer-zoom" type="button" onClick={toggleZoom}
                            aria-label={zoomed ? "Reset zoom" : "Zoom in"}>
                            {zoomed ? <FiZoomOut aria-hidden="true" /> : <FiZoomIn aria-hidden="true" />}
                        </button>
                        <CloseButton label="Close photo" close={modal.close} />
                    </div>
                    <div className="large-photo" ref={frame} data-zoomed={zoomed || undefined}
                        style={{ "--photo-ratio": current?.ratio } as CSSProperties}>
                        {current && <ViewerPhoto key={current.src} photo={current} />}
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
