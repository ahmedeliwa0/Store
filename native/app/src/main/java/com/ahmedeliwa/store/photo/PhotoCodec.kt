package com.ahmedeliwa.store.photo

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.net.Uri
import android.util.Base64
import androidx.exifinterface.media.ExifInterface
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import java.io.IOException
import kotlin.math.max
import kotlin.math.roundToInt

/** Turns a camera or gallery picture into the small JPEG the app keeps.

    The piece is stored as a data URL inside the piece document, exactly like the
    web app, because the shop's Firebase plan has no file storage. So the ladder
    below is the whole budget: the longest side stays 360px and the quality steps
    down until the picture fits in MAX_CHARS of base64 text. */
object PhotoCodec {

    /** the whole base64 string, not the JPEG bytes: what Firestore measures */
    const val MAX_CHARS = 12_000

    private val LADDER = listOf(
        360 to 70, 360 to 58, 360 to 48, 320 to 44, 288 to 40, 256 to 38, 224 to 36,
    )

    suspend fun fromUri(ctx: Context, uri: Uri): String = withContext(Dispatchers.IO) {
        val bmp = decode(ctx, uri) ?: throw IOException("decode")
        encode(bmp)
    }

    fun encode(src: Bitmap): String {
        var best = ""
        for ((side, quality) in LADDER) {
            val scaled = scaleTo(src, side)
            val bytes = ByteArrayOutputStream()
            scaled.compress(Bitmap.CompressFormat.JPEG, quality, bytes)
            val b64 = Base64.encodeToString(bytes.toByteArray(), Base64.NO_WRAP)
            best = b64
            if (b64.length < MAX_CHARS) return "data:image/jpeg;base64,$b64"
            if (scaled !== src) scaled.recycle()
        }
        return "data:image/jpeg;base64,$best"
    }

    private fun scaleTo(src: Bitmap, side: Int): Bitmap {
        val longest = max(src.width, src.height)
        if (longest <= side) return src
        val k = side.toFloat() / longest
        return Bitmap.createScaledBitmap(src, (src.width * k).roundToInt().coerceAtLeast(1), (src.height * k).roundToInt().coerceAtLeast(1), true)
    }

    private fun decode(ctx: Context, uri: Uri): Bitmap? {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        ctx.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null
        var sample = 1
        while (bounds.outWidth / (sample * 2) >= 720 && bounds.outHeight / (sample * 2) >= 720) sample *= 2
        val opts = BitmapFactory.Options().apply { inSampleSize = sample }
        val bmp = ctx.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, opts) } ?: return null
        val degrees = runCatching {
            ctx.contentResolver.openInputStream(uri)?.use { input ->
                when (ExifInterface(input).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL)) {
                    ExifInterface.ORIENTATION_ROTATE_90 -> 90
                    ExifInterface.ORIENTATION_ROTATE_180 -> 180
                    ExifInterface.ORIENTATION_ROTATE_270 -> 270
                    else -> 0
                }
            } ?: 0
        }.getOrDefault(0)
        if (degrees == 0) return bmp
        val m = Matrix().apply { postRotate(degrees.toFloat()) }
        val rotated = Bitmap.createBitmap(bmp, 0, 0, bmp.width, bmp.height, m, true)
        if (rotated !== bmp) bmp.recycle()
        return rotated
    }
}
