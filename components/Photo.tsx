import Image, { type ImageProps } from "next/image";
import { useState, type ReactElement } from "react";

// The parent reserves the image's space. Only slow loads reveal the spinner.
export default function Photo({ alt, source, ...props }: ImageProps & { source?: ReactElement }) {
    const [pending, setPending] = useState(true);
    const finish = () => setPending(false);
    const image = <Image {...props} alt={alt} onLoad={finish} onError={finish} />;

    return (
        <>
            {source ? <picture>{source}{image}</picture> : image}
            {pending && <span className="photo-spinner" aria-hidden="true" />}
        </>
    );
}
