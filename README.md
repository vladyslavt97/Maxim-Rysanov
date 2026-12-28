//dynamic pages
//test

## Photographer credits

The gallery and full-screen viewer hide filenames by default. To show them during credit review, set `showFilenames` to `true` in [lib/gallery.ts](lib/gallery.ts).

Edit [photo-credits.json](photo-credits.json) by filename. The site adds “Photo by” and updates the footer automatically. Gallery order is independent of the order in this file.

- To correct or confirm one photo, replace `"@provisional"` beside its filename with the photographer’s name in quotes, even if the name is the same.
- To change every provisional credit at once, edit the name on the first `"@provisional"` line. The current name is a temporary attribution for photos whose authorship is unconfirmed.
- Photos 031–037 share the event credit `"@event:milano"`. Edit its definition at the top to change the caption for all seven. Event credits appear without “Photo by”.
- To hide a credit, use `""`. New photos start blank.

Run `npm run photo-credits` to refresh `build/photo-credits.html`. The local guide shows thumbnails, filenames, credits and gallery positions. Use the checkbox to see only provisional or missing credits. The public site shows the name without the provisional label.

The two opening portraits have no credits because their photographers are unknown. The biography shares the gallery credit for `002-white-shirt-portrait.jpg`.

## Adding gallery photos

Put full-resolution JPEG or PNG files directly in `public/gallery/`. Use the next unused number after the highest one, such as `052-short-description.jpg`. Keep camera originals such as HEIC files in `gallery-originals/`, outside the public site.

The gallery opens with the photo marked `"first": true` in [lib/gallery-photos.json](lib/gallery-photos.json). Move that flag to another entry to change the opening photo. The remaining photos follow their filename numbers.

Run `npm run photo-credits` from the repository root to add missing entries and refresh the local visual guide in `build/photo-credits.html`. Existing names stay intact. Restart the dev server to pick up new files. Vercel picks them up at the next build.

## Local image optimization

1. Add a full-resolution gallery JPEG or PNG to `public/gallery/`. Keep its original filename once published. Use `lib/gallery-photos.json` for alt text, position and ordering. An entry with `"hidden": true` stays out of the carousel. Keep raw or duplicate archive files in `gallery-originals/`.
2. Run `npm run photo-credits` and update `photo-credits.json` as needed. For a cover, add the source under `public/recordings/` and its URL in `recordings.json`. Review logos use the exact publication or label name in `public/`.
3. Run `npm run optimize:images`. Sharp creates WebPs in `public/optimized/` and updates `lib/image-manifest.json`. Both `npm run dev` and `npm run build` run this step automatically. Restart the dev server to pick up additions. The script skips unchanged inputs, regenerates missing variants and retires only outdated generated WebPs listed in the previous manifest.
4. Run `npm run audit:images` to validate all sizes and write a fresh `build/image-inventory.csv`. Use `npm run build` for a production check.
5. When publishing, include the originals in the repository along with the updated manifest and the complete generated folder. Keep the two generated outputs together. The Vercel upload exclusions rely on prebuilt variants for the hero, biography, cover and logo sources. Gallery links continue to serve the original files.

The generator reads the active gallery, recordings and review data. Register any new type of photo in `scripts/image-sources.cjs` and define its sizes in `scripts/optimize-images.cjs`. Always provide the source image, never a derivative from `public/optimized/`. Preserve SVGs, animations, favicons and the social card at their existing URLs. See [the image audit](docs/image-audit.md) for measurements and verification.
