package com.ahmedeliwa.store.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.compose.ui.window.Dialog
import com.ahmedeliwa.store.data.Item
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.SaleEntity
import com.ahmedeliwa.store.data.OrdLine
import com.ahmedeliwa.store.data.lpOf
import com.ahmedeliwa.store.data.rowLabel

/** The order the shop is ringing up: the lines, the price of each, the discount,
    how it was paid, and the save that turns it into sales. */
@Composable
fun OrderScreen(vm: StoreViewModel) {
    val c = vm.orderCalc()
    Column(Modifier.fillMaxSize().background(C.Bg).navigationBarsPadding()) {
        BackBar { vm.pop() }
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
            Text("أوردر جديد", color = C.Tx, fontSize = 16.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 4.dp))
            if (c.lines.isEmpty()) {
                Text("لسه مفيش قطع في الأوردر", color = C.Mut, fontSize = 14.sp, modifier = Modifier.padding(vertical = 20.dp))
            }
            c.lines.forEachIndexed { k, pair ->
                LineCard(vm, k, pair.first, pair.second)
            }
            Row(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn("+ إضافة قطعة", { vm.pop() }, Modifier.weight(1f), kind = 1, fontSize = 13.sp)
                if (c.lines.isNotEmpty()) Btn("تفريغ", { vm.clearOrder() }, Modifier.width(90.dp), kind = 2, fontSize = 13.sp)
            }

            Divider(Modifier.padding(top = 14.dp))
            Row(Modifier.fillMaxWidth().padding(top = 10.dp)) {
                Column(Modifier.weight(1f)) {
                    Text("الأصلي", color = C.Mut, fontSize = 12.sp)
                    Text("${N(c.orig)} ج", color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                }
                Column(Modifier.weight(1f)) {
                    Text("الخصم", color = C.Mut, fontSize = 12.sp)
                    Text("${N(c.orig - c.total)} ج", color = C.Amb, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                }
                Column(Modifier.weight(1f)) {
                    Text("الإجمالي", color = C.Mut, fontSize = 12.sp)
                    Text("${N(c.total)} ج", color = C.Ac, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                }
            }

            SectionLabel("طريقة الدفع")
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf("cash" to "كاش", "wallet" to "محفظة", "split" to "مقسّم").forEach { (k, label) ->
                    Chip(label, vm.ordPay == k) { vm.ordPay = k }
                }
            }
            if (vm.ordPay == "split") {
                Field("المبلغ على المحفظة", vm.ordWalletText, { vm.ordWalletText = it }, Modifier.fillMaxWidth().padding(top = 8.dp), keyboard = KeyboardType.Decimal)
            }

            SectionLabel("العميل (اختياري)")
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Field("الاسم", vm.custName, { vm.custName = it }, Modifier.weight(1f))
                Field("التليفون", vm.custPhone, { vm.custPhone = it }, Modifier.weight(1f), keyboard = KeyboardType.Phone)
            }
            Box(Modifier.padding(bottom = 20.dp))
        }
        Column(Modifier.padding(horizontal = 16.dp, vertical = 10.dp)) {
            Btn("حفظ الأوردر • ${N(c.total)} ج", { vm.saveOrder() }, Modifier.fillMaxWidth())
        }
    }
}

