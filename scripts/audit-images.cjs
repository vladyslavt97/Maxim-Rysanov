const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { createHash } = require("node:crypto");
const sharp = require("sharp");
const { sources, urlFor } = require("./image-sources.cjs");
const assets = require("../lib/image-manifest.json");

const skip = new Set([".next", ".git", ".vercel", "node_modules", "build", "public/optimized"]);
const special = {
    "public/award-medal.svg": "Recordings icon",
    "public/apple-touch-icon.png": "Touch icon",
    "public/favicon.ico": "Favicon",
    "public/favicon.svg": "Favicon",
    "public/social/maxim-rysanov.png": "Open Graph and Twitter",
    "public/gallery/043a-viola-studio.png": "Hidden gallery file",
};
function scan(dir = ".") {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
        const name = path.posix.join(dir, entry.name);
        if (entry.isDirectory()) return skip.has(name) ? [] : scan(name);
        return /\.(jpe?g|gif|webp|png|heic|heif|avif|ico|svg|bmp|tiff?)$/i.test(name) ? [name] : [];
    });
}

async function audit() {
    const seen = new Map();
    const rows = [];
    let sourceBytes = 0, outputBytes = 0, allBytes = 0, largestBytes = 0;
    const variants = new Set();
    for (const file of scan().sort()) {
        const buffer = fs.readFileSync(file);
        allBytes += buffer.length;
        const hash = createHash("sha256").update(buffer).digest("hex");
        const role = sources.get(file);
        const info = file.endsWith(".ico") ? {} : await sharp(buffer).metadata();
        const { width, height } = info.autoOrient || {};
        const asset = role && assets[urlFor(file)];
        let total = 0, largest = 0;
        if (role) {
            assert(asset && asset.digest === hash.slice(0, 20), "Missing or stale asset: " + file);
            assert.equal(asset.width, width);
            assert.equal(asset.height, height);
            if (info.pages > 1) assert.equal(asset.widths.length, 0);
            if (asset.widths.length) sourceBytes += buffer.length;
            const transparent = info.hasAlpha && !(await sharp(buffer).stats()).isOpaque;
            for (const w of asset.widths) {
                const name = asset.id + "-" + w + ".webp";
                const image = fs.readFileSync("public/optimized/" + name);
                const result = await sharp(image).metadata();
                assert.equal(result.format, "webp");
                assert.equal(result.width, w);
                if (transparent) assert(result.hasAlpha, "Lost alpha channel: " + name);
                assert.equal(result.space, "srgb");
                assert(w <= width && result.height <= height, "Upscale: " + name);
                assert(Math.abs(result.height - height * w / width) <= 1, "Aspect ratio: " + name);
                // Reading headers alone does not catch truncated files.
                await sharp(image, { failOn: "warning" }).resize(16).raw().toBuffer();
                if (!variants.has(name)) outputBytes += image.length;
                variants.add(name);
                total += image.length;
                largest = image.length;
            }
            largestBytes += largest;
        }
        const use = role || special[file] || (file.startsWith("gallery-originals/") ? "Local archive" : "Inactive source");
        rows.push([file, use, info.format || "ico", width || "", height || "", buffer.length,
            seen.get(hash) || "", asset ? asset.widths.join(" ") : "", total, largest]);
        if (!seen.has(hash)) seen.set(hash, file);
    }
    for (const file of sources.keys()) assert(fs.existsSync(file), "Missing original: " + file);
    assert.deepEqual(new Set(Object.keys(assets)), new Set([...sources.keys()].map(urlFor)));
    assert.deepEqual(new Set(fs.readdirSync("public/optimized").filter(f => f.endsWith(".webp"))), variants);
    const columns = ["File", "Use", "Format", "Width", "Height", "Source bytes", "Identical to",
        "WebP widths", "All WebP bytes", "Largest width bytes"];
    const csv = [columns, ...rows.sort((a, b) => b[5] - a[5])].map(row =>
        row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(",")).join("\n");
    fs.mkdirSync("build", { recursive: true });
    fs.writeFileSync("build/image-inventory.csv", csv + "\n");
    console.log({ files: rows.length, allBytes, sources: sources.size, sourceBytes, variants: variants.size,
        outputBytes, largestBytes, reduction: (100 * (1 - outputBytes / sourceBytes)).toFixed(2) + "%" });
}

audit().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
