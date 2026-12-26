//dynamic pages
//test

## Photographer credits

Open [photo-credits.json](photo-credits.json) and enter just the photographer’s name between the empty quotes beside the exact filename. Leave unknown names as `""`. The site adds “Photo by” and updates the footer automatically. Gallery order is independent of the order in this file.

Run `npm run photo-credits` to refresh `build/photo-credits.html`. This local guide shows each photo’s credit, filename and current gallery position. Use the checkbox to see only photos that need a credit. The public site leaves unknown credits blank.

The opening portraits share the gallery credits for `001-viola-on-stage.jpg` and `050-smiling-on-the-podium.jpg`. The biography shares `002-white-shirt-portrait.jpg`.

## Adding gallery photos

Put full-resolution JPEG or PNG files directly in `public/gallery/`. The leading number sets the display order. Use the next unused number after the highest one, such as `052-short-description.jpg`. Keep camera originals such as HEIC files in `gallery-originals/`, outside the public site.

Run `npm run photo-credits` from the repository root to add missing entries and refresh the local visual guide in `build/photo-credits.html`. Existing names stay intact. Restart the dev server to pick up new files. Vercel picks them up at the next build.
