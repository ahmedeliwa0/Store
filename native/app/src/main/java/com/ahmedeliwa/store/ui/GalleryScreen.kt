package com.ahmedeliwa.store.ui

import androidx.compose.foundation.ExperimentalFoundationApi
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.awaitLongPressOrCancellation
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.grid.rememberLazyGridState
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ahmedeliwa.store.data.Item
import com.ahmedeliwa.store.data.Lists
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.colorsOf
import com.ahmedeliwa.store.data.norm

/** The three tabs at the top, the way the web page has them: one row inside a
    card, the chosen tab painted by a pill, and the tools button at the end. */
@Composable
fun GalleryScreen(vm: StoreViewModel) {
    val state by vm.items.collectAsStateWithLifecycle()
    val lists by vm.lists.collectAsStateWithLifecycle()
    Column(Modifier.fillMaxSize().statusBarsPadding().background(C.Bg)) {
        Header(vm)
        when (vm.tab) {
            0 -> GalleryBody(vm, state, lists)
            1 -> SalesScreen(vm)
            else -> StockScreen(vm)
        }
    }
}

@Composable
private fun Header(vm: StoreViewModel) {
    Row(
        Modifier.fillMaxWidth().padding(start = 14.dp, end = 14.dp, top = 10.dp)
            .clip(RoundedCornerShape(12.dp)).background(C.Card)
            .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(4.dp),
        horizontalArrangement = Arrangement.spacedBy(6.dp),
    ) {
        listOf("المعرض", "المعاملات", "المخزون").forEachIndexed { i, label ->
            Box(
                Modifier.weight(1f).clip(RoundedCornerShape(9.dp))
                    .background(if (vm.tab == i) Color(0x297466F7) else Color.Transparent)
                    .border(1.dp, if (vm.tab == i) Color(0x807466F7) else Color.Transparent, RoundedCornerShape(9.dp))
                    .clickable { vm.tab = i }
                    .padding(vertical = 10.dp),
                contentAlignment = Alignment.Center,
            ) {
                Text(label, color = if (vm.tab == i) C.Ac else C.Mut, fontSize = 16.sp,
                    fontWeight = FontWeight.SemiBold, maxLines = 1)
            }
        }
        Box(
            Modifier.width(46.dp).clip(RoundedCornerShape(9.dp)).clickable { vm.toolsOpen = true }
                .padding(vertical = 10.dp),
            contentAlignment = Alignment.Center,
        ) {
            androidx.compose.material3.Icon(
                androidx.compose.ui.res.painterResource(com.ahmedeliwa.store.R.drawable.ic_gear),
                contentDescription = "أدوات", tint = C.Mut, modifier = Modifier.size(22.dp),
            )
        }
    }
}

