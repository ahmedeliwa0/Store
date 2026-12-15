package com.ahmedeliwa.store.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** المستخدمين والصلاحيات: who is in the shop's database, their role, and the
    three buttons that change it — the same sheet the web app opens. */
@Composable
fun UsersHost(vm: StoreViewModel) {
    if (!vm.usersOpen) return
    Sheet(onDismiss = { vm.usersOpen = false }, tall = true) {
        Column {
            Text("المستخدمين والصلاحيات", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            Text("الصلاحية بتتقرأ من مستند users/{uid} في القاعدة، مش من الجهاز", color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 4.dp))
            Text(
                "عشان تضيف موظف: خليه يسجّل دخول بحسابه مرة واحدة، وبعدها اسمه يظهر هنا «بانتظار التفعيل» — اضغط «فعّله موظف» وهو يشتغل على طول.",
                color = C.Mut, fontSize = 12.5.sp, lineHeight = 20.sp,
                modifier = Modifier.padding(top = 8.dp).clip(RoundedCornerShape(10.dp)).background(C.Card)
                    .border(1.dp, C.Bd, RoundedCornerShape(10.dp)).padding(9.dp),
            )
            Row(
                Modifier.fillMaxWidth().padding(top = 10.dp).clip(RoundedCornerShape(12.dp)).background(C.Card)
                    .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Column(Modifier.weight(1f)) {
                    Text("معرّفك (uid)", color = C.Mut, fontSize = 12.sp)
                    Text(vm.myUid, color = C.Tx, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                }
                Btn("نسخ", { vm.copyText(vm.myUid) }, kind = 1, fontSize = 13.sp)
            }

            if (vm.usersBusy) {
                Text("جاري التحميل…", color = C.Mut, fontSize = 14.sp, modifier = Modifier.padding(top = 16.dp))
            } else if (vm.usersError.isNotBlank()) {
                Text(vm.usersError, color = C.Red, fontSize = 14.sp, modifier = Modifier.padding(top = 16.dp))
            } else if (vm.users.isEmpty()) {
                Text("مفيش مستخدمين", color = C.Mut, fontSize = 14.sp, modifier = Modifier.padding(top = 16.dp))
            }

            vm.users.forEach { u ->
                val me = u.uid == vm.myUid
                Column(
                    Modifier.fillMaxWidth().padding(top = 10.dp).clip(RoundedCornerShape(12.dp)).background(C.Card)
                        .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(10.dp)
                ) {
                    Text(
                        (u.email.ifBlank { "بدون إيميل" }) + if (me) " (أنت)" else "",
                        color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.SemiBold,
                    )
                    Text(u.uid, color = C.Mut, fontSize = 11.sp, modifier = Modifier.padding(top = 2.dp))
                    Text(vm.roleLabel(u.role), color = C.Tx, fontSize = 12.5.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 2.dp))
                    Row(Modifier.padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        if (!me) {
                            listOf(
                                "staff" to (if (u.role == "pending") "فعّله موظف" else "موظف"),
                                "admin" to "مسؤول",
                                "pending" to "إيقاف",
                            ).forEach { (r, label) ->
                                Chip(label, u.role == r) { vm.setUserRole(u.uid, r) }
                            }
                        }
                    }
                }
            }

            Btn("تحديث", { vm.loadUsers() }, Modifier.fillMaxWidth().padding(top = 14.dp), kind = 1, fontSize = 14.sp)
            Btn("إغلاق", { vm.usersOpen = false }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 14.sp)
        }
    }
}
