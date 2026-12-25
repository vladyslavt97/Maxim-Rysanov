import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { readConcerts } from "@/date";

const directory = path.join(process.cwd(), "data", "concerts");
const archiveName = /^concerts(\d{4}(?:-\d{4})?)\.json$/;

export async function getArchiveYears(): Promise<string[]> {
    const files = await readdir(directory, { withFileTypes: true });
    return files.flatMap(file => {
        const match = file.isFile() && file.name.match(archiveName);
        return match ? [match[1]] : [];
    }).sort().reverse();
}

export async function getArchiveConcerts(key: string) {
    if (!(await getArchiveYears()).includes(key)) return null;
    const file = path.join(directory, "concerts" + key + ".json");
    return readConcerts(JSON.parse(await readFile(file, "utf8")));
}
