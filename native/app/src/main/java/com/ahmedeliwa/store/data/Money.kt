package com.ahmedeliwa.store.data

import kotlin.math.abs
import kotlin.math.floor

/** The money maths the shop's numbers depend on, ported line for line from the
    web app so a sale adds up the same way on both. */

/** The price of one size row: its own price when it has one, else the piece's. */
fun spOf(it: Item, x: SizeRow?): Double = if (x?.pr != null && x.pr >= 0) x.pr else it.price

/** The price of one order line: the colour's price, else the size's, else the piece's. */
fun lpOf(it: Item, l: OrdLine): Double {
    val x = it.sizes.getOrNull(l.i)
    val ce = x?.cq?.firstOrNull { it.c == l.c }
    return if (ce?.pr != null && ce.pr >= 0) ce.pr else spOf(it, x)
}

fun r2(n: Double): Double = Math.round(n * 100) / 100.0

/** The discount a line carries, as a percentage and as an amount. */
fun dv(it: Item, l: OrdLine): Pair<Double?, Double?> {
    val o = lpOf(it, l)
    val p = l.p.trim().toDoubleOrNull() ?: return null to null
    if (!(o > 0) || p > o) return null to null
    return r2((o - p) / o * 100) to r2(o - p)
}

/** Spreads the order's total over its pieces in whole piastres: the pieces with
    a typed price keep it, the rest share what is left in proportion to their
    own prices, and the rounding remainder goes to the largest fractions. */
fun alloc(lines: List<Pair<OrdLine, Item>>, total: Double): List<Triple<OrdLine, Item, Double>> {
    val out = mutableListOf<Triple<OrdLine, Item, Double>>()
    val free = mutableListOf<Triple<OrdLine, Item, Double>>()
    val totalCents = Math.round(total * 100)
    for ((l, it) in lines) {
        for (k in 0 until l.n) {
            val typed = l.p.trim().toDoubleOrNull()
            if (typed != null && typed >= 0) out.add(Triple(l, it, Math.round(typed * 100).toDouble()))
            else {
                val e = Triple(l, it, 0.0)
                out.add(e)
                free.add(e)
            }
        }
    }
    val fixed = out.filter { it.third > 0.0 || it.first.p.trim().toDoubleOrNull() != null }.sumOf { it.third }
    val remaining = totalCents - fixed
    val weight = free.sumOf { lpOf(it = it.second, l = it.first) }
    if (free.isNotEmpty()) {
        if (weight > 0) {
            val ideal = free.map { remaining * lpOf(it = it.second, l = it.first) / weight }
            val floors = ideal.map { floor(it) }
            var rem = remaining - floors.sum()
            val order = ideal.mapIndexed { i, v -> (v - floor(v)) to i }.sortedByDescending { it.first }
            val cents = floors.toMutableList()
            var k = 0
            while (rem > 0) {
                cents[order[k % order.size].second] += 1.0
                rem -= 1
                k++
            }
            free.forEachIndexed { i, e -> out[out.indexOf(e)] = Triple(e.first, e.second, cents[i]) }
        } else {
            val base = floor(remaining.toDouble() / free.size)
            val rem = remaining - base * free.size
            free.forEachIndexed { i, e -> out[out.indexOf(e)] = Triple(e.first, e.second, base + if (i < rem) 1.0 else 0.0) }
        }
    }
    return out
}

/** Splits an amount over n units in whole piastres, so the parts add up exactly. */
fun splitC(total: Double, n: Int): List<Double> {
    val c = Math.round(total * 100)
    val b = c / n
    val r = c - b * n
    return (0 until n).map { (b + if (it < r) 1 else 0) / 100.0 }
}

/** One line of the order draft. */
data class OrdLine(val id: String, val i: Int, val c: String, val n: Int, val p: String)

fun sameLine(a: OrdLine, id: String, i: Int, c: String) = a.id == id && a.i == i && a.c == c && a.p.isBlank()

fun nearlyZero(d: Double) = abs(d) < 0.005
