/* The count-up on the money figures: the numbers in a summary rise from the
   value they showed last time to the new one. The sales screen and the stock
   screen both use it.

   Reduced motion turns it off, and so does a hidden page: the figure is then
   just set, never animated. Behaviour is unchanged. */

import { N } from '../data/text';

export function createCountUp() {
const lastV={},RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function animAll(){document.querySelectorAll('.sum b[id^=v]').forEach(el=>{
  const txt=el.textContent,m=txt.match(/-?[\d,]+(\.\d+)?/);if(!m)return;
  const to=parseFloat(m[0].replace(/,/g,'')),pre=txt.slice(0,m.index),suf=txt.slice(m.index+m[0].length),from=lastV[el.id]??0;lastV[el.id]=to;
  cancelAnimationFrame(el._r);if(RM||from===to||document.hidden)return;
  const whole=Number.isInteger(to)&&Number.isInteger(from),t0=performance.now(),dur=650;
  const step=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);let v=from+(to-from)*e;v=p>=1?to:(whole?Math.round(v):Math.round(v*100)/100);el.textContent=pre+N(v)+suf;if(p<1)el._r=requestAnimationFrame(step)};
  el.textContent=pre+N(from)+suf;el._r=requestAnimationFrame(step)})}
  return { animAll };
}
