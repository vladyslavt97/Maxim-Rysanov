import Image, { type ImageProps } from "next/image";
import { useState, type ReactElement, type SyntheticEvent } from "react";

type PhotoProps = ImageProps & {
    source?: ReactElement;
    loadingFallback?: ReactElement | null;
    errorFallback?: ReactElement;
};

export default function Photo({
    alt, source, onLoad, onError, errorFallback,
    loadingFallback = <span className="photo-spinner" aria-hidden="true" />,
    ...props
}: PhotoProps) {
    // Keep the same DOM node for gallery zoom when switching to a fallback URL.
    const [result, setResult] = useState<{ src: ImageProps["src"]; status: "ready" | "failed" }>();
    const status = result?.src === props.src ? result.status : "loading";

    // Next Image calls onLoad after decoding, including for cached images.
    const image = (
        <Image {...props} alt={alt} aria-busy={status === "loading"} data-failed={status === "failed" || undefined}
            onLoad={(event: SyntheticEvent<HTMLImageElement>) => {
                setResult({ src: props.src, status: "ready" });
                onLoad?.(event);
            }}
            onError={(event: SyntheticEvent<HTMLImageElement>) => {
                setResult({ src: props.src, status: "failed" });
                onError?.(event);
            }} />
    );

    return (
        <>
            {source ? <picture>{source}{image}</picture> : image}
            {status === "loading" && loadingFallback}
            {status === "failed" && errorFallback}
        </>
    );
}
