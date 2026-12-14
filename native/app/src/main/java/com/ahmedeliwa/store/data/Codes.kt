package com.ahmedeliwa.store.data

/** The codes the shop prints, scans and types.

    Same shape as the web app: every piece gets a base code made from its id and
    name, and every size (and every colour of a size) gets a code built on it,
    so one scan says exactly which piece, size and colour was picked up. */
private const val B32 = "0123456789ABCDEFGHJKLMNPQRSTUVWXYZ"

private fun b32(n: Long, len: Int): String {
    var v = n
    var s = ""
    repeat(len) {
        s = B32[(v % 32).toInt()] + s
        v /= 32
    }
    return s
}

private fun genBase(it: Item): String {
    var h = 2166136261L
    val src = it.id + "|" + it.name
    src.forEach { c ->
        h = h xor c.code.toLong()
        h = (h * 16777619L) and 0xFFFFFFFFL
    }
    return "J" + b32(h, 4)
}

private fun genTail(): String = b32((0..1023).random().toLong(), 2)

/** Gives every size and colour a code, once. */
fun ensureCodes(it: Item): Item {
    val base = it.bc.ifBlank { genBase(it) }
    var changed = it.bc.isBlank()
    val sizes = it.sizes.mapIndexed { si, r ->
        if (r.cq.isNotEmpty()) {
            val cq = r.cq.map { e ->
                if (e.bc.isNotBlank()) e else {
                    changed = true
                    e.copy(bc = "$base-${si + 1}-${genTail()}")
                }
            }
            r.copy(cq = cq)
        } else if (r.bc.isBlank()) {
            changed = true
            r.copy(bc = "$base-${si + 1}")
        } else r
    }
    return if (changed) it.copy(bc = base, sizes = sizes) else it
}

/** Arabic-Indic digits and stray spaces read the same as what the scanner gives. */
fun normCode(s: String): String {
    var t = s
    t = t.replace(Regex("[٠-٩]")) { d -> "٠١٢٣٤٥٦٧٨٩".indexOf(d.value).toString() }
    t = t.replace(Regex("[۰-۹]")) { d -> "۰۱۲۳۴۵۶۷۸۹".indexOf(d.value).toString() }
    return t.replace(Regex("\\s+"), " ").trim()
}

/** One size or colour of one piece, as a code points at it. */
data class CodeHit(val item: Item, val sizeIndex: Int, val color: String)

/** Which piece, size and colour a scanned code means. */
fun findByCode(items: List<Item>, code: String): CodeHit? {
    val c = normCode(code).uppercase()
    if (c.isEmpty()) return null
    for (it in items) {
        it.sizes.forEachIndexed { si, r ->
            if (r.cq.isNotEmpty()) {
                r.cq.forEach { e -> if (e.bc.isNotBlank() && e.bc.uppercase() == c) return CodeHit(it, si, e.c) }
            } else if (r.bc.isNotBlank() && r.bc.uppercase() == c) {
                return CodeHit(it, si, "")
            }
        }
    }
    for (it in items) {
        if (it.bc.isNotBlank() && it.bc.uppercase() == c) return CodeHit(it, -1, "")
        if (it.code.isNotBlank() && normCode(it.code).uppercase() == c) return CodeHit(it, -1, "")
    }
    return null
}
