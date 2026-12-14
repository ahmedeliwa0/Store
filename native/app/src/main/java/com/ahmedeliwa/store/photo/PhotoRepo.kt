package com.ahmedeliwa.store.photo

import android.content.Context
import com.ahmedeliwa.store.BuildConfig
import java.io.File

/** The pictures on this phone, with the shop's cloud behind them. */
class PhotoRepo(val ctx: Context) {

    fun file(ref: String): File? = PhotoStore.fileFor(ctx, ref)

    fun bytes(ref: String): ByteArray? = PhotoStore.read(ctx, ref)

    fun thumb(ref: String): File? = PhotoStore.thumbFileFor(ctx, ref)

    /** The file for a picture, downloading it from the cloud when this phone
        does not have it yet. */
    suspend fun ensure(ref: String): File? {
        PhotoStore.fileFor(ctx, ref)?.let { if (it.exists() && it.length() > 0) return it }
        if (!PhotoStore.isCloud(ref)) return null
        val id = PhotoStore.cloudId(ref)
        val bytes = PhotoCloud.download(id) ?: return null
        PhotoStore.saveCloud(ctx, id, bytes)
        return PhotoStore.fileFor(ctx, ref)
    }

    /** Uploads one picture that only lives on this phone. Null when the cloud
        is not reachable, so the picture stays where it is and is tried again. */
    suspend fun upload(ref: String): String? {
        val bytes = PhotoStore.read(ctx, ref) ?: return null
        val thumb = PhotoStore.readThumb(ctx, ref)
        val id = PhotoCloud.upload(bytes) ?: return null
        PhotoStore.saveCloud(ctx, id, bytes)
        val cloud = PhotoStore.cloudRef(id)
        if (thumb != null) PhotoStore.saveThumb(ctx, cloud, thumb)
        PhotoStore.delete(ctx, ref)
        PhotoStore.deleteThumb(ctx, ref)
        return cloud
    }

    fun connected(): Boolean = BuildConfig.PHOTO_KEY.isNotBlank()
}

/** One place the screens can reach the picture store from. */
object Photos {
    var repo: PhotoRepo? = null
}
