package com.ahmedeliwa.store.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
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
import androidx.compose.ui.graphics.graphicsLayer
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

/** الإعدادات: دراور بيتزحلق من يمين الشاشة بعرض ٦٠٪، صفوف نص بس على اليمين
    من غير كروت ولا حدود ولا أسهم — نفس صفحة الويب (src/screens/settings.ts):
    الحساب، البيانات والتقارير، المظهر، إعدادات متقدمة، وتسجيل خروج بالأحمر،
    والإصدار آخر حاجة تحت. */
@Composable
fun ToolsHost(vm: StoreViewModel) {
    if (!vm.toolsOpen) return
    val days by vm.days.collectAsStateWithLifecycle()
    val admin = vm.role == "admin"
    androidx.compose.runtime.LaunchedEffect(Unit) { if (vm.role.isBlank()) vm.refreshRole() }
    val widthDp = (androidx.compose.ui.platform.LocalConfiguration.current.screenWidthDp * 0.6f).dp
    Box(Modifier.fillMaxSize()) {
        Box(
            Modifier.fillMaxSize().background(Color(0x73000000)).clickable(
                interactionSource = remember { androidx.compose.foundation.interaction.MutableInteractionSource() },
                indication = null,
            ) { vm.toolsOpen = false }
        )
        Column(
            Modifier.align(Alignment.CenterStart).width(widthDp).fillMaxHeight()
                .clip(RoundedCornerShape(topEnd = 20.dp, bottomEnd = 20.dp))
                .background(C.Card)
                .border(1.dp, C.Bd, RoundedCornerShape(topEnd = 20.dp, bottomEnd = 20.dp))
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 16.dp),
        ) {
            Spacer(Modifier.height(26.dp))
            when (vm.settingsPage) {
                "account" -> {
                    SetHead("الحساب") { vm.settingsPage = "" }
                    Text(
                        vm.myEmail.ifBlank { "بدون إيميل" } +
                            when (vm.role) { "admin" -> " • مسؤول"; "staff" -> " • موظف"; "pending" -> " • موقوف"; else -> "" },
                        color = C.Mut, fontSize = 12.sp, textAlign = TextAlign.Start,
                        modifier = Modifier.fillMaxWidth().padding(bottom = 10.dp),
                    )
                    SetRow("حفظ نسخة احتياطية") { vm.toolsOpen = false; vm.exportBackup() }
                    SetRow("استرجاع من نسخة") { vm.toolsOpen = false; vm.restorePick = true }
                }
                "data" -> {
                    SetHead("البيانات والتقارير") { vm.settingsPage = "" }
                    if (admin) SetRow("التقارير") { vm.toolsOpen = false; vm.reportOpen = true }
                    SetRow("النواقص") { vm.toolsOpen = false; vm.lowOpen = true }
                    SetRow("تصدير CSV") { vm.toolsOpen = false; vm.csvOpen = true }
                    SetRow("جرد المخزون") { vm.toolsOpen = false; vm.counted.clear(); vm.countOpen = true }
                    SetRow("ملصقات باركود") { vm.toolsOpen = false; vm.labelsOpen = true }
                    SetRow("سجل الأيام (${days.count { it.close > 0 }})") { vm.toolsOpen = false; vm.daysOpen = true }
                }
                "theme" -> {
                    SetHead("المظهر") { vm.settingsPage = "" }
                    listOf("dark" to "داكن", "light" to "فاتح", "auto" to "تلقائي").forEach { (k, lb) ->
                        SetRow(lb, on = vm.theme == k) { vm.chooseTheme(k) }
                    }
                }
                "adv" -> {
                    SetHead("إعدادات متقدمة") { vm.settingsPage = "" }
                    SetRow("المستخدمين والصلاحيات") { vm.toolsOpen = false; vm.usersOpen = true }
                }
                else -> {
                    SetRow("الحساب") { vm.settingsPage = "account" }
                    SetRow("البيانات والتقارير") { vm.settingsPage = "data" }
                    SetRow("المظهر") { vm.settingsPage = "theme" }
                    if (admin) SetRow("إعدادات متقدمة", gear = true) { vm.settingsPage = "adv" }
                    SetRow("تسجيل خروج", danger = true) { vm.toolsOpen = false; vm.signOut() }
                    Spacer(Modifier.height(24.dp))
                    Text(
                        "الإصدار ${BuildConfig.VERSION_NAME}", color = C.Mut.copy(alpha = 0.65f),
                        fontSize = 11.sp, textAlign = TextAlign.Center,
                        modifier = Modifier.fillMaxWidth().padding(bottom = 14.dp),
                    )
                }
            }
        }
    }
}

