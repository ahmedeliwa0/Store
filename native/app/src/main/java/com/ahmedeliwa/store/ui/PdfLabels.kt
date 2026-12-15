package com.ahmedeliwa.store.ui

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.pdf.PdfDocument
import android.os.Bundle
import android.os.CancellationSignal
import android.os.ParcelFileDescriptor
import android.print.PageRange
import android.print.PrintAttributes
import android.print.PrintDocumentAdapter
import android.print.PrintDocumentInfo
import android.print.PrintManager
import com.ahmedeliwa.store.data.Item
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.ensureCodes
import com.ahmedeliwa.store.data.rowLabel
import java.io.File
import java.io.FileInputStream
import java.io.FileOutputStream

/** The A4 label sheet: 3 × 8 labels a page, each with the piece's name, its
    size, its price and the Code128 the shop scans. */
object PdfLabels {

    private const val PAGE_W = 595
    private const val PAGE_H = 842
    private const val COLS = 3
    private const val ROWS = 8
    private const val MARGIN = 17f
    private const val GAP = 8f

    fun build(ctx: Context, items: List<Item>): File {
        val doc = PdfDocument()
        val paint = Paint(Paint.ANTI_ALIAS_FLAG)
        val bar = Paint()
        bar.color = Color.BLACK
        var page: PdfDocument.Page? = null
        var i = 0
        val cellW = (PAGE_W - 2 * MARGIN - (COLS - 1) * GAP) / COLS
        val cellH = (PAGE_H - 2 * MARGIN - (ROWS - 1) * GAP) / ROWS

        items.forEach { original ->
            val it = ensureCodes(original)
            it.sizes.forEach { s ->
                if (i % (COLS * ROWS) == 0) {
                    page?.let { doc.finishPage(it) }
                    page = doc.startPage(PdfDocument.PageInfo.Builder(PAGE_W, PAGE_H, i / (COLS * ROWS) + 1).create())
                }
                val c = i % (COLS * ROWS)
                val col = c % COLS
                val row = c / COLS
                val x = MARGIN + col * (cellW + GAP)
                val y = MARGIN + row * (cellH + GAP)
                val cv: Canvas = page!!.canvas

                paint.color = Color.BLACK
                paint.textSize = 8f
                paint.isFakeBoldText = true
                paint.textAlign = Paint.Align.CENTER
                cv.drawText(it.name.take(26), x + cellW / 2, y + 12f, paint)

                paint.isFakeBoldText = false
                paint.textSize = 7f
                paint.color = Color.DKGRAY
                cv.drawText(rowLabel(s), x + cellW / 2, y + 22f, paint)

                paint.isFakeBoldText = true
                paint.textSize = 9f
                paint.color = Color.BLACK
                cv.drawText(N(it.price) + " ج", x + cellW / 2, y + 34f, paint)

                val code = s.bc.ifBlank { it.bc }
                val pat = Code128.pattern(code)
                if (pat.isNotEmpty()) {
                    val h = 22f
                    val top = y + 38f
                    val mods = pat.length + 16
                    val mw = (cellW - 4f) / mods
                    val left = x + 2f + 8 * mw
                    pat.forEachIndexed { k, ch ->
                        if (ch == '1') cv.drawRect(left + k * mw, top, left + (k + 1) * mw, top + h, bar)
                    }
                    paint.textSize = 5.5f
                    paint.isFakeBoldText = false
                    cv.drawText(code, x + cellW / 2, top + h + 7f, paint)
                }
                i++
            }
        }
        page?.let { doc.finishPage(it) }
        val f = File(ctx.cacheDir, "labels.pdf")
        FileOutputStream(f).use { doc.writeTo(it) }
        doc.close()
        return f
    }

    /** Hands the file to the phone's own print dialog, the way the web page prints. */
    fun print(ctx: Context, file: File) {
        val pm = ctx.getSystemService(Context.PRINT_SERVICE) as PrintManager
        val job = pm.print("ملصقات إدارة المتجر", object : PrintDocumentAdapter() {
            override fun onLayout(
                old: PrintAttributes?, new: PrintAttributes?,
                cancel: CancellationSignal?, callback: LayoutResultCallback, extras: Bundle?,
            ) {
                val info = PrintDocumentInfo.Builder("labels.pdf")
                    .setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build()
                callback.onLayoutFinished(info, true)
            }

            override fun onWrite(
                pages: Array<out PageRange>?, destination: ParcelFileDescriptor,
                cancel: CancellationSignal?, callback: WriteResultCallback,
            ) {
                FileInputStream(file).use { input ->
                    FileOutputStream(destination.fileDescriptor).use { out -> input.copyTo(out) }
                }
                callback.onWriteFinished(arrayOf(PageRange.ALL_PAGES))
            }
        }, null)
    }
}
