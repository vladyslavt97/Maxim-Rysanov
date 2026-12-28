const gallery = require("../lib/gallery-files.cjs");
const recordings = require("../recordings.json");
const reviews = require("../reviews.json");

// An explicit list keeps camera archives, inactive covers and hidden photos out of the pipeline.
const sources = new Map([
    ["violist-cutout.png", "hero"],
    ["conductor-cutout.png", "hero"],
    ["public/homemrlg.png", "biography"],
]);
for (const name of gallery) sources.set("public/gallery/" + name, "gallery");
for (const { imageSrc } of recordings) sources.set("public" + imageSrc, "cover");
const logos = new Set(["BBC Music Magazine", ...reviews.flatMap(r => [r.byWhom, r.label])]);
for (const name of logos) {
    if (name) sources.set("public/" + name + ".png", "logo");
}

function urlFor(file) {
    return "/" + file.replace(/^public\//, "").split("/").map(encodeURIComponent).join("/");
}

module.exports = { sources, urlFor };
