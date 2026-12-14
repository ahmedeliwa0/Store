/* ---------- 23) فتح القطعة ----------
   كانت الشيت بتكبر من مكان البطاقة بـ scale، وده كان بيعمل هزة في النص والصور
   أثناء الحركة. دلوقتي القطعة بتفتح بنفس حركة كل الشيتات (٣٢): fade + طلوع
   هادي من تحت. الملف فاضل عشان ترتيب الأجزاء في البناء مايتغيرش. */
(function(){
  if(document.getElementById('expand'))return;
  const st=document.createElement('style');st.id='expand';
  st.textContent='/* no-op: shared sheet motion lives in 32-motion */';
  document.head.appendChild(st);
})();
