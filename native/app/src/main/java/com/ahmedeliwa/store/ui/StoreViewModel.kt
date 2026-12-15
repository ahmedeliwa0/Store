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
import com.ahmedeliwa.store.data.DayEntity
import com.ahmedeliwa.store.data.DraftPiece
import com.ahmedeliwa.store.data.DraftRow
import com.ahmedeliwa.store.data.DraftSave
import com.ahmedeliwa.store.data.mapDraft
import com.ahmedeliwa.store.data.Fs
import com.ahmedeliwa.store.data.SessionStore
import com.ahmedeliwa.store.data.ExpenseEntity
import com.ahmedeliwa.store.data.OrdLine
import com.ahmedeliwa.store.data.SaleEntity
import com.ahmedeliwa.store.data.StockMove
import com.ahmedeliwa.store.data.CodeHit
import com.ahmedeliwa.store.data.alloc
import com.ahmedeliwa.store.data.ensureCodes
import com.ahmedeliwa.store.data.findByCode
import com.ahmedeliwa.store.data.lpOf
import com.ahmedeliwa.store.data.normCode
import com.ahmedeliwa.store.data.rowLabel
import com.ahmedeliwa.store.data.sameLine
import com.ahmedeliwa.store.data.splitC
import com.ahmedeliwa.store.data.Grp
import com.ahmedeliwa.store.data.Item
import com.ahmedeliwa.store.data.Lists
import com.ahmedeliwa.store.data.SizeRow
import org.json.JSONArray
import org.json.JSONObject
import com.ahmedeliwa.store.data.itemFields
import com.ahmedeliwa.store.data.stockFields
import com.ahmedeliwa.store.data.saleFields
import com.ahmedeliwa.store.data.dayFields
import com.ahmedeliwa.store.data.expenseFields
import com.ahmedeliwa.store.data.itemFromDoc
import com.ahmedeliwa.store.data.stockFromDoc
import com.ahmedeliwa.store.data.saleFromDoc
import com.ahmedeliwa.store.data.expenseFromDoc
import com.ahmedeliwa.store.data.dayFromDoc
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.StockEntity
import com.ahmedeliwa.store.data.Seed
import com.ahmedeliwa.store.data.photosFromJson
import com.ahmedeliwa.store.data.photosToJson
import com.ahmedeliwa.store.data.uid
import com.ahmedeliwa.store.photo.Barcodes
import com.ahmedeliwa.store.photo.PhotoCloud
import com.ahmedeliwa.store.photo.PhotoCodec
import com.ahmedeliwa.store.photo.PhotoStore
import com.ahmedeliwa.store.photo.Photos
import kotlinx.coroutines.flow.SharingStarted
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.flow.stateIn
import kotlinx.coroutines.launch

/* the long-press ring, ported from src/screens/gallery.ts: the buttons sit on a
   ring around the finger, and when the card is near an edge the ring is packed
   into the arc that keeps every button fully on screen. Everything here is in
   dp — the screens convert the finger's pixels once. */
private const val RING_BR = 30f      /* half a button: the buttons are 60dp */
private const val RING_HYST = 14f    /* how much closer another button must be */

private fun ringBtnPos(cx: Float, cy: Float, r: Float, deg: Double): Pair<Float, Float> {
    val a = Math.toRadians(deg)
    return (cx + (Math.cos(a) * r).toFloat()) to (cy + (Math.sin(a) * r).toFloat())
}

/** the radius and the angles that keep all n buttons on screen */
private fun ringLayout(x: Float, y: Float, n: Int, w: Float, h: Float): Pair<Float, List<Double>> {
    val pad = 6f
    val step = 2
    var r = minOf(84f, maxOf(56f, minOf(w, h) / 2f - RING_BR - 14f))
    for (t in 0 until 4) {
        val ok = ArrayList<Boolean>()
        var d = -180
        while (d < 180) {
            val a = Math.toRadians(d.toDouble())
            val bx = x + (Math.cos(a) * r).toFloat()
            val by = y + (Math.sin(a) * r).toFloat()
            ok.add(bx - RING_BR >= pad && bx + RING_BR <= w - pad && by - RING_BR >= pad && by + RING_BR <= h - pad)
            d += step
        }
        val N = ok.size
        var bs = -1
        var bl = 0
        if (ok.all { it }) { bs = 0; bl = N } else for (i in 0 until N) {
            if (!ok[i]) continue
            var j = 0
            while (j < N && ok[(i + j) % N]) j++
            if (j > bl) { bl = j; bs = i }
        }
        if (bl >= n) {
            val angs = ArrayList<Double>()
            if (bl >= N - 1) {
                for (k in 0 until n) angs.add(-90.0 + k * (360.0 / n))
            } else {
                val a0 = bs * step - 180.0
                val span = (bl - 1) * step.toDouble()
                val inset = minOf(10.0, span / 6)
                val from = a0 + inset
                val to = a0 + span - inset
                for (k in 0 until n) angs.add(if (n == 1) from else from + (to - from) * k / (n - 1))
            }
            return r to angs
        }
        r = maxOf(46f, r - 12f)
    }
    val angs = ArrayList<Double>()
    for (k in 0 until n) angs.add(-90.0 + k * (360.0 / n))
    return r to angs
}

/** كل انتقال في التطبيق بيتسجل هنا لحظة حدوثه: التبويب، والتبويب الفرعي،
    وأي شيت مفتوح. زرار الرجوع (أو سحب الحرف) بيرجع للّي قبله بالظبط، زي
    سجل التنقل في الويب — نفس فكرة src/parts/26-nav.ts. */
data class NavSnap(
    val tab: Int, val stab: String, val sview: String, val routes: List<Route>,
    val tools: Boolean, val low: Boolean, val count: Boolean, val users: Boolean,
    val reports: Boolean, val days: Boolean, val labels: Boolean, val csv: Boolean,
    val adv: Boolean, val rules: Boolean, val filters: Boolean, val exp: Boolean,
    val dayEnd: Boolean, val stockEdit: Boolean, val sizes: Boolean, val saleKey: String?,
    val settingsPage: String = "", val cardMenu: String? = null,
)

sealed interface Route {
    data object Gallery : Route
    data class Detail(val id: String) : Route
    data class Editor(val id: String?) : Route
    data object Order : Route
    data object Scan : Route
}

data class ItemsState(val list: List<Item> = emptyList(), val ready: Boolean = false)

/** The piece as the form holds it: text fields stay text, so a half-typed price
    never becomes a number behind the shop's back. */
class Draft(val id: String?, val fromStock: String? = null) {
    /** the id a new piece will get, fixed when the form opens so a retry after
        a failed save writes the same document instead of a second piece */
    val newId: String = uid("i")
    val photos = mutableStateListOf<String>()
    var name by mutableStateOf("")
    var code by mutableStateOf("")
    val colors = mutableStateListOf<String>()
    var price by mutableStateOf("")
    var cost by mutableStateOf("")
    var loc by mutableStateOf("")
    /** the web's "سعر لكل لون": a different price for each colour */
    var cqP by mutableStateOf(false)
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

    /* ---------- who is signed in ---------- */

    private val session = SessionStore(app)
    private val sync = (app as StoreApp).sync
    private var sess: Fs.Session? = null

    /** a stored account means the shop opens with no network and no typing */
    var signedIn by mutableStateOf(session.stored() != null)
    var role by mutableStateOf(session.role())
    var myUid by mutableStateOf(session.stored()?.uid ?: "")
    var myEmail by mutableStateOf(session.stored()?.email ?: "")
    var loginBusy by mutableStateOf(false)
    var loginError by mutableStateOf("")
    /** "" when the account is active, otherwise why it is not */
    var gate by mutableStateOf("")
    /** debug builds photograph the screens without an account */
    var debugBypass by mutableStateOf(false)

    val isAdmin: Boolean get() = role != "staff"

    val gateText: String
        get() = when (gate) {
            "pending-new" -> "دخلت بحساب $myEmail — اتسجل حسابك، بس لسه محتاج تفعيل من صاحب المحل."
            "pending" -> "دخلت بحساب $myEmail — الحساب متسجل بصلاحية بانتظار التفعيل، والتفعيل بيتم من صاحب المحل."
            "none" -> "دخلت بحساب $myEmail — مفيش صلاحية متسجلة للحساب ده."
            "offline" -> "مش قادر أوصل لقاعدة البيانات. اتأكد من النت وجرب تاني."
            else -> ""
        }

