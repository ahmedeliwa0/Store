package com.ahmedeliwa.store

import com.ahmedeliwa.store.data.DraftPiece
import com.ahmedeliwa.store.data.DraftRow
import com.ahmedeliwa.store.data.DraftSave
import com.ahmedeliwa.store.data.Item
import com.ahmedeliwa.store.data.mapDraft
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Test

/** What the shop types into the piece form, and what that becomes. */
class DraftMapTest {

    private fun ok(p: DraftPiece): Item {
        val r = mapDraft(p)
        assertTrue("expected a saved piece, got $r", r is DraftSave.Ok)
        return (r as DraftSave.Ok).item
    }

    private fun bad(p: DraftPiece): String {
        val r = mapDraft(p)
        assertTrue("expected a refusal, got $r", r is DraftSave.Bad)
        return (r as DraftSave.Bad).message
    }

    @Test
    fun coloursAddUpToTheRowCount() {
        val it = ok(
            DraftPiece(
                name = "بلوزة صوف",
                price = "260",
                colors = listOf("موف", "كريمي"),
                rows = listOf(DraftRow(s = "S", cq = mapOf("موف" to "2", "كريمي" to "0"))),
            )
        )
        assertEquals("موف، كريمي", it.color)
        assertEquals(1, it.sizes.size)
        assertEquals(2, it.sizes[0].q)
        assertEquals(2, it.sizes[0].cq.first { c -> c.c == "موف" }.q)
        assertEquals(260.0, it.price, 0.0)
    }

    @Test
    fun aColourPriceStaysWithItsColour() {
        val it = ok(
            DraftPiece(
                name = "تيشيرت",
                price = "100",
                colors = listOf("أسود", "أبيض"),
                rows = listOf(DraftRow(s = "M", cq = mapOf("أسود" to "1", "أبيض" to "1"), cqPr = mapOf("أبيض" to "120"))),
            )
        )
        assertNull(it.sizes[0].cq.first { c -> c.c == "أسود" }.pr)
        assertEquals(120.0, it.sizes[0].cq.first { c -> c.c == "أبيض" }.pr!!, 0.0)
    }

    @Test
    fun twoAgesBecomeOneRow() {
        val it = ok(
            DraftPiece(
                name = "تيشيرت بيبي",
                price = "95",
                rows = listOf(DraftRow(t = "both", a = "2", b = "3", q = "4")),
            )
        )
        assertEquals("2 / 3", it.sizes[0].s)
        assertEquals(4, it.sizes[0].q)
        assertEquals("2", it.sizes[0].a)
    }

    @Test
    fun anEmptyCostIsNotZero() {
        val it = ok(DraftPiece(name = "هودي", price = "420", cost = "  "))
        assertNull(it.cost)
        val withCost = ok(DraftPiece(name = "هودي", price = "420", cost = "250"))
        assertEquals(250.0, withCost.cost!!, 0.0)
    }

    @Test
    fun everySizeGetsItsOwnCodeAndThePieceKeepsItsOldOne() {
        val it = ok(
            DraftPiece(
                name = "جاكيت",
                price = "690",
                oldBc = "JABCD",
                rows = listOf(DraftRow(s = "L"), DraftRow(s = "XL")),
            )
        )
        assertEquals("JABCD", it.bc)
        assertEquals("JABCD-1", it.sizes[0].bc)
        assertEquals("JABCD-2", it.sizes[1].bc)
    }

    @Test
    fun aMissingNameOrPriceIsRefused() {
        assertEquals("اكتب الاسم", bad(DraftPiece(name = "   ", price = "10")))
        assertEquals("اكتب السعر", bad(DraftPiece(name = "قطعة", price = "")))
        assertEquals("اكتب السعر", bad(DraftPiece(name = "قطعة", price = "-5")))
    }

    @Test
    fun theSameSizeTwiceIsRefused() {
        val msg = bad(
            DraftPiece(
                name = "قطعة",
                price = "10",
                rows = listOf(DraftRow(s = "M"), DraftRow(s = "m")),
            )
        )
        assertTrue(msg.startsWith("المقاس"))
    }

    @Test
    fun aBlankRowIsSkipped() {
        val it = ok(
            DraftPiece(
                name = "قطعة",
                price = "10",
                rows = listOf(DraftRow(s = "  "), DraftRow(s = "L", q = "3")),
            )
        )
        assertEquals(1, it.sizes.size)
        assertEquals("L", it.sizes[0].s)
        assertEquals(3, it.sizes[0].q)
    }
}
