package com.ahmedeliwa.store.ui

import android.app.Application
import android.net.Uri
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateMapOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.ahmedeliwa.store.StoreApp
import com.ahmedeliwa.store.data.ColorQty
import com.ahmedeliwa.store.data.Grp
import com.ahmedeliwa.store.data.Item
import com.ahmedeliwa.store.data.Lists
import com.ahmedeliwa.store.data.SizeRow
import com.ahmedeliwa.store.data.photosToJson
import com.ahmedeliwa.store.data.uid
import com.ahmedeliwa.store.photo.DriveAuth
import com.ahmedeliwa.store.photo.PhotoCodec
import com.ahmedeliwa.store.photo.PhotoStore
import com.ahmedeliwa.store.photo.Photos
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

sealed interface Route {
    data object Gallery : Route
    data class Detail(val id: String) : Route
    data class Editor(val id: String?) : Route
}

data class ItemsState(val list: List<Item> = emptyList(), val ready: Boolean = false)

/** The piece as the form holds it: text fields stay text, so a half-typed price
    never becomes a number behind the shop's back. */
class Draft(val id: String?) {
    val photos = mutableStateListOf<String>()
    var name by mutableStateOf("")
    var code by mutableStateOf("")
    val colors = mutableStateListOf<String>()
    var price by mutableStateOf("")
    var cost by mutableStateOf("")
    var loc by mutableStateOf("")
    var grp by mutableStateOf("")

    class Row(
        t: String = "size",
        s: String = "",
        a: String = "",
        b: String = "",
        q: String = "1",
        pr: String = "",
    ) {
        var t by mutableStateOf(t)
        var s by mutableStateOf(s)
        var a by mutableStateOf(a)
        var b by mutableStateOf(b)
        var q by mutableStateOf(q)
        var pr by mutableStateOf(pr)
        val cq = mutableStateMapOf<String, String>()
        val cqPr = mutableStateMapOf<String, String>()
    }

    val rows = mutableStateListOf<Row>()
}

class StoreViewModel(app: Application) : AndroidViewModel(app) {

    private val repo = (app as StoreApp).repo

    val items = repo.items.map { ItemsState(it, true) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, ItemsState())

    val lists = repo.lists.stateIn(viewModelScope, SharingStarted.Eagerly, Lists())

    private val stack = mutableStateListOf<Route>(Route.Gallery)
    val route: Route get() = stack.last()

    var tab by mutableStateOf(0)
    var query by mutableStateOf("")
    var catFilter by mutableStateOf("")
    var toastText by mutableStateOf<String?>(null)
    var askExit by mutableStateOf(false)
    var draft by mutableStateOf<Draft?>(null)
    var busy by mutableStateOf<String?>(null)
    var pendingScreen by mutableStateOf<String?>(null)
    var driveConnected by mutableStateOf(false)
    var driveError by mutableStateOf<String?>(null)
    var toolsOpen by mutableStateOf(false)
    var connectDrive: (() -> Unit)? = null

    class Confirm(val message: String, val ok: String, val run: () -> Unit)

    var confirm by mutableStateOf<Confirm?>(null)

    fun push(r: Route) {
        stack.add(r)
    }

    /** one step back; false when the shop is on the first screen and the app
        should ask before leaving */
    fun pop(): Boolean {
        if (stack.size <= 1) return false
        val leaving = stack.removeAt(stack.size - 1)
        if (leaving is Route.Editor) draft = null
        return true
    }

    fun popToGallery() {
        while (stack.size > 1) stack.removeAt(stack.size - 1)
        draft = null
    }

    fun toast(msg: String?) {
        toastText = msg
    }

    fun item(id: String): Item? = items.value.list.firstOrNull { it.id == id }