@Composable
private fun LineCard(vm: StoreViewModel, k: Int, l: OrdLine, it: Item) {
    val row = it.sizes.getOrNull(l.i)
    val orig = lpOf(it, l)
    val typed = l.p.trim().toDoubleOrNull()
    val lineTotal = (typed ?: orig) * l.n
    Column(
        Modifier.fillMaxWidth().padding(top = 8.dp).clip(RoundedCornerShape(12.dp)).background(C.Card)
            .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(10.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text(it.name, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.SemiBold, maxLines = 1, modifier = Modifier.weight(1f))
            Box(
                Modifier.size(26.dp).clip(RoundedCornerShape(8.dp)).background(C.Bg)
                    .border(1.dp, C.Red, RoundedCornerShape(8.dp)).clickable { vm.removeLine(k) },
                contentAlignment = Alignment.Center,
            ) { Text("×", color = C.Red, fontSize = 13.sp, fontWeight = FontWeight.Bold) }
        }
        Text(
            listOfNotNull(row?.let { rowLabel(it) }, l.c.takeIf { c -> c.isNotBlank() }, it.code.takeIf { c -> c.isNotBlank() }?.let { "كود $it" })
                .joinToString(" • "),
            color = C.Mut, fontSize = 12.sp, modifier = Modifier.padding(top = 2.dp),
        )
        Row(Modifier.fillMaxWidth().padding(top = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            Box(
                Modifier.size(32.dp).clip(RoundedCornerShape(9.dp)).background(C.Bg).border(1.dp, C.Bd, RoundedCornerShape(9.dp))
                    .clickable { vm.bumpLine(k, -1) }, contentAlignment = Alignment.Center,
            ) { Text("−", color = C.Tx, fontSize = 16.sp, fontWeight = FontWeight.Bold) }
            Text("${l.n}", color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.Bold)
            Box(
                Modifier.size(32.dp).clip(RoundedCornerShape(9.dp)).background(C.Bg).border(1.dp, C.Bd, RoundedCornerShape(9.dp))
                    .clickable { vm.bumpLine(k, 1) }, contentAlignment = Alignment.Center,
            ) { Text("+", color = C.Tx, fontSize = 16.sp, fontWeight = FontWeight.Bold) }
            Field("", l.p, { vm.setLinePrice(k, it) }, Modifier.weight(1f), placeholder = "${N(orig)}", keyboard = KeyboardType.Decimal)
            Text("${N(lineTotal)} ج", color = C.Ac, fontSize = 14.sp, fontWeight = FontWeight.Bold)
        }
    }
}

/** Which size and colour: the shop taps one of each, then adds it to the order. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ChooserHost(vm: StoreViewModel) {
    val id = vm.chooser ?: return
    val it = vm.item(id) ?: run { vm.chooser = null; return }
    val colors = it.colors
    var si by remember(id) { mutableStateOf(it.sizes.indexOfFirst { r -> r.q > 0 }) }
    var ci by remember(id) { mutableStateOf(colors.firstOrNull { c -> avail(it, si, c) > 0 } ?: colors.firstOrNull() ?: "") }
    Sheet(onDismiss = { vm.chooser = null }) {
        Column(
            Modifier.clip(RoundedCornerShape(18.dp)).background(C.Bg).border(1.dp, C.Bd, RoundedCornerShape(18.dp))
                .padding(18.dp)
        ) {
            Text(it.name, color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            Text("${N(it.price)} ج", color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 2.dp))
            SectionLabel("اختار المقاس أو العمر")
            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                it.sizes.forEachIndexed { i, r ->
                    if (r.q > 0) {
                        Chip("${rowLabel(r)} (${r.q})", si == i) { si = i }
                    }
                }
            }
            if (colors.size > 1) {
                SectionLabel("اختار اللون")
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    colors.forEach { c ->
                        val n = avail(it, si, c)
                        Chip("$c ($n)", ci == c, color = if (n < 1) C.Mut.copy(alpha = 0.5f) else null) {
                            if (n > 0) ci = c
                        }
                    }
                }
            }
            Btn("إضافة للأوردر", { vm.addLine(it.id, si, ci) }, Modifier.fillMaxWidth().padding(top = 14.dp))
            Btn("رجوع", { vm.chooser = null }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 14.sp)
        }
    }
}

private fun avail(it: Item, si: Int, c: String): Int {
    val r = it.sizes.getOrNull(si) ?: return 0
    return if (r.cq.isEmpty()) r.q else r.cq.firstOrNull { it.c == c }?.q ?: 0
}

/** No day is open, so there is nowhere to put a sale yet. */
@Composable
fun DayHost(vm: StoreViewModel) {
    if (!vm.dayAsk) return
    var cash by remember { mutableStateOf("") }
    Sheet(onDismiss = { vm.dayAsk = false }) {
        Column {
            Text("بداية اليوم", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            FormLabel("الفلوس اللي في الدرج دلوقتي")
            AmountField(cash, { cash = it })
            Btn("ابدأ اليوم", { vm.startDay(cash) }, Modifier.fillMaxWidth().padding(top = 14.dp))
        }
    }
}

/** Closing the day: the numbers as they stand, the cash actually counted in the
    drawer, and the difference — the same plate of numbers the web sheet shows. */
@Composable
fun DayEndHost(vm: StoreViewModel) {
    if (!vm.dayEndOpen) return
    val openDay by vm.openDay.collectAsStateWithLifecycle()
    val n = vm.dayNumbers()
    var counted by remember { mutableStateOf("") }
    Sheet(onDismiss = { vm.dayEndOpen = false }, tall = true) {
        Column {
            Text("نهاية اليوم", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            Text("من ${openDay?.let { Period.dy(it.open) } ?: ""} لحد دلوقتي", color = C.Mut, fontSize = 13.sp)
            Column(Modifier.padding(top = 10.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatCard("عدد الأوردرات", "${n.orders}", Modifier.weight(1f))
                    StatCard("عدد القطع", "${n.pieces}", Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatCard("إجمالي المبيعات", "${N(n.sum)} ج", Modifier.weight(1f))
                    StatCard("المرتجعات", "${N(n.rtn)} ج", Modifier.weight(1f), color = C.Red)
                }
                StatCard("الصافي", "${N(n.net)} ج", Modifier.fillMaxWidth(), big = true)
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatCard("كاش", "${N(n.cash)} ج", Modifier.weight(1f))
                    StatCard("محافظ إلكترونية", "${N(n.wallet)} ج", Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatCard("الخصم", "${N(n.disc)} ج", Modifier.weight(1f))
                    StatCard("رصيد البداية", "${N(n.openCash)} ج", Modifier.weight(1f))
                }
            }
            Text("المتوقع في الدرج (كاش فقط): ${N(n.openCash + n.cash)} ج", color = C.Mut, fontSize = 13.sp,
                modifier = Modifier.padding(top = 8.dp))
            FormLabel("الموجود فعليا في الدرج")
            AmountField(counted, { counted = it })
            val c = counted.trim().toDoubleOrNull()
            if (c != null) {
                Text("الفرق: ${N(c - (n.openCash + n.cash))} ج", color = C.Tx, fontSize = 13.sp,
                    fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 6.dp))
            }
            Btn("نسخ تقرير اليوم", { vm.copyText(vm.dayReportText(counted)) }, Modifier.fillMaxWidth().padding(top = 14.dp), kind = 1)
            Btn("إقفال اليوم", {
                vm.confirm = StoreViewModel.Confirm("تقفل اليوم؟ هيتحفظ ملخصه في سجل الأيام.", "أيوه، اقفله") {
                    vm.closeDay(counted)
                }
            }, Modifier.fillMaxWidth().padding(top = 10.dp), kind = 2)
        }
    }
}

/** Taking an order back: which units came back and how much went to the
    customer. The pieces go back into the stock and the cloud keeps their
    pictures. */
@Composable
fun ReturnHost(vm: StoreViewModel) {
    val oid = vm.retOpen ?: return
    val all = vm.orderLines(oid).filter { it.ret == 0L }
    val lines = all.groupBy { listOf(it.name, it.size, it.color, it.price).joinToString("|") }
    var qty by remember(oid) { mutableStateOf<Map<String, String>>(emptyMap()) }
    val num = vm.orderNumbers(vm.sales.value, 0L, Long.MAX_VALUE)[oid] ?: 0
    fun q(key: String): Int = qty[key]?.trim()?.toIntOrNull() ?: 0
    val total = lines.entries.sumOf { (k, units) -> minOf(q(k), units.size) * units.first().price }
    Sheet(onDismiss = { vm.retOpen = null }) {
        Column {
            Text("مرتجع أوردر $num", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            if (lines.isEmpty()) {
                Text("الأوردر ده كله اترجع", color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 10.dp))
            }
            lines.forEach { (key, units) ->
                val u = units.first()
                Column(
                    Modifier.fillMaxWidth().padding(top = 8.dp).clip(RoundedCornerShape(12.dp)).background(C.Card)
                        .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(8.dp)
                ) {
                    Text(u.name, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                    Text(
                        listOfNotNull(
                            "مقاس ${u.size}".takeIf { u.size.isNotBlank() },
                            u.color.takeIf { c -> c.isNotBlank() },
                            "متاح للمرتجع ${units.size}",
                        ).joinToString(" • "),
                        color = C.Mut, fontSize = 13.sp,
                    )
                    Row(Modifier.fillMaxWidth().padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text("العدد", color = C.Mut, fontSize = 13.sp)
                        AmountField(
                            qty[key] ?: "", { v ->
                                qty = qty + (key to v)
                            }, Modifier.width(64.dp).padding(start = 8.dp),
                        )
                        Text("المبلغ", color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(start = 10.dp))
                        Text(
                            N(minOf(q(key), units.size) * u.price) + " ج",
                            color = C.Tx, fontSize = 13.sp, fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(start = 6.dp),
                        )
                    }
                }
            }
            Text("إجمالي المرتجع: ${N(total)} ج", color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.Bold,
                modifier = Modifier.padding(top = 10.dp))
            Btn("تأكيد المرتجع", {
                val picked = ArrayList<SaleEntity>()
                lines.forEach { (key, units) ->
                    val n = minOf(q(key), units.size)
                    repeat(n) { picked.add(units[it]) }
                }
                vm.saveReturn(picked, total.toString())
            }, Modifier.fillMaxWidth().padding(top = 12.dp), enabled = total > 0)
            Btn("رجوع", { vm.retOpen = null }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 14.sp)
        }
    }
}

/** One expense: what it cost, what it was, and which kind. */
@Composable
fun ExpenseHost(vm: StoreViewModel) {
    if (!vm.expenseOpen) return
    var amount by remember { mutableStateOf("") }
    var title by remember { mutableStateOf("") }
    var cat by remember { mutableStateOf("بضاعة") }
    Sheet(onDismiss = { vm.expenseOpen = false }) {
        Column {
            Text("مصروف جديد", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            Field("المبلغ (ج)", amount, { amount = it }, Modifier.fillMaxWidth().padding(top = 12.dp), keyboard = KeyboardType.Decimal)
            Field("على إيه", title, { title = it }, Modifier.fillMaxWidth().padding(top = 8.dp))
            SectionLabel("النوع")
            Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                listOf("بضاعة", "نقل", "كهربا", "أخرى").forEach { c ->
                    Chip(c, cat == c) { cat = c }
                }
            }
            Btn("حفظ المصروف", { vm.addExpense(amount, title, cat) }, Modifier.fillMaxWidth().padding(top = 14.dp))
            Btn("رجوع", { vm.expenseOpen = false }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 14.sp)
        }
    }
}
