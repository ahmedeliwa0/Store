package com.ahmedeliwa.store.data

import com.ahmedeliwa.store.photo.PhotoCloud
import org.json.JSONArray
import org.json.JSONObject

/** How one row of the shop becomes one document in Firestore, and back.

    The field names are the ones the web app already writes, so the same
    documents open in both: the shop's phone fills them and the web page reads
    them, and a change made on the web comes back to the phone. */

private fun num(o: JSONObject, k: String): Double? =
    if (o.has(k) && !o.isNull(k)) o.optDouble(k) else null

private fun str(o: JSONObject, k: String): String =
    if (o.has(k) && !o.isNull(k)) o.optString(k) else ""

private fun long(o: JSONObject, k: String): Long =
    if (o.has(k) && !o.isNull(k)) o.optLong(k) else 0L

private fun strList(o: JSONObject, k: String): List<String> =
    o.optJSONArray(k)?.let { a -> (0 until a.length()).map { a.optString(it, "") } }
        ?.filter { it.isNotEmpty() } ?: emptyList()

/* ---------- pieces ---------- */

fun sizeMap(r: SizeRow): Map<String, Any?> {
    val m = LinkedHashMap<String, Any?>()
    m["s"] = r.s
    m["t"] = r.t
    m["q"] = r.q
    if (r.t == "both") {
        m["a"] = r.a
        m["b"] = r.b
    }
    if (r.cq.isNotEmpty()) {
        m["cq"] = r.cq.map { c ->
            val e = LinkedHashMap<String, Any?>()
            e["c"] = c.c
            e["q"] = c.q
            c.pr?.let { e["pr"] = it }
            if (c.bc.isNotBlank()) e["bc"] = c.bc
            e
        }
    }
    r.pr?.let { m["pr"] = it }
    if (r.bc.isNotBlank()) m["bc"] = r.bc
    return m
}

@Suppress("UNCHECKED_CAST")
fun sizeFromMap(m: Map<String, Any?>): SizeRow = SizeRow(
    s = (m["s"] as? String) ?: "",
    t = ((m["t"] as? String) ?: "").ifEmpty { "size" },
    a = (m["a"] as? String) ?: "",
    b = (m["b"] as? String) ?: "",
    q = (m["q"] as? Number)?.toInt() ?: 0,
    cq = (m["cq"] as? List<*>)?.mapNotNull { it as? Map<String, Any?> }?.map { c ->
        ColorQty(
            c = (c["c"] as? String) ?: "",
            q = (c["q"] as? Number)?.toInt() ?: 0,
            pr = (c["pr"] as? Number)?.toDouble(),
            bc = (c["bc"] as? String) ?: "",
        )
    } ?: emptyList(),
    pr = (m["pr"] as? Number)?.toDouble(),
    bc = (m["bc"] as? String) ?: "",
)

/** A picture reference as the web app needs it: the address of the cloud copy.
    A picture that only exists on this phone is left out until it is uploaded. */
fun photoUrl(ref: String): String = when {
    ref.startsWith("kv:") -> PhotoCloud.url(ref.removePrefix("kv:"))
    ref.startsWith("http") -> ref
    else -> ""
}

/** The address back to the reference this phone keeps. */
fun photoRef(url: String): String = when {
    url.startsWith(PhotoCloud.BASE + "/p/") -> "kv:" + url.removePrefix(PhotoCloud.BASE + "/p/")
    else -> url
}

fun itemFields(it: Item): Map<String, Any?> {
    val urls = it.photos.map(::photoUrl).filter { it.isNotEmpty() }
    return mapOf(
        "name" to it.name,
        "code" to it.code,
        "cat" to it.cat,
        "color" to it.color,
        "price" to it.price,
        "cost" to it.cost,
        "photo" to (urls.firstOrNull() ?: ""),
        "photos" to urls,
        "sizes" to it.sizes.map(::sizeMap),
        "loc" to it.loc,
        "grp" to it.grp,
        "bc" to it.bc,
        "upd" to it.updatedAt,
    )
}

/** org.json as plain values, so one reader serves a document that came from the
    network and one that came from this phone. */
fun JSONObject.toMap(): Map<String, Any?> {
    val m = LinkedHashMap<String, Any?>()
    keys().forEach { k ->
        val v = opt(k)
        m[k] = when (v) {
            is JSONArray -> (0 until v.length()).map { i ->
                when (val e = v.opt(i)) {
                    is JSONObject -> e.toMap()
                    else -> e
                }
            }
            is JSONObject -> v.toMap()
            else -> v
        }
    }
    return m
}

fun itemFromDoc(id: String, o: JSONObject): Item = Item(
    id = id,
    name = str(o, "name"),
    code = str(o, "code"),
    cat = str(o, "cat"),
    color = str(o, "color"),
    price = num(o, "price") ?: 0.0,
    cost = num(o, "cost"),
    loc = str(o, "loc"),
    grp = str(o, "grp"),
    photos = strList(o, "photos").map(::photoRef).filter { it.isNotEmpty() },
    sizes = o.optJSONArray("sizes")?.let { a ->
        (0 until a.length()).mapNotNull { i -> a.optJSONObject(i)?.let { m -> sizeFromMap(m.toMap()) } }
    } ?: emptyList(),
    bc = str(o, "bc"),
    updatedAt = long(o, "upd"),
)

