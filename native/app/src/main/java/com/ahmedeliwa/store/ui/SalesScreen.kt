package com.ahmedeliwa.store.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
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
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ahmedeliwa.store.data.N
import java.util.Calendar

/** The shop's numbers: what was sold, what came back, what was spent, and the
    orders behind the numbers. */
@Composable
fun SalesScreen(vm: StoreViewModel) {
    val sales by vm.sales.collectAsStateWithLifecycle()
    val expenses by vm.expenses.collectAsStateWithLifecycle()
    var range by remember { mutableStateOf("today") }
    val (from, to) = rangeOf(range)

    val inRange = sales.filter { (it.ts in from..to) || (it.ret in from..to && it.ret > 0) }
    val sold = inRange.filter { it.ret == 0L }
    val returned = sales.filter { it.ret in from..to && it.ret > 0 }
    val spent = expenses.filter { it.ts in from..to }
    val sum = sold.sumOf { it.price }
    val rtn = returned.sumOf { it.refund }
    val exp = spent.sumOf { it.amount }
    val disc = sold.sumOf { it.list - it.price }
    val wallet = sold.sumOf { it.wal ?: 0.0 }
    val cash = sum - wallet

    val day by vm.openDay.collectAsStateWithLifecycle()

    Column(Modifier.fillMaxSize().verticalScroll(rememberScrollState()).padding(horizontal = 14.dp)) {
        Row(
            Modifier.fillMaxWidth().padding(top = 8.dp).clip(RoundedCornerShape(12.dp)).background(C.Card)
                .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(horizontal = 12.dp, vertical = 10.dp),
            verticalAlignment = Alignment.CenterVertically,
        ) {
            Text(
                day?.let { "اليوم مفتوح من ${timeOf(it.open)}" } ?: "مفيش يوم مفتوح",
                color = if (day == null) C.Amb else C.Ok, fontSize = 13.sp, fontWeight = FontWeight.SemiBold,
                modifier = Modifier.weight(1f),
            )
            Btn(
                if (day == null) "بداية اليوم" else "اقفل اليوم",
                { if (day == null) vm.dayAsk = true else vm.dayEndOpen = true },
                kind = 1, fontSize = 13.sp,
            )
        }
        Row(
            Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(vertical = 10.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            listOf("today" to "النهارده", "week" to "الأسبوع ده", "month" to "الشهر ده", "year" to "السنة دي", "all" to "الكل")
                .forEach { (k, label) -> Chip(label, range == k) { range = k } }
        }

        /* the web app's own grid of boxes: the hero total, then two per row,
           then the money box across the width */
        Column(Modifier.fillMaxWidth().padding(top = 6.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            ScBox("إجمالي المبيعات", "${N(sum)} ج", hero = true, note = "خصم ${N(disc)} ج")
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                ScBox("الصافي بعد المصاريف", "${N(sum - rtn - exp)} ج", Modifier.weight(1f))
                ScBox("إجمالي المرتجعات", "${N(rtn)} ج", Modifier.weight(1f), valueColor = Color(0xFFE9A6B3))
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                ScBox("عدد القطع", "${sold.size}", Modifier.weight(1f))
                ScBox("المصاريف", "${N(exp)} ج", Modifier.weight(1f), valueColor = Color(0xFFE5A17A))
            }
            ScBox(
                "الفلوس بعد المرتجعات", "${N(sum - rtn)} ج", wide = true,
                extra = listOf("كاش" to "${N(cash)} ج", "محافظ" to "${N(wallet)} ج"),
            )
        }

        /* the profit, the same numbers and the same boxes as the web's tab:
           what each sold piece made over its purchase price, minus the shop's
           expenses, with the fixed ones kept apart */
        var profit = 0.0
        var soldBase = 0.0
        var noCost = 0
        inRange.forEach { r ->
            val c = r.cost
            if (c == null) {
                if (r.ret == 0L) noCost++
            } else if (r.ret > 0) {
                profit += r.price - r.refund
            } else {
                profit += r.price - c
                soldBase += r.price
            }
        }
        val fixedCats = listOf("إيجار", "كهرباء ومياه", "مرتبات", "إنترنت وتليفون")
        val fixed = spent.filter { it.cat in fixedCats }.sumOf { it.amount }
        val allExp = spent.sumOf { it.amount }

        Column(Modifier.fillMaxWidth().padding(top = 8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            ScBox(
                "الربح الإجمالي (بيع − شراء)", "${N(profit)} ج", hero = true,
                note = if (soldBase > 0) "النسبة ${Math.round(profit / soldBase * 100)}%" else "النسبة —",
            )
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                ScBox("مصاريف عادية", "${N(allExp - fixed)} ج", Modifier.weight(1f))
                ScBox("مصاريف ثابتة", "${N(fixed)} ج", Modifier.weight(1f))
            }
            ScBox("صافي الربح بعد كل التكاليف", "${N(profit - allExp)} ج", wide = true)
            if (noCost > 0) {
                Text("$noCost قطعة من غير سعر شراء مش داخلة في الربح", color = C.Mut, fontSize = 12.sp)
            }
        }

        Row(Modifier.fillMaxWidth().padding(top = 14.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("المصاريف", color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            Btn("+ مصروف", { vm.expenseOpen = true }, kind = 1, fontSize = 13.sp)
        }
        if (spent.isEmpty()) {
            Text("مفيش مصاريف في الفترة دي", color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(vertical = 8.dp))
        } else {
            spent.take(20).forEach { e ->
                Row(Modifier.fillMaxWidth().padding(vertical = 8.dp), verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text(e.title.ifBlank { e.cat }, color = C.Tx, fontSize = 14.sp)
                        Text(e.cat, color = C.Mut, fontSize = 12.sp)
                    }
                    Text("${N(e.amount)} ج", color = C.Amb, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                }
                Divider()
            }
        }

        Text("الأوردات", color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 14.dp))
        val orders = sold.groupBy { it.oid }.entries.sortedByDescending { e -> e.value.minOf { it.ts } }
        if (orders.isEmpty()) {
            Text("مفيش أوردات في الفترة دي", color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(vertical = 8.dp))
        } else {
            orders.take(30).forEach { (_, rows) ->
                val total = rows.sumOf { it.price }
                Row(
                    Modifier.fillMaxWidth().clickable { vm.retOpen = rows.first().oid }
                        .padding(vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(rows.first().name + if (rows.size > 1) " +${rows.size - 1}" else "", color = C.Tx, fontSize = 14.sp, maxLines = 1)
                        Text("${rows.size} قطعة • ${timeOf(rows.minOf { it.ts })}", color = C.Mut, fontSize = 12.sp)
                    }
                    Text("${N(total)} ج", color = C.Ac, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                }
                Divider()
            }
        }
        Box(Modifier.padding(bottom = 24.dp))
    }
}

/** One box of the numbers, the shape the web app draws them in. */
@Composable
private fun ScBox(
    label: String,
    value: String,
    modifier: Modifier = Modifier,
    hero: Boolean = false,
    wide: Boolean = false,
    note: String = "",
    valueColor: Color? = null,
    extra: List<Pair<String, String>> = emptyList(),
) {
    val bg = if (hero) Color(0xFF181826) else Color(0xFF14141D)
    val bd = if (hero) Color(0xFF2C2C42) else Color(0xFF26263A)
    Column(
        modifier.fillMaxWidth()
            .clip(RoundedCornerShape(14.dp)).background(bg).border(1.dp, bd, RoundedCornerShape(14.dp))
            .padding(horizontal = 14.dp, vertical = if (hero) 16.dp else 12.dp)
    ) {
        Text(label, color = Color(0xFF8B8BA3), fontSize = if (hero) 13.sp else 12.5.sp, fontWeight = FontWeight.SemiBold)
        Text(
            value,
            color = valueColor ?: if (hero) Color(0xFFE9E9F2) else Color(0xFFE9E9F2),
            fontSize = if (hero) 26.sp else 17.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(top = if (hero) 4.dp else 6.dp),
        )
        if (note.isNotBlank()) Text(note, color = Color(0xFF8B8BA3), fontSize = 12.sp, modifier = Modifier.padding(top = 2.dp))
        if (extra.isNotEmpty()) {
            Row(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                extra.forEach { (k, v) ->
                    Row(Modifier.weight(1f), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(k, color = Color(0xFF8B8BA3), fontSize = 13.sp)
                        Text(v, color = Color(0xFFE9E9F2), fontSize = 15.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

private fun timeOf(ts: Long): String {
    val c = Calendar.getInstance().apply { timeInMillis = ts }
    val h = c.get(Calendar.HOUR_OF_DAY).toString().padStart(2, '0')
    val m = c.get(Calendar.MINUTE).toString().padStart(2, '0')
    return "$h:$m"
}

/** The period the shop is looking at: today, this week (Saturday first), this
    month, this year, or everything. */
private fun rangeOf(kind: String): Pair<Long, Long> {
    fun midnight(): Calendar = Calendar.getInstance().apply {
        set(Calendar.HOUR_OF_DAY, 0)
        set(Calendar.MINUTE, 0)
        set(Calendar.SECOND, 0)
        set(Calendar.MILLISECOND, 0)
    }
    return when (kind) {
        "today" -> midnight().timeInMillis to Long.MAX_VALUE
        "week" -> {
            val c = midnight()
            var guard = 0
            while (c.get(Calendar.DAY_OF_WEEK) != Calendar.SATURDAY && guard < 7) {
                c.add(Calendar.DAY_OF_MONTH, -1)
                guard++
            }
            c.timeInMillis to Long.MAX_VALUE
        }
        "month" -> midnight().apply { set(Calendar.DAY_OF_MONTH, 1) }.timeInMillis to Long.MAX_VALUE
        "year" -> midnight().apply { set(Calendar.DAY_OF_YEAR, 1) }.timeInMillis to Long.MAX_VALUE
        else -> 0L to Long.MAX_VALUE
    }
}