@Composable
private fun SetHead(title: String, back: () -> Unit) {
    Row(Modifier.fillMaxWidth().padding(bottom = 12.dp), verticalAlignment = Alignment.CenterVertically) {
        Box(Modifier.size(30.dp).clickable { back() }, contentAlignment = Alignment.Center) {
            androidx.compose.material3.Icon(
                androidx.compose.ui.res.painterResource(com.ahmedeliwa.store.R.drawable.ic_arrow),
                contentDescription = "رجوع", tint = C.Tx,
                modifier = Modifier.size(18.dp).graphicsLayer(rotationZ = 180f),
            )
        }
        Text(title, color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(start = 6.dp))
    }
}

/** صف نص في الدراور: مفيش كارت ولا إطار ولا سهم */
@Composable
private fun SetRow(text: String, danger: Boolean = false, on: Boolean = false, gear: Boolean = false, onClick: () -> Unit) {
    Row(
        Modifier.fillMaxWidth().clickable { onClick() }.padding(vertical = 19.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        Text(
            text,
            color = if (danger) C.Red else if (on) C.Ac else C.Tx,
            fontSize = 16.sp,
            fontWeight = if (danger || on) FontWeight.Bold else FontWeight.Medium,
            textAlign = TextAlign.Start,
            modifier = Modifier.weight(1f),
        )
        if (gear) {
            androidx.compose.material3.Icon(
                androidx.compose.ui.res.painterResource(com.ahmedeliwa.store.R.drawable.ic_gear),
                contentDescription = null, tint = C.Tx, modifier = Modifier.size(18.dp),
            )
        }
        if (on) Text("✓", color = C.Ac, fontSize = 14.sp, fontWeight = FontWeight.Bold)
    }
}

/** أوامر الكارت: الضغط الطويل بيحدد الكارت ويفتح الأربعة في شيت من تحت */
@Composable
fun CardActionsSheet(vm: StoreViewModel) {
    val id = vm.cardMenu ?: return
    val it = vm.item(id)
    if (it == null) { vm.cardMenu = null; return }
    Sheet(onDismiss = { vm.cardMenu = null }) {
        Column {
            Text(it.name, color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            val under = listOfNotNull(
                it.code.takeIf { c -> c.isNotBlank() }?.let { c -> "كود $c" },
                it.loc.takeIf { l -> l.isNotBlank() }?.let { l -> "القسم $l" },
            ).joinToString(" • ")
            if (under.isNotBlank()) Text(under, color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 2.dp))
            listOf(
                Triple("بيع", com.ahmedeliwa.store.R.drawable.ic_cart, 0),
                Triple("تعديل", com.ahmedeliwa.store.R.drawable.ic_pen, 1),
                Triple("باركود", com.ahmedeliwa.store.R.drawable.ic_bar, 2),
                Triple("كود", com.ahmedeliwa.store.R.drawable.ic_copy, 3),
            ).forEach { (label, icon, k) ->
                Row(
                    Modifier.fillMaxWidth().padding(top = 8.dp).clip(RoundedCornerShape(9.dp))
                        .background(C.Card).border(1.dp, C.Bd, RoundedCornerShape(9.dp))
                        .clickable {
                            vm.cardMenu = null
                            when (k) {
                                0 -> { vm.push(Route.Detail(id)); vm.chooser = id }
                                1 -> { vm.push(Route.Detail(id)); vm.openEditor(id) }
                                2 -> { vm.push(Route.Detail(id)); vm.printLabels(listOf(it)) }
                                else -> vm.copyCode(id)
                            }
                        }
                        .padding(horizontal = 14.dp, vertical = 15.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    androidx.compose.material3.Icon(
                        androidx.compose.ui.res.painterResource(icon), contentDescription = null,
                        tint = C.Tx, modifier = Modifier.size(20.dp),
                    )
                    Text(label, color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.Bold,
                        modifier = Modifier.padding(start = 10.dp))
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
