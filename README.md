//dynamic pages
//test

## Photographer credits

Edit [photo-credits.json](photo-credits.json) by filename. The site adds “Photo by” and updates the footer automatically. Gallery order is independent of the order in this file.

- To correct or confirm one photo, replace `"@provisional"` beside its filename with the photographer’s name in quotes, even if the name is the same.
- To change every provisional credit at once, edit the name on the first `"@provisional"` line. The current name is a temporary attribution for photos whose authorship is unconfirmed.
- To hide a credit, use `""`. New photos start blank.

Run `npm run photo-credits` to refresh `build/photo-credits.html`. The local guide shows thumbnails, filenames, credits and gallery positions. Use the checkbox to see only provisional or missing credits. The public site shows the name without the provisional label.

The opening portraits share the gallery credits for `001-viola-on-stage.jpg` and `050-smiling-on-the-podium.jpg`. The biography shares `002-white-shirt-portrait.jpg`.

## Adding gallery photos

Put full-resolution JPEG or PNG files directly in `public/gallery/`. The leading number sets the display order. Use the next unused number after the highest one, such as `052-short-description.jpg`. Keep camera originals such as HEIC files in `gallery-originals/`, outside the public site.

Run `npm run photo-credits` from the repository root to add missing entries and refresh the local visual guide in `build/photo-credits.html`. Existing names stay intact. Restart the dev server to pick up new files. Vercel picks them up at the next build.
