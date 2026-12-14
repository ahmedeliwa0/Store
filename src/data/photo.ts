/* A photo is kept inside the piece's own document, as a JPEG data URL, so every
   byte of it is a byte in Firestore, a byte on the wire for every device that
   syncs, and a byte in the phone's copy. The old encoder drew every picture at
   360px and quality .7 whatever was in it, so a flat shot of a white t-shirt
   weighed as much as a busy rack. This one keeps the longest side at 360px and
   walks a short ladder from good quality down, stopping at the first picture
   that fits the budget; one still heavy at the lowest quality is drawn smaller
   instead of saved as it is.

   Nothing here touches the page: it takes anything a canvas can draw (an
   <img> that has loaded, a canvas) and returns the string that goes into the
   document. */

/* the longest side, the same 360px the shop's photos have always had */
export const PHOTO_DIM = 360;

/* one photo, counted in characters of its data URL: about 9 KB of JPEG */
export const PHOTO_MAX_CHARS = 12000;

/* every photo of one piece together. Firestore stops a document at 1 MiB
   (1,048,576 bytes), and a data URL is plain ASCII, so one character is one
   byte there: 400,000 is a little over a third of the limit, which leaves the
   rest of the document (name, sizes, colours, codes) room it will never use,
   and still holds about 33 photos at the budget above. */
export const ITEM_PHOTOS_MAX_CHARS = 400000;

/* longest side and JPEG quality, tried in order; the first picture under the
   budget wins, so an ordinary photo stops in the first two or three steps.
   The first step is exactly what the old encoder made (360px, quality .7), so
   no picture can come out bigger than it did before; the rest of the ladder
   trades quality, then size, until it fits. */
const LADDER: [number, number][] = [[360, 0.7], [360, 0.58], [360, 0.48], [320, 0.44], [288, 0.4], [256, 0.38], [224, 0.36]];

export function encodePhoto(src: any, budget: number = PHOTO_MAX_CHARS): string {
  const w = src.width || 0;
  const h = src.height || 0;
  const max = Math.max(w, h) || 1;
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  let last = '';
  for (const [dim, q] of LADDER) {
    const k = Math.min(1, dim / max);
    c.width = Math.max(1, Math.round((w || max) * k));
    c.height = Math.max(1, Math.round((h || max) * k));
    if (g) g.drawImage(src, 0, 0, c.width, c.height);
    last = c.toDataURL('image/jpeg', q);
    if (last.length <= budget) return last;
  }
  return last;
}
