// Local maintenance only. Use the same deduplicated filenames as the website.
const fs = require("node:fs");
const path = require("node:path");
const { env } = require("../next.config.js");
const galleryPhotos = require("../lib/gallery-photos.json");
const file = path.resolve(__dirname, "../photo-credits.json");
const credits = JSON.parse(fs.readFileSync(file, "utf8"));
const photos = JSON.parse(env.GALLERY_FILES);

// Keep all existing entries, including credits for temporarily removed photos.
const missing = photos.filter(name => !Object.hasOwn(credits, name));
if (missing.length) {
    for (const name of missing) credits[name] = "";
    fs.writeFileSync(file, JSON.stringify(credits, null, 4) + "\n");
}

const placements = {
    "001-viola-on-stage.jpg": "Home · Viola",
    "002-white-shirt-portrait.jpg": "Biography",
    "050-smiling-on-the-podium.jpg": "Home · Conductor",
};
function escapeText(text) {
    return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}
const originalNames = new Map(galleryPhotos.map(({ file, previous }) => [file, previous.join(", ")]));
const provisional = credits["@provisional"].trim();
const needsReview = photos.filter(name => !credits[name].trim() || credits[name].trim() === "@provisional").length;
const cards = photos.map((name, index) => {
    const src = "../public/gallery/" + encodeURIComponent(name);
    const credit = credits[name].trim();
    const pending = credit === "@provisional";
    const photographer = pending ? provisional : credit;
    const label = pending ? "Provisional · " : "Photo by ";
    const info = [`Gallery ${index + 1}`, placements[name], originalNames.get(name)].filter(Boolean);
    return `<figure id="photo-${index + 1}" class="${pending || !photographer ? "review" : "credited"}">
        <a href="${src}" target="_blank" rel="noopener"><img src="${src}" alt="" loading="lazy">${escapeText(name)}</a>
        <figcaption>
            <strong>${photographer ? label + escapeText(photographer) : "Credit needed"}</strong>
            ${escapeText(info.join(" · "))}
        </figcaption>
    </figure>`;
});

const build = path.resolve(__dirname, "../build");
fs.mkdirSync(build, { recursive: true });
fs.writeFileSync(path.join(build, "photo-credits.html"), `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Maxim Rysanov · Photo credits</title>
<style>
body { margin: 0; font: 1rem/1.5 system-ui, sans-serif; color: #08080b; }
header { background: #0914c2; color: white; padding: 2rem 5%; }
h1 { margin: 0; font-size: clamp(2rem, 5vw, 4rem); letter-spacing: -.05em; }
p { margin: .5em 0; max-width: 62ch; }
main { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 14rem), 1fr)); gap: 2rem 1rem; padding: 2rem 5%; }
figure { margin: 0; scroll-margin-top: 1rem; }
img { display: block; width: 100%; height: 16rem; object-fit: contain; background: #f0f2f8; margin-bottom: .6rem; }
a { color: #0914c2; font-weight: 650; text-decoration: none; overflow-wrap: anywhere; }
a:hover { text-decoration: underline; }
figcaption { font-size: .875rem; color: #505568; overflow-wrap: anywhere; }
figcaption strong { display: block; color: #08080b; font-size: 1rem; }
.review strong { color: #954400; }
label { display: block; padding: 1.5rem 5% 0; cursor: pointer; }
input { accent-color: #0914c2; }
body:has(input:checked) .credited { display: none; }
</style>
<header>Maxim Rysanov<h1>Photo credits</h1>
<p>Find the filename in <strong>photo-credits.json</strong>. Replace <strong>@provisional</strong> or the name between the quotes with the confirmed photographer’s name. Empty quotes hide the credit.</p>
<p>Editing the first <strong>@provisional</strong> line changes all provisional credits together.</p>
<p>Select a photograph to see it full size.</p></header>
<label><input type="checkbox"> Show only provisional or missing credits (${needsReview} of ${photos.length})</label>
<main>${cards.join("\n")}</main></html>\n`);
console.log(`Added ${missing.length} blank entries to photo-credits.json. Open build/photo-credits.html to identify the ${cards.length} photos.`);
