import Image, { type ImageProps } from "next/image";
import { useState } from "react";

// The parent reserves the image's space. Only slow loads reveal the spinner.
export default function Photo({ alt, ...props }: ImageProps) {
    const [pending, setPending] = useState(true);
    const finish = () => setPending(false);

    return (
        <>
            <Image {...props} alt={alt} onLoad={finish} onError={finish} />
            {pending && <span className="photo-spinner" aria-hidden="true" />}
        </>
    );
}
