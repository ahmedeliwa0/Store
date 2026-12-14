package com.ahmedeliwa.store

import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.colorsOf
import com.ahmedeliwa.store.data.norm
import com.ahmedeliwa.store.data.rowLabel
import com.ahmedeliwa.store.data.SizeRow
import org.junit.Assert.assertEquals
import org.junit.Test

class TextTest {

    @Test
    fun numbersReadLikeTheShop() {
        assertEquals("120", N(120.0))
        assertEquals("1,234.5", N(1234.5))
        assertEquals("0", N(Double.NaN))
        assertEquals("12.35", N(12.3456))
    }

    @Test
    fun arabicIsFoldedForSearch() {
        assertEquals("احمد", norm("أحمد"))
        assertEquals("مصطفي", norm("مصطفى"))
        assertEquals("42", norm("٤٢"))
        assertEquals("مقاس m", norm("  مقاس   M "))
        assertEquals("قطن", norm("قُطْن"))
    }

    @Test
    fun coloursSplitOnEverySeparatorTheAppUses() {
        assertEquals(listOf("أسود", "أبيض"), colorsOf("أسود، أبيض"))
        assertEquals(listOf("أحمر", "أزرق"), colorsOf("أحمر / أزرق"))
        assertEquals(listOf("أحمر", "أزرق"), colorsOf("أحمر و أزرق"))
        assertEquals(emptyList<String>(), colorsOf(""))
    }

    @Test
    fun sizeRowsReadInArabic() {
        assertEquals("مقاس M", rowLabel(SizeRow(s = "M", t = "size")))
        assertEquals("عمر 10 سنين", rowLabel(SizeRow(s = "10 سنين", t = "age")))
        assertEquals("مقاس L • عمر 10 سنين", rowLabel(SizeRow(t = "both", a = "L", b = "10 سنين")))
    }
}
