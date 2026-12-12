/* The small vibration the buttons and the drag give on a phone. Silent where the
   browser has no vibrate (a desktop, or a browser that blocks it). */

export const hap = (pattern: any): void => {
  try { (navigator as any).vibrate && (navigator as any).vibrate(pattern) } catch (e) {}
};
