import { dimensions } from "./images";
import photos from "./gallery-photos.json";
import { photoCredit } from "./photoCredits";

const details = new Map(photos.map(photo => [photo.file, photo]));
const files: string[] = JSON.parse(process.env.GALLERY_FILES ?? "[]");

// Enable only while reviewing photographer credits.
const showFilenames = false;

export const gallery = files.map((name, i) => {
    const photo = details.get(name);
    const src = "/gallery/" + encodeURIComponent(name);
    const { width, height } = dimensions(src);
    return {
        src,
        ratio: width / height,
        filename: showFilenames ? name : null,
        alt: photo?.alt ?? "Maxim Rysanov — photo " + (i + 1),
        position: photo?.position ?? null,
        ...photoCredit(name),
    };
});

export type GalleryPhoto = (typeof gallery)[number];
