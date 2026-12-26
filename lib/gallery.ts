import photos from "./gallery-photos.json";
import { photographer } from "./photoCredits";

const captions = new Map(photos.map(({ file, alt }) => [file, alt]));
const files: string[] = JSON.parse(process.env.GALLERY_FILES ?? "[]");

export const gallery = files.map((name, i) => ({
    src: "/gallery/" + encodeURIComponent(name),
    alt: captions.get(name) ?? "Maxim Rysanov — photo " + (i + 1),
    photographer: photographer(name),
}));

export type GalleryPhoto = (typeof gallery)[number];
