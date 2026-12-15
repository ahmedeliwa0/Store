package com.ahmedeliwa.store.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ahmedeliwa.store.data.DayEntity
import com.ahmedeliwa.store.data.ExpenseEntity
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.SaleEntity
import com.ahmedeliwa.store.data.norm

/** The card colours the web app uses inside the accounts panel: one dark plate
    per number, one hero plate for the biggest number. */

@Composable
fun SalesScreen(vm: StoreViewModel) {
    val sales by vm.sales.collectAsStateWithLifecycle()
    val exps by vm.expenses.collectAsStateWithLifecycle()
    val days by vm.days.collectAsStateWithLifecycle()
    val openDay by vm.openDay.collectAsStateWithLifecycle()
    val (from, to) = vm.rng()
    val inR: (Long) -> Boolean = { it in from..to }

    if (vm.sview == "n" && vm.stab != "e") vm.stab = "e"
    if (vm.sview == "o" && (vm.stab == "e" || vm.stab == "d")) vm.stab = "s"

    val sold = sales.filter { inR(it.ts) }
    val keeps = sold.filter { it.ret == 0L }
    val back = sales.filter { it.ret > 0 && inR(it.ret) }
    val sum = sold.sumOf { it.price }
    val rtn = back.sumOf { it.refund }
    val disc = keeps.sumOf { it.list - it.price }
    val expSum = exps.filter { inR(it.ts) }.sumOf { it.amount }
    val orders = keeps.map { okey(it) }.toSet().size
    val cash = sold.sumOf { s -> if (s.pay == "wallet") 0.0 else s.price - (s.wal ?: 0.0) } -
        back.sumOf { s -> if (s.pay == "wallet") 0.0 else s.refund - (s.wal ?: 0.0) }
    val wallet = sold.sumOf { s -> if (s.pay == "wallet") s.price else (s.wal ?: 0.0) } -
        back.sumOf { s -> if (s.pay == "wallet") s.refund else (s.wal ?: 0.0) }

    LazyColumn(
        Modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 12.dp, bottom = 90.dp),
    ) {
        item {
            Row(
                Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                listOf("today", "week", "month", "year", "all").forEach { r ->
                    Chip(Period.rangeLabel(r), vm.range == r) { vm.chooseRange(r) }
                }
            }
        }

        val chips = Period.dayChips(vm.range, vm.wday, vm.ywk)
        if (chips.isNotEmpty()) {
            val main = chips.filter { it.label != "__YW__" }
            val yw = if (chips.any { it.label == "__YW__" }) chips.dropWhile { it.label != "__YW__" }.drop(1) else emptyList()
            item {
                Row(
                    Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 6.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    main.forEach { c ->
                        Chip(c.label, c.on) {
                            if (c.wd != -2) { if (vm.range == "year" && vm.wday != c.wd) vm.ywk = -1; vm.wday = c.wd }
                            else if (c.yw != -2) vm.ywk = c.yw
                        }
                    }
                }
            }
            if (yw.isNotEmpty()) {
                item {
                    Row(
                        Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 6.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        yw.forEach { c -> Chip(c.label, c.on) { if (c.yw != -2) vm.ywk = c.yw } }
                    }
                }
            }
        }

        item {
            Row(Modifier.fillMaxWidth().padding(top = 10.dp, bottom = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                val tabs = if (vm.role == "staff") listOf("o" to "الأوردات ($orders)")
                else listOf("n" to "الحسابات", "o" to "الأوردات ($orders)", "p" to "الربح")
                tabs.forEach { (k, label) ->
                    Box(
                        Modifier.weight(1f).clip(RoundedCornerShape(20.dp))
                            .background(if (vm.sview == k) C.Ac2 else C.Card)
                            .border(1.dp, if (vm.sview == k) C.Ac else C.Bd, RoundedCornerShape(20.dp))
                            .clickable { if (vm.sview != k) { vm.sview = k; vm.editSales = false } }
                            .padding(vertical = 11.dp, horizontal = 8.dp),
                        contentAlignment = Alignment.Center,
                    ) {
                        Text(label, color = if (vm.sview == k) C.Ac else C.Tx, fontSize = 16.sp,
                            fontWeight = FontWeight.SemiBold, maxLines = 2,
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center, modifier = Modifier)
                    }
                }
            }
        }

        when (vm.sview) {
            "p" -> {
                item { ProfitCards(vm, exps.filter { inR(it.ts) }) }
                item { FixedExpenseList(vm, exps.filter { inR(it.ts) }) }
            }
            "o" -> {
                item { OrdersHeader(vm, keeps, back) }
                items(1) { SalesList(vm, sales, sold, keeps, back) }
            }
            else -> {
                item { AccountsCards(sum, rtn, disc, expSum, keeps.size, cash, wallet) }
                item { AccountsButtons(vm, exps.count { inR(it.ts) }) }
                items(1) { ExpenseList(vm, exps.filter { inR(it.ts) }, norm(vm.sq2)) }
            }
        }
    }
}

