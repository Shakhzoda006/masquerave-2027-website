# MASQUERAVE 2027 — Website

Static HTML/CSS/JS site for **MASQUERAVE** · May 01, 2027, 20:00 — 02:00 · Nami Island.

## Pages
- `index.html` — main page
- `gallery.html` — full mask gallery (opened by "Gallery" in the top bar and "See more")

## Files
- `styles.css` — all styling. MASK ON = night theme, MASK OFF = light theme
- `app.js` — interactions shared by both pages
- `hero.js` — first screen: title, date and face that tear under the cursor (MASK ON only)
- `fx.js` — extra effects (clock, countdown, beat, color split, auto-glitch uploads)
- `shell.js` — keeps the beat playing when you move to another page
- `data/gallery.js` — list of gallery photos
- `data/merch.js` — merch items, prices and their photos

## Folder layout
```
assets/
  logo.png (transparent, used by the site)  logo.jpg (original)  poster.jpg  map.jpg
  hero/      face.webp, title-paper.webp, wear.webp
  cursor.png  cursor-on.png (+ @2x) — the metal cursor: silver arrow, and a holographic hand over anything clickable
  ticket-front.webp  ticket-back.webp (the 3D ticket; name and numbers are left empty, app.js writes them)
  teaser-ladygaga.jpg  teaser-anyma.jpg  teaser-peggygou.jpg  (+ a -torn.webp of each, shown until opened)
  gallery/   mask-001.jpg, mask-002.jpg, …
  merch/     satin-bag-1.jpg, mask-pod-1.jpg, …
```
Root images can be .jpg, .png or .webp (if two share a name, .jpg is used).
Gallery and merch files must match the names written in the data files exactly.
Missing images show a "REPLACE ME" placeholder.

## Adding gallery photos
1. Copy the photo into `assets/gallery/`.
2. Add a line in `data/gallery.js`, e.g. `{ file: 'mask-008.jpg', cat: 'BEST HANDMADE', votes: 0 },`

## Adding merch
Copy photos into `assets/merch/` and list them in that item's `images` in `data/merch.js`.
The first photo shows by default; hovering loops through the rest. Prices are in the same file.
Every item gets its own page, `product.html?id=…`: `worn` lists photos of people wearing it, `details` the short lines under the price.

## Ticket price
Change `data-price="89000"` on the ticket form in `index.html` (and the ₩ amount shown next to it).

## Deploy
Upload the whole folder to GitHub Pages, Netlify Drop or Vercel.
