package com.ahmedeliwa.store.photo

import android.content.Context
import java.io.File

/** Where a piece's pictures live on the phone.

    A photo is never base64 in the database: it is a file in the app's own
    storage, and the piece only carries a short reference to it.
      local:<name>  taken on this phone, not uploaded yet
      drv:<id>      uploaded to the shop's Drive; cached here as drv_<id>.jpg
      data:...      a picture written by the old web app, kept readable
 */
object PhotoStore {

    private const val CACHE_CAP_BYTES = 250L * 1024 * 1024

    fun dir(ctx: Context): File = File(ctx.filesDir, "photos").apply { if (!exists()) mkdirs() }

    fun localRef(name: String): String = "local:$name"

    fun driveRef(id: String): String = "drv:$id"

    fun isDrive(ref: String): Boolean = ref.startsWith("drv:")

    fun driveId(ref: String): String = ref.removePrefix("drv:")

    fun isLegacy(ref: String): Boolean = ref.startsWith("data:")

    private fun safe(id: String) = id.replace(Regex("[^A-Za-z0-9_-]"), "_")

    fun fileFor(ctx: Context, ref: String): File? = when {
        ref.startsWith("drv:") -> File(dir(ctx), "drv_" + safe(driveId(ref)) + ".jpg")
        ref.startsWith("local:") -> File(dir(ctx), ref.removePrefix("local:").replace(Regex("[^A-Za-z0-9._-]"), "_"))
        else -> null
    }

    /** Saves a picture taken on this phone and returns its reference. */
    fun saveNew(ctx: Context, bytes: ByteArray): String {
        val name = "p" + System.currentTimeMillis().toString(36) + (100..999).random() + ".jpg"
        File(dir(ctx), name).writeBytes(bytes)
        return localRef(name)
    }

    fun saveDrive(ctx: Context, id: String, bytes: ByteArray) {
        fileFor(ctx, driveRef(id))?.writeBytes(bytes)
    }

    fun has(ctx: Context, ref: String): Boolean = fileFor(ctx, ref)?.let { it.exists() && it.length() > 0 } ?: false

    fun read(ctx: Context, ref: String): ByteArray? =
        fileFor(ctx, ref)?.takeIf { it.exists() }?.let { runCatching { it.readBytes() }.getOrNull() }

    fun delete(ctx: Context, ref: String) {
        fileFor(ctx, ref)?.delete()
    }

    /** The phone is not an archive: keep the newest pictures under a cap and
        drop the oldest files, which the app can fetch from Drive again. */
    fun trim(ctx: Context) {
        val files = dir(ctx).listFiles()?.filter { it.isFile }?.sortedBy { it.lastModified() } ?: return
        var total = files.sumOf { it.length() }
        for (f in files) {
            if (total <= CACHE_CAP_BYTES) break
            if (f.name.startsWith("drv_")) {
                total -= f.length()
                f.delete()
            }
        }
    }
}