@Composable
private fun AccountsCards(sum: Double, rtn: Double, disc: Double, expSum: Double, pieces: Int, cash: Double, wallet: Double) {
    Column(Modifier.padding(bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Column(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(C.HeroBg)
                .border(1.dp, C.HeroBd, RoundedCornerShape(14.dp)).padding(16.dp)
        ) {
            Text("إجمالي المبيعات", color = C.ScLb, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            Text("${N(sum)} ج", color = C.ScTx, fontSize = 34.sp, fontWeight = FontWeight.Bold)
            Text("خصم ${N(disc)} ج", color = C.ScLb, fontSize = 12.sp, modifier = Modifier.padding(top = 6.dp))
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            StatCard("الصافي بعد المصاريف", "${N(sum - rtn - expSum)} ج", Modifier.weight(1f), big = true)
            StatCard("إجمالي المرتجعات", "${N(rtn)} ج", Modifier.weight(1f), color = C.NegTx)
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            StatCard("عدد القطع", "$pieces", Modifier.weight(1f))
            StatCard("المصاريف", "${N(expSum)} ج", Modifier.weight(1f), color = C.ExpTx)
        }
        Column(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(C.ScBg)
                .border(1.dp, C.ScBd, RoundedCornerShape(14.dp)).padding(horizontal = 14.dp, vertical = 12.dp)
        ) {
            Text("الفلوس بعد المرتجعات", color = C.ScLb, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
            Text("${N(sum - rtn)} ج", color = C.ScTx, fontSize = 17.sp, fontWeight = FontWeight.Bold)
            Row(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                Row(verticalAlignment = Alignment.Bottom) {
                    Text("كاش ", color = C.ScLb, fontSize = 12.sp)
                    Text("${N(cash)} ج", color = C.ScTx, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                }
                Row(verticalAlignment = Alignment.Bottom) {
                    Text("محافظ ", color = C.ScLb, fontSize = 12.sp)
                    Text("${N(wallet)} ج", color = C.ScTx, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
}

@Composable
fun StatCard(label: String, value: String, modifier: Modifier = Modifier, big: Boolean = false,
             color: Color? = null) {
    Column(
        modifier.clip(RoundedCornerShape(14.dp)).background(if (big) C.BigBg else C.ScBg)
            .border(1.dp, if (big) C.BigBd else C.ScBd, RoundedCornerShape(14.dp))
            .padding(horizontal = 14.dp, vertical = 12.dp)
    ) {
        Text(label, color = C.ScLb, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold)
        Text(value, color = color ?: if (big) C.BigTx else C.ScTx,
            fontSize = if (big) 21.sp else 17.sp, fontWeight = FontWeight.Bold)
    }
}

/** A sales sub-tab: the web paints each one in its own colour when it is on. */
@Composable
fun StabChip(key: String, label: String, on: Boolean, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Box(
        modifier.clip(RoundedCornerShape(20.dp))
            .background(if (on) C.stabBg(key) else C.Card)
            .border(1.dp, if (on) C.stabBd(key) else C.Bd, RoundedCornerShape(20.dp))
            .clickable { onClick() }
            .padding(horizontal = 14.dp, vertical = 6.dp),
    ) {
        Text(label, color = if (on) C.stabTx(key) else C.Tx, fontSize = 14.sp, maxLines = 1)
    }
}

@Composable
private fun AccountsButtons(vm: StoreViewModel, expCount: Int) {
    Column {
        Row(Modifier.fillMaxWidth().padding(bottom = 8.dp), horizontalArrangement = Arrangement.End) {
            if (vm.role != "staff") {
                Btn("📊 التقارير", { vm.reportOpen = true }, kind = 1, fontSize = 13.sp)
                Box(Modifier.width(8.dp))
            }
            Btn("نسخ التقرير", { vm.copyText(vm.reportText(vm.rng())) }, kind = 1, fontSize = 13.sp)
        }
        Row(Modifier.fillMaxWidth()) {
            StabChip("e", "المصاريف ($expCount)", true) {}
        }
        Box(Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 8.dp), contentAlignment = Alignment.CenterEnd) {
            Btn("+ إضافة مصروف", { vm.openExpense(null) }, fontSize = 13.sp)
        }
    }
}

/** The key an order is grouped by: its own id, or the pieces it was made of. */
fun okey(s: SaleEntity): String =
    if (s.oid.isNotBlank()) s.oid
    else listOf(s.itemId, s.color, s.size, s.list.toString(), s.price.toString(), Period.startOfDay(s.ts).toString()).joinToString("|")

class OrderGroup(val key: String, val units: MutableList<SaleEntity> = mutableListOf(), var all: List<SaleEntity> = emptyList())

@Composable
private fun OrdersHeader(vm: StoreViewModel, keeps: List<SaleEntity>, back: List<SaleEntity>) {
    Column {
        BasicTextField(
            value = vm.sq2,
            onValueChange = { vm.sq2 = it },
            singleLine = true,
            textStyle = TextStyle(color = C.Tx, fontSize = 16.sp),
            cursorBrush = SolidColor(C.Ac),
            modifier = Modifier.fillMaxWidth().clip(RoundedCornerShape(9.dp)).background(C.Card)
                .border(1.dp, C.Bd, RoundedCornerShape(9.dp)).padding(horizontal = 10.dp, vertical = 6.dp),
            decorationBox = { inner ->
                Box {
                    if (vm.sq2.isEmpty()) Text("ابحث بالاسم أو الكود أو السعر…", color = C.Mut.copy(alpha = 0.7f), fontSize = 14.sp)
                    inner()
                }
            },
        )
        Row(
            Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 6.dp, bottom = 6.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            listOf("all" to "كل الدفع", "cash" to "كاش", "wallet" to "محفظة", "split" to "مقسّم").forEach { (k, l) ->
                Chip(l, vm.payF == k) { vm.payF = k }
            }
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            StabChip("s", "المبيعات (${keeps.map { okey(it) }.toSet().size})", vm.stab == "s") { vm.stab = "s" }
            StabChip("r", "المرتجعات (${back.map { okey(it) }.toSet().size})", vm.stab == "r") { vm.stab = "r" }
        }
        Box(Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 8.dp), contentAlignment = Alignment.CenterEnd) {
            Btn(if (vm.editSales) "تم" else "تعديل المبيعات", { vm.editSales = !vm.editSales }, kind = 1, fontSize = 13.sp)
        }
    }
}

@Composable
private fun SalesList(vm: StoreViewModel, sales: List<SaleEntity>, sold: List<SaleEntity>, keeps: List<SaleEntity>, back: List<SaleEntity>) {
    val (from, to) = vm.rng()
    val t = norm(vm.sq2)
    val payOk: (SaleEntity) -> Boolean = {
        when (vm.payF) {
            "wallet" -> it.pay == "wallet"
            "split" -> it.pay == "split"
            "cash" -> it.pay != "wallet" && it.pay != "split"
            else -> true
        }
    }
    val base = if (vm.stab == "r") sales.filter { it.ret > 0 && it.ret in from..to } else sold.filter { it.ret == 0L }
    val byKey = sales.groupBy { okey(it) }
    val groups = LinkedHashMap<String, OrderGroup>()
    base.filter(payOk).forEach { s ->
        val k = okey(s)
        val g = groups.getOrPut(k) { OrderGroup(k, all = (byKey[k] ?: emptyList()).sortedBy { it.ts }) }
        g.units.add(s)
    }
    var list = groups.values.toList()
    if (t.isNotEmpty()) {
        list = list.filter { g ->
            val s = g.units.sumOf { it.price }
            g.units.any { u -> norm(listOf(u.name, u.color, u.code, u.size, u.price.toString(), u.list.toString(), u.cname, u.cphone).joinToString(" ")).contains(t) } ||
                norm(N(s)) == t || norm(Math.round(s).toString()) == t
        }
    }
    list = list.sortedByDescending { it.all.firstOrNull()?.ts ?: 0L }
    val nums = vm.orderNumbers(sales, from, to)

    Column {
        if (list.isEmpty()) {
            Box(Modifier.fillMaxWidth().padding(top = 40.dp), contentAlignment = Alignment.Center) {
                Text(
                    when {
                        t.isNotEmpty() -> "مفيش نتائج"
                        vm.stab == "r" -> "مفيش مرتجعات في الفترة دي"
                        else -> "مفيش مبيعات في الفترة دي"
                    },
                    color = C.Mut, fontSize = 14.sp,
                )
            }
        }
        list.forEach { g ->
            SaleRow(vm, g, nums[g.key] ?: 0)
        }
        if (vm.editSales && sales.isNotEmpty()) {
            Box(Modifier.fillMaxWidth().padding(top = 12.dp), contentAlignment = Alignment.CenterEnd) {
                Btn("مسح كل المبيعات والمرتجعات", {
                    vm.confirm = StoreViewModel.Confirm(
                        "تمسح كل المبيعات والمرتجعات (${sales.map { okey(it) }.toSet().size} أوردر)؟ المخزن مش هيتغير، ومش هينفع ترجعها.",
                        "أيوه، امسح الكل",
                    ) { vm.clearAllSales() }
                }, kind = 2, fontSize = 12.sp)
            }
        }
    }
}

@Composable
private fun SaleRow(vm: StoreViewModel, g: OrderGroup, number: Int) {
    val u = g.units
    val isR = vm.stab == "r"
    val sum = u.sumOf { it.price }
    val orig = u.sumOf { it.list }
    val ref = u.sumOf { it.refund }
    val names = LinkedHashMap<String, Int>()
    u.forEach { names[it.name] = (names[it.name] ?: 0) + 1 }
    val hasRet = !isR && g.all.any { it.ret > 0 }
    val first = g.all.firstOrNull() ?: u.first()
    Column(
        Modifier.fillMaxWidth().padding(bottom = 8.dp).clip(RoundedCornerShape(12.dp)).background(C.Card)
            .border(1.dp, C.Bd, RoundedCornerShape(12.dp))
            .clickable { vm.saleKey = g.key }
            .padding(horizontal = 12.dp, vertical = 10.dp)
    ) {
        Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            Text(if (number > 0) "$number" else "", color = C.Mut, fontSize = 21.sp, fontWeight = FontWeight.Black)
            Column(Modifier.weight(1f)) {
                names.forEach { (n, c) ->
                    Row {
                        Text(n, color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
                        if (names.size > 1) Text(" ($c)", color = C.Tx, fontSize = 14.sp)
                    }
                }
            }
            Text("${u.size} قطعة", color = C.Ac, fontSize = 15.sp, fontWeight = FontWeight.Bold)
        }
        Text(
            Period.hm(first.ts) + (if (isR) " • اترجعت ${Period.hm(u.maxOf { it.ret })}" else "") +
                (if (hasRet) (if (g.all.any { it.exch == 1 }) " • فيه استبدال" else " • فيه قطع اترجعت") else ""),
            color = if (hasRet) C.Red else C.Mut, fontSize = 15.sp, modifier = Modifier.padding(top = 8.dp),
        )
        Row(Modifier.fillMaxWidth().padding(top = 6.dp), verticalAlignment = Alignment.Bottom) {
            Column(Modifier.weight(1f)) {
                u.mapNotNull { it.code }.filter { it.isNotBlank() }.distinct().forEach {
                    Text("كود $it", color = C.Mut, fontSize = 13.sp)
                }
            }
            Column(horizontalAlignment = Alignment.End) {
                if (isR) {
                    Text("−${N(ref)} ج", color = C.Red, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                } else {
                    if (orig > sum) {
                        Text("${N(orig)} ج", color = C.Mut, fontSize = 11.sp)
                        Text("خصم ${N(orig - sum)}", color = C.Amb, fontSize = 11.sp)
                    }
                    Text("${N(sum)} ج", color = C.Ac, fontSize = 16.sp, fontWeight = FontWeight.Bold)
                }
                val pay = u.first().pay
                if (pay == "wallet") Text("محفظة", color = C.Mut, fontSize = 12.sp)
                if (pay == "split") Text("مقسّم", color = C.Mut, fontSize = 12.sp)
            }
        }
        if (vm.editSales) {
            Row(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Btn("مرتجع", { vm.retOpen = g.key }, kind = 1, fontSize = 12.sp)
                Btn("إلغاء الأوردر", {
                    vm.confirm = StoreViewModel.Confirm("تلغي الأوردر ده؟ القطع هترجع للمخزن.", "أيوه، الغيه") { vm.cancelOrder(g.key) }
                }, kind = 2, fontSize = 12.sp)
            }
        }
    }
}

@Composable
private fun ExpenseList(vm: StoreViewModel, list: List<ExpenseEntity>, t: String) {
    val fixed = listOf("إيجار", "كهرباء ومياه", "مرتبات", "إنترنت وتليفون")
    val shown = list.filter { e -> t.isEmpty() || norm(listOf(e.title, e.cat, e.note, N(e.amount)).joinToString(" ")).contains(t) }
    Column {
        if (shown.isEmpty()) {
            Box(Modifier.fillMaxWidth().padding(top = 40.dp), contentAlignment = Alignment.Center) {
                Text(if (t.isNotEmpty()) "مفيش نتائج" else "مفيش مصاريف في الفترة دي", color = C.Mut, fontSize = 14.sp)
            }
        }
        shown.sortedByDescending { it.ts }.forEach { e ->
            Row(
                Modifier.fillMaxWidth().padding(bottom = 8.dp).clip(RoundedCornerShape(12.dp)).background(C.Card)
                    .border(1.dp, C.Bd, RoundedCornerShape(12.dp))
                    .clickable { vm.openExpense(e) }.padding(horizontal = 12.dp, vertical = 10.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                Column(Modifier.weight(1f)) {
                    Row {
                        Text(e.title.ifBlank { e.cat.ifBlank { "مصروف" } }, color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                        if (e.cat.isNotBlank() && e.title.isNotBlank()) {
                            Text(" • ${e.cat}", color = C.Mut, fontSize = 12.sp)
                        }
                    }
                    Text(Period.dy(e.ts) + if (e.note.isNotBlank()) " • ${e.note}" else "", color = C.Mut, fontSize = 13.sp)
                }
                Text("−${N(e.amount)} ج", color = C.Xp, fontSize = 15.sp, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
private fun ProfitCards(vm: StoreViewModel, list: List<ExpenseEntity>) {
    val sales by vm.sales.collectAsStateWithLifecycle()
    val (from, to) = vm.rng()
    val inR: (Long) -> Boolean = { it in from..to }
    val sold = sales.filter { inR(it.ts) && it.ret == 0L }
    val rev = sold.sumOf { it.price }
    val cost = sold.sumOf { (it.cost ?: 0.0) * 1 }
    val profit = rev - cost
    val tot = list.sumOf { it.amount }
    Column(Modifier.padding(bottom = 12.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        Column(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(14.dp)).background(C.HeroBg)
                .border(1.dp, C.HeroBd, RoundedCornerShape(14.dp)).padding(16.dp)
        ) {
            Text("الربح الإجمالي (بيع − شراء)", color = C.ScLb, fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
            Text("${N(profit)} ج", color = C.ScTx, fontSize = 34.sp, fontWeight = FontWeight.Bold)
            Text("النسبة ${if (rev > 0) Math.round(profit / rev * 100) else 0}%", color = C.ScLb, fontSize = 12.sp, modifier = Modifier.padding(top = 6.dp))
        }
        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            StatCard("مصاريف عادية", "${N(tot)} ج", Modifier.weight(1f))
            StatCard("صافي الربح بعد كل التكاليف", "${N(profit - tot)} ج", Modifier.weight(1f), big = true)
        }
    }
}

@Composable
private fun FixedExpenseList(vm: StoreViewModel, list: List<ExpenseEntity>) {
    val fixed = listOf("إيجار", "كهرباء ومياه", "مرتبات", "إنترنت وتليفون")
    val l = list.filter { fixed.contains(it.cat) }
    Column {
        Text("الإيجار والمرتبات والفواتير بتتسجل مرة في الشهر، اختار نوعها من القايمة وبتتخصم من الربح.",
            color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(bottom = 8.dp))
        Btn("+ إضافة مصروف ثابت", { vm.openExpense(null) }, Modifier.fillMaxWidth(), fontSize = 16.sp)
        Box(Modifier.padding(top = 10.dp)) {
            if (l.isEmpty()) {
                Box(Modifier.fillMaxWidth().padding(top = 30.dp), contentAlignment = Alignment.Center) {
                    Text("مفيش مصاريف ثابتة في الفترة دي", color = C.Mut, fontSize = 14.sp)
                }
            } else {
                Column {
                    l.forEach { e ->
                        Row(
                            Modifier.fillMaxWidth().padding(bottom = 8.dp).clip(RoundedCornerShape(12.dp)).background(C.Card)
                                .border(1.dp, C.Bd, RoundedCornerShape(12.dp))
                                .clickable { vm.openExpense(e) }.padding(horizontal = 12.dp, vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(e.title.ifBlank { e.cat }, color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.SemiBold)
                                Text(Period.dy(e.ts), color = C.Mut, fontSize = 13.sp)
                            }
                            Text("−${N(e.amount)} ج", color = C.Xp, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        }
    }
}
