/* The one-line DOM lookup the whole page uses: `$('#id')` is
   document.querySelector. */

export const $ = (sel: string): any => document.querySelector(sel);
