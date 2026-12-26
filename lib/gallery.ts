import photos from "./gallery-photos.json";
import { photographer } from "./photoCredits";

const details = new Map(photos.map(photo => [photo.file, photo]));
const files: string[] = JSON.parse(process.env.GALLERY_FILES ?? "[]");

// Turn off after reviewing photographer credits.
const showFilenames = true;

export const gallery = files.map((name, i) => {
    const photo = details.get(name);
    return {
        src: "/gallery/" + encodeURIComponent(name),
        filename: showFilenames ? name : null,
        alt: photo?.alt ?? "Maxim Rysanov — photo " + (i + 1),
        position: photo?.position ?? null,
        photographer: photographer(name),
    };
});

export type GalleryPhoto = (typeof gallery)[number];
