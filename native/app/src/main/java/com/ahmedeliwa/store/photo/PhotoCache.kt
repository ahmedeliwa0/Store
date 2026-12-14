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

    private fun key(ref: String, thumb: Boolean) = if (thumb) "t:$ref" else ref

    fun peek(ref: String, thumb: Boolean = false): ImageBitmap? = cache.get(key(ref, thumb))

    suspend fun load(ref: String, thumb: Boolean = false): ImageBitmap? = withContext(Dispatchers.IO) {
        peek(ref, thumb) ?: run {
            val bmp = read(ref, thumb) ?: run {
                Photos.repo?.ensure(ref)
                read(ref, thumb)
            } ?: return@withContext null
            cache.put(key(ref, thumb), bmp)
            bmp
        }
    }

    private fun read(ref: String, thumb: Boolean = false): ImageBitmap? = runCatching {
        if (thumb && !PhotoStore.isLegacy(ref)) {
            val t = Photos.repo?.thumb(ref)
            if (t != null && t.exists()) return@runCatching BitmapFactory.decodeFile(t.absolutePath)?.asImageBitmap()
        }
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