    /* ---------- the shortages: every size or colour with one left, or none ---------- */

    class LowRow(
        val itemId: String,
        val name: String,
        val code: String,
        val loc: String,
        val sizeIndex: Int,
        val color: String,
        val q: Int,
        val label: String,
    )

    private var _lowOpen by mutableStateOf(false)

    var lowOpen: Boolean

        get() = _lowOpen

        set(v) { if (v == _lowOpen) return; navPush(); _lowOpen = v }
    var lowQuery by mutableStateOf("")

    /** what the web app's banner counts: a size, or a colour of a size, at one
        or none, sorted by how little is left */
    fun lowRows(): List<LowRow> {
        val out = ArrayList<LowRow>()
        items.value.list.forEach { it ->
            it.sizes.forEachIndexed { i, row ->
                val cols = if (row.cq.isNotEmpty()) row.cq.map { c -> c.c } else listOf("")
                cols.forEach { c ->
                    val q = if (c.isNotEmpty()) (row.cq.firstOrNull { e -> e.c == c }?.q ?: 0) else row.q
                    if (q <= 1) {
                        out.add(
                            LowRow(
                                itemId = it.id, name = it.name, code = it.code, loc = it.loc,
                                sizeIndex = i, color = c, q = q,
                                label = rowLabel(row) + if (c.isNotEmpty()) " • $c" else "",
                            )
                        )
                    }
                }
            }
        }
        return out.sortedWith(compareBy({ it.q }, { it.name }))
    }

    /** the reorder list as text, the same shape the web app copies */
    fun lowText(rows: List<LowRow>): String {
        val byItem = rows.groupBy { it.itemId }
        return "النواقص (${rows.size}):\n" + byItem.values.joinToString("\n") { g ->
            "• ${g.first().name} — " + g.joinToString(" / ") { "${it.label} (فاضل ${it.q})" }
        }
    }

    /** a file the shop asked for: the screens hand it to the system's save dialog */
    var pendingCsv by mutableStateOf<Pair<String, String>?>(null)

