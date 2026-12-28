const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const sharp = require("sharp");
const { sources, urlFor } = require("./image-sources.cjs");

const root = path.resolve(__dirname, "..");
const output = path.join(root, "public", "optimized");
const manifest = path.join(root, "lib", "image-manifest.json");
const previous = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest, "utf8")) : {};
const hash = data => createHash("sha256").update(data).digest("hex").slice(0, 20);
const quality = { hero: 85, biography: 85, gallery: 84, cover: 84, logo: 90 };
const settings = { alphaQuality: 100, effort: 5, smartSubsample: true };

function widthsFor(kind, width, height) {
    const ratio = Math.min(1, width / height);
    const targets = {
        hero: [400, 640, 960, 1280, 1600, 2000],
        biography: [960, 1440, 1920, 2560, 3200, 3704],
        cover: [192, 320, 480, 640],
        logo: [128, 256, 480],
        gallery: [
            ...(width > height ? [480, 768, 1152, 1536] : [320, 480, 720, 1080]),
            // Bound the lightbox by its long edge, even for vertical photographs.
            Math.round(2048 * ratio), Math.round(3600 * ratio),
        ],
    }[kind];
    const limit = Math.min(width, targets.at(-1));
    const sizes = targets.filter(w => w > 0 && w < limit).concat(limit).sort((a, b) => b - a);
    // Keep the larger candidate when two sizes differ by less than 15%.
    return sizes.filter((w, i) => !i || w < sizes[i - 1] * 0.85).reverse();
}

const variant = (id, w) => path.join(output, id + "-" + w + ".webp");
function complete(entry) {
    return entry && entry.widths.every(w => fs.existsSync(variant(entry.id, w))
        && fs.statSync(variant(entry.id, w)).size > 0);
}

async function optimize(file, kind) {
    const source = path.join(root, file);
    const url = urlFor(file);
    const old = previous[url];
    // Vercel can build from the published variants without uploading non-downloadable masters.
    if (!fs.existsSync(source)) {
        if (process.env.VERCEL && kind !== "gallery" && old?.widths.length && complete(old)) return old;
        throw new Error("Missing image source: " + file + ". Run npm run optimize:images with the originals present.");
    }

    const digest = hash(fs.readFileSync(source));
    const { width, height, format, pages } = old?.digest === digest ? old : await dimensions(source);
    if (pages > 1 || !["jpeg", "png", "webp", "heif"].includes(format)) {
        return { digest, width, height, format, pages, widths: [] };
    }
    const widths = widthsFor(kind, width, height);
    const options = { ...settings, quality: quality[kind] };
    const id = hash(JSON.stringify({ digest, widths, options, pipeline: 1 }));
    if (old?.id === id && complete(old)) return old;

    for (const w of widths) {
        const dest = variant(id, w);
        if (old?.id === id && fs.existsSync(dest) && fs.statSync(dest).size > 0) continue;
        // Always start at the original. Apply embedded colour profiles before stripping metadata.
        await sharp(source).autoOrient().resize({ width: w, withoutEnlargement: true })
            .toColourspace("srgb").webp(options).toFile(dest);
    }
    return { digest, width, height, format, pages, id, widths };
}

async function dimensions(file) {
    const { autoOrient, format, pages = 1 } = await sharp(file).metadata();
    return { width: autoOrient.width, height: autoOrient.height, format, pages };
}

async function run() {
    fs.mkdirSync(output, { recursive: true });
    const entries = {};
    let changed = 0;
    for (const [file, kind] of sources) {
        const url = urlFor(file);
        const entry = await optimize(file, kind);
        if (entry !== previous[url] && entry.widths.length) changed++;
        entries[url] = entry;
    }
    const json = "{\n" + Object.entries(entries).map(([url, data]) =>
        "    " + JSON.stringify(url) + ": " + JSON.stringify(data)).join(",\n") + "\n}\n";
    if (!fs.existsSync(manifest) || fs.readFileSync(manifest, "utf8").replaceAll("\r\n", "\n") !== json) {
        fs.writeFileSync(manifest, json);
    }
    // Only retire outputs owned by the previous manifest. Never touch original inputs.
    const active = new Set(Object.values(entries).map(entry => entry.id));
    for (const { id, widths } of Object.values(previous)) {
        if (!/^[a-f0-9]{20}$/.test(id) || active.has(id)) continue;
        for (const w of widths) {
            if (Number.isSafeInteger(w)) fs.rmSync(variant(id, w), { force: true });
        }
    }
    const count = Object.values(entries).reduce((sum, entry) => sum + entry.widths.length, 0);
    console.log("Optimized " + changed + " of " + sources.size + " sources. " + count + " static variants.");
}

run().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
