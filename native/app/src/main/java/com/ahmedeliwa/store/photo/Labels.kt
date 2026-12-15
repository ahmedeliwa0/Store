package com.ahmedeliwa.store.photo

import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint

/** The label the shop prints for a piece or a size: the same Code128 the web
    app draws, so a barcode printed on paper scans in both. */
object Labels {

    /* Code128-B: 107 patterns, each 11 modules, the stop 13 */
    private val C128 = listOf(
        "11011001100", "11001101100", "11001100110", "10010011000", "10010001100", "10001001100",
        "10011001000", "10011000100", "10001100100", "11001001000", "11001000100", "11000100100",
        "10110011100", "10011011100", "10011001110", "10111001100", "10011101100", "10011100110",
        "11001110010", "11001011100", "11001001110", "11011100100", "11001110100", "11101101110",
        "11101001100", "11100101100", "11100100110", "11101100100", "11100110100", "11100110010",
        "11011011000", "11011000110", "11000110110", "10100011000", "10001011000", "10001000110",
        "10110001000", "10001101000", "10001100010", "11010001000", "11000101000", "11000100010",
        "10110111000", "10110001110", "10001101110", "10111011000", "10111000110", "10001110110",
        "11101110110", "11010001110", "11000101110", "11011101000", "11011100010", "11011101110",
        "11101011000", "11101000110", "11100010110", "11101101000", "11101100010", "11100011010",
        "11101111010", "11001000010", "11110001010", "10100110000", "10100001100", "10010110000",
        "10010000110", "10000101100", "10000100110", "10110010000", "10110000100", "10011010000",
        "10011000010", "10000110100", "10000110010", "11000010010", "11001010000", "11110111010",
        "11000010100", "10001111010", "10100111100", "10010111100", "10010011110", "10111100100",
        "10011110100", "10011110010", "11110100100", "11110010100", "11110010010", "11011011110",
        "11011110110", "11110110110", "10101111000", "10100011110", "10001011110", "10111101000",
        "10111100010", "11110101000", "11110100010", "10111011110", "10111101110", "11101011110",
        "11110101110", "11010000100", "11010010000", "11010011100", "1100011101011",
    )

    fun code128(text: String): String {
        val s = text.filter { it.code in 32..126 }
        if (s.isEmpty()) return ""
        val sb = StringBuilder(C128[104])
        var sum = 104
        s.forEachIndexed { i, ch ->
            val v = ch.code - 32
            sb.append(C128[v])
            sum += v * (i + 1)
        }
        sb.append(C128[sum % 103]).append(C128[106])
        return sb.toString()
    }

    /** The label itself: the bars, the code under them, and what the piece is. */
    fun label(code: String, title: String, price: String): Bitmap {
        val pattern = code128(code)
        val w = 720
        val barH = 220
        val textH = 60
        val pad = 24
        val height = pad + barH + textH + 110
        val bmp = Bitmap.createBitmap(w, height, Bitmap.Config.ARGB_8888)
        val c = Canvas(bmp)
        c.drawColor(Color.WHITE)
        val p = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.BLACK }
        if (pattern.isNotEmpty()) {
            val mods = pattern.length + 16
            val mw = (w - pad * 2).toFloat() / mods
            for (i in pattern.indices) {
                if (pattern[i] == '1') {
                    c.drawRect(pad + (8 + i) * mw, pad.toFloat(), pad + (8 + i + 1) * mw, pad + barH.toFloat(), p)
                }
            }
        }
        p.textAlign = Paint.Align.CENTER
        p.textSize = 40f
        p.typeface = android.graphics.Typeface.create(android.graphics.Typeface.MONOSPACE, android.graphics.Typeface.BOLD)
        c.drawText(code, w / 2f, pad + barH + 44f, p)
        p.typeface = android.graphics.Typeface.DEFAULT_BOLD
        p.textSize = 40f
        c.drawText(title, w / 2f, pad + barH + textH + 44f, p)
        p.typeface = android.graphics.Typeface.DEFAULT
        p.textSize = 36f
        c.drawText(price, w / 2f, pad + barH + textH + 96f, p)
        return bmp
    }
}
