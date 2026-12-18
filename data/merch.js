/* =========================================================
   MASQUERAVE 2027 — merch
   Put photos in  assets/merch/  and list them in "images".
   Each item can have 1, 2, 3 or more photos — hovering loops them.
   On the item's own page (product.html?id=…):
     worn    — photos of people wearing it; shown large in their own section
               (leave it out and the section disappears)
     wornRow — 3 puts the first three worn photos side by side with no gap (use square
               photos); any after that go underneath, smaller and centred
     wornSpaced — true to show the worn photos one at a time, with a wide space between them
     details — short lines under the price
     pick    — versions the buyer chooses from: a title and a list of { name }, with
               photo: 0, 1, 2… (which product photo shows it) or swatch: '#color'
     tall    — true if the product photos are portrait (3:4) instead of landscape (4:3)
     fit     — shows the whole photo, never cropped: true for photos on white, or the photo's
               own background colour ('#0E0D10') so the empty space blends in
     fill    — photos that fill the box, with the part to keep: { 'file': '50% 100%' } keeps the bottom
   where: 'online' (can be added to the bag) | 'onsite' (booth only)
   ========================================================= */
window.MSQ_MERCH = [
  {
    id: 'bag', name: 'THORNVEIL BAG', price: 69000, where: 'online',
    desc: 'A holographic bag where thorns become the mask: the headliner’s face, veiled.',
    tall: true,
    pick: { title: 'Version', list: [{ name: 'EDM', photo: 0 }, { name: 'TECHNO', photo: 1 }, { name: 'HOUSE', photo: 2 }] },
    images: ['thornveil-1.webp', 'thornveil-2.webp', 'thornveil-3.webp'],
    worn: ['thornveil-worn-1.webp', 'thornveil-worn-2.webp', 'thornveil-worn-3.webp'],
    details: ['Three versions, one for each headliner', 'Metal thorns across the eyes', 'Spiked double chain and MR charm']
  },
  {
    id: 'pod', name: 'MASK POD', price: 25000, where: 'online',
    desc: 'Clip-on pod for your mask, in pink, lime, clear or blue.',
    tall: true,
    fit: true,
    pick: { title: 'Colour', list: [{ name: 'PINK', swatch: '#F0309B' }, { name: 'LIME', swatch: '#B4DC1E' }, { name: 'CLEAR', swatch: '#E4E6EE' }, { name: 'BLUE', swatch: '#1FA9F0' }] },
    images: ['mask-pod-v2-1.webp', 'mask-pod-v2-2.webp'],
    worn: ['mask-pod-worn-lime.webp', 'mask-pod-worn-pink.webp', 'mask-pod-worn-blue.webp', 'mask-pod-worn-photo.webp', 'mask-pod-worn-pink-hair.webp', 'mask-pod-worn-clear.webp'],
    wornRow: 3,
    details: ['Cable coiled into the shape of a mask', 'Rechargeable battery', 'See-through case in four colours']
  },
  {
    id: 'cards', name: 'LENTICULAR PHOTOCARDS', price: 10000, where: 'onsite',
    desc: 'Tilt cards of the three headliners, masked and unmasked.',
    tall: true,
    fit: '#0E0D10',
    fill: { 'photocards-v2-2.webp': '50% 41%' },
    images: ['photocards-v2-1.webp', 'photocards-v2-3.webp', 'photocards-v2-2.webp'],
    worn: ['photocards-worn-bag.webp', 'photocards-worn-phone.webp'],
    wornSpaced: true,
    details: ['Three cards: Lady Gaga, Anyma and Peggy Gou', 'Tilt the card and the mask appears', 'Some backs are signed and numbered, only 20 of each']
  },
  {
    id: 'stickers', name: 'TATTOO STICKERS', price: 8000, where: 'onsite',
    desc: 'Temporary glitch tattoos and logo stickers.',
    tall: true,
    fill: { 'stickers-v2-1.webp': '50% 55%' },
    images: ['stickers-v2-1.webp', 'stickers-v2-2.webp'],
    worn: ['stickers-worn-2.webp', 'stickers-worn-1.webp', 'stickers-worn-3.webp'],
    wornSpaced: true,
    details: ['Masks, stars, flames and the MR logo', 'Temporary — made for one night']
  }
];
