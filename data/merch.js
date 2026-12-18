/* =========================================================
   MASQUERAVE 2027 — merch
   Put photos in  assets/merch/  and list them in "images".
   Each item can have 1, 2, 3 or more photos — hovering loops them.
   On the item's own page (product.html?id=…):
     worn    — photos of people wearing it; shown large in their own section
               (leave it out and the section disappears)
     wornRow — 3 puts the first three worn photos side by side with no gap (use square
               photos); any after that go underneath, smaller and centred
     details — short lines under the price
     pick    — versions the buyer chooses from: a title and a list of { name }, with
               photo: 0, 1, 2… (which product photo shows it) or swatch: '#color'
     tall    — true if the product photos are portrait (3:4) instead of landscape (4:3)
     fit     — for photos on a white background: shows the whole photo, never cropped
   where: 'online' (can be added to the bag) | 'onsite' (booth only)
   ========================================================= */
window.MSQ_MERCH = [
  {
    id: 'bag', name: 'THORNVEIL BAG', price: 22000, where: 'online',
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
    id: 'cards', name: 'PHOTOCARDS', price: 10000, where: 'onsite',
    desc: 'Collectible cards with masked portraits. Numbered backs.',
    images: ['photocards-1.jpg'],
    details: ['Tilt the card and the mask appears', 'MR logo on the back', 'Some backs are signed and numbered']
  },
  {
    id: 'stickers', name: 'TATTOO STICKERS', price: 8000, where: 'onsite',
    desc: 'Temporary glitch tattoos and logo stickers.',
    images: ['stickers-1.jpg'],
    details: ['Masks, stars, flames and the MR logo', 'Temporary — made for one night']
  }
];
