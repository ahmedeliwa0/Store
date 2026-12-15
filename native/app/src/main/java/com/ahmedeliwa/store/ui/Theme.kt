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
