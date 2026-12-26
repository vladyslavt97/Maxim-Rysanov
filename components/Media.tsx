import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent, type SyntheticEvent } from "react";
import { conducting, social } from "@/lib/links";
import type { Upload } from "@/lib/youtube";
import { CloseButton, useModal } from "./Modal";
import { Arrow, Disclosure, Strings } from "./Sections";

type Video = { id: string; title: string; published?: number };
type Props = { uploads: Upload[] | null; asOf: number };

const laks = { id: "fxvTLJFiY-U", title: "Szymon Laks: Poème for Violin and Orchestra with Dmytro Udovychenko" };
const violaPerformances: Video[] = [
    { id: "0ft9xYR4OuY", title: "Prokofiev: Dance of the Knights" },
    { id: "CWIQcZHFVng", title: "Schubert: Arpeggione Sonata" },
    { id: "S5bWaudwIR0", title: "Tchaikovsky: Variations on a Rococo Theme" },
];
const featuredIds = new Set([laks.id, ...violaPerformances.map(video => video.id)]);
const styx = { id: "wJQ750WlHkc", title: "Giya Kancheli: Styx at the St. Petersburg Philharmonic" };
const martinu = { id: "WTP13DTXx4g", title: "Martinů · Rhapsody-Concerto for Viola and Orchestra (excerpt)" };

// Keep the concert selections available as new videos rotate through the feed.
const selections: Video[] = [
    { id: "K0TzamO6SvY", title: "Britten: The young person’s guide to the orchestra" },
    { id: "CMRV2Nawpwo", title: "Britten Violin Concerto (highlights)" },
    { id: "LixoG8npH70", title: "Mieczysław Weinberg: Sinfonietta No. 1 (mov. 1)" },
    { id: "VBkq9E-69s8", title: "Szymon Laks: Petite suite légèr" },
    { id: "jNTYW55pPrU", title: "Elgar · Cello Concerto" },
    { id: "NpuoSSSgPE8", title: "Tchaikovsky · Symphony No. 4 in F minor, Op. 36" },
    { id: "DUwntDEgi6Q", title: "Schumann · Märchenbilder for Piano and Viola, Op. 113" },
    { id: "Iyg1wANkw7M", title: "Wagner · Siegfried Idyll" },
    styx,
    martinu,
    { id: "7ASF_h08wUo", title: "In rehearsal · Maxim Rysanov & Dora Kokas" },
    { id: "5vcPeS7A-Ds", title: "In rehearsal · Penderecki Concerto Grosso No. 1" },
];

const watch = "https://www.youtube.com/watch?v=";
const refreshInterval = 60_000;
const dateFormat = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC", day: "numeric", month: "short", year: "numeric",
});

// ISR can serve an older page to the first visitor after a quiet period.
function useChannel({ uploads, asOf }: Props) {
    const [feed, setFeed] = useState(uploads);
    const section = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!section.current) return;
        const controller = new AbortController();
        let checked = uploads ? Math.min(asOf, Date.now()) : 0;
        let visible = false;

        async function refresh() {
            if (!visible || document.hidden || Date.now() - checked < refreshInterval) return;
            checked = Date.now();
            try {
                const response = await fetch("/api/videos", { signal: controller.signal });
                if (!response.ok) return;
                const videos: Upload[] = await response.json();
                if (Array.isArray(videos) && videos.length && !controller.signal.aborted) setFeed(videos);
            } catch {
                // Leave the last successful selection in place until the next check.
            }
        }

        const observer = new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            void refresh();
        });
        observer.observe(section.current);
        const timer = window.setInterval(refresh, refreshInterval);
        document.addEventListener("visibilitychange", refresh);
        return () => {
            observer.disconnect();
            window.clearInterval(timer);
            document.removeEventListener("visibilitychange", refresh);
            controller.abort();
        };
    }, [asOf, uploads]);

    return { feed, section };
}

