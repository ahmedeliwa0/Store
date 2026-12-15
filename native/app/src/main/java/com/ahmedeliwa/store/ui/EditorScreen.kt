package com.ahmedeliwa.store.ui

import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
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
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.content.FileProvider
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import java.io.File

/** The piece form: the photos, the name and code, the colours, the two prices,
    the place in the shop, and every size with its count. Saving writes the
    piece once, with each picture stored a single time. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun EditorScreen(vm: StoreViewModel) {
    val d = vm.draft ?: return
    val lists by vm.lists.collectAsStateWithLifecycle()
    val ctx = LocalContext.current

    var newColor by remember { mutableStateOf("") }
    var newLoc by remember { mutableStateOf("") }
    var newGrp by remember { mutableStateOf("") }
    var addLocOpen by remember { mutableStateOf(false) }
    var addGrpOpen by remember { mutableStateOf(false) }
    var cameraUri by remember { mutableStateOf<Uri?>(null) }

    val pickPhotos = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(10)) { uris ->
        vm.addPhoto(uris)
    }
    val takePicture = rememberLauncherForActivityResult(ActivityResultContracts.TakePicture()) { ok ->
        if (ok) cameraUri?.let { vm.addPhoto(listOf(it)) }
    }

    /* the form opens as a panel from the bottom, like the piece card */
    Box(Modifier.fillMaxSize().background(Color(0xBB000000))) {
    Column(
        Modifier.align(Alignment.BottomCenter).fillMaxWidth().fillMaxHeight(0.97f)
            .clip(RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp))
            .background(C.Bg)
            .border(1.dp, C.Bd, RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp))
            .navigationBarsPadding().imePadding()
    ) {
        BackBar { vm.pop() }
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 16.dp)) {
            Text(
                if (d.id == null) "قطعة جديدة" else "تعديل القطعة",
                color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 6.dp),
            )

            if (d.photos.isNotEmpty()) {
                LazyRow(Modifier.padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    itemsIndexed(d.photos.toList()) { i, url ->
                        Box(Modifier.size(84.dp)) {
                            Box(
                                Modifier.fillMaxSize().clip(RoundedCornerShape(10.dp))
                                    .border(2.dp, if (i == 0) C.Ac else C.Bd, RoundedCornerShape(10.dp))
                                    .clickable { if (i > 0) { d.photos.removeAt(i); d.photos.add(0, url) } }
                            ) { Photo(url, Modifier.fillMaxSize()) }
                            Box(
                                Modifier.align(Alignment.TopEnd).size(22.dp).clip(CircleShape).background(C.Red)
                                    .clickable { d.photos.removeAt(i) },
                                contentAlignment = Alignment.Center,
                            ) { Text("×", color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.Bold) }
                            if (i == 0) {
                                Box(
                                    Modifier.align(Alignment.BottomStart).padding(4.dp).clip(RoundedCornerShape(6.dp))
                                        .background(C.Ac).padding(horizontal = 5.dp, vertical = 1.dp)
                                ) { Text("الرئيسية", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold) }
                            }
                        }
                    }
                }
            }
            SectionLabel("الصورة")
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn("من المعرض", {
                    pickPhotos.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly))
                }, Modifier.weight(1f), kind = 1, fontSize = 15.sp)
                Btn("تصوير", {
                    val f = File(ctx.cacheDir, "shot_${System.currentTimeMillis()}.jpg")
                    val uri = FileProvider.getUriForFile(ctx, "${ctx.packageName}.files", f)
                    cameraUri = uri
                    takePicture.launch(uri)
                }, Modifier.weight(1f), kind = 1, fontSize = 15.sp)
            }

            Row(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Field("الاسم", d.name, { d.name = it }, Modifier.weight(1f), placeholder = "بناطيل، تيشيرتات…")
                Field("الكود", d.code, { d.code = it }, Modifier.weight(1f))
            }

            Row(Modifier.fillMaxWidth().padding(top = 12.dp), verticalAlignment = Alignment.CenterVertically) {
                Text("الألوان", color = C.Mut, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, modifier = Modifier.weight(1f))
                Chip(if (d.cqP) "أسعار لكل لون ✓" else "سعر لكل لون", d.cqP, fontSize = 12.sp) { d.cqP = !d.cqP }
            }
            if (d.colors.isNotEmpty()) {
                FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    d.colors.toList().forEach { c ->
                        Row(
                            Modifier.clip(RoundedCornerShape(20.dp)).background(C.Ac2).border(1.dp, C.Ac, RoundedCornerShape(20.dp))
                                .padding(start = 12.dp, end = 8.dp, top = 6.dp, bottom = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                        ) {
                            Text(c, color = C.Ac, fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
                            Box(Modifier.padding(start = 6.dp).clickable { d.colors.remove(c) }) {
                                Text("×", color = C.Ac, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }
            Row(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Field("", newColor, { newColor = it }, Modifier.weight(1f), placeholder = "لون جديد")
                Btn("+ لون", {
                    val v = newColor.trim()
                    if (v.isNotEmpty() && !d.colors.contains(v)) d.colors.add(v)
                    newColor = ""
                }, Modifier.width(96.dp), kind = 1, fontSize = 14.sp)
            }

            Row(Modifier.fillMaxWidth().padding(top = 10.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Field("سعر البيع (ج)", d.price, { d.price = it }, Modifier.weight(1f), keyboard = KeyboardType.Decimal)
                Field("سعر الشراء (ج)", d.cost, { d.cost = it }, Modifier.weight(1f), keyboard = KeyboardType.Decimal)
            }

            SectionLabel("القسم (مكان القطعة في المحل)")
            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                lists.locs.forEach { l ->
                    Chip(l, d.loc == l) { d.loc = if (d.loc == l) "" else l }
                }
                Chip("+ مكان") { addLocOpen = !addLocOpen }
            }
            if (addLocOpen) {
                Row(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Field("", newLoc, { newLoc = it }, Modifier.weight(1f), placeholder = "اسم المكان")
                    Btn("ضيف", {
                        vm.addLocation(newLoc)
                        newLoc = ""
                        addLocOpen = false
                    }, Modifier.width(80.dp), kind = 1, fontSize = 14.sp)
                }
            }

            SectionLabel("التبويب")
            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                lists.grps.forEach { g ->
                    Chip(g.n, d.grp == g.k) { d.grp = if (d.grp == g.k) "" else g.k }
                }
                Chip("+ قسم") { addGrpOpen = !addGrpOpen }
            }
            if (addGrpOpen) {
                Row(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    Field("", newGrp, { newGrp = it }, Modifier.weight(1f), placeholder = "اسم القسم")
                    Btn("ضيف", {
                        vm.addGrp(newGrp)
                        newGrp = ""
                        addGrpOpen = false
                    }, Modifier.width(80.dp), kind = 1, fontSize = 14.sp)
                }
            }

            SectionLabel("المقاس والعدد والسعر")
            d.rows.forEachIndexed { i, r ->
                Column(Modifier.fillMaxWidth().padding(vertical = 8.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(5.dp)) {
                        listOf("size" to "مقاس", "age" to "عمر", "both" to "مقاس وعمر").forEach { (k, label) ->
                            Chip(label, r.t == k, fontSize = 11.sp) { r.t = k }
                        }
                        Spacer(Modifier.weight(1f))
                        Box(
                            Modifier.size(30.dp).clip(RoundedCornerShape(9.dp)).background(C.Card)
                                .border(1.dp, C.Red, RoundedCornerShape(9.dp)).clickable { d.rows.removeAt(i) },
                            contentAlignment = Alignment.Center,
                        ) { Text("×", color = C.Red, fontSize = 15.sp, fontWeight = FontWeight.Bold) }
                    }
                    if (r.t == "both") {
                        Row(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Field("المقاس", r.a, { r.a = it }, Modifier.weight(1f), placeholder = "مثلاً: L / 42")
                            Field("العمر", r.b, { r.b = it }, Modifier.weight(1f), placeholder = "مثلاً: 10 سنين")
                        }
                    } else {
                        Row(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            Field("", r.s, { r.s = it }, Modifier.weight(1f), placeholder = if (r.t == "age") "مثلاً: 10 سنين" else "مثلاً: 42 / L")
                            if (d.colors.isEmpty()) {
                                Field("العدد", r.q, { r.q = it }, Modifier.width(72.dp), keyboard = KeyboardType.Number)
                            }
                            Field("سعر", r.pr, { r.pr = it }, Modifier.width(84.dp), placeholder = d.price, keyboard = KeyboardType.Decimal)
                        }
                    }
                    if (d.colors.isNotEmpty()) {
                        d.colors.toList().chunked(2).forEach { pair ->
                            Row(Modifier.fillMaxWidth().padding(top = 6.dp), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                pair.forEach { c ->
                                    Column(Modifier.weight(1f)) {
                                        Field(c, r.cq[c] ?: "", { r.cq[c] = it }, Modifier.fillMaxWidth(), keyboard = KeyboardType.Number)
                                        if (d.cqP) {
                                            Field("سعر", r.cqPr[c] ?: "", { r.cqPr[c] = it }, Modifier.fillMaxWidth(), placeholder = d.price, keyboard = KeyboardType.Decimal)
                                        }
                                    }
                                }
                                if (pair.size == 1) Spacer(Modifier.weight(1f))
                            }
                        }
                    }
                    Divider(Modifier.padding(top = 8.dp))
                }
            }
            FlowRow(
                Modifier.padding(top = 6.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Chip("المقاسات الجاهزة ✎", false, fontSize = 12.5.sp) { vm.openSizesEdit() }
                lists.sizes().forEach { s -> Chip("+ $s", fontSize = 12.5.sp) { vm.addPresetSize(s) } }
            }
            Btn("+ مقاس", { vm.addRow() }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 14.sp)

            Row(Modifier.fillMaxWidth().padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn("حفظ", { vm.saveDraft() }, Modifier.weight(1f), kind = 3)
                Btn("إلغاء", { vm.pop() }, Modifier.weight(1f), kind = 1)
            }
            val itemId = d.id
            if (itemId != null) {
                Btn("حذف القطعة", { vm.askDelete(itemId) }, Modifier.fillMaxWidth().padding(top = 12.dp), kind = 2, fontSize = 14.sp)
            }
            Spacer(Modifier.height(24.dp))
        }
    }
    }
}
