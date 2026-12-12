/* ---------- 11ب) إعدادات متقدمة: أدوات صاحب المحل بعيد عن الاستخدام اليومي ---------- */
function openAdvanced(){
  if(ROLE!=='admin')return;
  sheet(`<div class="nm" style="font-size:18px">إعدادات متقدمة</div>
  <div class="sub">أدوات صاحب المحل. مش محتاجها في الشغل اليومي.</div>
  <button class="btn g" id="advu" style="width:100%;margin-top:14px;padding:15px;font-size:15px;text-align:start">👥 المستخدمين والصلاحيات<div class="sub" style="font-weight:400;font-size:12px;margin-top:3px">مين يقدر يفتح التطبيق، ودور كل واحد</div></button>
  <button class="btn g" id="advr" style="width:100%;margin-top:10px;padding:15px;font-size:15px;text-align:start">🔐 قواعد Firestore<div class="sub" style="font-weight:400;font-size:12px;margin-top:3px">خطوة مرة واحدة عند التجهيز — عادةً مش هتحتاجها تاني</div></button>
  <button class="btn g" id="advs" style="width:100%;margin-top:10px;padding:15px;font-size:15px;text-align:start">🧪 بيانات تجريبية<div class="sub" style="font-weight:400;font-size:12px;margin-top:3px">٨ قطع بصور وأسعار وكميات — للتجربة بس</div></button>
  <button class="btn g" id="advc" style="width:100%;margin-top:10px;padding:15px;font-size:15px;text-align:start">🧹 امسح البيانات التجريبية<div class="sub" style="font-weight:400;font-size:12px;margin-top:3px">بيمسح القطع اللي عملها الزرار اللي فوق وبس</div></button>
  <div class="sub" style="margin-top:12px;font-size:12px">الصلاحية بتتقرأ من مستند users/{uid} في القاعدة.</div>`,toolsSheet,1);
  $('#advu').onclick=openUsers;$('#advr').onclick=openRules;
  if($('#advs'))$('#advs').onclick=()=>seedCreate();
  if($('#advc'))$('#advc').onclick=()=>seedClear();
}

