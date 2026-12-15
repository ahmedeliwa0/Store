package com.ahmedeliwa.store

import com.ahmedeliwa.store.data.ColorQty
import com.ahmedeliwa.store.data.DayEntity
import com.ahmedeliwa.store.data.ExpenseEntity
import com.ahmedeliwa.store.data.Fs
import com.ahmedeliwa.store.data.Grp
import com.ahmedeliwa.store.data.Item
import com.ahmedeliwa.store.data.Lists
import com.ahmedeliwa.store.data.SaleEntity
import com.ahmedeliwa.store.data.SizeRow
import com.ahmedeliwa.store.data.StockEntity
import com.ahmedeliwa.store.data.dayFields
import com.ahmedeliwa.store.data.dayFromDoc
import com.ahmedeliwa.store.data.expenseFields
import com.ahmedeliwa.store.data.expenseFromDoc
import com.ahmedeliwa.store.data.itemFields
import com.ahmedeliwa.store.data.itemFromDoc
import com.ahmedeliwa.store.data.listsFields
import com.ahmedeliwa.store.data.listsFromDoc
import com.ahmedeliwa.store.data.photosToJson
import com.ahmedeliwa.store.data.saleFields
import com.ahmedeliwa.store.data.saleFromDoc
import com.ahmedeliwa.store.data.stockFields
import com.ahmedeliwa.store.data.stockFromDoc
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** What the phone writes into the shop's documents, read back the way the web
    app's own documents arrive. A field name that drifts here would quietly
    empty a column in the shop's data. */
class CloudMapTest {

    /** the round trip the network does: fields -> Firestore values -> fields */
    private fun roundTrip(fields: Map<String, Any?>): JSONObject =
        Fs.plain(Fs.fieldsJson(fields))

    @Test
    fun aPieceSurvivesTheTrip() {
        val item = Item(
            id = "i1",
            name = "بلوزة صوف",
            code = "1008",
            cat = "بلوزة صوف",
            color = "موف، كريمي",
            price = 260.0,
            cost = 156.0,
            loc = "رف ٢",
            grp = "c1",
            photos = listOf("kv:abc123"),
            sizes = listOf(
                SizeRow(s = "S", q = 2, cq = listOf(ColorQty("موف", 2), ColorQty("كريمي", 0, 275.0))),
                SizeRow(s = "M", q = 3, bc = "JABCD-2"),
            ),
            bc = "JABCD",
            updatedAt = 1765000000000L,
        )
        val back = itemFromDoc("i1", roundTrip(itemFields(item)))

        assertEquals("بلوزة صوف", back.name)
        assertEquals(260.0, back.price, 0.0)
        assertEquals(156.0, back.cost!!, 0.0)
        assertEquals("موف، كريمي", back.color)
        assertEquals("رف ٢", back.loc)
        assertEquals("JABCD", back.bc)
        assertEquals(2, back.sizes.size)
        assertEquals(2, back.sizes[0].q)
        assertEquals(2, back.sizes[0].cq.first { it.c == "موف" }.q)
        assertEquals(275.0, back.sizes[0].cq.first { it.c == "كريمي" }.pr!!, 0.0)
        assertEquals("JABCD-2", back.sizes[1].bc)
        assertEquals("kv:abc123", back.photos.single())
        assertEquals(1765000000000L, back.updatedAt)
    }

    @Test
    fun thePictureIsStoredAsTheAddressTheWebAppCanOpen() {
        val f = itemFields(Item(id = "i1", name = "قطعة", photos = listOf("kv:abc123", "local:notyet.jpg")))
        assertEquals("https://store-photos.ahmedeliwa2007.workers.dev/p/abc123", f["photo"])
        assertEquals(
            listOf("https://store-photos.ahmedeliwa2007.workers.dev/p/abc123"),
            f["photos"],
        )
    }

    @Test
    fun aSaleSurvivesTheTrip() {
        val sale = SaleEntity(
            id = "s1", oid = "o1", itemId = "i1", name = "بلوزة", color = "موف", code = "1008",
            size = "S", st = "size", list = 260.0, price = 240.0, cost = 156.0,
            ts = 1765000000000L, pay = "cash", wal = null, ret = 0L, refund = 0.0,
            exch = 0, cname = "منى", cphone = "01000000000",
        )
        val back = saleFromDoc("s1", roundTrip(saleFields(sale)))
        assertEquals(sale, back)
    }

    @Test
    fun aClosedDaySurvivesTheTrip() {
        val day = DayEntity(
            id = "d1", open = 1765000000000L, openCash = 500.0, close = 1765080000000L,
            closeCash = 1250.0, auto = 0, sum = 900.0, rtn = 100.0, net = 800.0,
            orders = 7, pieces = 12, disc = 20.0, cash = 700.0, wallet = 100.0,
        )
        assertEquals(day, dayFromDoc("d1", roundTrip(dayFields(day))))
    }

    @Test
    fun anExpenseSurvivesTheTrip() {
        val x = ExpenseEntity("x1", 45.5, "بوفيه", "شاي", "", 1765000000000L)
        assertEquals(x, expenseFromDoc("x1", roundTrip(expenseFields(x))))
    }

    @Test
    fun aBoxSurvivesTheTrip() {
        val box = StockEntity("k1", photosToJson(listOf("kv:zz")), "شوال", 1765000000000L, 5, "777")
        assertEquals(box, stockFromDoc("k1", roundTrip(stockFields(box))))
    }

    @Test
    fun theListsKeepTheirShape() {
        val l = Lists(locs = listOf("رف ١", "رف ٢"), grps = listOf(Grp("c1", "صيف")), sz = listOf("S", "M"))
        val back = listsFromDoc(roundTrip(listsFields(l)))
        assertEquals(l, back)
    }

    @Test
    fun anEmptyCostStaysEmpty() {
        val back = itemFromDoc("i1", roundTrip(itemFields(Item(id = "i1", name = "قطعة", cost = null))))
        assertNull(back.cost)
        assertTrue(back.sizes.isEmpty())
    }
}
