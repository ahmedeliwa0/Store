package com.ahmedeliwa.store.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** The Firestore rules text, kept here so the app and the database never drift. */
val RULES_TXT = """rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function signedIn() { return request.auth != null; }
    function myRole() {
      return get(/databases/\$(database)/documents/users/\$(request.auth.uid)).data.role;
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
}"""

@Composable
fun RulesSheet(vm: StoreViewModel) {
    if (!vm.rulesOpen) return
    Sheet(onDismiss = { vm.rulesOpen = false }, tall = true) {
        Column {
            Text("قواعد Firestore", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            Text("انسخ النص ده والصقه في Firestore → Rules. خطوة مرة واحدة.", color = C.Mut, fontSize = 13.sp,
                modifier = Modifier.padding(top = 4.dp))
            androidx.compose.foundation.layout.Box(
                Modifier.fillMaxWidth().padding(top = 10.dp).heightIn(max = 380.dp)
                    .clip(RoundedCornerShape(12.dp)).background(C.Card).border(1.dp, C.Bd, RoundedCornerShape(12.dp))
                    .padding(10.dp).verticalScroll(rememberScrollState()).horizontalScroll(rememberScrollState())
            ) {
                Text(RULES_TXT, color = C.Tx, fontSize = 11.sp, maxLines = 400)
            }
            Btn("انسخ القواعد", { vm.copyText(RULES_TXT) }, Modifier.fillMaxWidth().padding(top = 12.dp), fontSize = 15.sp)
        }
    }
}
