import { useEffect, useState, useSyncExternalStore } from "react";
import { IconInfoCircle, IconTicket } from "@tabler/icons-react";
import { flagged, orderConcerts, readConcerts } from "@/date";
import { composerSurnames } from "@/lib/composers";
import { concertLinks } from "@/lib/concertLinks";
import type { ConcertProps, ConcertType } from "@/interfaces";
import PastConcerts, { useArchive } from "./PastConcerts";
import { Arrow, Disclosure, Strings } from "./Sections";

function subscribeClock(update: () => void) {
    const timer = window.setInterval(update, 60000);
    window.addEventListener("focus", update);
    return () => { clearInterval(timer); window.removeEventListener("focus", update); };
}

function localMinute() {
    const time = new Date();
    return Math.floor(time.getTime() / 60000) * 60000 - time.getTimezoneOffset() * 60000;
}

const linkLabels = { info: "Event details", tickets: "Buy tickets", both: "Info & tickets" };

function ConcertLinks({ event, upcoming, title }: {
    event: ConcertType; upcoming: boolean; title: string;
}) {
    const links = concertLinks(event, upcoming);
    if (!links.length) return null;
    return (
        <div className="concert-links">
            {links.map(({ href, kind }) => {
                const Icon = kind === "info" ? IconInfoCircle : IconTicket;
                return (
                    <a key={kind} href={href} className="inline-action" target="_blank" rel="noopener noreferrer">
                        <Icon aria-hidden="true" size="1.3em" stroke={1.8} />
                        {linkLabels[kind]} <Arrow />
                        <span className="sr-only"> for {title} (opens in a new tab)</span>
                    </a>
                );
            })}
        </div>
    );
}

function ConcertDetails({ event }: { event: ConcertType }) {
    const year = event.year && !event.date.includes(String(event.year)) ? event.year : "";
    const time = event.time && !event.date.includes(event.time) ? event.time : "";
    const programme = (event.programme ?? []).map(work => work.trim()).filter(Boolean);
    const performers = (event.withwhom ?? "").split(/[;\n]/).map(name => name.trim()).filter(Boolean);
    const masterclass = event.kind === "masterclass";

    return (
        <div className="performance">
            <p>{[event.date, year, time].filter(Boolean).join(" · ")}</p>
            {(programme.length > 0 || performers.length > 0) && (
                <div className="performance-lists">
                    {programme.length > 0 && (
                        <div>
                            <h4>{masterclass ? "Session" : "Programme"}</h4>
                            <ul>{programme.map((work, i) => <li key={i}>{work}</li>)}</ul>
                        </div>
                    )}
                    {performers.length > 0 && (
                        <div>
                            <h4>{masterclass ? "Participants" : "Performers"}</h4>
                            <ul>{performers.map((name, i) => <li key={i}>{name}</li>)}</ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

function ConcertList({ events, asOf, archive }: { events: ConcertType[]; asOf: number; archive: boolean }) {
    const now = useSyncExternalStore(subscribeClock, localMinute, () => asOf);
    const rows = orderConcerts(events, now, archive);
    return (
        <div>
            {!archive && !rows[0]?.upcoming && <p className="concert-status">No upcoming concerts announced.</p>}
            {rows.map(({ event, date, cancelled, upcoming }, index) => {
                const [first, ...rest] = (event.location || "").split(/,\s*/);
                const place = event.city || first || event.venue || event.programme?.[0] || "Concert";
                const venue = event.venue || (event.city ? event.location : rest.join(", "));
                const composers = event.kind === "masterclass" ? [] : composerSurnames(event.programme);
                const labels = [
                    index === 0 && upcoming && "Next event",
                    cancelled && "Cancelled",
                    flagged(event.viola) && "Viola",
                    event.kind === "masterclass" && "Teaching",
                    flagged(event.conductor) && (String(event.conductor).trim() === "Director" ? "Director" : "Conducting"),
                ].filter(Boolean).join(" · ");
                return (
                    <Disclosure key={event._id || [event.year, event.date, event.location, index].join("-")}
                        actions={<ConcertLinks event={event} upcoming={upcoming}
                            title={`${place}, ${date.label} ${date.year}`} />}
                        className="concert" label={<>
                            <span className="concert-date">{date.label}<small>{date.year}</small></span>
                            <span className="venue">
                                {labels && <small>{labels}</small>}
                                {place}
                                {venue && venue !== place && <span>{venue}</span>}
                                {composers.length > 0 && (
                                    <span className="concert-composers">
                                        <span className="sr-only">Composers: </span>
                                        {composers.join(" · ")}
                                    </span>
                                )}
                            </span>
                        </>}>
                        <ConcertDetails event={event} />
                    </Disclosure>
                );
            })}
        </div>
    );
}

type Feed = ConcertType[] | "loading" | "unavailable";

function FeedView({ archive, initialConcerts, asOf }: {
    archive: string; initialConcerts: ConcertType[] | null; asOf: number;
}) {
    const [feed, setFeed] = useState<Feed>(archive ? "loading" : initialConcerts ?? "unavailable");

    useEffect(() => {
        if (feed !== "loading") return;
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        const base = archive ? "" : (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
        const query = archive ? "?archive=" + encodeURIComponent(archive) : "";
        let disposed = false;
        fetch(base + "/api/get-concerts" + query, { signal: controller.signal })
            .then(async response => {
                if (!response.ok) throw new Error("Concerts unavailable");
                const rows = readConcerts(await response.json());
                if (!disposed) setFeed(rows);
            })
            .catch(() => { if (!disposed) setFeed("unavailable"); })
            .finally(() => clearTimeout(timeout));
        return () => { disposed = true; controller.abort(); clearTimeout(timeout); };
    }, [archive, feed]);

    if (feed === "loading") return <p role="status" className="concert-status">Loading concerts…</p>;
    if (feed === "unavailable") return (
        <p role="status" className="concert-status">
            Concerts are temporarily unavailable.{" "}
            <button onClick={() => setFeed("loading")}>Retry</button>
        </p>
    );
    if (!feed.length) return <p role="status" className="concert-status">No concerts listed.</p>;
    return <ConcertList events={feed} asOf={asOf} archive={Boolean(archive)} />;
}

export default function Concerts({ archiveYears, ...feed }: ConcertProps) {
    const archive = useArchive();
    return (
        <>
            <PastConcerts years={archiveYears} selected={archive} />
            {archive && !archiveYears?.includes(archive)
                ? <p className="concert-status" role="status">This archive is unavailable. Select another year or Current.</p>
                : <FeedView key={archive} archive={archive} {...feed} />}
            <Strings />
        </>
    );
}
