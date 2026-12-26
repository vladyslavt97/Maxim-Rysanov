//dynamic pages
//test

## Photographer credits

During credit review, the gallery and full-screen viewer display the filename from `public/gallery/`. Set `showFilenames` to `false` in [lib/gallery.ts](lib/gallery.ts) to hide it in both views.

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
