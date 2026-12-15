package com.ahmedeliwa.store.ui

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import com.ahmedeliwa.store.data.Item
import com.ahmedeliwa.store.data.Lists
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.colorsOf
import com.ahmedeliwa.store.data.norm
import com.ahmedeliwa.store.data.rowLabel

/** The filter engine, ported from the web app: every property a piece carries
    becomes a filter of its own, and the chips, the bar and the sheet are all
    built from the pieces themselves. */

/** the shop counts a size as "ناقص" at this many left or fewer */
const val LOW = 2

class FacetVal(val v: String, val n: Int, val label: String)
class Facet(val k: String, val label: String, val vals: List<FacetVal>)
class Bucket(val lo: Double, val hi: Double, val label: String)

private val FK = mapOf(
    "__size" to "المقاس", "__color" to "اللون", "__qty" to "المتاح", "__price" to "السعر",
    "cat" to "النوع", "loc" to "القسم", "grp" to "التبويب", "code" to "الكود", "color" to "الألوان",
    "cost" to "سعر الشراء", "supplier" to "المورد", "season" to "الموسم", "brand" to "الماركة",
    "fabric" to "القماش", "note" to "ملاحظات",
)

fun fLabel(k: String): String = FK[k] ?: k

fun qtyOf(it: Item): String = when {
    it.total <= 0 -> "خلص"
    it.total <= LOW -> "ناقص"
    else -> "متاح"
}

fun priceBuckets(items: List<Item>): List<Bucket> {
    val ps = items.map { it.price }.filter { it > 0 }
    if (ps.isEmpty()) return emptyList()
    val mn = ps.min(); val mx = ps.max()
    if (mx <= mn) return listOf(Bucket(mn, mx, N(mn) + " ج"))
    val step = (mx - mn) / 3
    return (0 until 3).map { k ->
        val lo = Math.round(mn + step * k).toDouble()
        val hi = if (k < 2) Math.round(mn + step * (k + 1)).toDouble() else mx
        Bucket(lo, hi, N(lo) + "–" + N(hi) + " ج")
    }
}

private fun priceLabel(p: Double, buckets: List<Bucket>): String =
    buckets.firstOrNull { p >= it.lo && p <= it.hi }?.label ?: ""

/** Every property the piece carries, as the web app builds it. */
fun itemAttrs(it: Item, buckets: List<Bucket>): Map<String, List<String>> {
    val m = LinkedHashMap<String, List<String>>()
    if (it.cat.isNotBlank()) m["cat"] = listOf(it.cat)
    if (it.loc.isNotBlank()) m["loc"] = listOf(it.loc)
    if (it.grp.isNotBlank()) m["grp"] = listOf(it.grp)
    if (it.cost != null) m["cost"] = listOf(N(it.cost))
    val sz = LinkedHashSet<String>()
    val cols = LinkedHashSet<String>()
    it.sizes.forEach { x ->
        val t = rowLabel(x)
        if (t.isNotBlank()) sz.add(t)
        x.cq.forEach { e -> if (e.c.isNotBlank()) cols.add(e.c) }
    }
    colorsOf(it.color).forEach { c -> cols.add(c) }
    if (sz.isNotEmpty()) m["__size"] = sz.toList()
    if (cols.isNotEmpty()) m["__color"] = cols.toList()
    m["__qty"] = listOf(qtyOf(it))
    val pl = priceLabel(it.price, buckets)
    if (pl.isNotEmpty()) m["__price"] = listOf(pl)
    return m
}

fun facetDefs(items: List<Item>, lists: Lists): List<Facet> {
    val buckets = priceBuckets(items)
    val cnt = LinkedHashMap<String, LinkedHashMap<String, Int>>()
    fun add(k: String, v: String) {
        if (v.isBlank()) return
        val inner = cnt.getOrPut(k) { LinkedHashMap() }
        inner[v] = (inner[v] ?: 0) + 1
    }
    items.forEach { it2 -> itemAttrs(it2, buckets).forEach { (k, vs) -> vs.forEach { add(k, it) } } }
    val out = ArrayList<Facet>()
    cnt.forEach { (k, vals) ->
        val uniq = vals.size
        val fixed = k in listOf("__qty", "__price", "__size", "__color", "cat", "loc", "grp")
        if (!fixed) {
            if (uniq > 40) return@forEach
            if (items.size > 6 && uniq >= items.size * 0.8) return@forEach
        }
        if (uniq == 0) return@forEach
        val sorted = vals.entries.sortedByDescending { it.value }
        out.add(
            Facet(
                k, fLabel(k),
                sorted.map { (v, n) ->
                    FacetVal(
                        v, n,
                        when (k) {
                            "grp" -> lists.grpName(v).ifBlank { v }
                            "loc" -> "قسم $v"
                            else -> v
                        },
                    )
                },
            )
        )
    }
    fun ord(k: String): Int {
        val i = listOf("__qty", "__size", "__color", "__price", "cat", "grp", "loc").indexOf(k)
        return if (i < 0) 99 else i
    }
    return out.sortedBy { ord(it.k) }
}

/** The chosen filters, and the two flags that sit beside them. */
class FilterState {
    var sel by mutableStateOf<Map<String, Set<String>>>(emptyMap())
    var lowF by mutableStateOf(false)
    var lOpen by mutableStateOf(false)

    fun qv(k: String): Set<String> = sel[k] ?: emptySet()

    fun toggle(k: String, v: String) {
        val s = qv(k).toMutableSet()
        if (!s.remove(v)) s.add(v)
        sel = if (s.isEmpty()) sel - k else sel + (k to s.toSet())
    }

    fun drop(k: String) { sel = sel - k }

    fun clear() { sel = emptyMap(); lowF = false }
}

fun matchesF(it: Item, buckets: List<Bucket>, f: FilterState): Boolean {
    if (f.sel.isEmpty()) return true
    val a = itemAttrs(it, buckets)
    f.sel.forEach { (k, s) ->
        if (s.isNotEmpty()) {
            val vs = a[k] ?: emptyList()
            if (vs.none { v -> s.contains(v) }) return false
        }
    }
    return true
}

fun searchBlob(it: Item, lists: Lists): String {
    val buckets = priceBuckets(listOf(it))
    val parts = ArrayList<String>()
    parts.add(it.name); parts.add(it.code); parts.add(it.cat); parts.add(it.color); parts.add(it.loc)
    if (it.grp.isNotBlank()) parts.add(lists.grpName(it.grp))
    itemAttrs(it, buckets).forEach { (_, vs) -> parts.addAll(vs) }
    return parts.joinToString(" ")
}

/** A search that also matches a whole price typed in, the way the sales list does. */
fun itemSearchHit(it: Item, lists: Lists, q: String): Boolean {
    if (q.isBlank()) return true
    return norm(searchBlob(it, lists)).contains(q)
}