@Composable
private fun GalleryBody(vm: StoreViewModel, state: ItemsState, lists: Lists) {
    val f = vm.filters
    val q = norm(vm.query)
    val buckets = priceBuckets(state.list)
    val facets = facetDefs(state.list, lists)
    val matched = state.list.filter { matchesF(it, buckets, f) }
    var visible = matched.filter { (!f.lowF || it.total <= LOW) && (q.isEmpty() || itemSearchHit(it, lists, q)) }
    if (f.lowF) visible = visible.sortedBy { it.total }

    val gridState = rememberLazyGridState()
    var wasEmpty by remember { mutableStateOf(true) }
    LaunchedEffect(visible.size) {
        if (wasEmpty && visible.isNotEmpty()) gridState.scrollToItem(0)
        wasEmpty = visible.isEmpty()
    }

    val lowCount = state.list.count { it.total <= LOW && matchesF(it, buckets, f) }
    val lowSizes = vm.lowSizes(state.list)

    Box(Modifier.fillMaxSize()) {
        LazyVerticalGrid(
            state = gridState,
            columns = GridCells.Fixed(3),
            modifier = Modifier.fillMaxSize(),
            contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 12.dp, bottom = 90.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
        ) {
            item(span = { GridItemSpan(maxLineSpan) }) { SearchRow(vm) }

            item(span = { GridItemSpan(maxLineSpan) }) {
                Row(
                    Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(vertical = 10.dp),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Chip("الكل (${matched.sumOf { it.total }})", f.qv("cat").isEmpty()) { f.drop("cat") }
                    (facets.firstOrNull { it.k == "cat" }?.vals ?: emptyList()).forEach { v ->
                        Chip("${v.label} (${v.n})", f.qv("cat").contains(v.v)) {
                            if (f.qv("cat").contains(v.v)) f.drop("cat") else f.toggle("cat", v.v)
                        }
                    }
                }
            }

            item(span = { GridItemSpan(maxLineSpan) }) {
                Row(
                    Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                ) {
                    Chip("الناقص ($lowCount)", f.lowF, color = C.Amb) { f.lowF = !f.lowF }
                    Chip("＋ فلتر", false, dashed = true) { vm.filterSheetOpen = true }
                    Chip("الكل", f.qv("grp").isEmpty()) { f.drop("grp") }
                    (facets.firstOrNull { it.k == "grp" }?.vals ?: emptyList()).forEach { v ->
                        Chip("${v.label} (${v.n})", f.qv("grp").contains(v.v)) {
                            if (f.qv("grp").contains(v.v)) f.drop("grp") else f.toggle("grp", v.v)
                        }
                    }
                }
            }

            if (f.lOpen) {
                val lf = facets.firstOrNull { it.k == "loc" }
                if (lf != null) {
                    item(span = { GridItemSpan(maxLineSpan) }) {
                        Row(
                            Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 6.dp),
                            horizontalArrangement = Arrangement.spacedBy(6.dp),
                        ) {
                            Chip("كل الأقسام", f.qv("loc").isEmpty()) { f.drop("loc") }
                            lf.vals.forEach { v ->
                                Chip("${v.label} (${v.n})", f.qv("loc").contains(v.v)) {
                                    if (f.qv("loc").contains(v.v)) f.drop("loc") else f.toggle("loc", v.v)
                                }
                            }
                        }
                    }
                }
            }

            if (f.sel.any { it.value.isNotEmpty() }) {
                item(span = { GridItemSpan(maxLineSpan) }) {
                    Row(
                        Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(top = 4.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Text("الفلاتر:", color = C.Mut, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                        f.sel.forEach { (k, set) ->
                            set.forEach { v ->
                                val lbl = when (k) {
                                    "grp" -> lists.grpName(v).ifBlank { v }
                                    "loc" -> "قسم $v"
                                    else -> v
                                }
                                Chip("$lbl ×", true) { f.toggle(k, v) }
                            }
                        }
                        Chip("مسح الكل", false, color = C.Red) { f.clear() }
                    }
                }
            }

            item(span = { GridItemSpan(maxLineSpan) }) {
                Row(Modifier.fillMaxWidth().padding(top = 10.dp, bottom = 10.dp)) {
                    Btn("+ قطعة جديدة", { vm.openEditor(null) }, kind = 3, fontSize = 14.sp)
                }
            }

            if (lowSizes.isNotEmpty()) {
                item(span = { GridItemSpan(maxLineSpan) }) {
                    Row(
                        Modifier.fillMaxWidth().padding(bottom = 10.dp).clip(RoundedCornerShape(14.dp))
                            .background(C.Card).border(1.dp, C.Amb, RoundedCornerShape(14.dp))
                            .clickable { vm.lowOpen = true }.padding(horizontal = 12.dp, vertical = 10.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(10.dp),
                    ) {
                        Column(Modifier.weight(1f)) {
                            Text("خلص ${lowSizes.size} مقاس", color = C.Amb, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                            Text("${lowSizes.size} مقاس ناقص — اضغط للقائمة", color = C.Mut, fontSize = 13.sp)
                        }
                        Box(
                            Modifier.clip(RoundedCornerShape(9.dp)).background(C.Card)
                                .border(1.dp, C.Bd, RoundedCornerShape(9.dp)).padding(horizontal = 12.dp, vertical = 7.dp)
                        ) { Text("اعرض", color = C.Tx, fontSize = 13.sp, fontWeight = FontWeight.Bold) }
                    }
                }
            }

            if (visible.isEmpty()) {
                item(span = { GridItemSpan(maxLineSpan) }) {
                    Box(Modifier.fillMaxWidth().padding(top = 40.dp), contentAlignment = Alignment.Center) {
                        Text(
                            when {
                                !state.ready -> "جاري التحميل…"
                                state.list.isEmpty() -> "لسه مفيش قطع. دوس \"قطعة جديدة\"."
                                else -> "مفيش نتائج"
                            },
                            color = C.Mut, fontSize = 14.sp,
                        )
                    }
                }
            } else {
                items(visible, key = { it.id }) { item ->
                    ItemCard(item, vm) { vm.push(Route.Detail(item.id)) }
                }
            }
        }

        val ring = vm.ring
        if (ring != null) {
            val dens = androidx.compose.ui.platform.LocalDensity.current
            val piece = vm.item(ring.id)
            /* the web dims the page behind the ring and puts the piece's own
               picture in the middle of it */
            Box(Modifier.fillMaxSize().background(Color(0xAD04040A)).clickable(
                interactionSource = remember { androidx.compose.foundation.interaction.MutableInteractionSource() },
                indication = null,
            ) { vm.ringClose() })
            Box(
                Modifier.offset {
                    androidx.compose.ui.unit.IntOffset(
                        with(dens) { (ring.cx - 27f).dp.roundToPx() },
                        with(dens) { (ring.cy - 27f).dp.roundToPx() },
                    )
                }.size(54.dp).clip(CircleShape).background(C.ImgBg)
                    .border(1.dp, C.Bd, CircleShape),
            ) { Cover(piece?.photos ?: emptyList(), Modifier.fillMaxSize()) }
            listOf(
                com.ahmedeliwa.store.R.drawable.ic_cart to "بيع",
                com.ahmedeliwa.store.R.drawable.ic_pen to "تعديل",
                com.ahmedeliwa.store.R.drawable.ic_bar to "باركود",
                com.ahmedeliwa.store.R.drawable.ic_copy to "كود",
            ).forEachIndexed { i, (icon, label) ->
                val a = Math.toRadians(ring.angs.getOrElse(i) { -90.0 + i * 90.0 })
                val bx = ring.cx + (Math.cos(a) * ring.r).toFloat()
                val by = ring.cy + (Math.sin(a) * ring.r).toFloat()
                val on = ring.hot == i
                Column(
                    Modifier.offset {
                        androidx.compose.ui.unit.IntOffset(
                            with(dens) { (bx - 30f).dp.roundToPx() },
                            with(dens) { (by - 30f).dp.roundToPx() },
                        )
                    }.size(60.dp).clip(CircleShape)
                        .background(if (on) C.Ac else C.Card)
                        .border(1.dp, if (on) C.Ac else C.Bd, CircleShape)
                        .clickable {
                            vm.ring = StoreViewModel.Ring(ring.id, ring.cx, ring.cy, i, ring.r, ring.angs)
                            vm.ringPick()
                        },
                    verticalArrangement = Arrangement.Center,
                    horizontalAlignment = Alignment.CenterHorizontally,
                ) {
                    androidx.compose.material3.Icon(
                        androidx.compose.ui.res.painterResource(icon), contentDescription = label,
                        tint = if (on) Color.White else C.Tx,
                        modifier = Modifier.size(20.dp),
                    )
                    Text(label, color = if (on) Color.White else C.Tx, fontSize = 9.sp, maxLines = 1)
                }
            }
        }

        /* the order button the web app floats over the grid, at the end edge */
        Row(
            Modifier.align(Alignment.BottomEnd).padding(end = 18.dp, bottom = 18.dp)
                .clip(RoundedCornerShape(22.dp)).background(Color(0x294CD68A))
                .border(1.dp, Color(0x734CD68A), RoundedCornerShape(22.dp))
                .clickable { vm.push(Route.Order) }
                .padding(horizontal = 16.dp, vertical = 9.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp),
        ) {
            androidx.compose.material3.Icon(
                androidx.compose.ui.res.painterResource(com.ahmedeliwa.store.R.drawable.ic_rcpt),
                contentDescription = null, tint = C.Ok, modifier = Modifier.size(17.dp),
            )
            Text(
                if (vm.ord.isEmpty()) "أوردر" else "أوردر (${vm.ord.sumOf { it.n }})",
                color = C.Ok, fontSize = 14.sp, fontWeight = FontWeight.Bold, maxLines = 1,
            )
        }
    }
}

@Composable
private fun SearchRow(vm: StoreViewModel) {
    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
        BasicTextField(
            value = vm.query,
            onValueChange = { vm.query = it },
            singleLine = true,
            textStyle = TextStyle(color = C.Tx, fontSize = 16.sp),
            cursorBrush = SolidColor(C.Ac),
            modifier = Modifier.weight(1f).clip(RoundedCornerShape(9.dp)).background(C.Card)
                .border(1.dp, C.Bd, RoundedCornerShape(9.dp)).padding(horizontal = 10.dp, vertical = 6.dp),
            decorationBox = { inner ->
                Box {
                    if (vm.query.isEmpty()) Text("ابحث بالاسم أو الكود أو اللون أو المقاس…", color = C.Mut.copy(alpha = 0.7f), fontSize = 14.sp)
                    inner()
                }
            },
        )
        Box(
            Modifier.clip(RoundedCornerShape(9.dp)).background(C.Card)
                .border(1.dp, C.Bd, RoundedCornerShape(9.dp)).clickable { vm.push(Route.Scan) }
                .padding(horizontal = 12.dp, vertical = 10.dp),
            contentAlignment = Alignment.Center,
        ) { Text("📷", color = C.Tx, fontSize = 16.sp) }
    }
}

@OptIn(androidx.compose.foundation.ExperimentalFoundationApi::class)
@Composable
private fun ItemCard(item: Item, vm: StoreViewModel, onClick: () -> Unit) {
    var origin by remember { mutableStateOf(Offset.Zero) }
    val dens = androidx.compose.ui.platform.LocalDensity.current
    val cfg = androidx.compose.ui.platform.LocalConfiguration.current
    Column(
        Modifier.fillMaxWidth()
            .clip(RoundedCornerShape(12.dp)).background(C.Card)
            .border(1.dp, C.Bd, RoundedCornerShape(12.dp))
            .onGloballyPositioned { origin = it.positionInRoot() }
            .pointerInput(item.id) {
                /* a real long press: the ring opens when the finger has rested,
                   without having to drag first, and then follows it */
                awaitEachGesture {
                    val down = awaitFirstDown(requireUnconsumed = false)
                    val held = awaitLongPressOrCancellation(down.id) ?: return@awaitEachGesture
                    with(dens) {
                        vm.ringOpen(
                            item.id,
                            (origin.x + held.position.x).toDp().value,
                            (origin.y + held.position.y).toDp().value,
                            cfg.screenWidthDp.toFloat(), cfg.screenHeightDp.toFloat(),
                        )
                    }
                    while (true) {
                        val ev = awaitPointerEvent()
                        val ch = ev.changes.firstOrNull { it.id == down.id } ?: break
                        if (ch.pressed) {
                            with(dens) {
                                vm.ringMove((origin.x + ch.position.x).toDp().value, (origin.y + ch.position.y).toDp().value)
                            }
                            ch.consume()
                        } else {
                            vm.ringPick()
                            break
                        }
                    }
                }
            }
            .clickable { if (vm.ring == null) onClick() }
    ) {
        Box(Modifier.fillMaxWidth().aspectRatio(1f)) {
            Cover(item.photos, Modifier.fillMaxSize())
            Box(
                Modifier.align(Alignment.TopStart).padding(6.dp).clip(RoundedCornerShape(8.dp))
                    .background(if (item.total == 0) C.Red else if (item.total <= LOW) C.Amb else C.Ac)
                    .padding(horizontal = 6.dp, vertical = 1.dp)
            ) {
                Text(
                    if (item.total == 0) "خلصت" else "${item.total} متاح",
                    color = Color.White, fontSize = 10.5.sp, fontWeight = FontWeight.Bold, maxLines = 1,
                )
            }
        }
        Column(Modifier.padding(start = 7.dp, end = 7.dp, top = 6.dp, bottom = 7.dp)) {
            Text(item.name, color = C.Tx, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
            Row(
                Modifier.fillMaxWidth().padding(top = 3.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                if (item.code.isNotBlank()) {
                    Text(item.code, color = C.Mut, fontSize = 10.sp, maxLines = 1)
                }
                Text("${N(item.price)} ج", color = C.Ac, fontSize = 12.5.sp, fontWeight = FontWeight.Bold, maxLines = 1)
            }
            if (item.colors.isNotEmpty()) Dots(item.colors, Modifier.padding(top = 3.dp))
            if (item.loc.isNotBlank()) {
                Text("القسم ${item.loc}", color = C.Mut, fontSize = 10.sp, maxLines = 1, modifier = Modifier.padding(top = 1.dp))
            }
        }
    }
}

/** The filter sheet: built from the pieces themselves, one block per property. */
@OptIn(ExperimentalLayoutApi::class)
@Composable
fun FilterSheet(vm: StoreViewModel) {
    if (!vm.filterSheetOpen) return
    val state by vm.items.collectAsStateWithLifecycle()
    val lists by vm.lists.collectAsStateWithLifecycle()
    val f = vm.filters
    val facets = facetDefs(state.list, lists)
    Sheet(onDismiss = { vm.filterSheetOpen = false }) {
        Column {
            Text("الفلاتر", color = C.Tx, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
            Text("كل خاصية في القطعة بتبان هنا لوحدها — ضيف أي حقل جديد للقطعة وهتلاقيه",
                color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 4.dp))
            if (facets.isEmpty()) {
                Box(Modifier.fillMaxWidth().padding(top = 30.dp), contentAlignment = Alignment.Center) {
                    Text("مفيش خصائص للفلترة لسه", color = C.Mut, fontSize = 14.sp)
                }
            }
            facets.forEach { d ->
                val sel = f.qv(d.k)
                Column(Modifier.padding(top = 12.dp)) {
                    Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
                        Text(d.label, color = C.Tx, fontSize = 14.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                        Text(if (sel.isEmpty()) "—" else "${sel.size} مختار", color = C.Mut, fontSize = 13.sp)
                    }
                    FlowRow(
                        Modifier.fillMaxWidth().padding(top = 6.dp),
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp),
                    ) {
                        d.vals.take(40).forEach { v ->
                            Chip("${v.label} (${v.n})", sel.contains(v.v)) { f.toggle(d.k, v.v) }
                        }
                    }
                }
            }
            Row(Modifier.fillMaxWidth().padding(top = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Btn("تمام", { vm.filterSheetOpen = false }, Modifier.weight(1f))
                Btn("مسح الكل", { f.clear() }, Modifier.weight(1f), kind = 1)
            }
        }
    }
}
