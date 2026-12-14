package com.ahmedeliwa.store.data

import org.json.JSONArray
import org.json.JSONObject

/** One colour of one size row, with how many are left of it and its own price
    when the shop gave that colour a different one. */
data class ColorQty(val c: String, val q: Int, val pr: Double? = null, val bc: String = "")

/** One row of the piece: a size, an age, or both, with its count. */
data class SizeRow(
    val s: String = "",
    val t: String = "size",
    val a: String = "",
    val b: String = "",
    val q: Int = 0,
    val cq: List<ColorQty> = emptyList(),
    val pr: Double? = null,
    val bc: String = "",
)

/** A piece in the shop, the same shape the web app keeps in Firestore:
    the photos array is the only place a picture lives. */
data class Item(
    val id: String,
    val name: String = "",
    val code: String = "",
    val cat: String = "",
    val color: String = "",
    val price: Double = 0.0,
    val cost: Double? = null,
    val loc: String = "",
    val grp: String = "",
    val photos: List<String> = emptyList(),
    val sizes: List<SizeRow> = emptyList(),
    val bc: String = "",
    val updatedAt: Long = 0L,
) {
    val total: Int get() = sizes.sumOf { it.q }
    val colors: List<String> get() = colorsOf(color)
}

data class Grp(val k: String, val n: String)

/** The shop's lists: the places in the shop, the tabs, the ready size buttons. */
data class Lists(
    val locs: List<String> = emptyList(),
    val grps: List<Grp> = emptyList(),
    val sz: List<String> = emptyList(),
) {
    fun grpName(k: String): String = grps.firstOrNull { it.k == k }?.n ?: ""
    fun sizes(): List<String> = if (sz.isNotEmpty()) sz else listOf("S", "M", "L", "XL", "XXL")
}

/* ---------- the piece as the database and Firestore store it ---------- */

fun sizesToJson(rows: List<SizeRow>): String {
    val arr = JSONArray()
    rows.forEach { r ->
        val o = JSONObject()
        o.put("s", r.s)
        o.put("t", r.t)
        o.put("q", r.q)
        if (r.t == "both") {
            o.put("a", r.a)
            o.put("b", r.b)
        }
        if (r.cq.isNotEmpty()) {
            val c = JSONArray()
            r.cq.forEach { e ->
                val eo = JSONObject()
                eo.put("c", e.c)
                eo.put("q", e.q)
                e.pr?.let { eo.put("pr", it) }
                if (e.bc.isNotBlank()) eo.put("bc", e.bc)
                c.put(eo)
            }
            o.put("cq", c)
        }
        r.pr?.let { o.put("pr", it) }
        if (r.bc.isNotBlank()) o.put("bc", r.bc)
        arr.put(o)
    }
    return arr.toString()
}

fun sizesFromJson(s: String): List<SizeRow> = runCatching {
    val arr = JSONArray(s)
    (0 until arr.length()).map { i ->
        val o = arr.getJSONObject(i)
        val t = o.optString("t", "size").ifEmpty { "size" }
        SizeRow(
            s = o.optString("s", ""),
            t = t,
            a = o.optString("a", ""),
            b = o.optString("b", ""),
            q = o.optInt("q", 0),
            cq = o.optJSONArray("cq")?.let { c ->
                (0 until c.length()).map { j ->
                    val e = c.getJSONObject(j)
                    ColorQty(e.optString("c", ""), e.optInt("q", 0), if (e.has("pr")) e.optDouble("pr") else null, e.optString("bc", ""))
                }
            } ?: emptyList(),
            pr = if (o.has("pr")) o.optDouble("pr") else null,
            bc = o.optString("bc", ""),
        )
    }
}.getOrDefault(emptyList())

fun photosToJson(list: List<String>): String {
    val arr = JSONArray()
    list.forEach { arr.put(it) }
    return arr.toString()
}

fun photosFromJson(s: String): List<String> = runCatching {
    val arr = JSONArray(s)
    (0 until arr.length()).map { arr.optString(it, "") }.filter { it.isNotEmpty() }
}.getOrDefault(emptyList())

fun listsToJson(l: Lists): String {
    val o = JSONObject()
    o.put("locs", JSONArray(l.locs))
    val g = JSONArray()
    l.grps.forEach { grp ->
        val e = JSONObject()
        e.put("k", grp.k)
        e.put("n", grp.n)
        g.put(e)
    }
    o.put("grps", g)
    o.put("sz", JSONArray(l.sz))
    return o.toString()
}

fun listsFromJson(s: String): Lists = runCatching {
    val o = JSONObject(s)
    val locs = o.optJSONArray("locs")?.let { a -> (0 until a.length()).map { a.optString(it, "") } }
        ?.filter { it.isNotEmpty() } ?: emptyList()
    val grps = o.optJSONArray("grps")?.let { a ->
        (0 until a.length()).map { i ->
            val e = a.getJSONObject(i)
            Grp(e.optString("k", ""), e.optString("n", ""))
        }
    }?.filter { it.k.isNotEmpty() } ?: emptyList()
    val sz = o.optJSONArray("sz")?.let { a -> (0 until a.length()).map { a.optString(it, "") } }
        ?.filter { it.isNotEmpty() } ?: emptyList()
    Lists(locs, grps, sz)
}.getOrDefault(Lists())
