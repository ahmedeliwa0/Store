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
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.ensureCodes
import com.ahmedeliwa.store.data.rowLabel

/** Code128-B, the barcode the shop prints: the pattern table and the encoder,
    straight from the web app. */
object Code128 {
    private val C128 = listOf(
        "11011001100", "11001101100", "11001100110", "10010011000", "10010001100", "10001001100",
        "10011001000", "10011000100", "10001100100", "11001001000", "11001000100", "11000100100",
        "10110011100", "10011011100", "10011001110", "10111001100", "10011101100", "10011100110",
        "11001110010", "11001011100", "11001001110", "11011100100", "11001110100", "11101101110",
        "11101001100", "11100101100", "11100100110", "11101100100", "11100110100", "11100110010",
        "11011011000", "11011000110", "11000110110", "10100011000", "10001011000", "10001000110",
        "10110001000", "10001101000", "10001100010", "11010001000", "11000101000", "11000100010",
        "10110111000", "10110001110", "10001101110", "10111011000", "10111000110", "10001110110",
        "11101110110", "11010001110", "11000101110", "11011101000", "11011100010", "11011101110",
        "11101011000", "11101000110", "11100010110", "11101101000", "11101100010", "11100011010",
        "11101111010", "11001000010", "11110001010", "10100110000", "10100001100", "10010110000",
        "10010000110", "10000101100", "10000100110", "10110010000", "10110000100", "10011010000",
        "10011000010", "10000110100", "10000110010", "11000010010", "11001010000", "11110111010",
        "11000010100", "10001111010", "10100111100", "10010111100", "10010011110", "10111100100",
        "10011110100", "10011110010", "11110100100", "11110010100", "11110010010", "11011011110",
        "11011110110", "11110110110", "10101111000", "10100011110", "10001011110", "10111101000",
        "10111100010", "11110101000", "11110100010", "10111011110", "10111101110", "11101011110",
        "11110101110", "11010000100", "11010010000", "11010011100", "1100011101011",
    )

    /** the black/white modules of the code, or "" when there is nothing to encode */
    fun pattern(text: String): String {
        val s = text.filter { it.code in 0x20..0x7E }
        if (s.isEmpty()) return ""
        val sb = StringBuilder(C128[104])
        var sum = 104
        s.forEachIndexed { i, c ->
            val v = c.code - 32
            sb.append(C128[v])
            sum += v * (i + 1)
        }
        sb.append(C128[sum % 103])
        sb.append(C128[106])
        return sb.toString()
    }
}

