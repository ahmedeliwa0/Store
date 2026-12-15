package com.ahmedeliwa.store.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ahmedeliwa.store.data.DayEntity
import com.ahmedeliwa.store.data.Item
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.SaleEntity

private val MONTHS = listOf("يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر")

/** التقارير: the range, the totals, the bars and the two lists the owner reads. */
@Composable
fun ReportsSheet(vm: StoreViewModel) {
    if (!vm.reportOpen) return
    val sales by vm.sales.collectAsStateWithLifecycle()
    val exps by vm.expenses.collectAsStateWithLifecycle()
    val items by vm.items.collectAsStateWithLifecycle()
    var rr by remember { mutableStateOf("month") }
    var repM by remember { mutableStateOf<String?>(null) }

    val now = java.util.Calendar.getInstance()
    val (from, to, label) = when (rr) {
        "today" -> Triple(Period.startOfDay(System.currentTimeMillis()), Long.MAX_VALUE,
            "النهارده ${now.get(java.util.Calendar.DAY_OF_MONTH)}/${now.get(java.util.Calendar.MONTH) + 1}")
        "week" -> Triple(Period.startOfDay(System.currentTimeMillis()) - 6L * 86400000L, Long.MAX_VALUE, "آخر 7 أيام")
        "month" -> {
            val m = repM
            if (m != null) {
                val y = m.substringBefore("-").toInt(); val mo = m.substringAfter("-").toInt()
                Triple(Period.at(y, mo - 1, 1), Period.at(y, mo, 1), "${MONTHS[mo - 1]} $y")
            } else {
                Triple(Period.at(now.get(java.util.Calendar.YEAR), now.get(java.util.Calendar.MONTH), 1), Long.MAX_VALUE,
                    "${MONTHS[now.get(java.util.Calendar.MONTH)]} ${now.get(java.util.Calendar.YEAR)}")
            }
        }
        "year" -> Triple(Period.at(now.get(java.util.Calendar.YEAR), 0, 1), Long.MAX_VALUE, "سنة ${now.get(java.util.Calendar.YEAR)}")
        else -> Triple(0L, Long.MAX_VALUE, "كل الفترات")
    }
    val inR: (Long) -> Boolean = { it in from..to }
    val S = sales.filter { inR(it.ts) }
    val K = S.filter { it.ret == 0L }
    val RT = sales.filter { it.ret > 0 && inR(it.ret) }
    val gross = S.sumOf { it.price }
    val refund = RT.sumOf { it.refund }
    val net = gross - refund
    val disc = K.sumOf { it.list - it.price }
    val ex = exps.filter { inR(it.ts) }.sumOf { it.amount }
    val cogs = K.sumOf { (it.cost ?: 0.0) }
    val profit = net - cogs
    val byItem = LinkedHashMap<String, IntArray>()
    K.forEach { s -> byItem[s.name] = byItem[s.name] ?: IntArray(2); byItem[s.name]!![0] += 1; byItem[s.name]!![1] = (byItem[s.name]!![1] + s.price).toInt() }
    val best = byItem.entries.sortedByDescending { it.value[0] }.take(8)

    Sheet(onDismiss = { vm.reportOpen = false }, tall = true) {
        Column {
            Text("التقارير", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            Row(
                Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 8.dp, bottom = 4.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                listOf("today" to "النهارده", "week" to "آخر 7 أيام", "month" to "بالشهر", "year" to "السنة", "all" to "الكل")
                    .forEach { (k, l) -> Chip(l, rr == k) { rr = k; repM = null } }
            }
            if (rr == "month") {
                Row(Modifier.fillMaxWidth().padding(bottom = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Chip("›", false) {
                        val base = repM ?: "${now.get(java.util.Calendar.YEAR)}-${now.get(java.util.Calendar.MONTH) + 1}"
                        var y = base.substringBefore("-").toInt(); var m = base.substringAfter("-").toInt() - 1
                        if (m < 1) { m = 12; y -= 1 }
                        repM = "$y-$m"
                    }
                    Text(label, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.Bold,
                        modifier = Modifier.weight(1f), textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                    Chip("‹", false) {
                        val base = repM ?: "${now.get(java.util.Calendar.YEAR)}-${now.get(java.util.Calendar.MONTH) + 1}"
                        var y = base.substringBefore("-").toInt(); var m = base.substringAfter("-").toInt() + 1
                        if (m > 12) { m = 1; y += 1 }
                        repM = "$y-$m"
                    }
                    Box(Modifier.width(6.dp))
                    Chip("الشهر الحالي", false) { repM = null }
                }
            } else {
                Text(label, color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(bottom = 8.dp))
            }

            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                StatCard("صافي المبيعات", "${N(net)} ج", Modifier.fillMaxWidth())
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatCard("المصاريف", "${N(ex)} ج", Modifier.weight(1f), color = Color(0xFFE8AE88))
                    StatCard("صافي الربح بعد المصاريف", "${N(profit - ex)} ج", Modifier.weight(1f), big = true)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    StatCard("عدد الأوردرات", "${K.map { okey(it) }.toSet().size}", Modifier.weight(1f))
                    StatCard("عدد القطع", "${K.size}", Modifier.weight(1f))
                }
                Text("خصم ${N(disc)} • مرتجع ${N(refund)}", color = C.Mut, fontSize = 12.sp)
            }

            val buckets = repBuckets(from, to, sales, exps)
            if (buckets.isNotEmpty()) {
                FormLabel("مبيعات ومصاريف")
                val rows = buckets.map { b ->
                    val inB: (Long) -> Boolean = { it >= b.from && it < b.to }
                    Triple(b.label, sales.filter { inB(it.ts) }.sumOf { it.price }, exps.filter { inB(it.ts) }.sumOf { it.amount })
                }
                val mx = maxOf(1.0, rows.maxOfOrNull { maxOf(it.second, it.third) } ?: 1.0)
                Row(
                    Modifier.fillMaxWidth().height(96.dp).padding(top = 10.dp),
                    horizontalArrangement = Arrangement.spacedBy(4.dp),
                    verticalAlignment = Alignment.Bottom,
                ) {
                    rows.forEach { (_, sl, ex2) ->
                        Row(Modifier.weight(1f), verticalAlignment = Alignment.Bottom) {
                            Box(Modifier.weight(1f).height((maxOf(1, Math.round(sl / mx * 84)).toInt()).dp).background(C.Ac))
                            Box(Modifier.weight(1f).height((maxOf(1, Math.round(ex2 / mx * 84)).toInt()).dp).background(C.Amb.copy(alpha = 0.85f)))
                        }
                    }
                }
                Row(Modifier.fillMaxWidth().padding(top = 4.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                    Text(rows.first().first, color = C.Mut, fontSize = 11.sp)
                    Text(rows.last().first, color = C.Mut, fontSize = 11.sp)
                }
                Row(Modifier.padding(top = 2.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("■", color = C.Ac, fontSize = 11.sp)
                    Text("مبيعات", color = C.Mut, fontSize = 11.sp)
                    Text("■", color = C.Amb, fontSize = 11.sp)
                    Text("مصاريف", color = C.Mut, fontSize = 11.sp)
                }

                FormLabel("الفترة")
                Row(Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
                    listOf("الفترة", "قطع", "مبيعات", "مصاريف", "الصافي").forEachIndexed { i, h ->
                        Text(h, color = C.Mut, fontSize = 12.sp, modifier = Modifier.weight(if (i == 0) 1.6f else 1f))
                    }
                }
                rows.forEach { (label, sl, ex2) ->
                    Divider()
                    Row(Modifier.fillMaxWidth().padding(vertical = 5.dp)) {
                        Text(label, color = C.Tx, fontSize = 12.5.sp, modifier = Modifier.weight(1.6f), maxLines = 1)
                        Text("", color = C.Tx, fontSize = 12.5.sp, modifier = Modifier.weight(1f))
                        Text(N(sl), color = C.Tx, fontSize = 12.5.sp, modifier = Modifier.weight(1f))
                        Text(N(ex2), color = C.Amb, fontSize = 12.5.sp, modifier = Modifier.weight(1f))
                        Text(N(sl - ex2), color = if (sl - ex2 >= 0) C.Ok else C.Red, fontSize = 12.5.sp, modifier = Modifier.weight(1f))
                    }
                }
            }

            FormLabel("أكتر حاجة بتتباع (بالعدد)")
            if (best.isEmpty()) {
                Box(Modifier.fillMaxWidth().padding(vertical = 20.dp), contentAlignment = Alignment.Center) {
                    Text("مفيش مبيعات في الفترة", color = C.Mut, fontSize = 14.sp)
                }
            }
            best.forEach { (name, v) ->
                Row(
                    Modifier.fillMaxWidth().border(0.dp, Color.Transparent).padding(vertical = 5.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(name, color = C.Mut, fontSize = 13.sp, modifier = Modifier.weight(1f))
                    Text("${v[0]} قطعة • ${N(v[1].toDouble())} ج", color = C.Tx, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                }
            }

            FormLabel("أبطأ حاجة بتتحرك")
            items.list.sortedBy { byItem[it.name]?.get(0) ?: 0 }.take(8).forEach { it ->
                Row(Modifier.fillMaxWidth().padding(vertical = 5.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(it.name, color = C.Mut, fontSize = 13.sp, modifier = Modifier.weight(1f))
                    Text("${byItem[it.name]?.get(0) ?: 0} قطعة", color = C.Tx, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                }
            }

            Row(Modifier.fillMaxWidth().padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn("تصدير التقرير CSV", { vm.exportReportCsv(rr, from, to) }, Modifier.weight(1f), fontSize = 15.sp)
                Btn("نسخ الملخص", { vm.copyText(vm.reportText(Pair(from, to))) }, Modifier.weight(1f), kind = 1, fontSize = 15.sp)
            }
        }
    }
}

/** تفاصيل الأوردر: the pieces, the money and how it was paid. */
@Composable
@Composable
private fun KvRow(label: String, value: String, top: Int = 4) {
    Row(Modifier.fillMaxWidth().padding(top = top.dp)) {
        Text(label, color = C.Mut, fontSize = 14.sp, modifier = Modifier.weight(1f))
        Text(value, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.Bold)
    }
}

fun SaleDetailSheet(vm: StoreViewModel) {
    val key = vm.saleKey ?: return
    val sales by vm.sales.collectAsStateWithLifecycle()
    val mem = sales.filter { okey(it) == key }.sortedBy { it.ts }
    if (mem.isEmpty()) { vm.saleKey = null; return }
    val nums = vm.orderNumbers(sales, 0L, Long.MAX_VALUE)
    val sum = mem.sumOf { it.price }
    val orig = mem.sumOf { it.list }
    val ref = mem.filter { it.ret > 0 }.sumOf { it.refund }
    val groups = mem.groupBy { listOf(it.name, it.color, it.size, it.ret > 0).joinToString("|") }.values.toList()
    Sheet(onDismiss = { vm.saleKey = null }) {
        Column {
            /* نفس ترتيب الويب (src/screens/sale-detail.ts): كل حاجة في سطر
               لوحدها — العدد، المقاس، اللون، الكود — والكود بيظهر */
            Text("تفاصيل الأوردر ${nums[key] ?: ""}", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            Text(Period.dy(mem.first().ts), color = C.Mut, fontSize = 13.sp)

            fun kv(label: String, value: String, top: Int = 4) = KvRow(label, value, top)

            val first = mem.first()
            kv("طريقة الدفع", when (first.pay) {
                "wallet" -> "محفظة إلكترونية"; "split" -> "مقسّم"; else -> "كاش"
            }, top = 6)
            if (first.cname.isNotBlank()) kv("اسم العميل", first.cname)
            if (first.cphone.isNotBlank()) kv("رقم العميل", first.cphone)

            groups.forEach { units ->
                val u = units.first()
                Column(Modifier.fillMaxWidth().padding(top = 12.dp, bottom = 8.dp)) {
                    Text(u.name, color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(bottom = 4.dp))
                    kv("العدد", "${units.size} " + if (units.size == 1) "قطعة" else if (units.size <= 10) "قطع" else "قطعة", top = 5)
                    if (u.size.isNotBlank()) kv("المقاس", u.size, top = 5)
                    if (u.color.isNotBlank()) kv("اللون", u.color, top = 5)
                    if (u.code.isNotBlank()) kv("الكود", u.code, top = 5)
                    if (groups.size > 1) {
                        val tp = units.sumOf { it.price }
                        kv("السعر", if (units.size > 1) "${N(tp / units.size)} ج × ${units.size} = ${N(tp)} ج" else "${N(tp)} ج", top = 5)
                    }
                    if (u.ret > 0) {
                        Text("مرتجع −${N(units.sumOf { it.refund })} ج • ${Period.dy(u.ret)}",
                            color = C.Red, fontSize = 13.sp, fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(top = 4.dp))
                    }
                    Divider(Modifier.padding(top = 10.dp))
                }
            }

            Column(
                Modifier.fillMaxWidth().padding(top = 12.dp).clip(RoundedCornerShape(14.dp))
                    .background(C.ScBg).border(1.dp, C.ScBd, RoundedCornerShape(14.dp))
                    .padding(horizontal = 14.dp, vertical = 4.dp)
            ) {
                Row(Modifier.fillMaxWidth().padding(vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text("عدد القطع", color = C.Mut, fontSize = 14.sp, modifier = Modifier.weight(1f))
                    Text("${mem.size}", color = C.ScTx, fontSize = 20.sp, fontWeight = FontWeight.Bold)
                }
                Divider()
                Row(Modifier.fillMaxWidth().padding(vertical = 9.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text("إجمالي الدفع", color = C.ScTx, fontSize = 14.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                    Text("${N(sum)} ج", color = C.Ac, fontSize = 24.sp, fontWeight = FontWeight.Bold)
                }
                if (orig > sum) {
                    Row(Modifier.fillMaxWidth().padding(bottom = 9.dp), verticalAlignment = Alignment.CenterVertically) {
                        Text("الخصم", color = C.Mut, fontSize = 12.sp, modifier = Modifier.weight(1f))
                        Text("${N(orig - sum)} ج", color = C.Amb, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
            if (ref > 0) {
                Row(Modifier.fillMaxWidth().padding(top = 10.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text("المرتجع (${mem.count { it.ret > 0 }} قطعة)", color = C.Mut, fontSize = 14.sp, modifier = Modifier.weight(1f))
                    Text("${N(ref)} ج", color = C.Red, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                }
            }
            Btn("رجوع", { vm.saleKey = null }, Modifier.fillMaxWidth().padding(top = 14.dp), kind = 1, fontSize = 16.sp)
        }
    }
}

/** سجل الأيام: the days the shop closed, and the shifts inside each one. */
@Composable
fun DaysSheet(vm: StoreViewModel) {
    if (!vm.daysOpen) return
    val days by vm.days.collectAsStateWithLifecycle()
    val closed = days.filter { it.close > 0 }.sortedByDescending { it.open }
    Sheet(onDismiss = { vm.daysOpen = false }) {
        Column {
            Text("سجل الأيام", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            if (closed.isEmpty()) {
                Box(Modifier.fillMaxWidth().padding(top = 30.dp), contentAlignment = Alignment.Center) {
                    Text("مفيش أيام مسجلة لسه", color = C.Mut, fontSize = 14.sp)
                }
            }
            closed.forEach { d ->
                Column(
                    Modifier.fillMaxWidth().padding(top = 8.dp).clip(RoundedCornerShape(12.dp)).background(C.Card)
                        .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 10.dp)
                ) {
                    Text(Period.fd(d.open) + " • " + Period.hm(d.open) + " ← " + Period.hm(d.close),
                        color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                    Text("${d.orders} أوردر • ${d.pieces} قطعة • مبيعات ${N(d.sum)} • مرتجع ${N(d.rtn)}", color = C.Mut, fontSize = 13.sp)
                    Text("الصافي ${N(d.net)} ج", color = C.Ac, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                    if (d.wallet > 0) Text("كاش ${N(d.cash)} ج • محافظ ${N(d.wallet)} ج", color = C.Mut, fontSize = 13.sp)
                    if (d.closeCash != null) {
                        Text("الفعلي في الدرج ${N(d.closeCash)} • الفرق ${N(d.closeCash - (d.openCash + d.net))} ج",
                            color = C.Mut, fontSize = 13.sp)
                    }
                }
            }
            if (closed.isNotEmpty() && vm.role == "admin") {
                Btn("مسح سجل الأيام", {
                    vm.confirm = StoreViewModel.Confirm(
                        "تمسح سجل الأيام المقفولة كله؟ مش هينفع ترجعه. (اليوم المفتوح لو فيه مش هيتمسح)",
                        "أيوه، امسح",
                    ) { vm.clearClosedDays() }
                }, Modifier.fillMaxWidth().padding(top = 14.dp), kind = 2, fontSize = 15.sp)
            }
        }
    }
}

/** One column of the report: a day, or a month when the range is long. */
class RepBucket(val from: Long, val to: Long, val label: String)

/** The bars and the table group the range by day, or by month when it is long. */
fun repBuckets(from: Long, to: Long, sales: List<SaleEntity>, exps: List<com.ahmedeliwa.store.data.ExpenseEntity>): List<RepBucket> {
    val now = System.currentTimeMillis()
    val endMs = if (to == Long.MAX_VALUE) now else to - 1
    var startMs = from
    if (startMs == 0L) {
        val all = sales.map { it.ts } + exps.map { it.ts }
        startMs = all.minOrNull() ?: now
    }
    val out = ArrayList<RepBucket>()
    if (endMs - startMs <= 92L * 86400000L) {
        var d = Period.startOfDay(startMs)
        while (d <= endMs) {
            val c = java.util.Calendar.getInstance()
            c.timeInMillis = d
            val day = c.get(java.util.Calendar.DAY_OF_MONTH)
            val mon = c.get(java.util.Calendar.MONTH) + 1
            c.add(java.util.Calendar.DAY_OF_MONTH, 1)
            out.add(RepBucket(d, c.timeInMillis, "$day/$mon"))
            d = c.timeInMillis
        }
        return out.takeLast(26)
    }
    val c = java.util.Calendar.getInstance()
    c.timeInMillis = startMs
    c.set(java.util.Calendar.DAY_OF_MONTH, 1)
    c.set(java.util.Calendar.HOUR_OF_DAY, 0)
    c.set(java.util.Calendar.MINUTE, 0)
    c.set(java.util.Calendar.SECOND, 0)
    c.set(java.util.Calendar.MILLISECOND, 0)
    var d = c.timeInMillis
    while (d <= endMs) {
        val n = java.util.Calendar.getInstance()
        n.timeInMillis = d
        n.add(java.util.Calendar.MONTH, 1)
        val m = java.util.Calendar.getInstance()
        m.timeInMillis = d
        out.add(RepBucket(d, n.timeInMillis, "${MONTHS[m.get(java.util.Calendar.MONTH)]} ${String.format("%02d", m.get(java.util.Calendar.YEAR) % 100)}"))
        d = n.timeInMillis
    }
    return out.takeLast(26)
}
