package com.ahmedeliwa.store.photo

import android.content.Context
import java.io.File

/** The pictures on this phone, with the shop's Drive behind them. */
class PhotoRepo(val ctx: Context) {

    private val drive = DriveClient(ctx)

    fun file(ref: String): File? = PhotoStore.fileFor(ctx, ref)

    fun bytes(ref: String): ByteArray? = PhotoStore.read(ctx, ref)

    /** The file for a picture, downloading it from Drive when this phone does
        not have it yet. */
    suspend fun ensure(ref: String): File? {
        PhotoStore.fileFor(ctx, ref)?.let { if (it.exists() && it.length() > 0) return it }
        if (!PhotoStore.isDrive(ref)) return null
        val id = PhotoStore.driveId(ref)
        val bytes = runCatching { drive.download(id) }.getOrNull() ?: return null
        PhotoStore.saveDrive(ctx, id, bytes)
        return PhotoStore.fileFor(ctx, ref)
    }

    /** Uploads one picture that only lives on this phone. Null when Drive is
        not reachable, so the picture stays where it is and is tried again. */
    suspend fun upload(ref: String, name: String): String? {
        if (!DriveAuth.connected()) return null
        val bytes = PhotoStore.read(ctx, ref) ?: return null
        val id = runCatching { drive.upload(bytes, name) }.getOrNull() ?: return null
        PhotoStore.saveDrive(ctx, id, bytes)
        PhotoStore.delete(ctx, ref)
        return PhotoStore.driveRef(id)
    }

    fun connected(): Boolean = DriveAuth.connected()
}

/** One place the screens can reach the picture store from. */
object Photos {
    var repo: PhotoRepo? = null
}
