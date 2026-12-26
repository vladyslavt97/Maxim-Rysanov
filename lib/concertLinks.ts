import type { ConcertType } from "@/interfaces";

type ConcertLink = { href: string; kind: "info" | "tickets" | "both" };

function publicUrl(value?: string) {
    if (typeof value !== "string" || !/^https?:\/\//i.test(value.trim())) return;
    try {
        const url = new URL(value);
        if (!url.username && !url.password) return url;
    } catch { /* Skip malformed links while keeping the concert visible. */ }
}

// Match the manager's comparison rules without changing the actual booking URL.
function destination(url: URL) {
    const params = new URLSearchParams(url.search);
    for (const key of Array.from(params.keys())) {
        if (/^(utm_|fbclid$|gclid$)/i.test(key)) params.delete(key);
    }
    params.sort();
    return url.host + url.pathname.replace(/\/+$/, "") + "?" + params.toString();
}

// Before ticketUrl existed, some concerts used link for the box office.
function legacyTicket(url: URL) {
    return /(^|\.)(tickets?|boxoffice|webticket|shop\.luganolac\.ch|migros\.infomaniak\.events|jegy\.hu|ticketsolve\.com|vivaticket\.it)(\.|$)/i.test(url.hostname)
        || /\/(webticket|chooseseats|seatselect|checkout|buy-tickets)(?:[./]|$)/i.test(url.pathname);
}

export function concertLinks(event: ConcertType, upcoming: boolean): ConcertLink[] {
    const info = publicUrl(event.link);
    if (info && event.ticketUrl == null && legacyTicket(info)) {
        return upcoming ? [{ href: info.href, kind: "tickets" }] : [];
    }

    const tickets = upcoming ? publicUrl(event.ticketUrl) : undefined;
    if (info && tickets && destination(info) === destination(tickets)) {
        return [{ href: info.href, kind: "both" }];
    }

    const links: ConcertLink[] = [];
    if (info) links.push({ href: info.href, kind: "info" });
    if (tickets) links.push({ href: tickets.href, kind: "tickets" });
    return links;
}