    fun openEditor(id: String?) {
        val it = id?.let { item(it) }
        val d = Draft(it?.id)
        if (it != null) {
            d.photos.addAll(it.photos)
            d.name = it.name
            d.code = it.code
            d.colors.addAll(it.colors)
            d.price = if (it.price == 0.0) "" else trimNumber(it.price)
            d.cost = it.cost?.let { c -> trimNumber(c) } ?: ""
            d.loc = it.loc
            d.grp = it.grp
            it.sizes.forEach { r ->
                val row = Draft.Row(
                    t = r.t,
                    s = r.s,
                    a = r.a,
                    b = r.b,
                    q = if (r.q > 0) r.q.toString() else "1",
                    pr = r.pr?.let { p -> trimNumber(p) } ?: "",
                )
                r.cq.forEach { e ->
                    row.cq[e.c] = e.q.toString()
                    e.pr?.let { p -> row.cqPr[e.c] = trimNumber(p) }
                }
                d.rows.add(row)
            }
        }
        if (d.rows.isEmpty()) d.rows.add(Draft.Row())
        draft = d
        push(Route.Editor(id))
    }

    fun addRow() {
        val d = draft ?: return
        val row = Draft.Row(t = d.rows.lastOrNull()?.t ?: "size")
        if (d.colors.isNotEmpty()) row.cq[d.colors.first()] = "1"
        d.rows.add(row)
    }

    fun addPresetSize(s: String) {
        val d = draft ?: return
        if (d.rows.any { it.s.trim() == s.trim() }) {
            toast("المقاس موجود")
            return
        }
        val row = Draft.Row(s = s, q = "0")
        if (d.colors.isNotEmpty()) row.cq[d.colors.first()] = "0"
        d.rows.add(row)
    }

    fun addPhoto(uris: List<Uri>) {
        val d = draft ?: return
        if (uris.isEmpty()) return
        val ctx = getApplication<Application>()
        viewModelScope.launch {
            var ok = 0
            uris.forEach { uri ->
                busy = "جاري تجهيز الصورة ${ok + 1} من ${uris.size}…"
                runCatching { PhotoCodec.fromUri(ctx, uri) }
                    .onSuccess { bytes ->
                        d.photos.add(PhotoStore.saveNew(ctx, bytes))
                        ok++
                    }
                    .onFailure { toast("الصورة فشلت (${it.message ?: ""})") }
            }
            busy = null
            syncPending()
        }
    }

    fun saveDraft() {
        val d = draft ?: return
        val name = d.name.trim()
        if (name.isEmpty()) {
            toast("اكتب الاسم")
            return
        }
        val price = d.price.trim().toDoubleOrNull()
        if (price == null || price < 0) {
            toast("اكتب السعر")
            return
        }
        if (photosToJson(d.photos.toList()).length > 400_000) {
            toast("الصور كتيرة، شيل بعضها")
            return
        }
        val colors = d.colors.map { it.trim() }.filter { it.isNotEmpty() }.distinct()
        val rows = mutableListOf<SizeRow>()
        val seen = mutableSetOf<String>()
        for (r in d.rows) {
            val both = r.t == "both"
            val s = if (both) listOf(r.a.trim(), r.b.trim()).filter { it.isNotEmpty() }.joinToString(" / ")
            else r.s.trim()
            if (s.isEmpty()) continue
            val key = if (both) "b|${r.a.trim().lowercase()}|${r.b.trim().lowercase()}"
            else (if (r.t == "age") "a|" else "s|") + s.lowercase()
            if (!seen.add(key)) {
                toast("المقاس $s متكرر — ادمجه في صف واحد")
                return
            }
            val cq = if (colors.isNotEmpty()) colors.map { c ->
                val q = (r.cq[c] ?: "").toIntOrNull() ?: 0
                ColorQty(c, q.coerceAtLeast(0), r.cqPr[c]?.toDoubleOrNull()?.takeIf { it >= 0 })
            } else emptyList()
            rows.add(
                SizeRow(
                    s = s,
                    t = r.t,
                    a = if (both) r.a.trim() else "",
                    b = if (both) r.b.trim() else "",
                    q = if (colors.isNotEmpty()) cq.sumOf { it.q } else (r.q.toIntOrNull() ?: 0).coerceAtLeast(0),
                    cq = cq,
                    pr = r.pr.trim().toDoubleOrNull()?.takeIf { it >= 0 },
                )
            )
        }
        val item = Item(
            id = d.id ?: uid("i"),
            name = name,
            code = d.code.trim(),
            cat = name,
            color = colors.joinToString("، "),
            price = price,
            cost = d.cost.trim().toDoubleOrNull()?.takeIf { it >= 0 },
            loc = d.loc,
            grp = d.grp,
            photos = d.photos.toList(),
            sizes = rows,
        )
        viewModelScope.launch {
            repo.save(item)
            toast("اتحفظت")
            pop()
            syncPending()
        }
    }

