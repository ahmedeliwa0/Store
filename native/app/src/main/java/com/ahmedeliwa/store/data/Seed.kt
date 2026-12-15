package com.ahmedeliwa.store.data

import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.util.Log
import com.ahmedeliwa.store.photo.PhotoCodec
import com.ahmedeliwa.store.photo.PhotoStore
import kotlinx.coroutines.flow.first

/** Demo pieces for a fresh install, used by the emulator build to photograph
    the screens. Never runs when the shop already has pieces. */
object Seed {

    private class Demo(
        val name: String,
        val code: String,
        val price: Double,
        val colors: List<String>,
        val sizes: List<String>,
        val photos: Int,
    )

    suspend fun load(ctx: Context, repo: StoreRepo) {
        if (repo.count() > 0) {
            seedStock(ctx, repo)
            return
        }
        val demo = listOf(
            Demo("تيشيرت قطن", "1001", 120.0, listOf("أسود", "أبيض"), listOf("M", "L", "XL"), 1),
            Demo("بنطلون جينز", "1002", 350.0, listOf("كحلي", "أزرق فاتح"), listOf("38", "40", "42", "44"), 2),
            Demo("قميص كتان", "1003", 275.0, listOf("بيج"), listOf("L", "XL"), 1),
            Demo("جاكيت شتوي", "1004", 690.0, listOf("أسود", "بني"), listOf("L", "XL", "XXL"), 1),
            Demo("هودي", "1005", 420.0, listOf("رمادي", "أخضر"), listOf("M", "L"), 2),
            Demo("تيشيرت بيبي", "1006", 95.0, listOf("وردي", "سماوي"), listOf("2-3 سنين", "4-5 سنين"), 1),
            Demo("ترنج رياضي", "1007", 310.0, listOf("أسود"), listOf("M", "L", "XL"), 1),
            Demo("بلوزة صوف", "1008", 260.0, listOf("موف", "كريمي"), listOf("S", "M"), 1),
        )
        demo.forEachIndexed { idx, d ->
            val photos = (0 until d.photos).map { k ->
                val bytes = PhotoCodec.encode(draw(d.name, idx, k))
                Log.i("StoreSeed", "photo bytes=${bytes.size}")
                PhotoStore.saveNew(ctx, bytes)
            }
            repo.save(
                ensureCodes(Item(
                    id = "i${idx + 1}",
                    name = d.name,
                    code = d.code,
                    cat = d.name,
                    color = d.colors.joinToString("، "),
                    price = d.price,
                    cost = Math.round(d.price * 0.6).toDouble(),
                    loc = if (idx % 2 == 0) "رف ١" else "رف ٢",
                    grp = "c1",
                    photos = photos,
                    sizes = d.sizes.mapIndexed { i, s ->
                        val cq = d.colors.mapIndexed { ci, c ->
                            ColorQty(c, if ((i + ci + idx) % 4 == 0) 0 else 1 + (i + idx) % 3)
                        }
                        SizeRow(s = s, q = cq.sumOf { it.q }, cq = cq)
                    },
                ))
            )
        }
        repo.saveLists(Lists(locs = listOf("رف ١", "رف ٢"), grps = listOf(Grp("c1", "صيف")), sz = listOf("S", "M", "L", "XL", "XXL")))
        seedStock(ctx, repo)
        seedSales(repo)
    }

    /** Two orders and one expense, so the sales screens and the report have
     *  something to show on a fresh install — the same shape the web's demo
     *  data has. Debug builds only: nothing here runs on the shop's phone. */
    private suspend fun seedSales(repo: StoreRepo) {
        val now = System.currentTimeMillis()
        val day = 86400000L
        val items = repo.items.first()
        val a = items.getOrNull(0) ?: return
        val b = items.getOrNull(1) ?: a
        fun row(it: Item, oid: String, ts: Long, price: Double, list: Double, pay: String, wal: Double?, size: String, color: String) =
            SaleEntity(
                id = uid("s"), oid = oid, itemId = it.id, name = it.name, color = color, code = it.code,
                size = size, st = "size", list = list, price = price, cost = it.cost, ts = ts,
                pay = pay, wal = wal, ret = 0L, refund = 0.0, exch = 0, cname = "", cphone = "",
            )
        val o1 = "o" + (now - day)
        val o2 = "o" + now
        repo.saveOrder(
            listOf(
                row(a, o1, now - day + 3600000L, a.price * 2, a.price * 2 + 10, "cash", null, a.sizes.firstOrNull()?.s ?: "M", "أسود"),
                row(b, o2, now - 7200000L, b.price, b.price, "split", b.price / 2, b.sizes.firstOrNull()?.s ?: "42", "كحلي"),
                row(b, o2, now - 7200000L, b.price, b.price, "split", b.price / 2, b.sizes.getOrNull(1)?.s ?: "44", "كحلي"),
            ),
            emptyList(),
        )
        repo.addExpense(120.0, "مواصلات", "توصيل", "")
    }

    /** Two boxes waiting in the stock, so the tab has something to show. */
    private suspend fun seedStock(ctx: Context, repo: StoreRepo) {
        if (repo.stockCount() > 0) return
        (0 until 2).forEach { i ->
            val refs = (0 until 2).map { k ->
                PhotoStore.saveNew(ctx, PhotoCodec.encode(draw("صندوق " + (i + 1), 8 + i, k)))
            }
            repo.saveStock(
                StockEntity(
                    uid("k"), photosToJson(refs),
                    if (i == 0) "شوية بلوزات" else "",
                    System.currentTimeMillis() + i, i + 2, "",
                )
            )
        }
    }

    private fun draw(name: String, idx: Int, k: Int): Bitmap {
        val bmp = Bitmap.createBitmap(600, 600, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bmp)
        val paint = Paint(Paint.ANTI_ALIAS_FLAG)
        val hues = intArrayOf(
            0xFF2F5FA8.toInt(), 0xFF8A5A3B.toInt(), 0xFF2F7D6B.toInt(), 0xFFA4417A.toInt(),
            0xFF22314F.toInt(), 0xFFC0392B.toInt(), 0xFF6B7D3A.toInt(), 0xFFE0752E.toInt(),
        )
        paint.color = hues[(idx + k) % hues.size]
        canvas.drawRect(0f, 0f, 600f, 600f, paint)
        paint.color = 0x33FFFFFF.toInt()
        canvas.drawCircle(300f, 300f + k * 40f, 220f, paint)
        paint.color = Color.WHITE
        paint.textSize = 54f
        paint.textAlign = Paint.Align.CENTER
        canvas.drawText(name, 300f, 330f, paint)
        return bmp
    }
}
