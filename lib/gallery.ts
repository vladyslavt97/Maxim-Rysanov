import photos from "./gallery-photos.json";
import { photoCredit } from "./photoCredits";

const details = new Map(photos.map(photo => [photo.file, photo]));
const files: { name: string; mobileWidth: number | null; ratio: number }[] = JSON.parse(process.env.GALLERY_FILES ?? "[]");

// Enable only while reviewing photographer credits.
const showFilenames = false;

export const gallery = files.map(({ name, mobileWidth, ratio }, i) => {
    const photo = details.get(name);
    return {
        src: "/gallery/" + encodeURIComponent(name),
        mobileWidth,
        ratio,
        filename: showFilenames ? name : null,
        alt: photo?.alt ?? "Maxim Rysanov — photo " + (i + 1),
        position: photo?.position ?? null,
        ...photoCredit(name),
    };
});

export type GalleryPhoto = (typeof gallery)[number];