    fun exportShortages(rows: List<LowRow>) {
        val sb = StringBuilder("القطعة,الكود,القسم,المقاس,اللون,الفاضل\n")
        rows.forEach { r ->
            val it = item(r.itemId)
            val size = it?.sizes?.getOrNull(r.sizeIndex)?.let { row -> rowLabel(row) } ?: ""
            sb.append(csv(it?.name ?: r.name)).append(',')
                .append(csv(it?.code ?: "")).append(',')
                .append(csv(it?.loc ?: "")).append(',')
                .append(csv(size)).append(',')
                .append(csv(r.color)).append(',')
                .append(r.q).append('\n')
        }
        pendingCsv = "jard-low-stock-" + java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date()) + ".csv" to sb.toString()
    }

    private fun csv(v: String): String =
        if (v.contains(',') || v.contains('"') || v.contains('\n')) "\"" + v.replace("\"", "\"\"") + "\"" else v

    /* ---------- the ready sizes the form offers ---------- */

    private var _sizesEditOpen by mutableStateOf(false)

    var sizesEditOpen: Boolean

        get() = _sizesEditOpen

        set(v) { if (v == _sizesEditOpen) return; navPush(); _sizesEditOpen = v }
    var sizesDraft by mutableStateOf("")

    fun openSizesEdit() {
        sizesDraft = lists.value.sizes().joinToString("، ")
        sizesEditOpen = true
    }

    /** the list the shop typed, split on the Arabic or the Latin comma */
    fun saveSizesEdit() {
        val parts = sizesDraft.split("،", ",").map { it.trim() }.filter { it.isNotEmpty() }.distinct()
        viewModelScope.launch {
            repo.saveLists(lists.value.copy(sz = parts))
            toast("اتحفظت المقاسات الجاهزة")
        }
        sizesEditOpen = false
    }

    /* ---------- the stock count: the shop types what it counted, the
       difference goes back into the pieces ---------- */

    private var _countOpen by mutableStateOf(false)

    var countOpen: Boolean

        get() = _countOpen

        set(v) { if (v == _countOpen) return; navPush(); _countOpen = v }
    var countQuery by mutableStateOf("")
    val counted = mutableStateMapOf<String, String>()

    fun countKey(itemId: String, sizeIndex: Int, color: String) = "$itemId|$sizeIndex|$color"

    fun countRecorded(item: Item, sizeIndex: Int, color: String): Int {
        val row = item.sizes.getOrNull(sizeIndex) ?: return 0
        return if (color.isNotEmpty()) row.cq.firstOrNull { it.c == color }?.q ?: 0 else row.q
    }

    /** every size and colour of every piece, as one row the shop can count */
    class CountRow(val item: Item, val sizeIndex: Int, val color: String, val label: String, val recorded: Int)

    fun countRows(): List<CountRow> {
        val out = ArrayList<CountRow>()
        items.value.list.forEach { it ->
            it.sizes.forEachIndexed { i, row ->
                val cols = if (row.cq.isNotEmpty()) row.cq.map { c -> c.c } else listOf("")
                cols.forEach { c ->
                    out.add(
                        CountRow(
                            item = it, sizeIndex = i, color = c,
                            label = rowLabel(row) + if (c.isNotEmpty()) " • $c" else "",
                            recorded = if (c.isNotEmpty()) row.cq.firstOrNull { e -> e.c == c }?.q ?: 0 else row.q,
                        )
                    )
                }
            }
        }
        return out
    }

    /** how many rows were counted, and how many of those differ */
    fun countSummary(): Triple<Int, Int, Int> {
        val rows = countRows().filter { counted[countKey(it.item.id, it.sizeIndex, it.color)]?.toIntOrNull() != null }
        val diffs = rows.count { r ->
            val v = counted[countKey(r.item.id, r.sizeIndex, r.color)]?.toIntOrNull()
            v != null && v != r.recorded
        }
        return Triple(rows.size, diffs, rows.sumOf { r ->
            val v = counted[countKey(r.item.id, r.sizeIndex, r.color)]?.toIntOrNull() ?: r.recorded
            val d = v - r.recorded
            if (d > 0) d else 0
        })
    }

    /** fills the visible rows with their recorded numbers, so the shop only
        types what actually changed */
    fun countAllVisible() {
        countRows().forEach { r ->
            val k = countKey(r.item.id, r.sizeIndex, r.color)
            if (counted[k] == null) counted[k] = r.recorded.toString()
        }
    }

    fun countClear() {
        counted.clear()
    }

    fun applyCount() {
        val changed = ArrayList<Item>()
        items.value.list.forEach { it ->
            var touched = false
            val sizes = it.sizes.mapIndexed { i, row ->
                var r = row
                if (r.cq.isNotEmpty()) {
                    val cq = r.cq.map { c ->
                        val v = counted[countKey(it.id, i, c.c)]?.toIntOrNull()
                        if (v != null && v != c.q) { touched = true; c.copy(q = v.coerceAtLeast(0)) } else c
                    }
                    if (touched) r = r.copy(cq = cq, q = cq.sumOf { c -> c.q })
                } else {
                    val v = counted[countKey(it.id, i, "")]?.toIntOrNull()
                    if (v != null && v != r.q) { touched = true; r = r.copy(q = v.coerceAtLeast(0)) }
                }
                r
            }
            if (touched) changed.add(it.copy(sizes = sizes))
        }
        if (changed.isEmpty()) {
            toast("مفيش فروق")
            return
        }
        viewModelScope.launch {
            changed.forEach { repo.save(it) }
            toast("اتطبق الجرد على ${changed.size} قطعة")
        }
        counted.clear()
        countOpen = false
    }

    /* ---------- the users and their roles (the owner only) ---------- */

    class UserRow(val uid: String, val email: String, val role: String)

    private var _usersOpen by mutableStateOf(false)

    var usersOpen: Boolean

        get() = _usersOpen

        set(v) { if (v == _usersOpen) return; navPush(); _usersOpen = v }
    var usersBusy by mutableStateOf(false)
    var usersError by mutableStateOf("")
    var users by mutableStateOf<List<UserRow>>(emptyList())

    fun roleLabel(r: String): String = when (r) {
        "admin" -> "مسؤول"
        "staff" -> "موظف"
        "pending" -> "بانتظار التفعيل"
        else -> "بدون صلاحية"
    }

    fun loadUsers() {
        val s = sess ?: return
        usersBusy = true
        usersError = ""
        viewModelScope.launch {
            try {
                val list = Fs.list(s, "users").map {
                    UserRow(it.optString("_id"), it.optString("email"), it.optString("role"))
                }.sortedBy { r -> when (r.role) { "pending" -> 0; "admin" -> 1; else -> 2 } }
                users = list
            } catch (e: Exception) {
                usersError = "مش قادر أقرأ المستخدمين"
            } finally {
                usersBusy = false
            }
        }
    }

    fun setUserRole(uid: String, role: String) {
        val s = sess ?: return
        if (uid == s.uid) {
            toast("مش تقدر تغيّر صلاحيتك بنفسك")
            return
        }
        viewModelScope.launch {
            runCatching { Fs.set(s, "users", uid, mapOf("role" to role)) }
                .onSuccess { toast("اتغيّرت لـ " + roleLabel(role)); loadUsers() }
                .onFailure { toast("فشل تغيير الصلاحية") }
        }
    }

    /* ---------- the backup: everything the shop has, in one file ---------- */

    var pendingJson by mutableStateOf<Pair<String, String>?>(null)
    var restorePick by mutableStateOf(false)

    fun exportBackup() {
        viewModelScope.launch {
            val data = JSONObject()
            data.put("app", "إدارة المتجر")
            data.put("version", com.ahmedeliwa.store.BuildConfig.VERSION_NAME)
            data.put("ts", System.currentTimeMillis())
            val itemsArr = JSONArray()
            items.value.list.forEach { itemsArr.put(JSONObject(itemFields(it))) }
            data.put("items", itemsArr)
            val stockArr = JSONArray()
            stock.value.forEach { stockArr.put(JSONObject(stockFields(it))) }
            data.put("stock", stockArr)
            val salesArr = JSONArray()
            sales.value.forEach { salesArr.put(JSONObject(saleFields(it))) }
            data.put("sales", salesArr)
            val daysArr = JSONArray()
            days.value.forEach { daysArr.put(JSONObject(dayFields(it))) }
            data.put("days", daysArr)
            val expArr = JSONArray()
            expenses.value.forEach { expArr.put(JSONObject(expenseFields(it))) }
            data.put("expenses", expArr)
            val name = "jard-backup-" + java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(java.util.Date()) + ".json"
            pendingJson = name to data.toString()
        }
    }

    /** puts a backup file back into the shop, piece by piece, and lets the
        normal save path carry each row up to the database */
    fun importBackup(text: String) {
        viewModelScope.launch {
            busy = "بسترجع النسخة…"
            try {
                val o = JSONObject(text)
                var n = 0
                o.optJSONArray("items")?.let { arr ->
                    for (i in 0 until arr.length()) {
                        val d = arr.getJSONObject(i)
                        val id = d.optString("id").ifEmpty { uid("i") }
                        repo.save(itemFromDoc(id, d))
                        n++
                    }
                }
                o.optJSONArray("stock")?.let { arr ->
                    for (i in 0 until arr.length()) {
                        val d = arr.getJSONObject(i)
                        val id = d.optString("id").ifEmpty { uid("k") }
                        repo.saveStock(stockFromDoc(id, d))
                        n++
                    }
                }
                o.optJSONArray("sales")?.let { arr ->
                    val rows = ArrayList<SaleEntity>()
                    for (i in 0 until arr.length()) {
                        val d = arr.getJSONObject(i)
                        rows.add(saleFromDoc(d.optString("id").ifEmpty { uid("s") }, d))
                    }
                    if (rows.isNotEmpty()) repo.saveOrder(rows, emptyList())
                    n += rows.size
                }
                o.optJSONArray("expenses")?.let { arr ->
                    for (i in 0 until arr.length()) {
                        val d = arr.getJSONObject(i)
                        val id = d.optString("id").ifEmpty { uid("x") }
                        repo.saveExpense(expenseFromDoc(id, d))
                        n++
                    }
                }
                o.optJSONArray("days")?.let { arr ->
                    for (i in 0 until arr.length()) {
                        val d = arr.getJSONObject(i)
                        val id = d.optString("id").ifEmpty { uid("d") }
                        repo.saveDay(dayFromDoc(id, d))
                        n++
                    }
                }
                toast("اترجع $n سطر")
            } catch (e: Exception) {
                toast("الملف مش مقروء")
            } finally {
                busy = null
            }
        }
    }

    /* ---------- the theme ---------- */

    var theme by mutableStateOf("dark")
        private set

    fun chooseTheme(t: String) {
        theme = t
        C.mode = t
        viewModelScope.launch { runCatching { repo.saveCfg("theme", t) } }
    }

    init {
        C.mode = theme
        viewModelScope.launch {
            runCatching { repo.cfg("theme") }.getOrNull()?.let { v ->
                if (v in listOf("dark", "light", "auto")) {
                    theme = v
                    C.mode = v
                }
            }
        }
        val st = session.stored()
        if (st != null) {
            sess = st
            myUid = st.uid
            myEmail = st.email
            viewModelScope.launch {
                /* the stored session opens the shop offline; the token is
                   renewed behind the screens. A renewal that fails on the first
                   try is retried, because the role the screens hang on is read
                   with that token — without it the owner would see the staff
                   view until the next launch. */
                var done = false
                for (i in 0 until 3) {
                    if (done) break
                    runCatching { Fs.refresh(st) }.onSuccess {
                        sess = it
                        sync.session = it
                        session.save(it)
                        done = true
                        checkRole()
                    }
                    if (!done) kotlinx.coroutines.delay(1500L * (i + 1))
                }
            }
        }
    }

    fun signIn(email: String, pass: String) {
        if (loginBusy) return
        loginError = ""
        if (email.isBlank() || pass.isEmpty()) {
            loginError = "اكتب الإيميل وكلمة السر"
            return
        }
        loginBusy = true
        viewModelScope.launch {
            try {
                val s = Fs.signIn(email, pass)
                sess = s
                sync.session = s
                session.save(s)
                myUid = s.uid
                myEmail = s.email
                signedIn = true
                checkRole()
            } catch (e: Fs.Failure) {
                loginError = loginMessage(e.code)
            } catch (e: Exception) {
                loginError = "مفيش اتصال بالنت"
            } finally {
                loginBusy = false
            }
        }
    }

    /** Reads the account's role again without ever showing the gate — used
        when the tools sheet opens on an install whose role was never read. */
    fun refreshRole() {
        val s0 = sess ?: return
        viewModelScope.launch {
            val s = runCatching { Fs.refresh(s0) }.getOrNull() ?: s0
            sess = s
            sync.session = s
            val r = runCatching { Fs.get(s, "users", s.uid)?.optString("role") ?: "" }.getOrNull() ?: ""
            if (r == "admin" || r == "staff") {
                role = r
                session.saveRole(r)
                gate = ""
            }
        }
    }

    /** asks the shop's own users document what this account may do */
    fun checkRole() {
        val s = sess ?: return
        if (loginBusy) return
        loginBusy = true
        viewModelScope.launch {
            try {
                val doc = Fs.get(s, "users", s.uid)
                val r = doc?.optString("role") ?: ""
                if (r == "admin" || r == "staff") {
                    role = r
                    session.saveRole(r)
                    gate = ""
                    /* the shop's real documents land on this phone once, then
                       every change made here goes up behind the screens */
                    viewModelScope.launch {
                        busy = "بجيب بيانات المتجر…"
                        runCatching { sync.pull() }
                        sync.kick()
                        busy = null
                    }
                } else {
                    /* no document yet: the app may only register it as pending,
                       exactly like the web app, never promote itself */
                    if (doc == null) {
                        runCatching {
                            Fs.set(
                                s, "users", s.uid,
                                mapOf("role" to "pending", "email" to s.email, "ts" to System.currentTimeMillis()),
                            )
                        }
                    }
                    role = "pending"
                    gate = if (doc == null) "pending-new" else r.ifEmpty { "none" }
                }
            } catch (e: Exception) {
                gate = "offline"
            } finally {
                loginBusy = false
            }
        }
    }

    fun signOut() {
        session.clear()
        sess = null
        signedIn = false
        role = ""
        gate = ""
        myUid = ""
        myEmail = ""
        loginError = ""
        popToGallery()
        tab = 0
    }

    private fun loginMessage(code: String): String = when (code) {
        "EMAIL_NOT_FOUND" -> "الإيميل ده مش متسجل"
        "INVALID_PASSWORD" -> "كلمة السر غلط"
        "INVALID_LOGIN_CREDENTIALS", "INVALID_EMAIL" -> "كلمة السر غلط (أو الإيميل مش مظبوط)"
        "USER_DISABLED" -> "الحساب ده متوقف"
        "TOO_MANY_ATTEMPTS_TRY_LATER" -> "محاولات كتير. استنى شوية وجرّب تاني"
        "OPERATION_NOT_ALLOWED" -> "تسجيل الدخول بالإيميل مش مفعّل في Firebase"
        "INVALID_API_KEY", "API_KEY_INVALID" -> "إعدادات Firebase غلط"
        "NETWORK_ERROR" -> "مفيش اتصال بالنت"
        else -> "الدخول فشل ($code)"
    }

    val items = repo.items.map { ItemsState(it, true) }
        .stateIn(viewModelScope, SharingStarted.Eagerly, ItemsState())

    val lists = repo.lists.stateIn(viewModelScope, SharingStarted.Eagerly, Lists())

    private val stack = mutableStateListOf<Route>(Route.Gallery)
    val route: Route get() = stack.last()

    private var _tab by mutableStateOf(0)

    var tab: Int

        get() = _tab

        set(v) { if (v == _tab) return; navPush(); _tab = v }
    var query by mutableStateOf("")
    var catFilter by mutableStateOf("")

    /* ---------- the gallery's filters ---------- */
    val filters = FilterState()
    private var _filterSheetOpen by mutableStateOf(false)
    var filterSheetOpen: Boolean
        get() = _filterSheetOpen
        set(v) { if (v == _filterSheetOpen) return; navPush(); _filterSheetOpen = v }

    /* ---------- the sales screen (المعاملات) ---------- */
    var range by mutableStateOf("today")
    var wday by mutableStateOf(-1)
    var ywk by mutableStateOf(-1)
    private var _stab by mutableStateOf("e")
    var stab: String
        get() = _stab
        set(v) { if (v == _stab) return; navPush(); _stab = v }
    private var _sview by mutableStateOf("n")
    var sview: String
        get() = _sview
        set(v) { if (v == _sview) return; navPush(); _sview = v }
    var payF by mutableStateOf("all")
    var editSales by mutableStateOf(false)
    var sq2 by mutableStateOf("")

    /* ---------- the sheets the tools button opens ---------- */
    private var _expOpen by mutableStateOf(false)
    var expOpen: Boolean
        get() = _expOpen
        set(v) { if (v == _expOpen) return; navPush(); _expOpen = v }
    var expEditId by mutableStateOf<String?>(null)
    var expAmount by mutableStateOf("")
    var expCat by mutableStateOf("")
    var expTitle by mutableStateOf("")
    var expNote by mutableStateOf("")
    private var _reportOpen by mutableStateOf(false)
    var reportOpen: Boolean
        get() = _reportOpen
        set(v) { if (v == _reportOpen) return; navPush(); _reportOpen = v }
    private var _labelsOpen by mutableStateOf(false)
    var labelsOpen: Boolean
        get() = _labelsOpen
        set(v) { if (v == _labelsOpen) return; navPush(); _labelsOpen = v }
    private var _daysOpen by mutableStateOf(false)
    var daysOpen: Boolean
        get() = _daysOpen
        set(v) { if (v == _daysOpen) return; navPush(); _daysOpen = v }
    private var _csvOpen by mutableStateOf(false)
    var csvOpen: Boolean
        get() = _csvOpen
        set(v) { if (v == _csvOpen) return; navPush(); _csvOpen = v }
    private var _advOpen by mutableStateOf(false)
    var advOpen: Boolean
        get() = _advOpen
        set(v) { if (v == _advOpen) return; navPush(); _advOpen = v }
    private var _saleKey by mutableStateOf<String?>(null)
    var saleKey: String?
        get() = _saleKey
        set(v) { if (v == _saleKey) return; navPush(); _saleKey = v }
    private var _dayEndSheet by mutableStateOf(false)
    var dayEndSheet: Boolean
        get() = _dayEndSheet
        set(v) { if (v == _dayEndSheet) return; navPush(); _dayEndSheet = v }
    private var _stockEditOpen by mutableStateOf(false)
    var stockEditOpen: Boolean
        get() = _stockEditOpen
        set(v) { if (v == _stockEditOpen) return; navPush(); _stockEditOpen = v }
    var stockSelMode by mutableStateOf(false)
    val stockSel = mutableStateListOf<String>()

    fun toggleStockSel(id: String) { if (!stockSel.remove(id)) stockSel.add(id) }

    fun deleteStockSel() {
        val ids = stockSel.toList()
        viewModelScope.launch {
            ids.forEach { repo.deleteStock(it) }
            stockSel.clear()
            stockSelMode = false
            toast("اتحذف من المخزون")
        }
    }

    private var _rulesOpen by mutableStateOf(false)

    var rulesOpen: Boolean

        get() = _rulesOpen

        set(v) { if (v == _rulesOpen) return; navPush(); _rulesOpen = v }

    /** The label sheet: a pdf of every size and colour, handed to the phone's printer. */
    fun printLabels(list: List<Item>) {
        if (list.isEmpty()) { toast("مفيش قطع"); return }
        viewModelScope.launch {
            runCatching {
                val ctx = getApplication<Application>()
                val f = PdfLabels.build(ctx, list)
                PdfLabels.print(ctx, f)
            }.onFailure { toast("تجهيز الملصقات فشل") }
        }
    }

    fun exportItemsCsv() {
        val sb = StringBuilder("القطعة,الكود,النوع,القسم,السعر,الشراء,المتاح,الألوان,المقاسات\n")
        items.value.list.forEach { it ->
            sb.append(
                listOf(
                    csvCell(it.name), csvCell(it.code), csvCell(it.cat), csvCell(it.loc),
                    N(it.price), it.cost?.let { c -> N(c) } ?: "", "${it.total}",
                    csvCell(it.color),
                    csvCell(it.sizes.joinToString(" | ") { r -> rowLabel(r) + ":" + r.q }),
                ).joinToString(",")
            ).append("\n")
        }
        pendingCsv = ("store-items.csv" to sb.toString())
    }

    fun exportSalesCsv() {
        val sb = StringBuilder("التاريخ,الأوردر,القطعة,الكود,المقاس,اللون,السعر,الخصم,الدفع,مرتجع\n")
        sales.value.sortedByDescending { it.ts }.forEach { s ->
            sb.append(
                listOf(
                    csvCell(Period.fd(s.ts) + " " + Period.hm(s.ts)), csvCell(okey(s)), csvCell(s.name),
                    csvCell(s.code), csvCell(s.size), csvCell(s.color),
                    N(s.price), N(s.list - s.price), csvCell(s.pay), if (s.ret > 0) N(s.refund) else "",
                ).joinToString(",")
            ).append("\n")
        }
        pendingCsv = ("store-sales.csv" to sb.toString())
    }

    /** The demo pieces, only ever on an install that has none. */
    fun seedDemo() {
        viewModelScope.launch {
            runCatching { Seed.load(getApplication(), repo) }
            toast("جهزت البيانات التجريبية")
        }
    }

    fun clearDemo() {
        viewModelScope.launch {
            val demo = items.value.list.filter { it.code in (1001..1008).map { n -> n.toString() } }
            demo.forEach { repo.delete(it.id) }
            toast(if (demo.isEmpty()) "مفيش بيانات تجريبية" else "اتمسحت البيانات التجريبية")
        }
    }

    /** The report as a csv the owner can open in Excel. */
    fun exportReportCsv(range: String, from: Long, to: Long) {
        val inR: (Long) -> Boolean = { it in from..to }
        val S = sales.value.filter { inR(it.ts) }
        val K = S.filter { it.ret == 0L }
        val RT = sales.value.filter { it.ret > 0 && inR(it.ret) }
        val net = S.sumOf { it.price } - RT.sumOf { it.refund }
        val ex = expenses.value.filter { inR(it.ts) }.sumOf { it.amount }
        val cogs = K.sumOf { (it.cost ?: 0.0) }
        val sb = StringBuilder("الفترة,قطع,مبيعات,ربح البضاعة,مصاريف,الصافي\n")
        sb.append("${csvCell(Period.rangeLabel(range))},${K.size},${N(net)},${N(net - cogs)},${N(ex)},${N(net - cogs - ex)}\n")
        sb.append("\nالقطعة,الكود,القطع,الإيراد\n")
        K.groupBy { it.name }.forEach { (name, rows) ->
            sb.append("${csvCell(name)},${csvCell(rows.first().code)},${rows.size},${N(rows.sumOf { it.price })}\n")
        }
        pendingCsv = ("store-report-$range.csv" to sb.toString())
    }

    private fun csvCell(v: String): String {
        val s2 = v.replace("\"", "\"\"")
        return if (s2.contains(",") || s2.contains("\n") || s2.contains("\"")) "\"$s2\"" else s2
    }

    /** The day's own report, the one the end-of-day sheet copies. */
    fun dayReportText(counted: String): String {
        val d = openDay.value ?: return ""
        val n = dayNumbers()
        val L = ArrayList<String>()
        L.add("تقرير جرد المحل")
        L.add("اليوم: " + Period.fd(d.open) + " • " + Period.hm(d.open) + " ← " + Period.hm(System.currentTimeMillis()))
        L.add("")
        L.add("الأوردرات: " + n.orders)
        L.add("القطع: " + n.pieces)
        L.add("إجمالي المبيعات: " + N(n.sum) + " ج")
        if (n.rtn > 0) L.add("المرتجعات: " + N(n.rtn) + " ج")
        L.add("الصافي بعد المرتجعات: " + N(n.net) + " ج")
        L.add("كاش: " + N(n.cash) + " ج")
        if (n.wallet > 0) L.add("محافظ إلكترونية: " + N(n.wallet) + " ج")
        if (n.disc > 0.004) L.add("الخصم: " + N(n.disc) + " ج")
        val c = counted.trim().toDoubleOrNull()
        if (c != null) {
            val exp = n.openCash + n.cash
            L.add("")
            L.add("المتوقع في الدرج (كاش): " + N(exp) + " ج")
            L.add("الفعلي في الدرج: " + N(c) + " ج")
            L.add("الفرق: " + N(c - exp) + " ج")
        }
        return L.joinToString("\n")
    }

    /** The report text the sales screen copies, word for word from the web app. */
    fun reportText(r: Pair<Long, Long>): String {
        val (from, to) = r
        val inR: (Long) -> Boolean = { it in from..to }
        val S = sales.value.filter { inR(it.ts) }
        val K = S.filter { it.ret == 0L }
        val RT = sales.value.filter { it.ret > 0 && inR(it.ret) }
        val sum = S.sumOf { it.price }
        val rtn = RT.sumOf { it.refund }
        val disc = K.sumOf { it.list - it.price }
        val ex = expenses.value.filter { inR(it.ts) }.sumOf { it.amount }
        val cash = S.sumOf { s -> if (s.pay == "wallet") 0.0 else s.price - (s.wal ?: 0.0) } -
            RT.sumOf { s -> if (s.pay == "wallet") 0.0 else s.refund - (s.wal ?: 0.0) }
        val wallet = S.sumOf { s -> if (s.pay == "wallet") s.price else (s.wal ?: 0.0) } -
            RT.sumOf { s -> if (s.pay == "wallet") s.refund else (s.wal ?: 0.0) }
        val label = when (range) {
            "all" -> "كل الفترات"
            "today" -> "النهارده " + Period.fd(from)
            else -> if (to == Long.MAX_VALUE) "من " + Period.fd(from) + " لحد دلوقتي"
            else if (to - from <= 90000000L) Period.fd(from) else "من " + Period.fd(from) + " إلى " + Period.fd(to - 1)
        }
        val L = ArrayList<String>()
        L.add("تقرير جرد المحل"); L.add(label); L.add("")
        L.add("الأوردرات: " + K.map { okey(it) }.toSet().size)
        L.add("القطع: " + K.size)
        L.add("إجمالي المبيعات: " + N(sum) + " ج")
        if (rtn > 0) L.add("المرتجعات: " + N(rtn) + " ج")
        L.add("الصافي بعد المرتجعات: " + N(sum - rtn) + " ج")
        L.add("كاش: " + N(cash) + " ج")
        if (wallet > 0) L.add("محافظ إلكترونية: " + N(wallet) + " ج")
        if (disc > 0.004) L.add("الخصم: " + N(disc) + " ج")
        L.add("المصاريف: " + N(ex) + " ج")
        return L.joinToString("\n")
    }

    fun chooseRange(r: String) { range = r; wday = -1; ywk = -1 }

    fun rng(): Pair<Long, Long> = Period.rng(range, wday, ywk, openDay.value?.open)

    fun lowSizes(list: List<Item>): List<LowRow> = lowRows()

    /** a new or an existing expense in the sheet */
    fun openExpense(e: ExpenseEntity?) {
        expEditId = e?.id
        expAmount = if (e != null) trimNumber(e.amount) else ""
        expCat = e?.cat ?: ""
        expTitle = e?.title ?: ""
        expNote = e?.note ?: ""
        expOpen = true
    }

    fun saveExpense() {
        val a = expAmount.trim().toDoubleOrNull() ?: 0.0
        if (!(a > 0)) { toast("اكتب المبلغ"); return }
        val id = expEditId
        viewModelScope.launch {
            if (id == null) repo.addExpense(a, expCat, expTitle.trim(), "")
            else repo.saveExpense(ExpenseEntity(id, a, expCat, expTitle.trim(), expNote, System.currentTimeMillis()))
            expOpen = false
            toast(if (id == null) "اتسجل المصروف" else "اتعدل المصروف")
        }
    }

    fun deleteExpense() {
        val id = expEditId ?: return
        viewModelScope.launch {
            repo.deleteExpense(id)
            expOpen = false
            toast("اتحذف المصروف")
        }
    }

    /** an order taken back out of the books: the pieces go back to the shelf */
    fun cancelOrder(key: String) {
        viewModelScope.launch {
            sales.value.filter { okey(it) == key }.forEach { r ->
                val it2 = item(r.itemId)
                val idx = it2?.sizes?.indexOfFirst { x -> x.s == r.size && (r.st == "both" || x.t == r.st) } ?: -1
                if (idx >= 0) repo.adjustStock(r.itemId, idx, r.color, 1)
                repo.deleteSale(r.id)
            }
            editSales = false
            toast("اتلغى الأوردر")
        }
    }

    fun clearAllSales() {
        viewModelScope.launch {
            sales.value.forEach { repo.deleteSale(it.id) }
            editSales = false
            toast("اتمسحت كل المبيعات")
        }
    }

    fun clearClosedDays() {
        viewModelScope.launch {
            repo.deleteClosedDays()
            editSales = false
            toast("اتمسح سجل الأيام")
        }
    }

    /** the number the order carries on the sales screen, the way the web counts it */
    fun orderNumbers(list: List<SaleEntity>, from: Long, to: Long): Map<String, Int> {
        val inside = HashMap<String, Int>()
        val perDay = HashMap<String, Int>()
        val seen = HashSet<String>()
        var c = 0
        list.sortedBy { it.ts }.forEach { s ->
            val k = okey(s)
            if (seen.contains(k)) return@forEach
            seen.add(k)
            val dk = Period.startOfDay(s.ts).toString()
            perDay[dk] = (perDay[dk] ?: 0) + 1
            val fallback = perDay[dk] ?: 0
            if (s.ts in from..to) inside[k] = ++c else inside[k] = fallback
        }
        return inside
    }
    var toastText by mutableStateOf<String?>(null)
    var askExit by mutableStateOf(false)
    var draft by mutableStateOf<Draft?>(null)
    var busy by mutableStateOf<String?>(null)
    var pendingScreen by mutableStateOf<String?>(null)
    private var _toolsOpen by mutableStateOf(false)
    var toolsOpen: Boolean
        get() = _toolsOpen
        set(v) { if (v == _toolsOpen) return; navPush(); _toolsOpen = v }

    /* أي صفحة جوه دراور الإعدادات: "" القايمة، أو account/data/theme/adv */
    private var _settingsPage by mutableStateOf("")
    var settingsPage: String
        get() = _settingsPage
        set(v) { if (v == _settingsPage) return; navPush(); _settingsPage = v }

    /* الكارت اللي مضغوط عليه طويلًا، والأوامر بتطلع في شيت من تحت */
    private var _cardMenu by mutableStateOf<String?>(null)
    var cardMenu: String?
        get() = _cardMenu
        set(v) { if (v == _cardMenu) return; navPush(); _cardMenu = v }

    class Confirm(val message: String, val ok: String, val run: () -> Unit)

    var confirm by mutableStateOf<Confirm?>(null)

    fun push(r: Route) {
        stack.add(r)
    }

    /** one step back; false when the shop is on the first screen and the app
        should ask before leaving */
    /** آخر الشاشات اللي اتفتحت، من غير إعادة رسم: مجرد قائمة في الذاكرة */
    private val navStack = ArrayList<NavSnap>()

    private fun snap() = NavSnap(
        _tab, _stab, _sview, stack.toList(),
        _toolsOpen, _lowOpen, _countOpen, _usersOpen, _reportOpen, _daysOpen, _labelsOpen,
        _csvOpen, _advOpen, _rulesOpen, _filterSheetOpen, _expOpen, _dayEndSheet, _stockEditOpen,
        _sizesEditOpen, _saleKey, _settingsPage, _cardMenu,
    )

    /** بيتنادى قبل أي انتقال، وبيسجّل الشاشة اللي إحنا فيها دلوقتي */
    fun navPush() {
        if (navStack.size > 80) navStack.removeAt(0)
        navStack.add(snap())
    }

    private fun navRestore(n: NavSnap) {
        _tab = n.tab; _stab = n.stab; _sview = n.sview
        stack.clear(); stack.addAll(n.routes)
        _toolsOpen = n.tools; _lowOpen = n.low; _countOpen = n.count; _usersOpen = n.users
        _reportOpen = n.reports; _daysOpen = n.days; _labelsOpen = n.labels; _csvOpen = n.csv
        _advOpen = n.adv; _rulesOpen = n.rules; _filterSheetOpen = n.filters; _expOpen = n.exp
        _dayEndSheet = n.dayEnd; _stockEditOpen = n.stockEdit; _sizesEditOpen = n.sizes
        _saleKey = n.saleKey
        _settingsPage = n.settingsPage; _cardMenu = n.cardMenu
    }

    /** الرجوع: يرجع للشاشة اللي اتفتحنا منها، ولو مفيش سجل يقفل آخر مسار */
    fun pop(): Boolean {
        while (navStack.isNotEmpty()) {
            val n = navStack.removeAt(navStack.size - 1)
            if (n != snap()) { navRestore(n); return true }
        }
        if (stack.size > 1) {
            val leaving = stack.removeAt(stack.size - 1)
            if (leaving is Route.Editor) draft = null
            return true
        }
        return false
    }

    fun popToGallery() {
        navStack.clear()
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
                runCatching { PhotoCodec.fromUriPair(ctx, uri) }
                    .onSuccess { (bytes, small) ->
                        val ref = PhotoStore.saveNew(ctx, bytes)
                        PhotoStore.saveThumb(ctx, ref, small)
                        d.photos.add(ref)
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
        if (photosToJson(d.photos.toList()).length > 400_000) {
            toast("الصور كتيرة، شيل بعضها")
            return
        }
        val old = d.id?.let { item(it) }
        val res = mapDraft(
            DraftPiece(
                id = d.id,
                name = d.name,
                code = d.code,
                colors = d.colors.toList(),
                price = d.price,
                cost = d.cost,
                loc = d.loc,
                grp = d.grp,
                photos = d.photos.toList(),
                rows = d.rows.map { r ->
                    DraftRow(
                        t = r.t, s = r.s, a = r.a, b = r.b, q = r.q, pr = r.pr,
                        cq = r.cq.toMap(), cqPr = r.cqPr.toMap(),
                    )
                },
                oldBc = old?.bc ?: "",
                newId = d.newId,
            )
        )
        when (res) {
            is DraftSave.Bad -> toast(res.message)
            is DraftSave.Ok -> {
                val fromStock = d.fromStock
                viewModelScope.launch {
                    repo.save(res.item)
                    if (fromStock != null) repo.deleteStock(fromStock)
                    toast("اتحفظت")
                    pop()
                    syncPending()
                }
            }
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

    /** Every picture that only lives on this phone goes up to the shop's cloud,
        and the piece is rewritten to point at the cloud id instead. A picture
        that cannot go up stays where it is and is tried again next time. */
    fun syncPending() {
        val ctx = getApplication<Application>()
        viewModelScope.launch {
            val pending = runCatching { repo.pendingPhotos() }.getOrDefault(emptyList())
            var moved = 0
            for (item in pending) {
                var changed = false
                val refs = item.photos.map { ref ->
                    if (!ref.startsWith("local:")) ref else {
                        val up = Photos.repo?.upload(ref)
                        if (up == null) ref else {
                            changed = true
                            moved++
                            up
                        }
                    }
                }
                if (changed) repo.save(item.copy(photos = refs))
            }
            if (moved > 0) toast("اترفع $moved صورة")
            runCatching { PhotoStore.trim(ctx) }
        }
    }

    /* ---------- the order the shop is ringing up ---------- */

    val ord = mutableStateListOf<OrdLine>()
    var ordAuto by mutableStateOf(true)
    var ordTotalText by mutableStateOf("")
    var ordPay by mutableStateOf("cash")
    var ordWalletText by mutableStateOf("")
    var custName by mutableStateOf("")
    var custPhone by mutableStateOf("")
    var chooser by mutableStateOf<String?>(null)

    /* ---------- the ring the shop opens with a long press on a piece ----------
       Four actions around the finger, the same four the web app shows: sell,
       edit, the piece's codes, and copy its code. */
    var ring by mutableStateOf<Ring?>(null)

    data class Ring(
        val id: String, val cx: Float, val cy: Float, val hot: Int = -1,
        val r: Float = 66f, val angs: List<Double> = listOf(225.0, 315.0, 45.0, 135.0),
    )

    fun openSettings() {
        settingsPage = ""
        toolsOpen = true
    }

    fun openCardMenu(id: String) { cardMenu = id }

    fun ringOpen(id: String, x: Float, y: Float, w: Float, h: Float) {
        val cx = x.coerceIn(34f, maxOf(34f, w - 34f))
        val cy = y.coerceIn(34f, maxOf(34f, h - 34f))
        val (r, angs) = ringLayout(cx, cy, 4, w, h)
        ring = Ring(id, cx, cy, -1, r, angs)
    }

    fun ringMove(x: Float, y: Float) {
        val r = ring ?: return
        val h = ringAt(x, y)
        if (h != r.hot) ring = r.copy(hot = h)
    }

    /** which button the finger is on: nearest centre, a dead zone, and a little
        hysteresis so a finger resting between two does not flicker */
    fun ringAt(x: Float, y: Float): Int {
        val r = ring ?: return -1
        var best = -1
        var bd = Float.MAX_VALUE
        r.angs.forEachIndexed { k, deg ->
            val (bx, by) = ringBtnPos(r.cx, r.cy, r.r, deg)
            val d = Math.hypot((x - bx).toDouble(), (y - by).toDouble()).toFloat()
            if (d < bd) { bd = d; best = k }
        }
        if (bd > RING_BR + 24f) return -1
        if (r.hot >= 0 && best != r.hot) {
            val (hx, hy) = ringBtnPos(r.cx, r.cy, r.r, r.angs[r.hot])
            val dh = Math.hypot((x - hx).toDouble(), (y - hy).toDouble()).toFloat()
            if (bd > dh - RING_HYST) return r.hot
        }
        return best
    }

    fun ringClose() {
        ring = null
    }

    /** every button walks the same path a tap does: the piece screen opens
        first, and the sheet it leads to takes its place on top */
    fun ringPick() {
        val r = ring ?: return
        val id = r.id
        val hot = r.hot
        ring = null
        when (hot) {
            0 -> { push(Route.Detail(id)); chooser = id }
            1 -> { push(Route.Detail(id)); openEditor(id) }
            2 -> {
                push(Route.Detail(id))
                item(id)?.let { printLabels(listOf(it)) }
            }
            3 -> copyCode(id)
        }
    }

    /** the piece's own code, with the web's two refusals */
    fun copyCode(id: String) {
        val it = item(id)
        val c = it?.code?.trim().orEmpty()
        if (c.isEmpty()) { toast("القطعة دي ملهاش كود"); return }
        runCatching { copyText("اتنسخ الكود: $c", c) }.onFailure { toast("مش قادر أنسخ الكود") }
    }

    fun copyText(t: String) = copyText("اتنسخ", t)

    fun copyText(msg: String, t: String) {
        val cm = getApplication<Application>().getSystemService(android.content.Context.CLIPBOARD_SERVICE) as android.content.ClipboardManager
        cm.setPrimaryClip(android.content.ClipData.newPlainText("store", t))
        toast(msg)
    }
    var dayAsk by mutableStateOf(false)
    var expenseOpen by mutableStateOf(false)
    var dayEndOpen by mutableStateOf(false)
    var retOpen by mutableStateOf<String?>(null)
    var stockBoxOpen by mutableStateOf<String?>(null)
    var scanHit by mutableStateOf<CodeHit?>(null)
    var scanMiss by mutableStateOf<String?>(null)

    val stock = repo.stock.stateIn(viewModelScope, SharingStarted.Eagerly, emptyList<StockEntity>())

    /** A new box of photographs the shop keeps aside. */
    fun addStockBox(uris: List<Uri>) {
        if (uris.isEmpty()) return
        val ctx = getApplication<Application>()
        viewModelScope.launch {
            val refs = mutableListOf<String>()
            uris.forEachIndexed { i, uri ->
                busy = "جاري تجهيز الصورة ${i + 1} من ${uris.size}…"
                runCatching { PhotoCodec.fromUriPair(ctx, uri) }.onSuccess { (bytes, small) ->
                    val ref = PhotoStore.saveNew(ctx, bytes)
                    PhotoStore.saveThumb(ctx, ref, small)
                    refs.add(ref)
                }
            }
            busy = null
            if (refs.isEmpty()) {
                toast("الصور فشلت")
                return@launch
            }
            repo.saveStock(StockEntity(uid("k"), photosToJson(refs), "", System.currentTimeMillis(), 0, ""))
            toast("اتعمل صندوق")
            syncPending()
        }
    }

    fun setBoxNote(id: String, note: String) {
        val b = stock.value.firstOrNull { it.id == id } ?: return
        viewModelScope.launch { repo.saveStock(b.copy(note = note)) }
    }

    fun bumpBox(id: String, delta: Int) {
        val b = stock.value.firstOrNull { it.id == id } ?: return
        viewModelScope.launch { repo.saveStock(b.copy(qty = (b.qty + delta).coerceAtLeast(0))) }
    }

    fun deleteBox(id: String) {
        viewModelScope.launch {
            repo.deleteStock(id)
            stockBoxOpen = null
            toast("اتحذف الصندوق")
        }
    }

    /** A box becomes a piece: the form opens with its pictures, and saving it
        takes the box away. */
    fun boxToGallery(boxId: String) {
        val box = stock.value.firstOrNull { it.id == boxId } ?: return
        val d = Draft(null, fromStock = boxId)
        d.photos.addAll(photosFromJson(box.photosJson))
        d.name = box.note
        d.code = box.code
        d.rows.add(Draft.Row())
        draft = d
        stockBoxOpen = null
        push(Route.Editor(null))
    }

    /** A piece leaves the gallery and waits in a box. */
    fun itemToStock(itemId: String) {
        val it = item(itemId) ?: return
        viewModelScope.launch {
            repo.saveStock(
                StockEntity(uid("k"), photosToJson(it.photos), it.name, System.currentTimeMillis(), it.total, it.code)
            )
            repo.delete(itemId)
            toast("اتحول للمخزون")
            popToGallery()
        }
    }

    val openDay = repo.days.map { list -> list.firstOrNull { it.close == 0L } }
        .stateIn(viewModelScope, SharingStarted.Eagerly, null)
    val sales = repo.sales.stateIn(viewModelScope, SharingStarted.Eagerly, emptyList<SaleEntity>())
    val expenses = repo.expenses.stateIn(viewModelScope, SharingStarted.Eagerly, emptyList<ExpenseEntity>())
    val days = repo.days.stateIn(viewModelScope, SharingStarted.Eagerly, emptyList<DayEntity>())

    fun startDay(cash: String) {
        viewModelScope.launch {
            repo.startDay(cash.trim().toDoubleOrNull() ?: 0.0)
            dayAsk = false
            toast("اتفتح اليوم")
        }
    }

    /** The shop asked to sell a piece: an open day first, then which size and colour. */
    fun sell(itemId: String) {
        if (openDay.value == null) {
            dayAsk = true
            return
        }
        chooser = itemId
    }

    fun addLine(itemId: String, i: Int, c: String) {
        val it = item(itemId) ?: return
        val row = it.sizes.getOrNull(i) ?: return
        val avail = if (row.cq.isEmpty()) row.q else row.cq.firstOrNull { e -> e.c == c }?.q ?: 0
        val ex = ord.firstOrNull { sameLine(it, itemId, i, c) }
        if (ex == null) {
            if (avail < 1) {
                toast("المقاس ده خلص")
                return
            }
            ord.add(OrdLine(itemId, i, c, 1, ""))
        } else if (ex.n < avail) {
            ord[ord.indexOf(ex)] = ex.copy(n = ex.n + 1)
        } else {
            toast("ده كل المتاح")
            return
        }
        chooser = null
    }

    fun bumpLine(index: Int, delta: Int) {
        val l = ord.getOrNull(index) ?: return
        val it = item(l.id) ?: return
        val row = it.sizes.getOrNull(l.i) ?: return
        val avail = if (row.cq.isEmpty()) row.q else row.cq.firstOrNull { e -> e.c == l.c }?.q ?: 0
        val n = (l.n + delta).coerceAtLeast(1).coerceAtMost(maxOf(1, avail))
        ord[index] = l.copy(n = n)
    }

    fun removeLine(index: Int) {
        if (index in ord.indices) ord.removeAt(index)
    }

    fun setLinePrice(index: Int, p: String) {
        val l = ord.getOrNull(index) ?: return
        ord[index] = l.copy(p = p)
    }

    fun orderCalc(): OrderCalc {
        val lines = ord.mapNotNull { l -> item(l.id)?.let { l to it } }
        val typed = lines.filter { (l, _) -> (l.p.trim().toDoubleOrNull() ?: -1.0) >= 0 }
        val free = lines.filter { (l, _) -> (l.p.trim().toDoubleOrNull() ?: -1.0) < 0 }
        val fixedSum = typed.sumOf { (l, _) -> (l.p.trim().toDoubleOrNull() ?: 0.0) * l.n }
        val freeOrig = free.sumOf { (l, it) -> lpOf(it, l) * l.n }
        val orig = lines.sumOf { (l, it) -> lpOf(it, l) * l.n }
        val total = when {
            lines.isEmpty() -> 0.0
            free.isEmpty() -> fixedSum
            ordAuto -> fixedSum + freeOrig
            else -> ordTotalText.trim().toDoubleOrNull() ?: 0.0
        }
        return OrderCalc(lines, total, orig, fixedSum, lines.sumOf { it.first.n })
    }

    fun clearOrder() {
        ord.clear()
        ordTotalText = ""
        ordWalletText = ""
        custName = ""
        custPhone = ""
        ordAuto = true
        ordPay = "cash"
    }

    fun saveOrder() {
        val c = orderCalc()
        if (c.lines.isEmpty()) {
            toast("الأوردر فاضي")
            return
        }
        if (ordPay == "split") {
            val w = ordWalletText.trim().toDoubleOrNull() ?: 0.0
            if (w > c.total + 0.004) {
                toast("مبلغ المحفظة أكبر من الإجمالي")
                return
            }
        }
        val units = alloc(c.lines, c.total)
        val oid = uid("o")
        val ts = System.currentTimeMillis()
        var walletLeft = Math.round((ordWalletText.trim().toDoubleOrNull() ?: 0.0) * 100).toInt()
        val rows = mutableListOf<SaleEntity>()
        val moves = mutableListOf<StockMove>()
        units.forEachIndexed { n, u ->
            val l = u.first
            val it = u.second
            val cents = u.third
            val row = it.sizes.getOrNull(l.i)
            val wal = if (ordPay != "split") null else {
                val take = minOf(walletLeft, Math.round(cents).toInt())
                walletLeft -= take
                take / 100.0
            }
            rows.add(
                SaleEntity(
                    id = uid("s"), oid = oid, itemId = it.id, name = it.name,
                    color = l.c.ifBlank { it.color }, code = it.code,
                    size = row?.s ?: "", st = row?.t ?: "size",
                    list = lpOf(it, l), price = cents / 100.0, cost = it.cost,
                    ts = ts + n, pay = ordPay, wal = wal, ret = 0L, refund = 0.0, exch = 0,
                    cname = custName.trim(), cphone = custPhone.trim(),
                )
            )
            moves.add(StockMove(it.id, l.i, l.c, 1))
        }
        val total = c.total
        viewModelScope.launch {
            repo.saveOrder(rows, moves)
            /* a sold piece's picture lives 90 days on the cloud, then goes */
            rows.map { it.itemId }.distinct().forEach { id ->
                item(id)?.photos?.forEach { ref ->
                    if (PhotoStore.isCloud(ref)) PhotoCloud.expire(PhotoStore.cloudId(ref), 90)
                }
            }
            clearOrder()
            toast("اتباع ${units.size} قطعة بإجمالي ${N(total)} ج")
            popToGallery()
        }
    }

    /** A scanned (or typed) code: the piece, its size and its colour, or a miss. */
    fun handleScan(code: String) {
        val hit = findByCode(items.value.list, code)
        if (hit == null) scanMiss = normCode(code) else scanHit = hit
    }

    /** A barcode read out of a picture from the gallery. */
    fun scanImage(uri: Uri) {
        val ctx = getApplication<Application>()
        viewModelScope.launch {
            busy = "جاري قراءة الصورة…"
            val code = runCatching { Barcodes.fromImage(ctx, uri) }.getOrNull()
            busy = null
            if (code.isNullOrBlank()) toast("مفيش باركود في الصورة") else handleScan(code)
        }
    }

    fun orderLines(oid: String): List<SaleEntity> = sales.value.filter { it.oid == oid }

    /** What came back: the picked units carry the return and go back into the
        stock, and the refund is split across them in whole piastres. */
    fun saveReturn(picked: List<SaleEntity>, refundTotal: String) {
        if (picked.isEmpty()) {
            toast("اختار حاجة ترجع")
            return
        }
        val total = refundTotal.trim().toDoubleOrNull() ?: picked.sumOf { it.price }
        if (total < 0) {
            toast("المبلغ غلط")
            return
        }
        val parts = splitC(total, picked.size)
        val now = System.currentTimeMillis()
        val rows = mutableListOf<SaleEntity>()
        val moves = mutableListOf<StockMove>()
        picked.forEachIndexed { i, s ->
            rows.add(s.copy(ret = now, refund = parts[i]))
            val it = item(s.itemId)
            val idx = it?.sizes?.indexOfFirst { r -> r.s == s.size && (s.st == "both" || r.t == s.st) } ?: -1
            if (it != null && idx >= 0) moves.add(StockMove(s.itemId, idx, s.color, 1))
        }
        viewModelScope.launch {
            repo.saveReturn(rows, moves)
            /* a piece back in the shop keeps its picture: the 90-day deadline goes */
            rows.map { it.itemId }.distinct().forEach { id ->
                item(id)?.photos?.forEach { ref ->
                    if (PhotoStore.isCloud(ref)) PhotoCloud.expire(PhotoStore.cloudId(ref), 0)
                }
            }
            retOpen = null
            toast("اتسجل المرتجع وخُصم ${N(total)} ج")
        }
    }

    /** The open day's numbers, from the moment it opened to now. */
    fun dayNumbers(): DayNumbers {
        val d = openDay.value ?: return DayNumbers()
        val now = System.currentTimeMillis()
        val inDay = sales.value.filter { it.ts in d.open..now }
        val sold = inDay.filter { it.ret == 0L }
        val back = sales.value.filter { it.ret in d.open..now && it.ret > 0 }
        val sum = sold.sumOf { it.price }
        val rtn = back.sumOf { it.refund }
        val wallet = sold.sumOf { if (it.pay == "wallet") it.price else (it.wal ?: 0.0) }
        return DayNumbers(
            sum = sum,
            rtn = rtn,
            net = sum - rtn,
            orders = sold.map { it.oid }.distinct().size,
            pieces = sold.size,
            disc = sold.sumOf { it.list - it.price },
            cash = sold.sumOf { if (it.pay == "wallet") 0.0 else it.price - (it.wal ?: 0.0) },
            wallet = wallet,
            openCash = d.openCash,
            open = d.open,
        )
    }

    fun closeDay(cashCount: String) {
        val d = openDay.value ?: return
        val n = dayNumbers()
        val counted = cashCount.trim().toDoubleOrNull()
        viewModelScope.launch {
            repo.closeDay(d, counted, n.sum, n.rtn, n.net, n.orders, n.pieces, n.disc, n.cash, n.wallet)
            dayEndOpen = false
            toast("اتقفل اليوم")
        }
    }

    fun addExpense(amount: String, title: String, cat: String) {
        val a = amount.trim().toDoubleOrNull()
        if (a == null || a <= 0) {
            toast("اكتب المبلغ")
            return
        }
        viewModelScope.launch {
            repo.addExpense(a, cat, title.trim(), "")
            expenseOpen = false
            toast("اتسجل المصروف")
        }
    }

    fun openPending(list: List<Item>) {
        val p = pendingScreen ?: return
        pendingScreen = null
        when {
            p == "editor" -> openEditor(list.firstOrNull()?.id)
            p == "editor-new" -> openEditor(null)
            p == "detail" -> list.firstOrNull()?.let { push(Route.Detail(it.id)) }
            p == "sales" -> tab = 1
            p == "order" -> push(Route.Order)
            p == "stock" -> tab = 2
            p == "scan" -> push(Route.Scan)
            p == "shortages" -> lowOpen = true
            p == "users" -> usersOpen = true
            p == "ring" -> list.firstOrNull()?.let { ringOpen(it.id, 160f, 300f, 393f, 851f) }
            p == "tools" -> toolsOpen = true
            p == "reports" -> reportOpen = true
            p == "days" -> daysOpen = true
            p == "labels" -> labelsOpen = true
            p == "csv" -> csvOpen = true
            p == "advanced" -> advOpen = true
            p == "rules" -> rulesOpen = true
            p == "count" -> countOpen = true
            p == "expense" -> openExpense(null)
            p == "filters" -> filterSheetOpen = true
            p == "sales-orders" -> { tab = 1; sview = "o" }
            p == "sales-profit" -> { tab = 1; sview = "p" }
            p == "sale-detail" -> { tab = 1; saleKey = sales.value.firstOrNull()?.let { okey(it) } }
            p == "return" -> { tab = 1; retOpen = sales.value.firstOrNull { it.ret == 0L }?.let { okey(it) } }
            p == "day-end" -> dayEndOpen = true
            p == "edit-sales" -> { tab = 1; sview = "o"; editSales = true }
            p == "exit" -> askExit = true
            p == "settings-data" -> { settingsPage = "data"; toolsOpen = true }
            p == "settings-account" -> { settingsPage = "account"; toolsOpen = true }
            p == "settings-theme" -> { settingsPage = "theme"; toolsOpen = true }
            p == "settings-adv" -> { settingsPage = "adv"; toolsOpen = true }
            p == "card-menu" -> list.firstOrNull()?.let { openCardMenu(it.id) }
        }
    }
}

/** 120.0 reads as "120", 12.5 stays "12.5". */
fun trimNumber(v: Double): String =
    if (v == Math.floor(v) && !v.isInfinite()) v.toLong().toString() else v.toString()


data class OrderCalc(
    val lines: List<Pair<OrdLine, Item>>,
    val total: Double,
    val orig: Double,
    val fixedSum: Double,
    val pieces: Int,
)


data class DayNumbers(
    val sum: Double = 0.0,
    val rtn: Double = 0.0,
    val net: Double = 0.0,
    val orders: Int = 0,
    val pieces: Int = 0,
    val disc: Double = 0.0,
    val cash: Double = 0.0,
    val wallet: Double = 0.0,
    val openCash: Double = 0.0,
    val open: Long = 0L,
)
