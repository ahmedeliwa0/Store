/* The service worker: registering ./sw.js with scope ./ is what makes the
   browser treat the site as an installable app. It is skipped off http(s), so
   the Capacitor build and the jsdom tests are untouched.

   It reads nothing from the page, so it is a plain function the build calls.
   Behaviour is unchanged. */

export function registerServiceWorker(): void {
  try{
    if(!('serviceWorker' in navigator))return;
    if(location.protocol.indexOf('http')!==0)return;
    const reg=()=>{try{navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{})}catch(e){}};
    if(document.readyState==='complete')reg();else window.addEventListener('load',reg);
  }catch(e){}
}