function VideoImage({ id, lead }: { id: string; lead: boolean }) {
    const [quality, setQuality] = useState(lead ? "maxresdefault" : "hqdefault");
    const src = quality ? "https://i.ytimg.com/vi/" + id + "/" + quality + ".jpg" : "/gallery/004-arms-outstretched.png";
    function fallback() {
        setQuality(quality === "maxresdefault" ? "hqdefault" : "");
    }

    return (
        <span className="video-image">
            <Image fill unoptimized alt="" src={src} onError={fallback}
                onLoad={(event: SyntheticEvent<HTMLImageElement>) => {
                    // YouTube can serve a decodable 120px placeholder for a missing thumbnail.
                    if (quality && event.currentTarget.naturalWidth <= 120) fallback();
                }} />
            <span className="play" aria-hidden="true" />
        </span>
    );
}

export default function Media(props: Props) {
    const { feed, section } = useChannel(props);
    const modal = useModal();
    const [current, setCurrent] = useState<Video | null>(null);
    const uploads = feed ?? [];
    const videos: Video[] = [
        ...uploads.filter(video => !featuredIds.has(video.id)),
        ...selections.filter(video => !uploads.some(item => item.id === video.id)),
    ];
    const laksPerformance = { ...laks, published: uploads.find(item => item.id === laks.id)?.published };
    // The channel feed doesn't tag instruments. Keep clearly titled viola uploads with the solo performances.
    const isViola = (video: Video) => video.id === martinu.id || /\b(viola|violist)\b/i.test(video.title);
    // Keep the Weiner duo in All videos while allowing new viola uploads to rotate in.
    const recentViola = videos.find(video => video.published && isViola(video) && video.id !== "Og3kNDumhkU");
    const columns = [
        { title: "Conducting", videos: [...videos.filter(video => !isViola(video)).slice(0, 3), laksPerformance] },
        { title: "Viola", videos: [recentViola ?? styx, ...violaPerformances] },
    ];
    const visibleIds = new Set(columns.flatMap(column => column.videos.map(video => video.id)));
    const archive = videos.filter(video => !visibleIds.has(video.id));

    function play(event: MouseEvent<HTMLAnchorElement>, video: Video) {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        setCurrent(video);
        modal.show();
    }

    function preview(video: Video) {
        const { id, title, published } = video;
        return (
            <a key={id} href={watch + id} className="video"
                aria-haspopup="dialog" onClick={event => play(event, video)}>
                <VideoImage id={id} lead={id === videos[0].id} />
                <span className="video-caption">
                    {published !== undefined && <time dateTime={new Date(published).toISOString()}>{dateFormat.format(published)}</time>}
                    <span className="sr-only">Watch </span>
                    {title}
                </span>
            </a>
        );
    }

    return (
        <>
            <a href={social.YouTube} className="inline-action channel-link" target="_blank" rel="noopener noreferrer">
                More on YouTube <Arrow />
            </a>
            <div className="media" ref={section}>
                {columns.map(column => (
                    <div className="media-column" key={column.title} role="group" aria-labelledby={"media-" + column.title}>
                        <h3 id={"media-" + column.title} className="line">{column.title}</h3>
                        {column.videos.map(preview)}
                    </div>
                ))}
            </div>
            <a className="line" href={conducting} target="_blank" rel="noopener noreferrer">Conducting playlist <Arrow /></a>
            <Disclosure label="All videos" className="media-archive">
                <div className="videos">{archive.map(preview)}</div>
            </Disclosure>
            <dialog {...modal.props} className="video-dialog" aria-label="Video player">
                <div className="viewer-head">
                    <CloseButton label="Close video" close={modal.close} />
                    {current && <a className="inline-action" href={watch + current.id} target="_blank" rel="noopener noreferrer">
                        Watch on YouTube <Arrow />
                    </a>}
                </div>
                {modal.open && current && (
                    <iframe src={"https://www.youtube-nocookie.com/embed/" + current.id} title={current.title}
                        allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />
                )}
            </dialog>
            <Strings />
        </>
    );
}
