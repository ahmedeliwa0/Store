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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextDecoration
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ahmedeliwa.store.BuildConfig
import com.ahmedeliwa.store.data.N

/** The small label the web app puts over each block of the tools sheet. */
@Composable
fun FormLabel(text: String) {
    Text(text, color = C.Mut, fontSize = 13.sp, fontWeight = FontWeight.Normal,
        modifier = Modifier.padding(top = 10.dp, bottom = 4.dp))
}

/** The day bar: the open day with its takings, or the button that starts one. */
@Composable
fun DayBar(vm: StoreViewModel, flush: Boolean = false) {
    val d by vm.openDay.collectAsStateWithLifecycle()
    val day = d
    if (day != null) {
        Row(
            Modifier.fillMaxWidth().then(if (flush) Modifier else Modifier.padding(bottom = 10.dp))
                .clip(RoundedCornerShape(14.dp)).background(C.Card)
                .border(1.dp, C.Bd, RoundedCornerShape(14.dp)).padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Column(Modifier.weight(1f)) {
                Text("اليوم مفتوح", color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                Text(
                    "من ${Period.dy(day.open)}" + if (day.openCash > 0) " • رصيد البداية ${N(day.openCash)} ج" else "",
                    color = C.Mut, fontSize = 13.sp,
                )
            }
            Btn("نهاية اليوم", { vm.dayEndOpen = true }, kind = 2, fontSize = 13.sp)
        }
    } else {
        Row(
            Modifier.fillMaxWidth().then(if (flush) Modifier else Modifier.padding(bottom = 10.dp))
                .clip(RoundedCornerShape(14.dp)).background(C.Card)
                .border(1.dp, C.Bd, RoundedCornerShape(14.dp)).padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            Text("مفيش يوم مفتوح", color = C.Mut, fontSize = 13.sp, modifier = Modifier.weight(1f))
            Btn("بداية اليوم", { vm.dayAsk = true }, fontSize = 13.sp)
        }
    }
}

/** أدوات: one place for the day, the reports and files, the theme, the days
    log, the backup and the sign-out — the same blocks the web sheet has. */
@Composable
fun ToolsHost(vm: StoreViewModel) {
    if (!vm.toolsOpen) return
    val days by vm.days.collectAsStateWithLifecycle()
    /* an install that never managed to read the role shows the owner's tools
       anyway once the sheet is opened and the read goes through */
    androidx.compose.runtime.LaunchedEffect(Unit) { if (vm.role.isBlank()) vm.refreshRole() }
    val admin = vm.role == "admin"
    Sheet(onDismiss = { vm.toolsOpen = false }) {
        Column {
            Text("أدوات", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            FormLabel("اليوم")
            DayBar(vm, flush = true)
            FormLabel("التقارير والملفات")
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    if (admin) {
                        ToolsBtn("📊 التقارير", Modifier.weight(1f)) { vm.toolsOpen = false; vm.reportOpen = true }
                    }
                    ToolsBtn("⚠️ النواقص", Modifier.weight(1f)) { vm.toolsOpen = false; vm.lowOpen = true }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    ToolsBtn("📄 تصدير CSV", Modifier.weight(1f)) { vm.toolsOpen = false; vm.csvOpen = true }
                    ToolsBtn("🧮 جرد المخزون", Modifier.weight(1f)) {
                        vm.toolsOpen = false; vm.counted.clear(); vm.countOpen = true
                    }
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    ToolsBtn("🏷️ ملصقات باركود", Modifier.weight(1f)) { vm.toolsOpen = false; vm.labelsOpen = true }
                    Box(Modifier.weight(1f))
                }
            }
            FormLabel("المظهر")
            Row(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf(
                    Triple("dark", com.ahmedeliwa.store.R.drawable.ic_moon, "داكن"),
                    Triple("light", com.ahmedeliwa.store.R.drawable.ic_sun, "فاتح"),
                    Triple("auto", com.ahmedeliwa.store.R.drawable.ic_auto, "تلقائي"),
                ).forEach { (k, icon, label) ->
                    val on = vm.theme == k
                    Row(
                        Modifier.weight(1f).clip(RoundedCornerShape(20.dp))
                            .background(if (on) C.Ac2 else C.Card)
                            .border(1.dp, if (on) C.Ac else C.Bd, RoundedCornerShape(20.dp))
                            .clickable { vm.chooseTheme(k) }
                            .padding(horizontal = 12.dp, vertical = 12.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                    ) {
                        androidx.compose.material3.Icon(
                            androidx.compose.ui.res.painterResource(icon), contentDescription = null,
                            tint = if (on) C.Ac else C.Tx, modifier = Modifier.size(17.dp),
                        )
                        Text(label, color = if (on) C.Ac else C.Tx, fontSize = 16.sp,
                            fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(start = 6.dp), maxLines = 1)
                    }
                }
            }
            ToolsBtn("سجل الأيام (${days.count { it.close > 0 }})", Modifier.fillMaxWidth().padding(top = 12.dp)) {
                vm.toolsOpen = false; vm.daysOpen = true
            }
            if (admin) {
                ToolsBtn("حفظ نسخة احتياطية", Modifier.fillMaxWidth().padding(top = 10.dp)) {
                    vm.toolsOpen = false; vm.exportBackup()
                }
                ToolsBtn("استرجاع من نسخة", Modifier.fillMaxWidth().padding(top = 10.dp)) {
                    vm.toolsOpen = false; vm.restorePick = true
                }
            }
            ToolsBtn("تسجيل خروج", Modifier.fillMaxWidth().padding(top = 10.dp)) {
                vm.toolsOpen = false; vm.signOut()
            }
            /* the web's footer: the account and its role, then the version,
               both centred, the version a touch smaller and dimmer */
            Text(
                vm.myEmail.ifBlank { "بدون إيميل" } +
                    when (vm.role) { "admin" -> " • مسؤول"; "staff" -> " • موظف"; "pending" -> " • موقوف"; else -> "" },
                color = C.Mut, fontSize = 12.sp, textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth().padding(top = 12.dp),
            )
            Text("الإصدار ${BuildConfig.VERSION_NAME}", color = C.Mut.copy(alpha = 0.65f), fontSize = 11.5.sp,
                textAlign = TextAlign.Center, modifier = Modifier.fillMaxWidth().padding(top = 6.dp))
            if (admin) {
                Box(Modifier.fillMaxWidth().padding(top = 14.dp).border(width = 0.dp, color = Color.Transparent)) {
                    Column {
                        Divider()
                        Box(Modifier.fillMaxWidth().padding(top = 10.dp), contentAlignment = Alignment.Center) {
                            Text("إعدادات متقدمة", color = C.Mut, fontSize = 12.sp,
                                textDecoration = TextDecoration.Underline,
                                modifier = Modifier.clickable { vm.toolsOpen = false; vm.advOpen = true }.padding(8.dp))
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun ToolsBtn(text: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Box(
        modifier.clip(RoundedCornerShape(9.dp)).background(C.Card)
            .border(1.dp, C.Bd, RoundedCornerShape(9.dp)).clickable { onClick() }
            .padding(horizontal = 14.dp, vertical = 14.dp),
        contentAlignment = Alignment.Center,
    ) { Text(text, color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.Bold, maxLines = 1) }
}

/** مصروف جديد / تعديل مصروف */
@Composable
fun ExpenseSheet(vm: StoreViewModel) {
    if (!vm.expOpen) return
    val cats = listOf("مواصلات", "نظافة", "تغليف", "أخرى")
    var cat by remember(vm.expEditId) { mutableStateOf(vm.expCat) }
    Sheet(onDismiss = { vm.expOpen = false }) {
        Column {
            Text(if (vm.expEditId != null) "تعديل مصروف" else "مصروف جديد", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            FormLabel("المبلغ (ج)")
            AmountField(vm.expAmount, { vm.expAmount = it })
            FormLabel("النوع")
            Row(Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                cats.forEach { c ->
                    Chip(c, cat == c) { cat = if (cat == c) "" else c; vm.expCat = cat }
                }
            }
            FormLabel("بيان")
            AmountField(vm.expTitle, { vm.expTitle = it }, number = false)
            Btn(if (vm.expEditId != null) "حفظ التعديل" else "حفظ المصروف", { vm.expCat = cat; vm.saveExpense() },
                Modifier.fillMaxWidth().padding(top = 14.dp), fontSize = 16.sp)
            if (vm.expEditId != null) {
                Btn("حذف المصروف", {
                    vm.confirm = StoreViewModel.Confirm("تحذف المصروف ده؟", "أيوه، احذف") { vm.deleteExpense() }
                }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 2, fontSize = 16.sp)
            }
        }
    }
}

/** A plain number/text box the sheets use, with the web's look. */
@Composable
fun AmountField(value: String, onChange: (String) -> Unit, modifier: Modifier = Modifier,
                number: Boolean = true, placeholder: String = "") {
    BasicTextField(
        value = value,
        onValueChange = onChange,
        singleLine = true,
        textStyle = TextStyle(color = C.Tx, fontSize = 16.sp),
        cursorBrush = SolidColor(C.Ac),
        keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(
            keyboardType = if (number) KeyboardType.Decimal else KeyboardType.Text
        ),
        modifier = modifier.fillMaxWidth().clip(RoundedCornerShape(9.dp)).background(C.Card)
            .border(1.dp, C.Bd, RoundedCornerShape(9.dp)).padding(horizontal = 10.dp, vertical = 6.dp),
        decorationBox = { inner ->
            Box {
                if (value.isEmpty() && placeholder.isNotEmpty()) Text(placeholder, color = C.Mut.copy(alpha = 0.7f), fontSize = 14.sp)
                inner()
            }
        },
    )
}

/** تعديل المخزون: the two modes the web menu offers. */
@Composable
fun StockEditSheet(vm: StoreViewModel) {
    if (!vm.stockEditOpen) return
    Sheet(onDismiss = { vm.stockEditOpen = false }) {
        Column {
            Text("تعديل المخزون", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            Btn("حذف قطع", {
                vm.stockEditOpen = false
                vm.stockSel.clear()
                vm.stockSelMode = true
            }, Modifier.fillMaxWidth().padding(top = 14.dp), kind = 2, fontSize = 16.sp)
            Btn("إغلاق", { vm.stockEditOpen = false }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 16.sp)
        }
    }
}
