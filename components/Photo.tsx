import Image, { type ImageProps } from "next/image";
import { useState, type ReactElement } from "react";

// The parent reserves the image's space. Only slow loads reveal the spinner.
type PhotoProps = ImageProps & { source?: ReactElement; errorFallback?: ReactElement };

export default function Photo({ alt, source, errorFallback, ...props }: PhotoProps) {
    const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
    const image = <Image {...props} alt={alt} aria-busy={status === "loading"}
        onLoad={() => setStatus("ready")} onError={() => setStatus("failed")} />;

    return (
        <>
            {source ? <picture>{source}{image}</picture> : image}
            {status === "loading" && <span className="photo-spinner" aria-hidden="true" />}
            {status === "failed" && errorFallback}
        </>
    );
}
