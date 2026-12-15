package com.ahmedeliwa.store.ui

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.SizeRow

/** The piece sheet, built from the web app's own markup: the name and price,
    where it sits, then one row per size with what is left and a sell button. */
@Composable
fun DetailScreen(vm: StoreViewModel, id: String) {
    val lists by vm.lists.collectAsStateWithLifecycle()
    val item = vm.item(id)
    Box(Modifier.fillMaxSize().background(Color(0xBB000000))) {
        Column(
            Modifier.align(Alignment.BottomCenter).fillMaxWidth().fillMaxHeight(0.92f)
                .clip(RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp))
                .background(C.Bg)
                .border(1.dp, C.Bd, RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp))
                .navigationBarsPadding()
        ) {
            BackBar { vm.pop() }
            if (item == null) {
                Box(Modifier.fillMaxSize(), contentAlignment = Alignment.Center) { Text("القطعة اتشالت", color = C.Mut) }
                return@Column
            }
            Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
                if (item.photos.isNotEmpty()) {
                    LazyRow(Modifier.padding(top = 4.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(item.photos) { url ->
                            Photo(url, Modifier.width(300.dp).height(300.dp).clip(RoundedCornerShape(12.dp)))
                        }
                    }
                }
                Row(
                    Modifier.fillMaxWidth().padding(vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Column(Modifier.weight(1f)) {
                        Text(item.name, color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
                        Text(
                            listOf(
                                item.cat,
                                item.colors.joinToString(","),
                                if (item.code.isNotBlank()) "كود ${item.code}" else "",
                            ).filter { it.isNotBlank() }.joinToString(" • "),
                            color = C.Mut, fontSize = 13.sp,
                        )
                    }
                    Text("${N(item.price)} ج", color = C.Ac, fontSize = 18.sp, fontWeight = FontWeight.Bold)
                }
                val place = listOf(
                    if (item.loc.isNotBlank()) "القسم ${item.loc}" else "",
                    if (item.grp.isNotBlank()) lists.grpName(item.grp) else "",
                ).filter { it.isNotBlank() }.joinToString(" • ")
                if (place.isNotBlank()) {
                    Text(place, color = C.Mut, fontSize = 13.sp, fontWeight = FontWeight.SemiBold,
                        modifier = Modifier.padding(vertical = 6.dp))
                }

                if (item.sizes.isEmpty()) {
                    Text("مفيش مقاسات", color = C.Mut, fontSize = 14.sp, modifier = Modifier.padding(top = 14.dp))
                } else {
                    item.sizes.forEachIndexed { i, row ->
                        Row(
                            Modifier.fillMaxWidth().padding(vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                        ) {
                            Column(Modifier.weight(1f)) {
                                SizeLine(row)
                                val cols = row.cq.joinToString(" • ") { "${it.c} ${it.q}" }
                                if (cols.isNotBlank()) {
                                    Text(cols, color = C.Mut, fontSize = 13.sp)
                                }
                            }
                            Text(
                                "${row.q} قطعة",
                                color = when { row.q < 1 -> C.Red; row.q <= LOW -> C.Amb; else -> C.Tx },
                                fontSize = 14.sp, fontWeight = FontWeight.Bold,
                            )
                            Btn("بيع", { vm.addLine(item.id, i, "") }, fontSize = 16.sp)
                        }
                        if (i < item.sizes.size - 1) Divider()
                    }
                }

                Row(Modifier.fillMaxWidth().padding(top = 14.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Btn("تعديل", { vm.openEditor(item.id) }, Modifier.weight(1f), kind = 1, fontSize = 13.sp)
                    Btn("إغلاق", { vm.pop() }, Modifier.weight(1f), kind = 1, fontSize = 13.sp)
                }
                Row(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Btn("إرسال للمخزون", { vm.itemToStock(item.id) }, Modifier.weight(1f), kind = 1, fontSize = 13.sp)
                    Btn("حذف", { vm.askDelete(item.id) }, Modifier.weight(1f), kind = 2, fontSize = 13.sp)
                }
                Box(Modifier.height(24.dp))
            }
        }
    }
}

/** "مقاس M", or the two halves of a size-and-age row, with the labels grey. */
@Composable
fun SizeLine(row: SizeRow) {
    Row(verticalAlignment = Alignment.Bottom) {
        if (row.t == "both") {
            if (row.a.isNotBlank()) {
                Text("مقاس ", color = C.Mut, fontSize = 14.sp)
                Text(row.a, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.Bold)
            }
            if (row.a.isNotBlank() && row.b.isNotBlank()) Text(" • ", color = C.Mut, fontSize = 14.sp)
            if (row.b.isNotBlank()) {
                Text("عمر ", color = C.Mut, fontSize = 14.sp)
                Text(row.b, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.Bold)
            }
        } else {
            Text(if (row.t == "age") "عمر " else "مقاس ", color = C.Mut, fontSize = 14.sp)
            Text(row.s, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.Bold)
        }
    }
}
