package com.ahmedeliwa.store.photo

import android.graphics.BitmapFactory
import android.util.Base64
import android.util.LruCache
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** The pictures are base64 text in the database, so they are decoded once and
    kept in a small memory cache instead of being read again on every scroll. */
object PhotoCache {
    private val cache = LruCache<String, ImageBitmap>(80)

    fun peek(key: String): ImageBitmap? = cache.get(key)

    suspend fun load(key: String): ImageBitmap? = withContext(Dispatchers.IO) {
        peek(key) ?: run {
            val bmp = decode(key) ?: return@withContext null
            cache.put(key, bmp)
            bmp
        }
    }

    private fun decode(dataUrl: String): ImageBitmap? = runCatching {
        val comma = dataUrl.indexOf(',')
        val text = if (dataUrl.startsWith("data:") && comma > 0) dataUrl.substring(comma + 1) else dataUrl
        val bytes = Base64.decode(text, Base64.DEFAULT)
        BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
    }.getOrNull()
}
