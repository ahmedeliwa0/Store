
const $=s=>document.querySelector(s);
/* the theme paints at the same point it always did: before the tabs are wired */
THEME.start();
const hap=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
/* the tabs, their pill and the touch guards */
TABS.start();

