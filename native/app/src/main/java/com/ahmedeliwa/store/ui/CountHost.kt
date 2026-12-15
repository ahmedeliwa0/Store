package com.ahmedeliwa.store.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.ahmedeliwa.store.data.blob
import com.ahmedeliwa.store.data.norm

/** جرد المخزون: every size and colour on one list, the shop types what it
    counted, the difference shows next to it, and one button writes it back. */
@Composable
fun CountHost(vm: StoreViewModel) {
    if (!vm.countOpen) return
    val q = norm(vm.countQuery)
    val all = vm.countRows()
    val rows = if (q.isEmpty()) all else all.filter { norm(it.item.blob()).contains(q) }
    val (done, diffs, plus) = vm.countSummary()

    Sheet(onDismiss = { vm.countOpen = false }, tall = true) {
        Column {
            Text("جرد المخزون", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            Box(Modifier.fillMaxWidth().padding(top = 8.dp)) {
                Field("", vm.countQuery, { vm.countQuery = it }, Modifier.fillMaxWidth(), placeholder = "ابحث بالاسم أو الكود أو اللون…")
            }

            rows.groupBy { it.item.id }.forEach { (_, g) ->
                val item = g.first().item
                Column(
                    Modifier.fillMaxWidth().padding(top = 10.dp)
                        .clip(RoundedCornerShape(12.dp)).background(C.Card)
                        .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(10.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        if (item.photos.isNotEmpty()) {
                            Photo(item.photos[0], Modifier.size(40.dp).clip(RoundedCornerShape(8.dp)), thumb = true)
                        }
                        Column(Modifier.weight(1f)) {
                            Text(item.name, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                            val sub = listOf(
                                if (item.code.isNotBlank()) "كود ${item.code}" else "",
                                if (item.loc.isNotBlank()) "قسم ${item.loc}" else "",
                            ).filter { it.isNotBlank() }.joinToString(" • ")
                            if (sub.isNotBlank()) Text(sub, color = C.Mut, fontSize = 12.5.sp)
                        }
                    }
                    g.forEach { r ->
                        val key = vm.countKey(item.id, r.sizeIndex, r.color)
                        val typed = vm.counted[key]
                        val diff = typed?.toIntOrNull()?.minus(r.recorded)
                        Row(
                            Modifier.fillMaxWidth().padding(top = 8.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Text(r.label, color = C.Tx, fontSize = 13.sp, modifier = Modifier.weight(1f))
                            Text("${r.recorded}", color = C.Mut, fontSize = 13.sp, modifier = Modifier.width(28.dp))
                            Box(
                                Modifier.width(64.dp).clip(RoundedCornerShape(11.dp)).background(C.Card)
                                    .border(1.dp, C.Bd, RoundedCornerShape(11.dp)).padding(horizontal = 8.dp, vertical = 6.dp)
                            ) {
                                BasicTextField(
                                    value = typed ?: "",
                                    onValueChange = { v -> vm.counted[key] = v.filter { it.isDigit() } },
                                    singleLine = true,
                                    textStyle = TextStyle(color = C.Ac, fontSize = 15.sp, fontWeight = FontWeight.Bold),
                                    cursorBrush = SolidColor(C.Ac),
                                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                                    modifier = Modifier.fillMaxWidth(),
                                )
                                if (typed.isNullOrEmpty()) {
                                    Text("—", color = C.Mut, fontSize = 14.sp)
                                }
                            }
                            Text(
                                when {
                                    diff == null -> ""
                                    diff == 0 -> "مطابق"
                                    diff > 0 -> "زيادة $diff"
                                    else -> "نقص ${-diff}"
                                },
                                color = when {
                                    diff == null || diff == 0 -> C.Mut
                                    diff > 0 -> C.Amb
                                    else -> C.Red
                                },
                                fontSize = 12.sp,
                                modifier = Modifier.width(58.dp),
                            )
                        }
                    }
                }
            }

            if (rows.isEmpty()) {
                Text("مفيش نتائج", color = C.Mut, fontSize = 14.sp, modifier = Modifier.padding(top = 20.dp))
            }
            if (done > 0) {
                Text(
                    "اتعدّ $done خانة • فيها فروق $diffs" + if (plus > 0) " • زيادة $plus" else "",
                    color = C.Mut, fontSize = 13.sp, fontWeight = FontWeight.SemiBold,
                    modifier = Modifier.padding(top = 14.dp),
                )
            }
            Row(Modifier.fillMaxWidth().padding(top = 12.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn("تحديد الكل", { vm.countAllVisible() }, Modifier.weight(1f), kind = 1, fontSize = 13.sp)
                Btn("مسح التحديد", { vm.countClear() }, Modifier.weight(1f), kind = 1, fontSize = 13.sp)
            }
            Btn("تطبيق الفروق", { vm.applyCount() }, Modifier.fillMaxWidth().padding(top = 10.dp), fontSize = 16.sp)
            Btn("إغلاق", { vm.countOpen = false }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 14.sp)
        }
    }
}