/* ---------- sales ---------- */

fun saleFields(s: SaleEntity): Map<String, Any?> = mapOf(
    "itemId" to s.itemId,
    "name" to s.name,
    "color" to s.color,
    "code" to s.code,
    "size" to s.size,
    "st" to s.st,
    "list" to s.list,
    "price" to s.price,
    "cost" to s.cost,
    "oid" to s.oid,
    "ts" to s.ts,
    "pay" to s.pay,
    "wal" to s.wal,
    "ret" to s.ret,
    "refund" to s.refund,
    "exch" to s.exch,
    "cname" to s.cname,
    "cphone" to s.cphone,
)

fun saleFromDoc(id: String, o: JSONObject): SaleEntity = SaleEntity(
    id = id,
    oid = str(o, "oid"),
    itemId = str(o, "itemId"),
    name = str(o, "name"),
    color = str(o, "color"),
    code = str(o, "code"),
    size = str(o, "size"),
    st = str(o, "st").ifEmpty { "size" },
    list = num(o, "list") ?: 0.0,
    price = num(o, "price") ?: 0.0,
    cost = num(o, "cost"),
    ts = long(o, "ts"),
    pay = str(o, "pay"),
    wal = num(o, "wal"),
    ret = long(o, "ret"),
    refund = num(o, "refund") ?: 0.0,
    exch = if (o.optBoolean("exch", false)) 1 else 0,
    cname = str(o, "cname"),
    cphone = str(o, "cphone"),
)

/* ---------- the day, its expenses, the boxes ---------- */

fun dayFields(d: DayEntity): Map<String, Any?> = mapOf(
    "open" to d.open,
    "openCash" to d.openCash,
    "close" to d.close,
    "closeCash" to d.closeCash,
    "auto" to d.auto,
    "sum" to d.sum,
    "rtn" to d.rtn,
    "net" to d.net,
    "orders" to d.orders,
    "pieces" to d.pieces,
    "disc" to d.disc,
    "cash" to d.cash,
    "wallet" to d.wallet,
)

fun dayFromDoc(id: String, o: JSONObject): DayEntity = DayEntity(
    id = id,
    open = long(o, "open"),
    openCash = num(o, "openCash") ?: 0.0,
    close = long(o, "close"),
    closeCash = num(o, "closeCash"),
    auto = o.optInt("auto", 0),
    sum = num(o, "sum") ?: 0.0,
    rtn = num(o, "rtn") ?: 0.0,
    net = num(o, "net") ?: 0.0,
    orders = o.optInt("orders", 0),
    pieces = o.optInt("pieces", 0),
    disc = num(o, "disc") ?: 0.0,
    cash = num(o, "cash") ?: 0.0,
    wallet = num(o, "wallet") ?: 0.0,
)

fun expenseFields(x: ExpenseEntity): Map<String, Any?> = mapOf(
    "amount" to x.amount,
    "cat" to x.cat,
    "title" to x.title,
    "note" to x.note,
    "ts" to x.ts,
)

fun expenseFromDoc(id: String, o: JSONObject): ExpenseEntity = ExpenseEntity(
    id = id,
    amount = num(o, "amount") ?: 0.0,
    cat = str(o, "cat"),
    title = str(o, "title"),
    note = str(o, "note"),
    ts = long(o, "ts"),
)

fun stockFields(s: StockEntity): Map<String, Any?> {
    val urls = photosFromJson(s.photosJson).map(::photoUrl).filter { it.isNotEmpty() }
    return mapOf(
        "photo" to (urls.firstOrNull() ?: ""),
        "photos" to urls,
        "note" to s.note,
        "ts" to s.ts,
        "qty" to s.qty,
        "code" to s.code,
    )
}

fun stockFromDoc(id: String, o: JSONObject): StockEntity = StockEntity(
    id = id,
    photosJson = photosToJson(strList(o, "photos").map(::photoRef).filter { it.isNotEmpty() }),
    note = str(o, "note"),
    ts = long(o, "ts"),
    qty = o.optInt("qty", 0),
    code = str(o, "code"),
)

/** The shop's lists keep their other fields (the web app's own) untouched. */
fun listsFields(l: Lists): Map<String, Any?> = mapOf(
    "locs" to l.locs,
    "grps" to l.grps.map { mapOf("k" to it.k, "n" to it.n) },
    "sz" to l.sz,
)

fun listsFromDoc(o: JSONObject): Lists = Lists(
    locs = strList(o, "locs"),
    grps = (o.optJSONArray("grps")?.let { a ->
        (0 until a.length()).mapNotNull { i ->
            a.optJSONObject(i)?.let { g -> Grp(str(g, "k"), str(g, "n")) }
        }
    } ?: emptyList()).filter { it.k.isNotEmpty() },
    sz = strList(o, "sz"),
)
