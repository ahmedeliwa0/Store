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
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** The banner the web app puts over the gallery, and the reorder list it opens:
    every size and colour that has run out or has one left. */
@Composable
fun LowBanner(vm: StoreViewModel) {
    val rows = vm.lowRows()
    android.util.Log.i("StoreSeed", "low rows=${rows.size}")
    if (rows.isEmpty()) return
    val out = rows.count { it.q <= 0 }
    val low = rows.count { it.q > 0 }
    Row(
        Modifier.fillMaxWidth().padding(bottom = 10.dp)
            .clip(RoundedCornerShape(14.dp)).background(C.Card)
            .border(1.dp, C.Amb, RoundedCornerShape(14.dp))
            .clickable { vm.lowOpen = true }
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        Column(Modifier.weight(1f)) {
            Text(
                if (out > 0) "خلص $out مقاس" else "فيه $low مقاس ناقص",
                color = C.Amb, fontSize = 14.sp, fontWeight = FontWeight.Bold,
            )
            Text("${rows.size} مقاس ناقص — اضغط للقائمة", color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 2.dp))
        }
        Box(
            Modifier.clip(RoundedCornerShape(11.dp)).background(C.Card).border(1.dp, C.Bd, RoundedCornerShape(11.dp))
                .padding(horizontal = 12.dp, vertical = 7.dp)
        ) { Text("اعرض", color = C.Tx, fontSize = 13.sp, fontWeight = FontWeight.Bold) }
    }
}

/** The reorder list itself. */
@Composable
fun LowHost(vm: StoreViewModel) {
    if (!vm.lowOpen) return
    val all = vm.lowRows()
    val q = com.ahmedeliwa.store.data.norm(vm.lowQuery)
    val rows = if (q.isEmpty()) all else all.filter {
        com.ahmedeliwa.store.data.norm(it.name + " " + it.code + " " + it.label).contains(q)
    }
    Sheet(onDismiss = { vm.lowOpen = false }, tall = true) {
        Column {
            Text("النواقص", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            Box(Modifier.fillMaxWidth().padding(top = 8.dp)) {
                Field("", vm.lowQuery, { vm.lowQuery = it }, Modifier.fillMaxWidth(), placeholder = "ابحث بالاسم أو الكود أو المقاس…")
            }
            val zeros = all.count { it.q <= 0 }
            val ones = all.size - zeros
            val pieces = all.map { it.itemId }.distinct().size
            Text(
                "المقاسات اللي خلصت ($zeros) أو فاضل منها واحد ($ones) — ${rows.size} مقاس في $pieces قطعة",
                color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 4.dp),
            )
            Row(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn("نسخ القائمة", { vm.copyText(vm.lowText(rows)) }, Modifier.weight(1f), kind = 1, fontSize = 13.sp)
                Btn("CSV", { vm.exportShortages(rows) }, Modifier.weight(1f), kind = 1, fontSize = 13.sp)
            }
            if (rows.isEmpty()) {
                Text("مفيش نواقص — كل المقاسات فيها قطعتين أو أكتر", color = C.Mut, fontSize = 14.sp, modifier = Modifier.padding(top = 20.dp))
            }
            rows.groupBy { it.itemId }.values.forEach { g ->
                val first = g.first()
                Column(
                    Modifier.fillMaxWidth().padding(top = 10.dp)
                        .clip(RoundedCornerShape(12.dp)).background(C.Card)
                        .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(10.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        val it = vm.item(first.itemId)
                        if (it != null && it.photos.isNotEmpty()) {
                            Photo(it.photos[0], Modifier.size(44.dp).clip(RoundedCornerShape(8.dp)), thumb = true)
                        }
                        Column(Modifier.weight(1f)) {
                            Text(first.name, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                            val sub = listOf(
                                if (first.code.isNotBlank()) "كود ${first.code}" else "",
                                if (first.loc.isNotBlank()) "قسم ${first.loc}" else "",
                            ).filter { it.isNotBlank() }.joinToString(" • ")
                            if (sub.isNotBlank()) Text(sub, color = C.Mut, fontSize = 13.sp)
                        }
                        Text("${g.size} مقاس", color = C.Amb, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                    g.forEach { r ->
                        Row(Modifier.fillMaxWidth().padding(top = 6.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text(r.label, color = C.Tx, fontSize = 13.sp, modifier = Modifier.weight(1f))
                            Text(
                                "${r.q}",
                                color = if (r.q <= 0) C.Red else C.Amb,
                                fontSize = 14.sp, fontWeight = FontWeight.Bold,
                            )
                        }
                    }
                }
            }
            Btn("إغلاق", { vm.lowOpen = false }, Modifier.fillMaxWidth().padding(top = 14.dp), kind = 1, fontSize = 14.sp)
        }
    }
}