    fun askDelete(id: String) {
        confirm = Confirm("تحذف القطعة دي؟ سجل مبيعاتها هيفضل موجود.", "أيوه، احذف") {
            viewModelScope.launch {
                repo.delete(id)
                popToGallery()
            }
        }
    }

    fun addLocation(name: String) {
        val n = name.trim()
        if (n.isEmpty()) return
        val l = lists.value
        if (l.locs.contains(n)) return
        viewModelScope.launch { repo.saveLists(l.copy(locs = l.locs + n)) }
        draft?.loc = n
    }

    fun addGrp(name: String) {
        val n = name.trim()
        if (n.isEmpty()) return
        val l = lists.value
        if (l.grps.any { it.n == n }) {
            draft?.grp = l.grps.first { it.n == n }.k
            return
        }
        val k = "c" + System.currentTimeMillis().toString(36)
        viewModelScope.launch { repo.saveLists(l.copy(grps = l.grps + Grp(k, n))) }
        draft?.grp = k
    }

    fun onDriveConnected() {
        driveConnected = true
        driveError = null
        toast("درايف اتوصل")
        syncPending()
    }

    fun onDriveError(message: String) {
        driveConnected = false
        driveError = message
    }

    /** Every picture that only lives on this phone goes up to the shop's Drive,
        and the piece is rewritten to point at the Drive file instead. A picture
        that cannot go up stays where it is and is tried again next time. */
    fun syncPending() {
        if (!DriveAuth.connected()) return
        val ctx = getApplication<Application>()
        viewModelScope.launch {
            val pending = runCatching { repo.pendingPhotos() }.getOrDefault(emptyList())
            var moved = 0
            for (item in pending) {
                var changed = false
                val refs = item.photos.map { ref ->
                    if (!ref.startsWith("local:")) ref else {
                        val up = Photos.repo?.upload(ref, uploadName(item, ref))
                        if (up == null) ref else {
                            changed = true
                            moved++
                            up
                        }
                    }
                }
                if (changed) repo.save(item.copy(photos = refs))
            }
            if (moved > 0) toast("اترفع $moved صورة على درايف")
            runCatching { PhotoStore.trim(ctx) }
        }
    }

    private fun uploadName(item: Item, ref: String): String {
        val clean = item.name.ifBlank { "قطعة" }.replace(Regex("[\\\\/:*?\"<>|]"), "-").take(40)
        return clean + "-" + ref.removePrefix("local:").takeLast(12)
    }

    fun openPending(list: List<Item>) {
        val p = pendingScreen ?: return
        pendingScreen = null
        when {
            p == "editor" -> openEditor(list.firstOrNull()?.id)
            p == "editor-new" -> openEditor(null)
            p == "detail" -> list.firstOrNull()?.let { push(Route.Detail(it.id)) }
        }
    }
}

/** 120.0 reads as "120", 12.5 stays "12.5". */
fun trimNumber(v: Double): String =
    if (v == Math.floor(v) && !v.isInfinite()) v.toLong().toString() else v.toString()
