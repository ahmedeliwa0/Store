/* Text and numbers: escaping what goes into the page, printing a number the way
   the shop reads it, counting a piece's pieces, making an id, and normalising
   Arabic so a search for "احمد" finds "أحمد" and Arabic-Indic digits match.
   Pure functions — no screen, no database — moved here line for line. */

/** Escapes text for HTML: the only way untrusted text reaches the page. */
export const esc = (s: any): string =>
  String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' } as any)[c]);

/** A number as the shop reads it: two decimals at most, thousands separated. */
export const N = (n: any): string => (Math.round((+n || 0) * 100) / 100).toLocaleString('en-US');

/** How many pieces an item has in total, over all sizes and colours. */
export const tot = (it: any): number => (it.sizes || []).reduce((a: number, x: any) => a + (+x.q || 0), 0);

/** A document id: the prefix, the clock, and three random characters. */
export const uid = (p: string): string => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

/** Arabic text as it should be compared: no diacritics, alef/ya/ta-marbuta
    folded, Arabic-Indic digits as Latin, whitespace collapsed. */
export function norm(s: any): string {
  return String(s == null ? '' : s)
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640\u200f\u200e]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[٠-٩]/g, d => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/[۰-۹]/g, d => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/\s+/g, ' ')
    .trim();
}

/** One CSV cell, quoted only when it has to be. */
export const csvEsc = (v: any): string => {
  const s = String(v == null ? '' : v);
  return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
};

/** A date and time for a CSV column: 2026-12-12 14:05, in local time. */
export const csvDate = (ts: number): string => {
  const d = new Date(ts), p = (n: number) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
};

/** A day for a CSV column: 2026-12-12, in local time. */
export const csvDay = (ts: number): string => {
  const d = new Date(ts), p = (n: number) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
};
