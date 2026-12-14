package com.ahmedeliwa.store.photo

import com.ahmedeliwa.store.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL

/** The shop's pictures in the cloud.

    They live in Cloudflare's KV on the same account as the shop's other worker,
    behind one small worker: an upload needs the shop's write key, and reading a
    picture needs nothing but its link, so any phone shows it with no account and
    no sign-in. Firestore keeps the id, never the full address, so the address
    can change later. */
object PhotoCloud {

    const val BASE = "https://store-photos.ahmedeliwa2007.workers.dev"

    fun url(id: String): String = "$BASE/p/$id"

    suspend fun upload(bytes: ByteArray): String? = withContext(Dispatchers.IO) {
        val key = BuildConfig.PHOTO_KEY
        if (key.isBlank()) return@withContext null
        runCatching {
            val conn = (URL("$BASE/p").openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                connectTimeout = 20000
                readTimeout = 40000
                setRequestProperty("Content-Type", "image/jpeg")
                setRequestProperty("x-store-key", key)
                setFixedLengthStreamingMode(bytes.size)
            }
            try {
                conn.outputStream.use { it.write(bytes) }
                val code = conn.responseCode
                val text = (if (code in 200..299) conn.inputStream else conn.errorStream)?.use { it.readBytes() } ?: ByteArray(0)
                if (code !in 200..299) throw IOException("cloud $code: " + String(text, Charsets.UTF_8).take(160))
                JSONObject(String(text, Charsets.UTF_8)).getString("id")
            } finally {
                conn.disconnect()
            }
        }.getOrNull()
    }

    /** A sold piece's picture is kept `days` days and then goes; days = 0 takes
        the deadline off again for a piece that comes back. */
    suspend fun expire(id: String, days: Int): Boolean = withContext(Dispatchers.IO) {
        val key = BuildConfig.PHOTO_KEY
        if (key.isBlank()) return@withContext false
        runCatching {
            val body = JSONObject().put("id", id).put("days", days).toString().toByteArray()
            val conn = (URL("$BASE/expire").openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                connectTimeout = 20000
                readTimeout = 40000
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("x-store-key", key)
                setFixedLengthStreamingMode(body.size)
            }
            try {
                conn.outputStream.use { it.write(body) }
                conn.responseCode in 200..299
            } finally {
                conn.disconnect()
            }
        }.getOrDefault(false)
    }

    suspend fun download(id: String): ByteArray? = withContext(Dispatchers.IO) {
        runCatching {
            val conn = (URL(url(id)).openConnection() as HttpURLConnection).apply {
                requestMethod = "GET"
                connectTimeout = 20000
                readTimeout = 40000
            }
            try {
                if (conn.responseCode !in 200..299) return@runCatching null
                conn.inputStream.use { it.readBytes() }
            } finally {
                conn.disconnect()
            }
        }.getOrNull()
    }
}
