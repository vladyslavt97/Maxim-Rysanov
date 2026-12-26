import Image, { getImageProps } from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";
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

// Next's fixed-size src is the 2x candidate. Request exactly the selected width.
function rendition(src: string, width: number) {
    return getImageProps({ src, alt: "", width: width / 2, height: width / 2, quality: 95 }).props.src;
}

function ViewerPhoto({ photo, preview }: { photo: GalleryPhoto; preview: string }) {
    // Mounted only inside the open dialog. Keep one source throughout pinch and rotation.
    const [src, setSrc] = useState(() => {
        if (photo.mobileWidth && window.matchMedia("(pointer: coarse), (max-width: 859px)").matches) {
            return rendition(photo.src, photo.mobileWidth);
        }
        return photo.src;
    });
    const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");

    const previewStyle = preview ? { backgroundImage: `url("${preview}")` } : undefined;

    return (
        <>
            <Image src={src} alt={photo.alt} unoptimized fill loading="eager" fetchPriority="high" draggable={false}
                aria-busy={status === "loading"}
                style={status === "loading" ? previewStyle : undefined}
                onLoad={() => setStatus("ready")}
                onError={() => {
                    const fallback = rendition(photo.src, Math.min(1920, photo.mobileWidth ?? 1920));
                    if (src !== fallback) setSrc(fallback);
                    else setStatus("failed");
                }} />
            {status !== "ready" && (
                <span className={preview ? "viewer-preview" : "viewer-placeholder"} role="status"
                    style={status === "failed" ? previewStyle : undefined}>
                    {status === "loading" ? (
                        <>
                            <span className="photo-spinner" aria-hidden="true" />
                            <span className="sr-only">Loading photo</span>
                        </>
                    ) : <span className="viewer-error">Unable to load the full image.</span>}
                </span>
            )}
        </>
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
    const [preview, setPreview] = useState("");
    const [index, setIndex] = useState(0);
    const [radius, setRadius] = useState(photos.length);
    // The small PNG can bypass optimization in the carousel as well.
    const [directPng, setDirectPng] = useState<string | null>("/gallery/012-conducting-the-strings.png");
    const move = useCallback((step: number) => {
        setPreview("");
        setIndex(i => (i + step + photos.length) % photos.length);
    }, [photos.length]);
    const current = modal.open ? photos[index] : null;
    const { frame, zoomed, toggleZoom } = usePhotoZoom(current?.src, move);

    function imageProps(src: string) {
        if (src === directPng) {
            return { src, unoptimized: true, onErrorCapture: () => setDirectPng(null) };
        }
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
                                    const image = event.currentTarget.querySelector("img");
                                    setPreview(image?.complete && image.naturalWidth ? image.currentSrc : "");
                                    setIndex(i);
                                    modal.show();
                                }}>
                                {showPreview(i) && <>
                                    <Photo key={src === directPng ? "direct" : "preview"} fill {...imageProps(src)} alt={alt} draggable={false}
                                        errorFallback={<span className="gallery-unavailable">Photo unavailable</span>}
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
                        {current && <ViewerPhoto key={current.src} photo={current} preview={preview} />}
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
