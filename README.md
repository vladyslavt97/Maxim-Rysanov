//dynamic pages
//test

## Photographer credits

Open [photo-credits.json](photo-credits.json) and enter just the photographer’s name between the empty quotes beside the exact filename. Leave unknown names as `""`. The site adds “Photo by” and updates the footer automatically. Gallery order is independent of the order in this file.

The opening viola portrait shares `001-viola-on-stage.jpg` with the gallery. The biography shares `002-white-shirt-portrait.jpg`. Use `mainconductor.jpg` for the opening conductor portrait.

## Adding gallery photos

Put full-resolution JPEG or PNG files directly in `public/gallery/`. The leading number sets the display order. Continue with `042-short-description.jpg`, `043-short-description.png` and so on. Keep camera originals such as HEIC files in `gallery-originals/`, outside the public site.

Run `npm run photo-credits` from the repository root to add missing entries and refresh the local visual guide in `build/photo-credits.html`. Existing names stay intact. Restart the dev server to pick up new files. Vercel picks them up at the next build.