/** ملصقات الباركود: which pieces, how many labels, and the print button. */
@Composable
fun LabelsSheet(vm: StoreViewModel) {
    if (!vm.labelsOpen) return
    val items by vm.items.collectAsStateWithLifecycle()
    var scope by remember { mutableStateOf("all") }
    val lowIds = vm.lowRows().map { it.itemId }.toSet()
    val list = when (scope) {
        "low" -> items.list.filter { lowIds.contains(it.id) }
        "filtered" -> items.list.filter { matchesF(it, priceBuckets(items.list), vm.filters) }
        else -> items.list
    }
    val total = list.sumOf { it.sizes.size }
    Sheet(onDismiss = { vm.labelsOpen = false }, tall = true) {
        Column {
            Text("ملصقات الباركود", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            Text("التطبيق بيولّد كود لكل مقاس وكل لون، والملصقات بتطبع على A4 (24 ملصق في الصفحة)",
                color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 4.dp))
            FormLabel("القطع")
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Chip("كل القطع (${items.list.size})", scope == "all") { scope = "all" }
                Chip("المفلترة (${items.list.count { matchesF(it, priceBuckets(items.list), vm.filters) }})", scope == "filtered") { scope = "filtered" }
                Chip("النواقص (${lowIds.size})", scope == "low") { scope = "low" }
            }
            Text("$total ملصق • ${if (total == 0) 1 else (total + 23) / 24} صفحة", color = C.Tx, fontSize = 13.sp,
                fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 10.dp))
            Btn("اطبع ($total ملصق)", { vm.printLabels(list) }, Modifier.fillMaxWidth().padding(top = 10.dp), fontSize = 15.sp)
            Text("لو الكود لسه مش موجود على القطعة، التطبيق بيولده ويكتبه معاها.",
                color = C.Mut, fontSize = 12.sp, modifier = Modifier.padding(top = 8.dp))
            list.take(6).forEach { it ->
                Column(Modifier.fillMaxWidth().padding(top = 8.dp).clip(androidx.compose.foundation.shape.RoundedCornerShape(10.dp))
                    .background(C.Card).padding(horizontal = 10.dp, vertical = 8.dp)) {
                    Text(it.name, color = C.Tx, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    it.sizes.forEach { s ->
                        Row(Modifier.fillMaxWidth().padding(top = 2.dp)) {
                            Text(rowLabel(s), color = C.Mut, fontSize = 12.sp, modifier = Modifier.weight(1f))
                            Text(N(it.price) + " ج", color = C.Mut, fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }
}

/** تصدير CSV: the file the owner opens in Excel. */
@Composable
fun CsvSheet(vm: StoreViewModel) {
    if (!vm.csvOpen) return
    Sheet(onDismiss = { vm.csvOpen = false }) {
        Column {
            Text("تصدير CSV", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            Text("ملف بيفتح في إكسل، فيه القطع اللي على الشاشة دلوقتي.",
                color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 4.dp))
            Btn("تصدير القطع", { vm.csvOpen = false; vm.exportItemsCsv() }, Modifier.fillMaxWidth().padding(top = 14.dp), fontSize = 16.sp)
            Btn("تصدير المبيعات", { vm.csvOpen = false; vm.exportSalesCsv() }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 16.sp)
            Btn("إغلاق", { vm.csvOpen = false }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 15.sp)
        }
    }
}

/** إعدادات متقدمة: the owner's tools, kept away from daily use. */
@Composable
fun AdvancedSheet(vm: StoreViewModel) {
    if (!vm.advOpen) return
    Sheet(onDismiss = { vm.advOpen = false }, tall = true) {
        Column {
            Text("إعدادات متقدمة", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            Text("أدوات صاحب المحل. مش محتاجها في الشغل اليومي.", color = C.Mut, fontSize = 13.sp,
                modifier = Modifier.padding(top = 4.dp))
            AdvRow("👥 المستخدمين والصلاحيات", "مين يقدر يفتح التطبيق، ودور كل واحد") {
                vm.advOpen = false; vm.usersOpen = true; vm.loadUsers()
            }
            AdvRow("🔐 قواعد Firestore", "خطوة مرة واحدة عند التجهيز — عادةً مش هتحتاجها تاني") {
                vm.rulesOpen = true
            }
            AdvRow("🧪 بيانات تجريبية", "٨ قطع بصور وأسعار وكميات — للتجربة بس") {
                vm.seedDemo()
            }
            AdvRow("🧹 امسح البيانات التجريبية", "بيمسح القطع اللي عملها الزرار اللي فوق وبس") {
                vm.clearDemo()
            }
            Text("الصلاحية بتتقرأ من مستند users/{uid} في القاعدة.", color = C.Mut, fontSize = 12.sp,
                modifier = Modifier.padding(top = 12.dp))
        }
    }
}

@Composable
private fun AdvRow(title: String, sub: String, onClick: () -> Unit) {
    Column(
        Modifier.fillMaxWidth().padding(top = 10.dp).clip(androidx.compose.foundation.shape.RoundedCornerShape(9.dp))
            .background(C.Card).border(1.dp, C.Bd, androidx.compose.foundation.shape.RoundedCornerShape(9.dp))
            .clickable { onClick() }.padding(horizontal = 14.dp, vertical = 15.dp)
    ) {
        Text(title, color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.Bold)
        Text(sub, color = C.Mut, fontSize = 12.sp, modifier = Modifier.padding(top = 3.dp))
    }
}
