package com.carenest.app.ui

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Typography
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.sp

/**
 * The reference palette.
 *
 * Three of these are signals and never buttons: Peach for warmth and rating,
 * Lime for go, Slate for the squares that hold icons. Ink does every committed
 * action. Keeping the signals out of the button role is what stops four strong
 * colours turning into confetti on one screen.
 */
val Cream = Color(0xFFFBEFE6)
val Ink = Color(0xFF111111)
val CardWhite = Color(0xFFFFFFFF)
val Peach = Color(0xFFF5A97F)
val PeachSoft = Color(0xFFFDEADB)
val Lime = Color(0xFFB8F556)
val LimeInk = Color(0xFF1D3307)
val Slate = Color(0xFFA9BDD1)
val SlateInk = Color(0xFF1B2B3A)
val RatingOrange = Color(0xFFFF7A3D)
val MutedInk = Color(0xFF8A8A8E)
val HairLine = Color(0xFFF0E2D6)

private val LightColors = lightColorScheme(
    primary = Ink,
    onPrimary = Color.White,
    secondary = Peach,
    onSecondary = Color(0xFF5A2F14),
    tertiary = Slate,
    onTertiary = SlateInk,
    background = Cream,
    onBackground = Ink,
    surface = CardWhite,
    onSurface = Ink,
    surfaceVariant = PeachSoft,
    onSurfaceVariant = MutedInk,
    outline = HairLine,
)

private val DarkColors = darkColorScheme(
    primary = Color(0xFFF6EFE9),
    onPrimary = Color(0xFF141211),
    secondary = Peach,
    tertiary = Color(0xFF4A5D70),
    background = Color(0xFF141211),
    onBackground = Color(0xFFF6EFE9),
    surface = Color(0xFF1E1B19),
    onSurface = Color(0xFFF6EFE9),
    surfaceVariant = Color(0xFF332620),
    onSurfaceVariant = Color(0xFFA09890),
    outline = Color(0xFF322C28),
)

/* The reference always pairs a light grey label with a heavy value. The type
   scale encodes that pair so screens cannot drift apart from each other. */
private val CareTypography = Typography(
    displaySmall = TextStyle(fontSize = 34.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.5).sp),
    headlineMedium = TextStyle(fontSize = 26.sp, fontWeight = FontWeight.SemiBold, letterSpacing = (-0.3).sp),
    titleLarge = TextStyle(fontSize = 20.sp, fontWeight = FontWeight.SemiBold),
    titleMedium = TextStyle(fontSize = 16.sp, fontWeight = FontWeight.SemiBold),
    bodyMedium = TextStyle(fontSize = 14.sp, fontWeight = FontWeight.Normal),
    labelMedium = TextStyle(fontSize = 12.sp, fontWeight = FontWeight.Normal, color = MutedInk),
    labelSmall = TextStyle(fontSize = 11.sp, fontWeight = FontWeight.Normal, color = MutedInk),
)

@Composable
fun CareNestTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    MaterialTheme(
        colorScheme = if (darkTheme) DarkColors else LightColors,
        typography = CareTypography,
        content = content,
    )
}
