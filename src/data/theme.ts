/* The theme: dark, light or whatever the phone is set to.

   The page keeps the chosen value, because the sync wiring writes it when the
   shop's setting arrives; this file only reads it, paints it and saves it.
   Behaviour is unchanged, including the first paint the part does at boot. */

export interface ThemeDeps {
  state: { thmMem: any };
  db: () => any;
  ROLE: () => string;
}

export function createTheme(pg: ThemeDeps) {
  const st = pg.state;
const MM=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
const THM=()=>{if(st.thmMem)return st.thmMem;try{return localStorage.getItem('jard-theme')||'dark'}catch(e){return'dark'}};
function applyTheme(){const m=THM();document.documentElement.dataset.jt=m==='auto'?(MM&&!MM.matches?'light':'dark'):m;try{const c=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();const t=document.querySelector('meta[name=theme-color]');if(t&&c)t.setAttribute('content',c)}catch(e){}}
function setTheme(t){st.thmMem=t;try{localStorage.setItem('jard-theme',t)}catch(e){}applyTheme();try{if(pg.db()&&pg.ROLE()==='admin')pg.db().collection('cfg').doc('theme').set({m:t})}catch(e){}}
  function start() {
    applyTheme();
    if (MM && MM.addEventListener) MM.addEventListener('change', applyTheme);
  }

  return { THM, applyTheme, setTheme, start };
}
