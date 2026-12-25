import type { NextApiRequest, NextApiResponse } from "next";
import { getUploads } from "@/lib/youtube";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
    if (req.method !== "GET") {
        res.setHeader("Allow", "GET");
        return res.status(405).end();
    }
    try {
        const uploads = await getUploads();
        res.setHeader("Cache-Control", "public, max-age=0, s-maxage=60");
        return res.status(200).json(uploads);
    } catch {
        return res.status(503).json({ error: "Channel feed unavailable." });
    }
}
