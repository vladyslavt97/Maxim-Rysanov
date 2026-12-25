import Image from "next/image";
import { useRef, useState } from "react";
import { downloadPhotos } from "@/lib/links";
import { Arrow, Disclosure } from "./Sections";
import { CloseButton, useModal } from "./Modal";

const captions = [
    "Conducting with arms outstretched", "Holding the viola against a dark background",
    "Smiling in a white shirt", "Beneath the trees", "Seated in a dark jacket",
    "Portrait behind the viola", "On the steps with a viola case", "Portrait against green ivy",
    "Seated with the viola", "A baton suspended above open hands", "Conducting the strings",
    "At the podium with a baton", "Leaning over the score in concert",
    "Smiling with viola and bow on stage", "Conducting beside the music stand",
    "Standing with a baton", "Directing an orchestra in rehearsal", "Conducting beside the score",
    "Cueing the orchestra", "On stage beside a tablet score", "Under the steel arches of a bridge",
];
const lead = [13, 2, 9];
const photos = [...lead, ...captions.map((_, i) => i).filter(i => !lead.includes(i))];
const photo = (number: number) => "/gallery/mr" + number + ".jpg";

export default function Gallery() {
    const modal = useModal();
    const [index, setIndex] = useState(0);
    const start = useRef<[number, number] | null>(null);
    const move = (step: number) => setIndex(i => (i + step + photos.length) % photos.length);

    function thumbnail(number: number) {
        const sizes = number === lead[0] ? "(min-width: 860px) 36vw, (min-width: 520px) 60vw, 90vw"
            : lead.includes(number) ? "(min-width: 860px) 18vw, (min-width: 520px) 30vw, 45vw"
            : "(min-width: 1280px) 15vw, (min-width: 1024px) 23vw, (min-width: 768px) 30vw, 45vw";
        return (
            <button type="button" key={number} className="thumbnail" aria-haspopup="dialog"
                aria-label={"Enlarge photo: " + captions[number]}
                onClick={() => { setIndex(photos.indexOf(number)); modal.show(); }}>
                <Image src={photo(number)} alt={captions[number]} fill sizes={sizes} />
            </button>
        );
    }

    return (
        <>
            <div className="gallery-lead">{lead.map(thumbnail)}</div>
            <Disclosure label="All photos" className="collection">
                <div className="gallery-more grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
                    {photos.slice(lead.length).map(thumbnail)}
                </div>
            </Disclosure>
            <a className="line" href={downloadPhotos}>Download photos <Arrow direction="down" /></a>
            <dialog {...modal.props} className="lightbox" aria-label="Photo viewer"
                onKeyDown={event => {
                    modal.trapTab(event);
                    if (event.key === "ArrowLeft") move(-1);
                    if (event.key === "ArrowRight") move(1);
                }}>
                <div className="viewer">
                    <div className="viewer-head">
                        <span aria-live="polite">{index + 1} / {photos.length}</span>
                        <CloseButton label="Close photo" close={modal.close} />
                    </div>
                    <div className="large-photo"
                        onTouchStart={e => {
                            const touch = e.touches[0];
                            start.current = e.touches.length === 1 ? [touch.clientX, touch.clientY] : null;
                        }}
                        onTouchCancel={() => { start.current = null; }}
                        onTouchEnd={e => {
                            if (!start.current) return;
                            const dx = e.changedTouches[0].clientX - start.current[0];
                            const dy = e.changedTouches[0].clientY - start.current[1];
                            if (Math.abs(dx) > Math.max(50, Math.abs(dy))) move(dx > 0 ? -1 : 1);
                            start.current = null;
                        }}>
                        {modal.open && <Image key={index} src={photo(photos[index])} alt={captions[photos[index]]}
                            fill sizes="100vw" loading="eager" />}
                    </div>
                    <div className="viewer-controls">
                        <button aria-label="Previous photo" onClick={() => move(-1)}><Arrow direction="up" /></button>
                        <button aria-label="Next photo" onClick={() => move(1)}><Arrow direction="up" /></button>
                    </div>
                </div>
            </dialog>
        </>
    );
}
