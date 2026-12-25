import { readdir } from "node:fs/promises";
import path from "node:path";
import recordings from "@/recordings.json";

// Only finished, approved excerpts belong in public. Match each MP3 to its cover.
export async function getRecordingPreviews(): Promise<Record<string, string>> {
    const directory = path.join(process.cwd(), "public", "recordings", "previews");
    const previews: Record<string, string> = {};
    try {
        const entries = await readdir(directory, { withFileTypes: true });
        const files = new Set(entries.filter(entry => entry.isFile()).map(entry => entry.name));
        for (const { imageSrc } of recordings) {
            const file = path.parse(imageSrc).name + ".mp3";
            if (files.has(file)) previews[imageSrc] = "/recordings/previews/" + encodeURIComponent(file);
        }
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
            console.warn("Could not read the recording previews directory.");
        }
    }
    return previews;
}
