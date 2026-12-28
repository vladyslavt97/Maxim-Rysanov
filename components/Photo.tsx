import { useEffect, useRef, useState, type ImgHTMLAttributes, type ReactElement } from "react";
import { responsiveImage } from "@/lib/images";

type PhotoProps = Omit<ImgHTMLAttributes<HTMLImageElement>, "onLoad" | "onError"> & {
    src: string;
    alt: string;
    fill?: boolean;
    fetchPriority?: "high" | "low" | "auto";
    source?: ReactElement;
    loadingFallback?: ReactElement | null;
    errorFallback?: ReactElement;
    onLoad?: (image: HTMLImageElement) => void;
    onError?: () => void;
};

export default function Photo({
    alt, source, src, sizes, fill, style, fetchPriority, loading = "lazy", onLoad, onError, errorFallback,
    loadingFallback = <span className="photo-spinner" aria-hidden="true" />,
    ...props
}: PhotoProps) {
    const ref = useRef<HTMLImageElement>(null);
    const [result, setResult] = useState<{ src: string; status: "ready" | "failed" }>();
    const status = result?.src === src ? result.status : "loading";

    // A cached image may finish before hydration. Never reassign img.src here:
    // doing so can start off-screen lazy requests in WebKit.
    useEffect(() => {
        const image = ref.current;
        if (!image || status !== "loading") return;
        let cancelled = false;
        function failed() {
            if (cancelled) return;
            setResult({ src, status: "failed" });
            onError?.();
        }
        async function loaded() {
            if (!image) return;
            const selected = image.currentSrc;
            try {
                await image.decode();
            } catch {
                if (selected === image.currentSrc && image.complete) failed();
                return;
            }
            if (cancelled || selected !== image.currentSrc) return;
            setResult({ src, status: "ready" });
            onLoad?.(image);
        }
        image.addEventListener("load", loaded);
        image.addEventListener("error", failed);
        if (image.complete) {
            if (image.naturalWidth) void loaded();
            else failed();
        }
        return () => {
            cancelled = true;
            image.removeEventListener("load", loaded);
            image.removeEventListener("error", failed);
        };
    }, [src, status, onLoad, onError]);

    const { fallback, srcSet } = responsiveImage(src);
    const image = (
        // eslint-disable-next-line @next/next/no-img-element -- Sharp generates these responsive files locally.
        <img {...props} ref={ref} alt={alt} loading={loading} decoding="async" {...{ fetchpriority: fetchPriority }}
            aria-busy={status === "loading"} data-failed={status === "failed" || undefined}
            style={fill ? { position: "absolute", inset: 0, width: "100%", height: "100%", ...style } : style}
            sizes={srcSet ? sizes : undefined} srcSet={srcSet} src={fallback} />
    );
    return (
        <>
            {source ? <picture>{source}{image}</picture> : image}
            {status === "loading" && loadingFallback}
            {status === "failed" && errorFallback}
        </>
    );
}
