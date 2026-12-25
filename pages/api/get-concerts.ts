import type { NextApiRequest, NextApiResponse } from "next";
import { getCurrentConcerts } from "@/lib/mongodb";
import { getArchiveConcerts } from "@/lib/pastConcerts";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    const { archive } = req.query;
    if (archive !== undefined && typeof archive !== "string") {
        return res.status(400).json({ error: "Select one concert archive." });
    }
    try {
        const events = archive === undefined
            ? await getCurrentConcerts()
            : await getArchiveConcerts(archive);
        if (!events) return res.status(404).json({ error: "Unknown concert archive." });
        return res.status(200).json(events);
    } catch {
        return res.status(503).json({ error: "Concerts are temporarily unavailable." });
    }
}
