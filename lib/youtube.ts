import { DOMParser, onErrorStopParsing } from "@xmldom/xmldom";

// The artist's @MaximRysanov channel, distinct from the auto-generated Topic channel.
const channel = "UCfB3-5XEpZXHeRTODx94Oow";
const feedUrl = "https://www.youtube.com/feeds/videos.xml?channel_id=" + channel;

export type Upload = { id: string; title: string; published: number };

export function parseUploads(xml: string): Upload[] {
    const doc = new DOMParser({ onError: onErrorStopParsing }).parseFromString(xml, "application/xml");
    const videos = new Map<string, Upload>();
    const now = Date.now();

    for (const entry of doc.getElementsByTagName("entry")) {
        const text = (tag: string) => entry.getElementsByTagName(tag)[0]?.textContent?.trim() || "";
        const id = text("yt:videoId");
        const title = text("title");
        const published = Date.parse(text("published"));
        const href = entry.getElementsByTagName("link")[0]?.getAttribute("href");

        // Match the channel's Videos tab. Its Atom feed also includes Shorts.
        if (text("yt:channelId") !== channel || !/^[\w-]{11}$/.test(id) || !title ||
            href?.includes("/shorts/") || !Number.isFinite(published) || published > now) continue;
        videos.set(id, { id, title, published });
    }

    if (!videos.size) throw new Error("No public videos in the channel feed");
    return [...videos.values()].sort((a, b) => b.published - a.published);
}

export async function getUploads(): Promise<Upload[]> {
    const response = await fetch(feedUrl, { signal: AbortSignal.timeout(4500) });
    if (!response.ok) throw new Error("YouTube feed returned " + response.status);
    return parseUploads(await response.text());
}
