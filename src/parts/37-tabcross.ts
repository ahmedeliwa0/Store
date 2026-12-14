/* ---------- 24) التنقل بين التابات ----------
   مفيش نسخة شبح ولا تلاشي مزدوج: المؤشر بيتحرك فورًا من أول الضغطة، والمحتوى
   الجديد بيدخل بحركة واحدة هادية (٣٢ → mark). شاشة واحدة بس بتتحرك في كل لحظة. */
(function(){
  if(document.getElementById('tabcross'))return;
  const st=document.createElement('style');st.id='tabcross';
  st.textContent=`.tabs .pill{transition:left .32s cubic-bezier(.22,1,.36,1),width .32s cubic-bezier(.22,1,.36,1)!important;will-change:left,width}
  @media(prefers-reduced-motion:reduce){.tabs .pill{transition:none!important}}`;
  document.head.appendChild(st);
  document.addEventListener('click',function(e){
    const t=e.target&&e.target.closest?e.target.closest('.tabs button'):null;
    if(!t)return;
    const pill=document.getElementById('pill');
    if(pill&&t.offsetWidth){
      pill.style.left=t.offsetLeft+'px';
      pill.style.width=t.offsetWidth+'px';
    }
  },true);
})();
