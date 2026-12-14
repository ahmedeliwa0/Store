package com.ahmedeliwa.store.photo

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.io.ByteArrayOutputStream
import java.io.IOException
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/** The shop's Drive folder, spoken to directly over the Drive REST API.

    Only what the app needs: find or create the folder once, upload a picture,
    download a picture. The folder id is remembered on the phone so the app does
    not search Drive on every save. */
class DriveClient(private val ctx: Context) {

    private fun folderKey() = "drive_folder_id"

    private fun prefs() = ctx.getSharedPreferences("drive", Context.MODE_PRIVATE)

    fun folderId(): String? = prefs().getString(folderKey(), null)

    private fun rememberFolder(id: String) = prefs().edit().putString(folderKey(), id).apply()

    private fun token(): String = DriveAuth.cached() ?: throw IOException("درايف مش مربوط")

    /** The folder named «صور المتجر» in the signed-in account, created the first time. */
    suspend fun ensureFolder(): String = withContext(Dispatchers.IO) {
        folderId()?.let { return@withContext it }
        val q = URLEncoder.encode(
            "name = 'صور المتجر' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
            "UTF-8",
        )
        val found = get("https://www.googleapis.com/drive/v3/files?q=$q&fields=files(id)&spaces=drive")
        val id = runCatching { JSONObject(found).getJSONArray("files").optJSONObject(0)?.optString("id") }.getOrNull()
        val folder = if (!id.isNullOrBlank()) id else createFolder()
        rememberFolder(folder)
        folder
    }

    private fun createFolder(): String {
        val body = JSONObject().apply {
            put("name", "صور المتجر")
            put("mimeType", "application/vnd.google-apps.folder")
        }.toString()
        val out = request("https://www.googleapis.com/drive/v3/files?fields=id", "POST", body.toByteArray(), "application/json")
        return JSONObject(String(out, Charsets.UTF_8)).getString("id")
    }

    /** Uploads one picture and returns its Drive file id. */
    suspend fun upload(bytes: ByteArray, name: String): String = withContext(Dispatchers.IO) {
        val folder = ensureFolder()
        val meta = JSONObject().apply {
            put("name", name)
            put("parents", org.json.JSONArray().put(folder))
        }.toString()
        val boundary = "store" + System.currentTimeMillis()
        val body = ByteArrayOutputStream().apply {
            write(("--$boundary\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n$meta\r\n").toByteArray())
            write(("--$boundary\r\nContent-Type: image/jpeg\r\n\r\n").toByteArray())
            write(bytes)
            write("\r\n--$boundary--\r\n".toByteArray())
        }.toByteArray()
        val out = request(
            "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id",
            "POST", body, "multipart/related; boundary=$boundary",
        )
        JSONObject(String(out, Charsets.UTF_8)).getString("id")
    }

    suspend fun download(id: String): ByteArray = withContext(Dispatchers.IO) {
        request("https://www.googleapis.com/drive/v3/files/$id?alt=media", "GET", null, null)
    }

    private fun get(url: String): String = String(request(url, "GET", null, null), Charsets.UTF_8)

    private fun request(url: String, method: String, body: ByteArray?, contentType: String?): ByteArray {
        val conn = (URL(url).openConnection() as HttpURLConnection).apply {
            requestMethod = method
            setRequestProperty("Authorization", "Bearer ${token()}")
            connectTimeout = 20000
            readTimeout = 40000
            if (body != null) {
                doOutput = true
                if (contentType != null) setRequestProperty("Content-Type", contentType)
                setFixedLengthStreamingMode(body.size)
            }
        }
        try {
            body?.let { conn.outputStream.use { out -> out.write(it) } }
            val code = conn.responseCode
            val stream = if (code in 200..299) conn.inputStream else conn.errorStream
            val bytes = stream?.use { it.readBytes() } ?: ByteArray(0)
            if (code !in 200..299) throw IOException("drive $code: " + String(bytes, Charsets.UTF_8).take(200))
            return bytes
        } finally {
            conn.disconnect()
        }
    }
}
