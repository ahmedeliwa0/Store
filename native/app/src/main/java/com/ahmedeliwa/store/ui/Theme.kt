package com.ahmedeliwa.store.ui

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

/** The shop's colours, taken from the web app so the native screens read the
    same. Two palettes: the dark one the shop opens with, and the light one the
    web app paints when the theme is set to فاتح (or تلقائي on a light phone). */
object C {

    /** "dark", "light" or "auto", the same three the web app offers */
    var mode by mutableStateOf("dark")

    /** whether the phone itself is in dark mode, for "auto" */
    var systemDark by mutableStateOf(true)

    val isLight: Boolean get() = mode == "light" || (mode == "auto" && !systemDark)

    val Bg get() = if (isLight) Color(0xFFF6F5FB) else Color(0xFF07070C)
    val Card get() = if (isLight) Color(0xFFFFFFFF) else Color(0xFF12121B)
    val Tx get() = if (isLight) Color(0xFF1B1A2E) else Color(0xFFEFEEF8)
    val Mut get() = if (isLight) Color(0xFF6B6A82) else Color(0xFF8F8EA8)
    val Ac get() = if (isLight) Color(0xFF5B4CE0) else Color(0xFF7466F7)
    val Ac2 get() = if (isLight) Color(0xFFEBE9FF) else Color(0xFF1B1840)
    val Bd get() = if (isLight) Color(0xFFDCDAEA) else Color(0xFF252437)
    val Red get() = if (isLight) Color(0xFFD62F47) else Color(0xFFFF6B7D)
    val Amb get() = if (isLight) Color(0xFFA96B00) else Color(0xFFF4B740)
    val Ok get() = if (isLight) Color(0xFF1A7F3C) else Color(0xFF4CD68A)
    val ImgBg get() = if (isLight) Color(0xFFECECF3) else Color(0xFF1B1B26)
    val AddBg get() = if (isLight) Color(0xFFE0752E) else Color(0xFF2B1A10)
    val AddBd get() = if (isLight) Color(0xFFC45A14) else Color(0xFF8A4A1C)

    /* the sales screen's cards, from the web's .sum .sc rules in both palettes */
    val ScBg get() = if (isLight) Color(0xFFFFFFFF) else Color(0xFF14141D)
    val ScBd get() = if (isLight) Color(0xFFDCDAEA) else Color(0xFF26263A)
    val ScLb get() = if (isLight) Color(0xFF77778C) else Color(0xFF8B8BA3)
    val ScTx get() = if (isLight) Color(0xFF1B1A2E) else Color(0xFFE6E6F0)
    val HeroBg get() = if (isLight) Color(0xFFF8F8FC) else Color(0xFF181826)
    val HeroBd get() = if (isLight) Color(0xFFE0E0EC) else Color(0xFF2C2C42)
    val BigBg get() = if (isLight) Color(0xFFECE9FF) else Color(0x24A79BF5)
    val BigBd get() = if (isLight) Color(0xFFC2BAF5) else Color(0x66A79BF5)
    val BigTx get() = if (isLight) Color(0xFF3F33A8) else Color(0xFFFFFFFF)
    val NegTx get() = if (isLight) Color(0xFFB0313F) else Color(0xFFE9A6B3)
    val ExpTx get() = if (isLight) Color(0xFFA85A1E) else Color(0xFFE8AE88)
    /** the web's .xp: an expense line's minus figure */
    val Xp get() = if (isLight) Color(0xFFC45A14) else Color(0xFFFF9A62)

    /* the sales sub-tabs carry a colour each when they are on, exactly as the
       web's .chip[data-st] rules do in the dark and the light palette */
    fun stabBg(k: String): Color = when (k) {
        "s" -> if (isLight) Color(0xFFE5F0FF) else Color(0xFF10203F)
        "r" -> if (isLight) Color(0xFFFDEAF0) else Color(0xFF2A1220)
        "d" -> if (isLight) Color(0xFFFDF3DE) else Color(0xFF2B2210)
        else -> if (isLight) Color(0xFFFDEEE3) else Color(0xFF2B1A10)
    }

    fun stabBd(k: String): Color = when (k) {
        "s" -> Color(0xFF4A8BFF)
        "r" -> if (isLight) Color(0xFFD62F47) else Color(0xFFFF6B7D)
        "d" -> if (isLight) Color(0xFFC27C00) else Color(0xFFF4B740)
        else -> if (isLight) Color(0xFFE0752E) else Color(0xFFFF9A62)
    }

    fun stabTx(k: String): Color = when (k) {
        "s" -> if (isLight) Color(0xFF1F63C9) else Color(0xFF6EA8FF)
        "r" -> if (isLight) Color(0xFFD62F47) else Color(0xFFFF6B7D)
        "d" -> if (isLight) Color(0xFFA96B00) else Color(0xFFF4B740)
        else -> if (isLight) Color(0xFFC45A14) else Color(0xFFFF9A62)
    }
}

private val scheme = darkColorScheme(
    primary = C.Ac,
    onPrimary = Color.White,
    background = C.Bg,
    onBackground = C.Tx,
    surface = C.Card,
    onSurface = C.Tx,
    surfaceVariant = C.Card,
    onSurfaceVariant = C.Mut,
    outline = C.Bd,
    error = C.Red,
)

@Composable
fun StoreTheme(content: @Composable () -> Unit) {
    C.systemDark = androidx.compose.foundation.isSystemInDarkTheme()
    MaterialTheme(
        colorScheme = scheme,
        shapes = Shapes(
            extraSmall = RoundedCornerShape(9.dp),
            small = RoundedCornerShape(11.dp),
            medium = RoundedCornerShape(14.dp),
            large = RoundedCornerShape(18.dp),
        ),
        content = content,
    )
}
