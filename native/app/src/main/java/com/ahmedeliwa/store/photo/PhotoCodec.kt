package com.ahmedeliwa.store.photo

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.net.Uri
import androidx.exifinterface.media.ExifInterface
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.ByteArrayOutputStream
import java.io.IOException
import kotlin.math.max
import kotlin.math.roundToInt

/** Turns a camera or gallery picture into the file the app keeps.

    The picture itself goes to the shop's Drive, so it can be a real one: the
    longest side stays 1024px and the quality steps down until the JPEG fits in
    MAX_BYTES. The phone keeps its own copy of that same file. */
object PhotoCodec {

    const val MAX_BYTES = 140_000

    private val LADDER = listOf(1024 to 80, 1024 to 70, 900 to 65, 800 to 60, 640 to 55, 512 to 50)

    suspend fun fromUri(ctx: Context, uri: Uri): ByteArray = withContext(Dispatchers.IO) {
        val bmp = decode(ctx, uri) ?: throw IOException("decode")
        encode(bmp)
    }

    /** The picture and the small copy that stays in the piece document, so the
        grid and the web app open fast without touching the cloud. */
    suspend fun fromUriPair(ctx: Context, uri: Uri): Pair<ByteArray, ByteArray> = withContext(Dispatchers.IO) {
        val bmp = decode(ctx, uri) ?: throw IOException("decode")
        encode(bmp) to thumb(bmp)
    }

    fun thumb(src: Bitmap): ByteArray {
        val scaled = scaleTo(src, 200)
        val out = ByteArrayOutputStream()
        scaled.compress(Bitmap.CompressFormat.JPEG, 70, out)
        if (scaled !== src) scaled.recycle()
        return out.toByteArray()
    }

    fun encode(src: Bitmap): ByteArray {
        var best = ByteArray(0)
        for ((side, quality) in LADDER) {
            val scaled = scaleTo(src, side)
            val bytes = ByteArrayOutputStream()
            scaled.compress(Bitmap.CompressFormat.JPEG, quality, bytes)
            best = bytes.toByteArray()
            if (best.size <= MAX_BYTES) return best
            if (scaled !== src) scaled.recycle()
        }
        return best
    }

    private fun scaleTo(src: Bitmap, side: Int): Bitmap {
        val longest = max(src.width, src.height)
        if (longest <= side) return src
        val k = side.toFloat() / longest
        return Bitmap.createScaledBitmap(
            src,
            (src.width * k).roundToInt().coerceAtLeast(1),
            (src.height * k).roundToInt().coerceAtLeast(1),
            true,
        )
    }

    private fun decode(ctx: Context, uri: Uri): Bitmap? {
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        ctx.contentResolver.openInputStream(uri)?.use { BitmapFactory.decodeStream(it, null, bounds) }
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0) return null
        var sample = 1
        while (bounds.outWidth / (sample * 2) >= 1600 && bounds.outHeight / (sample * 2) >= 1600) sample *= 2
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
