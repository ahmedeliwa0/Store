package com.ahmedeliwa.store.ui

import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Shapes
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.unit.dp

/** The shop's colours, taken from the web app so the native screens read the
    same: near-black background, one violet accent, amber for low stock, red for
    empty. */
object C {
    val Bg = Color(0xFF07070C)
    val Card = Color(0xFF12121B)
    val Tx = Color(0xFFEFEEF8)
    val Mut = Color(0xFF8F8EA8)
    val Ac = Color(0xFF7466F7)
    val Ac2 = Color(0xFF1B1840)
    val Bd = Color(0xFF252437)
    val Red = Color(0xFFFF6B7D)
    val Amb = Color(0xFFF4B740)
    val Ok = Color(0xFF4CD68A)
    val ImgBg = Color(0xFF1B1B26)
    val AddBg = Color(0xFF2B1A10)
    val AddBd = Color(0xFF8A4A1C)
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
