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
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.statusBarsPadding
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.GridItemSpan
import androidx.compose.foundation.lazy.grid.rememberLazyGridState
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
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
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import com.ahmedeliwa.store.BuildConfig
import com.ahmedeliwa.store.data.Item
import com.ahmedeliwa.store.data.Lists
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.blob
import com.ahmedeliwa.store.data.norm

@Composable
fun GalleryScreen(vm: StoreViewModel) {
    val state by vm.items.collectAsStateWithLifecycle()
    val lists by vm.lists.collectAsStateWithLifecycle()
    Column(Modifier.fillMaxSize().statusBarsPadding()) {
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
    Column(Modifier.padding(horizontal = 14.dp, vertical = 10.dp)) {
        Row(
            Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(C.Card)
                .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).padding(4.dp)
        ) {
            listOf("المعرض", "المعاملات", "المخزون").forEachIndexed { i, label ->
                Box(
                    Modifier.weight(1f).clip(RoundedCornerShape(9.dp))
                        .background(if (vm.tab == i) Color(0x297466F7) else Color.Transparent)
                        .clickable { vm.tab = i }
                        .padding(vertical = 10.dp),
                    contentAlignment = Alignment.Center,
                ) {
                    Text(label, color = if (vm.tab == i) C.Ac else C.Mut, fontSize = 15.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
                }
            }
            Box(
                Modifier.width(44.dp).clip(RoundedCornerShape(9.dp)).clickable { vm.toolsOpen = true }
                    .padding(vertical = 10.dp),
                contentAlignment = Alignment.Center,
            ) { Text("⚙", color = C.Mut, fontSize = 16.sp, maxLines = 1) }
        }
        Text("v${BuildConfig.VERSION_NAME}", color = C.Mut, fontSize = 11.sp, modifier = Modifier.padding(top = 6.dp))
    }
}

@Composable
private fun GalleryBody(vm: StoreViewModel, state: ItemsState, lists: Lists) {
    val q = norm(vm.query)
    val visible = state.list.filter {
        (vm.catFilter.isEmpty() || it.cat == vm.catFilter) && (q.isEmpty() || norm(it.blob()).contains(q))
    }
    val cats = state.list.map { it.cat }.filter { it.isNotBlank() }.groupingBy { it }.eachCount().toList()

    val gridState = rememberLazyGridState()
    /* The pieces can land in the list one by one (the demo fill on a fresh
       install does). A lazy grid keeps whatever it was showing in place when
       rows are added above it, which would open the shop mid-list, so the first
       fill goes back to the top. */
    var wasEmpty by remember { mutableStateOf(true) }
    LaunchedEffect(visible.size) {
        if (wasEmpty && visible.isNotEmpty()) gridState.scrollToItem(0)
        wasEmpty = visible.isEmpty()
    }

    LazyVerticalGrid(
        state = gridState,
        columns = GridCells.Fixed(3),
        modifier = Modifier.fillMaxSize().navigationBarsPadding(),
        contentPadding = PaddingValues(start = 14.dp, end = 14.dp, top = 0.dp, bottom = 24.dp),
        horizontalArrangement = Arrangement.spacedBy(10.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item(span = { GridItemSpan(maxLineSpan) }) {
            Row(Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Field("", vm.query, { vm.query = it }, Modifier.weight(1f), placeholder = "ابحث بالاسم أو الكود أو اللون أو المقاس…")
                Box(
                    Modifier.height(46.dp).width(52.dp).clip(RoundedCornerShape(11.dp)).background(C.Card)
                        .border(1.dp, C.Bd, RoundedCornerShape(11.dp)).clickable { vm.push(Route.Scan) },
                    contentAlignment = Alignment.Center,
                ) { Text("📷", color = C.Tx, fontSize = 18.sp) }
            }
        }
        item(span = { GridItemSpan(maxLineSpan) }) {
            Row(
                Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(vertical = 10.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                Chip("الكل (${state.list.sumOf { it.total }})", vm.catFilter.isEmpty()) { vm.catFilter = "" }
                cats.forEach { (cat, n) ->
                    Chip("$cat ($n)", vm.catFilter == cat) { vm.catFilter = if (vm.catFilter == cat) "" else cat }
                }
            }
        }
        item(span = { GridItemSpan(maxLineSpan) }) {
            Row(Modifier.fillMaxWidth().padding(bottom = 4.dp)) {
                Btn("+ قطعة جديدة", { vm.openEditor(null) }, fontSize = 14.sp, modifier = Modifier.height(40.dp))
            }
        }
        if (vm.ord.isNotEmpty()) {
            item(span = { GridItemSpan(maxLineSpan) }) {
                Box(Modifier.fillMaxWidth().padding(bottom = 4.dp), contentAlignment = Alignment.CenterEnd) {
                    Btn(
                        "أوردر (${vm.ord.sumOf { it.n }})",
                        { vm.push(Route.Order) },
                        fontSize = 14.sp,
                        modifier = Modifier.height(40.dp),
                    )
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
                ItemCard(item) { vm.push(Route.Detail(item.id)) }
            }
        }
    }
}

@Composable
private fun ItemCard(item: Item, onClick: () -> Unit) {
    Column(
        Modifier.fillMaxWidth().clip(RoundedCornerShape(12.dp)).background(C.Card)
            .border(1.dp, C.Bd, RoundedCornerShape(12.dp)).clickable { onClick() }
    ) {
        Box(Modifier.fillMaxWidth().aspectRatio(1f)) {
            Cover(item.photos, Modifier.fillMaxSize())
            Box(
                Modifier.align(Alignment.TopStart).padding(6.dp).clip(RoundedCornerShape(8.dp))
                    .background(if (item.total == 0) C.Red else if (item.total <= 2) C.Amb else C.Ac)
                    .padding(horizontal = 6.dp, vertical = 1.dp)
            ) {
                Text(
                    if (item.total == 0) "خلصت" else "${item.total} متاح",
                    color = Color.White, fontSize = 10.5.sp, fontWeight = FontWeight.Bold, maxLines = 1,
                )
            }
        }
        Column(Modifier.padding(horizontal = 7.dp, vertical = 6.dp)) {
            Text(item.name, color = C.Tx, fontSize = 12.5.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
            Row(
                Modifier.fillMaxWidth().padding(top = 2.dp),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp),
            ) {
                if (item.code.isNotBlank()) Text(item.code, color = C.Mut, fontSize = 10.sp, maxLines = 1)
                Text("${N(item.price)} ج", color = C.Ac, fontSize = 12.5.sp, fontWeight = FontWeight.Bold, maxLines = 1)
            }
            if (item.colors.isNotEmpty()) Dots(item.colors, Modifier.padding(top = 2.dp))
            if (item.loc.isNotBlank()) {
                Text("القسم ${item.loc}", color = C.Mut, fontSize = 10.sp, maxLines = 1, modifier = Modifier.padding(top = 1.dp))
            }
        }
    }
}
