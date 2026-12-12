/* The Firestore rules text and the screen that shows it: the owner copies it
   into the console once, and it is kept here so the app and the database never
   drift apart. Behaviour is unchanged. */

export interface RulesDeps {
  $: (sel: string) => any;
  sheet: (html: string, back?: any, lg?: boolean) => void;
  copyTxt: (t: string) => void;
}

export function createRules(pg: RulesDeps) {
  const $ = pg.$;
  const sheet = pg.sheet;

/* ---------- 13) نص قواعد Firestore الجاهز للنسخ ---------- */
const RULES_TXT = `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() { return request.auth != null; }
    function myRole() {
      return get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role;
    }
    function isAdmin() { return signedIn() && myRole() == 'admin'; }
    function isTeam() { return signedIn() && (myRole() == 'admin' || myRole() == 'staff'); }

    /* ===== البيعة: الشكل + السعر ===== */
    /* الخصم مفتوح للكل. القيد الوحيد على السعر إنه لازم يكون أكبر من صفر. */
    function saleShape(d) {
      return d.itemId is string && d.price is number && d.list is number
        && d.price > 0
        && d.get('pay', 'cash') in ['cash', 'wallet', 'split'];
    }
    /* المحفظة جزء من السعر، ومش موجودة غير في الدفع المقسّم */
    function saleWalletOk(d) {
      return d.get('wal', 0) >= 0
        && d.get('wal', 0) <= d.price
        && (d.get('wal', 0) == 0 || d.get('pay', 'cash') == 'split');
    }
    /* المرتجع مبيزيدش عن اللي اتدفع (هامش قرش واحد للتقريب) */
    function refundOk(d) {
      return !('refund' in d) || (d.refund is number && d.refund >= 0 && d.refund <= d.price + 0.01);
    }
    function retOk(d) {
      return (!('ret' in d) || (d.ret is number && d.ret >= 0))
        && (!('exch' in d) || (d.exch is number && d.exch >= 0));
    }

    match /users/{uid} {
      allow read: if signedIn() && (request.auth.uid == uid || isAdmin());
      allow create: if signedIn() && request.auth.uid == uid
        && request.resource.data.role == 'pending'
        && request.resource.data.keys().hasOnly(['role','email','name','ts']);
      allow update: if isAdmin() && uid != request.auth.uid
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['role','email','name','ts'])
        && request.resource.data.role in ['admin','staff','pending'];
      allow delete: if isAdmin() && uid != request.auth.uid;
    }

    match /items/{id} {
      allow read: if isTeam();
      allow create: if isTeam();
      allow update: if isAdmin() || (isTeam()
        && request.resource.data.price == resource.data.price
        && request.resource.data.name == resource.data.name
        && request.resource.data.get('cost', null) == resource.data.get('cost', null));
      allow delete: if isAdmin();
    }

    match /stock/{id} {
      allow read: if isTeam();
      allow create: if isTeam();
      allow update: if isTeam();
      allow delete: if isAdmin();
    }

    match /sales/{id} {
      allow read: if isTeam();
      /* بيعة جديدة: من غير مرتجع جاهز، وبسعر أكبر من صفر.
         المسؤول مستثنى من شرط المرتجع بس (استرجاع النسخة الاحتياطية وإلغاء أوردر). */
      allow create: if isTeam()
        && saleShape(request.resource.data)
        && saleWalletOk(request.resource.data)
        && refundOk(request.resource.data)
        && (isAdmin() || ((!('ret' in request.resource.data) || request.resource.data.ret == 0)
          && (!('refund' in request.resource.data) || request.resource.data.refund == 0)));
      /* تعديل بيعة: المرتجع والمحفظة بس، وبأرقام مستحيلة ممنوعة */
      allow update: if isAdmin() || (isTeam()
        && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['ret','refund','exch','wal'])
        && refundOk(request.resource.data)
        && retOk(request.resource.data)
        && saleWalletOk(request.resource.data));
      allow delete: if isAdmin();
    }

    match /expenses/{id} {
      allow read: if isTeam();
      allow create: if isTeam();
      allow update: if isTeam();
      allow delete: if isAdmin();
    }

    match /days/{id} {
      allow read: if isTeam();
      /* اليوم بيتولد مفتوح بس */
      allow create: if isAdmin() || (isTeam()
        && request.resource.data.keys().hasOnly(['open','openCash','close']));
      /* اليوم المقفول أرقامه اتقفلت: المسؤول بس يقدر يعدّلها */
      allow update: if isAdmin() || (isTeam()
        && (resource.data.get('close', 0) == 0
          || request.resource.data.diff(resource.data).affectedKeys().hasOnly(['closeCash'])));
      allow delete: if isAdmin();
    }

    match /cfg/{id} {
      allow read: if isTeam();
      allow write: if isTeam();
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}`;
function openRules(){
  pg.sheet(`<div class="nm" style="font-size:18px">قواعد Firestore</div>
  <div class="sub">انسخ النص ده كله وحطه في Firebase ← Firestore Database ← Rules ← نشر</div>
  <pre id="rtx" style="direction:ltr;text-align:left;background:var(--card);border:1px solid var(--bd);border-radius:12px;padding:10px;font-size:11px;line-height:1.5;overflow:auto;max-height:46vh;white-space:pre;-webkit-user-select:text;user-select:text">${esc(RULES_TXT)}</pre>
  <button class="btn" id="rcy" style="width:100%;margin-top:10px;padding:12px">نسخ القواعد</button>
  <div class="dis" style="margin-top:12px;font-size:12px;line-height:1.7">قبل ما تنشرها: افتح التطبيق وسجّل دخول، هيظهرلك معرّفك (uid) — حطه في users كـ document ID واكتب role = admin، وبعد كده انشر القواعد. لو نشرتها الأول هتتقفل الكتابة لحد ما تعمل الخطوة دي.</div>`,openAdvanced,1);
  pg.$('#rcy').onclick=()=>pg.copyTxt(RULES_TXT);
}


  return { openRules, RULES_TXT };
}
