package com.ahmedeliwa.store.ui

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.StockEntity
import com.ahmedeliwa.store.data.photosFromJson

/** المخزون: the boxes of pieces the shop photographs and keeps aside — its own
    search, its filter chips, the selection mode and the add button, the way the
    web screen has them. */
@Composable
fun StockScreen(vm: StoreViewModel) {
    val boxes by vm.stock.collectAsStateWithLifecycle()
    var search by remember { mutableStateOf("") }
    var filter by remember { mutableStateOf("all") }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(10)) { uris ->
        vm.addStockBox(uris)
    }

    val q = com.ahmedeliwa.store.data.norm(search)
    val shown = boxes.filter { x ->
        val item = x.code.takeIf { it.isNotBlank() }?.let { c -> vm.items.value.list.firstOrNull { it.code == c } }
        when (filter) {
            "det" -> item != null
            "code" -> x.code.isNotBlank() && item == null
            "noph" -> photosFromJson(x.photosJson).isEmpty()
            else -> true
        }
    }.filter { x ->
        if (q.isEmpty()) true else {
            val item = x.code.takeIf { it.isNotBlank() }?.let { c -> vm.items.value.list.firstOrNull { it.code == c } }
            val blob = listOf(x.note, x.code, item?.name ?: "", item?.code ?: "", item?.color ?: "", item?.cat ?: "").joinToString(" ")
            com.ahmedeliwa.store.data.norm(blob).contains(q)
        }
    }

    Box(Modifier.fillMaxSize()) {
        LazyVerticalGrid(
            columns = GridCells.Fixed(3),
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 12.dp, bottom = 90.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            item(span = { GridItemSpan(maxLineSpan) }) {
                Row(Modifier.fillMaxWidth().padding(bottom = 8.dp), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    BasicTextField(
                        value = search,
                        onValueChange = { search = it },
                        singleLine = true,
                        textStyle = TextStyle(color = C.Tx, fontSize = 16.sp),
                        cursorBrush = SolidColor(C.Ac),
                        modifier = Modifier.weight(1f).clip(RoundedCornerShape(9.dp)).background(C.Card)
                            .border(1.dp, C.Bd, RoundedCornerShape(9.dp)).padding(horizontal = 10.dp, vertical = 6.dp),
                        decorationBox = { inner ->
                            Box {
                                if (search.isEmpty()) Text("ابحث في المخزون بالكود أو الاسم…", color = C.Mut.copy(alpha = 0.7f), fontSize = 14.sp)
                                inner()
                            }
                        },
                    )
                    if (boxes.isNotEmpty()) {
                        Box(
                            Modifier.clip(RoundedCornerShape(18.dp)).background(C.Card)
                                .border(1.dp, C.Bd, RoundedCornerShape(18.dp))
                                .clickable { vm.stockEditOpen = true }
                                .padding(horizontal = 12.dp, vertical = 7.dp)
                        ) { Text("تعديل", color = C.Tx, fontSize = 13.sp, fontWeight = FontWeight.Bold, maxLines = 1) }
                    }
                }
            }
            item(span = { GridItemSpan(maxLineSpan) }) {
                Row(
                    Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(bottom = 8.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    listOf("all" to "الكل (${boxes.size})", "det" to "بتفاصيل", "code" to "كود بس", "noph" to "من غير صور").forEach { (k, l) ->
                        Chip(l, filter == k) { filter = k }
                    }
                }
            }
            if (shown.isEmpty()) {
                item(span = { GridItemSpan(maxLineSpan) }) {
                    Box(Modifier.fillMaxWidth().padding(top = 40.dp), contentAlignment = Alignment.Center) {
                        Text(
                            if (boxes.isEmpty()) "المخزون فاضي. دوس \"+ إضافة\"." else "مفيش نتائج",
                            color = C.Mut, fontSize = 14.sp,
                        )
                    }
                }
            } else {
                items(shown, key = { it.id }) { box ->
                    StockCard(vm, box) {
                        if (vm.stockSelMode) vm.toggleStockSel(box.id) else vm.stockBoxOpen = box.id
                    }
                }
            }
        }

        if (vm.stockSelMode) {
            Row(
                Modifier.align(Alignment.BottomCenter).padding(horizontal = 14.dp, vertical = 14.dp)
                    .clip(RoundedCornerShape(16.dp)).background(C.Card)
                    .border(1.dp, C.Bd, RoundedCornerShape(16.dp)).padding(horizontal = 12.dp, vertical = 8.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
            ) {
                Text("${vm.stockSel.size} مختار", color = C.Tx, fontSize = 14.sp, modifier = Modifier.weight(1f))
                Btn(if (vm.stockSel.size == boxes.size) "إلغاء التحديد" else "تحديد الكل", {
                    if (vm.stockSel.size == boxes.size) vm.stockSel.clear() else boxes.forEach { vm.stockSel.add(it.id) }
                }, kind = 1, fontSize = 13.sp)
                Btn("حذف", {
                    vm.confirm = StoreViewModel.Confirm("تحذف ${vm.stockSel.size} مربع من المخزون؟", "أيوه، احذف") {
                        vm.deleteStockSel()
                    }
                }, kind = 2, fontSize = 13.sp, enabled = vm.stockSel.isNotEmpty())
                Btn("تم", { vm.stockSelMode = false; vm.stockSel.clear() }, fontSize = 13.sp)
            }
        } else {
            Box(
                Modifier.align(Alignment.BottomStart).padding(start = 18.dp, bottom = 18.dp)
                    .clip(RoundedCornerShape(28.dp)).background(C.Ac)
                    .clickable { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
                    .padding(horizontal = 22.dp, vertical = 14.dp)
            ) {
                Text("+ إضافة", color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.Bold, maxLines = 1)
            }
        }
    }
}

@Composable
private fun StockCard(vm: StoreViewModel, box: StockEntity, onClick: () -> Unit) {
    val photos = photosFromJson(box.photosJson)
    val item = box.code.takeIf { it.isNotBlank() }?.let { c -> vm.items.value.list.firstOrNull { it.code == c } }
    val on = vm.stockSel.contains(box.id)
    Column(
        Modifier.fillMaxWidth()
            .then(
                if (vm.stockSelMode && on) Modifier.border(3.dp, C.Red, RoundedCornerShape(12.dp))
                else Modifier.border(1.dp, C.Bd, RoundedCornerShape(12.dp))
            )
            .clip(RoundedCornerShape(12.dp)).background(C.Card).clickable { onClick() }
    ) {
        Box(Modifier.fillMaxWidth().aspectRatio(1f)) {
            if (photos.isEmpty() && box.note.isBlank() && box.qty == 0) {
                Column(
                    Modifier.fillMaxSize().background(C.ImgBg),
                    verticalArrangement = Arrangement.Center, horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    Text("${box.qty}", color = C.Ac, fontSize = 34.sp, fontWeight = FontWeight.Bold)
                    Text("قطعة", color = C.Mut, fontSize = 13.sp)
                }
            } else {
                Cover(photos, Modifier.fillMaxSize())
            }
            if (vm.stockSelMode) {
                Box(
                    Modifier.align(Alignment.TopStart).padding(8.dp).size(26.dp).clip(RoundedCornerShape(13.dp))
                        .background(if (on) C.Red else Color(0x66000000))
                        .border(2.dp, Color.White, RoundedCornerShape(13.dp)),
                    contentAlignment = Alignment.Center,
                ) { Text(if (on) "✓" else "", color = Color.White, fontSize = 15.sp, fontWeight = FontWeight.Bold) }
            }
        }
        Column(Modifier.padding(horizontal = 7.dp, vertical = 6.dp)) {
            Text(box.note.ifBlank { item?.name ?: "بدون ملاحظة" }, color = C.Tx, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
            if (item != null) {
                Text("${N(item.price)} ج • ${box.qty} قطعة", color = C.Mut, fontSize = 13.sp)
            }
            if (box.code.isNotBlank()) {
                Text(box.code, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(top = 4.dp))
            }
        }
    }
}

/** One box: its pictures, its note, how many pieces it holds, and the two things
    the shop does with it. */
@Composable
fun BoxHost(vm: StoreViewModel) {
    val id = vm.stockBoxOpen ?: return
    val boxes by vm.stock.collectAsStateWithLifecycle()
    val box = boxes.firstOrNull { it.id == id } ?: return
    val photos = photosFromJson(box.photosJson)
    var note by remember(box.id) { mutableStateOf(box.note) }
    Sheet(onDismiss = { vm.stockBoxOpen = null }) {
        Column {
            Text("صندوق في المخزون", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
            LazyRow(Modifier.padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(photos) { ref ->
                    Photo(ref, Modifier.size(96.dp).clip(RoundedCornerShape(10.dp)))
                }
            }
            Field("ملاحظة", note, { note = it; vm.setBoxNote(box.id, it) }, Modifier.fillMaxWidth().padding(top = 12.dp))
            Row(Modifier.fillMaxWidth().padding(top = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("العدد", color = C.Mut, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                Box(
                    Modifier.size(32.dp).clip(RoundedCornerShape(9.dp)).background(C.Card)
                        .border(1.dp, C.Bd, RoundedCornerShape(9.dp)).clickable { vm.bumpBox(box.id, -1) },
                    contentAlignment = Alignment.Center,
                ) { Text("−", color = C.Tx, fontSize = 16.sp, fontWeight = FontWeight.Bold) }
                Text("${box.qty}", color = C.Tx, fontSize = 15.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(horizontal = 12.dp))
                Box(
                    Modifier.size(32.dp).clip(RoundedCornerShape(9.dp)).background(C.Card)
                        .border(1.dp, C.Bd, RoundedCornerShape(9.dp)).clickable { vm.bumpBox(box.id, 1) },
                    contentAlignment = Alignment.Center,
                ) { Text("+", color = C.Tx, fontSize = 16.sp, fontWeight = FontWeight.Bold) }
            }
            Btn("أضف للمعرض كقطعة", { vm.boxToGallery(box.id) }, Modifier.fillMaxWidth().padding(top = 14.dp), fontSize = 15.sp)
            Row(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn("حذف الصندوق", { vm.deleteBox(box.id) }, Modifier.weight(1f), kind = 2, fontSize = 14.sp)
                Btn("إغلاق", { vm.stockBoxOpen = null }, Modifier.weight(1f), kind = 1, fontSize = 14.sp)
            }
        }
    }
}
