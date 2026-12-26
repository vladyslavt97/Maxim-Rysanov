import type { ConcertType } from "./interfaces";

export function readConcerts(input: unknown): ConcertType[] {
    if (!Array.isArray(input)) throw new Error("Invalid concert feed");
    const rows = input.filter((row): row is ConcertType =>
        row && typeof row === "object" && typeof row.date === "string" && row.date.trim() &&
        ["time", "city", "venue", "location", "withwhom", "link"].every(
            key => row[key] == null || typeof row[key] === "string"
        ) && (row.year == null || ["number", "string"].includes(typeof row.year)) &&
        (row.programme == null || (Array.isArray(row.programme) &&
            row.programme.every((item: unknown) => typeof item === "string")))
    );
    if (input.length && !rows.length) throw new Error("No readable concert records");
    return rows;
}

export const flagged = (value: unknown) =>
    value === true || (typeof value === "string" && !/^(?:false|no|0)?$/i.test(value.trim()));

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// The source has local calendar dates, sometimes ranges and sometimes no time zone.
// Use UTC as a sortable wall-clock representation, never convert a performance time.
export function concertDate(event: ConcertType) {
    const raw = typeof event.date === "string" ? event.date.trim() : "";
    const year = String(event.year ?? "").trim();
    const parts = raw.match(/\b(\d{1,2})(?:\s*[-,–]\s*(\d{1,2}))?\/(\d{1,2})\b/);
    const invalid = { stamp: null, label: raw, year, timed: false };
    if (!parts || !/^\d{4}$/.test(year)) return invalid;
    const day = Number(parts[1]);
    const month = Number(parts[3]);
    const calendar = new Date(Date.UTC(+year, month - 1, day));
    if (calendar.getUTCFullYear() !== +year || calendar.getUTCMonth() !== month - 1 ||
        calendar.getUTCDate() !== day) return invalid;

    const time = typeof event.time === "string" ? event.time.trim() : "";
    const clock = (time || raw).match(/\b(\d{1,2})(?::([0-5]\d)\s*(am|pm)?|\s*(am|pm))\b/i);
    if (!clock && /\d\s*:\s*\d/.test(time || raw)) return invalid;
    const period = clock?.[3] || clock?.[4];
    const hour = Number(clock?.[1] ?? 0);
    if (clock && (period ? hour < 1 || hour > 12 : hour > 23)) return invalid;
    const hours = period ? hour % 12 + (period.toLowerCase() === "pm" ? 12 : 0) : hour;
    calendar.setUTCHours(hours, Number(clock?.[2] ?? 0));

    const range = parts[0].split("/")[0];
    const label = (parts[2] ? range : String(day).padStart(2, "0")) + " " + months[month - 1];
    return { stamp: calendar.getTime(), label, year, timed: Boolean(clock) };
}

export function orderConcerts(events: ConcertType[], now: number, archive = false) {
    const midnight = Math.floor(now / 86400000) * 86400000;
    const rows = events.flatMap(event => {
        const date = concertDate(event);
        const past = flagged(event.pastconcert) ||
            (date.stamp !== null && date.stamp < (date.timed ? now : midnight));
        if (!archive && past) return [];

        const cancelled = flagged(event.canceled) || flagged(event.cancelled);
        const upcoming = !archive && !cancelled && date.stamp !== null;
        return [{ event, date, cancelled, upcoming }];
    });
    return rows.sort((a, b) => {
        if (a.upcoming !== b.upcoming) return a.upcoming ? -1 : 1;
        if (a.date.stamp === null || b.date.stamp === null)
            return Number(a.date.stamp === null) - Number(b.date.stamp === null);
        return (a.date.stamp - b.date.stamp) * (a.upcoming ? 1 : -1);
    });
}
