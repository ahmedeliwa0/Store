package com.ahmedeliwa.store.photo

import android.graphics.BitmapFactory
import android.util.Base64
import android.util.LruCache
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.File

/** Pictures on screen: decoded once into memory, backed by the files the app
    keeps in its own storage. A picture that is on Drive but not on this phone
    yet is downloaded the first time it is needed and then kept. */
object PhotoCache {

    private val cache = LruCache<String, ImageBitmap>(80)

    fun peek(ref: String): ImageBitmap? = cache.get(ref)

    suspend fun load(ref: String): ImageBitmap? = withContext(Dispatchers.IO) {
        peek(ref) ?: run {
            val bmp = read(ref) ?: run {
                Photos.repo?.ensure(ref)
                read(ref)
            } ?: return@withContext null
            cache.put(ref, bmp)
            bmp
        }
    }

    private fun read(ref: String): ImageBitmap? = runCatching {
        if (PhotoStore.isLegacy(ref)) {
            val comma = ref.indexOf(',')
            val text = if (comma > 0) ref.substring(comma + 1) else ref
            val bytes = Base64.decode(text, Base64.DEFAULT)
            BitmapFactory.decodeByteArray(bytes, 0, bytes.size)?.asImageBitmap()
        } else {
            val f: File? = Photos.repo?.file(ref)
            if (f == null || !f.exists()) null
            else BitmapFactory.decodeFile(f.absolutePath)?.asImageBitmap()
        }
    }.getOrNull()
}
