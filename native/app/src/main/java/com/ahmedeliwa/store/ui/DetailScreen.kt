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
import com.ahmedeliwa.store.data.rowLabel

/** The piece card: the photos, the name and price, the places, and every size
    with what is left of it. */
@Composable
fun DetailScreen(vm: StoreViewModel, id: String) {
    val lists by vm.lists.collectAsStateWithLifecycle()
    val item = vm.item(id)
    /* the piece opens as a panel from the bottom over the gallery, the way the
       web app opens it, with the shop still visible behind it */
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
        } else {
            Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
                if (item.photos.isNotEmpty()) {
                    LazyRow(
                        Modifier.padding(top = 4.dp),
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                    ) {
                        items(item.photos) { url ->
                            Photo(url, Modifier.width(300.dp).height(300.dp).clip(RoundedCornerShape(12.dp)))
                        }
                    }
                }
                Text(item.name, color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 10.dp))
                Text(
                    listOf(item.cat, item.color, if (item.code.isNotBlank()) "كود ${item.code}" else "")
                        .filter { it.isNotBlank() }.joinToString(" • "),
                    color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 2.dp),
                )
                Text("${N(item.price)} ج", color = C.Ac, fontSize = 19.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 4.dp))
                val place = listOf(
                    if (item.loc.isNotBlank()) "القسم ${item.loc}" else "",
                    if (item.grp.isNotBlank()) lists.grpName(item.grp) else "",
                ).filter { it.isNotBlank() }.joinToString(" • ")
                if (place.isNotBlank()) Text(place, color = C.Mut, fontSize = 13.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 4.dp))
                Text("${item.total} قطعة متاحة", color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 4.dp))

                if (item.sizes.isEmpty()) {
                    Text("مفيش مقاسات", color = C.Mut, fontSize = 14.sp, modifier = Modifier.padding(top = 14.dp))
                } else {
                    item.sizes.forEach { row ->
                        Row(
                            Modifier.fillMaxWidth().padding(vertical = 10.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(rowLabel(row), color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                                val codes = if (row.cq.isNotEmpty()) row.cq.map { it.bc } else listOf(row.bc)
                                val shown = codes.filter { it.isNotBlank() }
                                if (shown.isNotEmpty()) {
                                    Text(shown.joinToString(" • "), color = C.Mut, fontSize = 10.sp)
                                }
                                if (row.cq.isNotEmpty()) {
                                    Text(row.cq.joinToString(" • ") { "${it.c} ${it.q}" }, color = C.Mut, fontSize = 12.sp)
                                }
                                if (row.pr != null) Text("سعر ${N(row.pr)} ج", color = C.Mut, fontSize = 12.sp)
                            }
                            Text(
                                "${row.q}",
                                color = when { row.q < 1 -> C.Red; row.q <= 1 -> C.Amb; else -> C.Tx },
                                fontSize = 16.sp, fontWeight = FontWeight.Bold,
                            )
                        }
                        Divider()
                    }
                }

                if (item.total > 0) {
                    Btn("بيع", { vm.sell(item.id) }, Modifier.fillMaxWidth().padding(top = 16.dp), fontSize = 16.sp)
                }
                Row(Modifier.fillMaxWidth().padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Btn("تعديل", { vm.openEditor(item.id) }, Modifier.weight(1f), kind = 1, fontSize = 14.sp)
                    Btn("إغلاق", { vm.pop() }, Modifier.weight(1f), kind = 1, fontSize = 14.sp)
                }
                Btn(
                    "إرسال للمخزون",
                    { vm.itemToStock(item.id) },
                    Modifier.fillMaxWidth().padding(top = 8.dp),
                    kind = 1, fontSize = 14.sp,
                )
                val ctx = androidx.compose.ui.platform.LocalContext.current
                Btn(
                    "طباعة الملصق",
                    {
                        val code = item.sizes.firstOrNull { it.bc.isNotBlank() }?.bc ?: item.bc
                        if (code.isBlank()) {
                            vm.toast("مفيش كود للملصق")
                        } else {
                            val bmp = com.ahmedeliwa.store.photo.Labels.label(code, item.name, "${N(item.price)} ج")
                            runCatching {
                                androidx.print.PrintHelper(ctx).apply { scaleMode = androidx.print.PrintHelper.SCALE_MODE_FIT }
                                    .printBitmap("ملصق ${item.name}", bmp)
                            }.onFailure { vm.toast("الطباعة مش متاحة هنا") }
                        }
                    },
                    Modifier.fillMaxWidth().padding(top = 8.dp),
                    kind = 1, fontSize = 14.sp,
                )
                Btn(
                    "حذف",
                    { vm.askDelete(item.id) },
                    Modifier.fillMaxWidth().padding(top = 8.dp, bottom = 24.dp),
                    kind = 2, fontSize = 14.sp,
                )
            }
        }
    }
    }
}
