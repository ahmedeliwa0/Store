package com.ahmedeliwa.store.ui

import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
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
import androidx.compose.ui.window.Dialog
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ahmedeliwa.store.data.StockEntity
import com.ahmedeliwa.store.data.photosFromJson

/** The pieces the shop photographs and keeps aside, waiting to become pieces in
    the gallery. */
@Composable
fun StockScreen(vm: StoreViewModel) {
    val boxes by vm.stock.collectAsStateWithLifecycle()
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(10)) { uris ->
        vm.addStockBox(uris)
    }
    Column(Modifier.fillMaxSize().navigationBarsPadding()) {
        Row(Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 10.dp), verticalAlignment = Alignment.CenterVertically) {
            Text("المخزون", color = C.Tx, fontSize = 16.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
            Btn(
                "+ صندوق",
                { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                kind = 1, fontSize = 14.sp, modifier = Modifier.height(40.dp),
            )
        }
        if (boxes.isEmpty()) {
            Box(Modifier.fillMaxSize(), contentAlignment = Alignment.TopCenter) {
                Text("مفيش صناديق في المخزون", color = C.Mut, fontSize = 14.sp, modifier = Modifier.padding(top = 40.dp))
            }
        } else {
            LazyVerticalGrid(
                columns = GridCells.Fixed(3),
                modifier = Modifier.fillMaxSize(),
                contentPadding = PaddingValues(start = 14.dp, end = 14.dp, bottom = 24.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
            ) {
                items(boxes, key = { it.id }) { box ->
                    BoxCard(box) { vm.stockBoxOpen = box.id }
                }
            }
        }
    }
}

@Composable
private fun BoxCard(box: StockEntity, onClick: () -> Unit) {
    val photos = photosFromJson(box.photosJson)
    Column(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(C.Card)
            .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).clickable { onClick() }
    ) {
        Box(Modifier.fillMaxWidth().aspectRatio(1f)) {
            Cover(photos, Modifier.fillMaxSize())
            if (box.qty > 0) {
                Box(
                    Modifier.align(Alignment.TopStart).padding(6.dp).clip(RoundedCornerShape(8.dp))
                        .background(C.Ac).padding(horizontal = 6.dp, vertical = 1.dp)
                ) { Text("${box.qty}", color = Color.White, fontSize = 10.5.sp, fontWeight = FontWeight.Bold) }
            }
        }
        Column(Modifier.padding(horizontal = 7.dp, vertical = 6.dp)) {
            Text(box.note.ifBlank { "بدون ملاحظة" }, color = C.Tx, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
            Text("${photos.size} صورة", color = C.Mut, fontSize = 10.sp, modifier = Modifier.padding(top = 2.dp))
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
    Dialog(onDismissRequest = { vm.stockBoxOpen = null }) {
        Column(
            Modifier.clip(RoundedCornerShape(18.dp)).background(C.Bg).border(1.dp, C.Bd, RoundedCornerShape(18.dp))
                .padding(18.dp)
        ) {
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
