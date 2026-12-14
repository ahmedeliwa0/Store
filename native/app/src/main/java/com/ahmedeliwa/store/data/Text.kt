package com.ahmedeliwa.store.data

import java.text.DecimalFormat
import java.text.DecimalFormatSymbols
import java.util.Locale

private val moneyFmt = DecimalFormat("#,##0.##", DecimalFormatSymbols(Locale.US))

/** A number as the shop reads it: two decimals at most, thousands separated. */
fun N(n: Double): String = synchronized(moneyFmt) { moneyFmt.format(if (n.isNaN() || n.isInfinite()) 0.0 else n) }

/** Arabic text as it should be compared: no diacritics, alef/ya/ta-marbuta
    folded, Arabic-Indic digits as Latin, whitespace collapsed. */
fun norm(input: String?): String {
    var s = input ?: ""
    s = s.lowercase()
    s = s.replace(Regex("[\\u064B-\\u0652\\u0670\\u0640\\u200f\\u200e]"), "")
    s = s.replace(Regex("[أإآٱ]"), "ا")
    s = s.replace("ى", "ي")
    s = s.replace("ؤ", "و")
    s = s.replace("ئ", "ي")
    s = s.replace("ة", "ه")
    s = s.replace(Regex("[٠-٩]")) { d -> "٠١٢٣٤٥٦٧٨٩".indexOf(d.value).toString() }
    s = s.replace(Regex("[۰-۹]")) { d -> "۰۱۲۳۴۵۶۷۸۹".indexOf(d.value).toString() }
    s = s.replace(Regex("\\s+"), " ")
    return s.trim()
}

/** The colours of a piece, as the web app splits them. */
fun colorsOf(c: String): List<String> =
    c.split(Regex("[,،/]|\\sو\\s")).map { it.trim() }.filter { it.isNotEmpty() }

/** A document id: the prefix, the clock, and three random characters. */
fun uid(prefix: String): String {
    val t = java.lang.Long.toString(System.currentTimeMillis(), 36)
    val chars = "abcdefghijklmnopqrstuvwxyz0123456789"
    val r = (1..3).map { chars.random() }.joinToString("")
    return prefix + t + r
}

/** What one size row reads as, for a search or a label. */
fun rowLabel(r: SizeRow): String = when {
    r.t == "both" -> listOf(r.a.takeIf { it.isNotBlank() }?.let { "مقاس $it" }, r.b.takeIf { it.isNotBlank() }?.let { "عمر $it" })
        .filterNotNull().joinToString(" • ")
    r.t == "age" -> "عمر ${r.s}"
    else -> "مقاس ${r.s}"
}
