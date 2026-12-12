/* The barcode scanner: the camera sheet, the gallery photo path, and the manual
   code box. It owns the running camera (one at a time) and hands a scanned code
   back to whoever opened it.

   Behaviour is unchanged; what is new is that the camera handle, the animation
   frame and the visibility listener belong to this module instead of the page,
   and the page passes in the six things it needs to draw the sheet. */

export interface ScannerDeps {
  $: (sel: string) => any;
  esc: (s: any) => string;
  /** the shop's barcode normaliser: Arabic digits to Latin, no spaces */
  normCode: (s: any) => string;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  close: () => void;
  hap: (n: number | number[]) => void;
}

export interface Scanner {
  /** opens the sheet; onCode receives the normalised code */
  scanSheet: (onCode: (code: string) => void, title?: string) => void;
  /** closes whatever camera is running */
  camStop: () => void;
}

export function createScanner(d: ScannerDeps): Scanner {
  let CAM=null,CAMRAF=0;
function camStop(){try{if(CAM)CAM.getTracks().forEach(t=>t.stop())}catch(e){}CAM=null;try{if(CAMRAF)cancelAnimationFrame(CAMRAF)}catch(e){}CAMRAF=0;try{if(window.StoreScan)StoreScan.stop()}catch(e){}}
function scanSheet(onCode,title){
  const ss=window.StoreScan;
  const can=!!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia);
  const finish=c=>{camStop();d.close();try{onCode(d.normCode(c))}catch(e){console.error(e)}};
  d.sheet(`<div class="nm" style="font-size:17px">${d.esc(title||'مسح الباركود')}</div>
  ${can?`<div style="position:relative;margin-top:10px;border-radius:14px;overflow:hidden;background:#000;aspect-ratio:3/4;max-height:42vh"><video id="scv" playsinline muted autoplay style="width:100%;height:100%;object-fit:cover"></video>
  <div style="position:absolute;inset:18% 10%;border:2px solid rgba(116,102,247,.9);border-radius:12px"></div></div>
  <div class="sub" id="scst" style="text-align:center;margin-top:6px">وجّه الكاميرا على الباركود…</div>`
  :`<div class="dis" style="margin:10px 0">مش قادر أفتح الكاميرا هنا. اختار صورة من المعرض أو اكتب الكود تحت.</div>`}
  <label class="btn g" style="position:relative;margin:10px 0 0;text-align:center;padding:13px;font-size:14px;display:block">صورة من المعرض<input id="scfile" type="file" accept="image/*" style="position:absolute;inset:0;opacity:0;width:100%;height:100%"></label>
  <div class="sub" id="scgal" style="text-align:center;margin-top:4px;min-height:16px"></div>
  <label style="margin-top:8px">أو اكتب الكود</label><div style="display:flex;gap:8px"><input id="scm" inputmode="numeric" autocomplete="off" autocapitalize="off" placeholder="الكود" style="flex:1 1 0;min-width:0"><button class="btn" id="scgo" style="padding:10px 16px">تأكيد</button></div>`,()=>{camStop();d.close()});
  const ov=d.$('.ov');if(ov)ov.onclick=e=>{if(e.target.classList.contains('ov')){camStop();d.close()}};
  const go=()=>{const v=d.$('#scm').value.trim();if(!v)return d.$('#scm').focus();finish(v)};
  d.$('#scgo').onclick=go;d.$('#scm').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}};
  /* صورة من المعرض: نفس نتيجة المسح بالكاميرا بالظبط */
  d.$('#scfile').onchange=async e=>{
    const f=e.target.files&&e.target.files[0];if(!f)return;
    const st=d.$('#scgal');const setT=t=>{const x=d.$('#scgal');if(x)x.textContent=t};
    setT('جاري قراءة الصورة…');
    if(!ss){setT('قراءة الباركود من الصور مش متاحة هنا — اكتب الكود');return}
    try{
      const code=await ss.decodeFile(f);
      if(code){finish(code);return}
      setT('مفيش باركود واضح في الصورة — جرّب صورة أقرب أو اكتب الكود');
    }catch(err){console.error('[scan]',err);setT('مش قادر أقرا الصورة — جرّب صورة تانية أو اكتب الكود')}
  };
  if(!can)return setTimeout(()=>{const i=d.$('#scm');if(i)i.focus()},60);
  (async()=>{
    const v=d.$('#scv');if(!v)return;
    try{
      CAM=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1280},height:{ideal:720}},audio:false});
      v.srcObject=CAM;await v.play();
    }catch(e){
      const s=d.$('#scst');if(s)s.textContent='مش قادر أفتح الكاميرا ('+((e&&e.name==='NotAllowedError')?'الصلاحية مرفوضة':'مش متاحة هنا')+'). اختار صورة أو اكتب الكود تحت.';
      const i=d.$('#scm');if(i)i.focus();return}
    if(ss){ss.startVideo(v,code=>{d.hap(30);finish(code)});return}
    let det=null;
    try{det=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128','code_39','code_93','itf','codabar','qr_code']})}
    catch(e){try{det=new BarcodeDetector()}catch(x){}}
    if(!det){const s=d.$('#scst');if(s)s.textContent='المتصفح مش بيدعم القراءة، اختار صورة أو اكتب الكود تحت';return}
    const tick=async()=>{
      if(!CAM||!document.getElementById('scv'))return;
      try{const r=await det.detect(v);if(r&&r.length&&r[0].rawValue){d.hap(30);finish(r[0].rawValue);return}}catch(e){}
      CAMRAF=requestAnimationFrame(tick)};
    tick();
  })()}
  document.addEventListener('visibilitychange',() => { if (document.hidden) camStop(); });

  return { scanSheet, camStop };
}
