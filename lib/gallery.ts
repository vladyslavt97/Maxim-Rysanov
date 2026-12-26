import { photographer } from "./photoCredits";

// The order here is the display order. New photos follow in natural filename order.
const captions: Record<string, string> = {
    "mr13.jpg": "Smiling with viola and bow on stage",
    "mr2.jpg": "Smiling in a white shirt",
    "mr9.jpg": "A baton suspended above open hands",
    "mr0.jpg": "Conducting with arms outstretched",
    "mr1.jpg": "Holding the viola against a dark background",
    "mr3.jpg": "Beneath the trees",
    "mr4.jpg": "Seated in a dark jacket",
    "mr5.jpg": "Portrait behind the viola",
    "mr6.jpg": "On the steps with a viola case",
    "mr7.jpg": "Portrait against green ivy",
    "mr8.jpg": "Seated with the viola",
    "mr10.jpg": "Conducting the strings",
    "mr11.jpg": "At the podium with a baton",
    "mr12.jpg": "Leaning over the score in concert",
    "mr14.jpg": "Conducting beside the music stand",
    "mr15.jpg": "Standing with a baton",
    "mr16.jpg": "Directing an orchestra in rehearsal",
    "mr17.jpg": "Conducting beside the score",
    "mr18.jpg": "Cueing the orchestra",
    "mr19.jpg": "On stage beside a tablet score",
    "mr20.jpg": "Under the steel arches of a bridge",
};

export const gallery = (() => {
    const names = new Set<string>(JSON.parse(process.env.GALLERY_FILES ?? "[]"));
    const ordered = Object.keys(captions).filter(name => names.delete(name));
    const extra = [...names].sort((a, b) => a.localeCompare(b, "en", { numeric: true }));

    return [...ordered, ...extra].map((name, i) => ({
        src: "/gallery/" + encodeURIComponent(name),
        alt: captions[name] ?? "Maxim Rysanov — photo " + (i + 1),
        photographer: photographer(name),
    }));
})();

export type GalleryPhoto = (typeof gallery)[number];
