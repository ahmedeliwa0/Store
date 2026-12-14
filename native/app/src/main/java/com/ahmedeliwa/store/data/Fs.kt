package com.ahmedeliwa.store.data

import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.io.BufferedReader
import java.io.InputStreamReader
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/** The shop's own Firebase project, over its REST API.

    Same project the web app already writes to, so the same accounts and the
    same documents: email and password go to Identity Toolkit, and the shop's
    collections go to Firestore with the token that comes back. Nothing here
    needs Google Play services or a google-services.json file. */
object Fs {

    private val KEY: String get() = com.ahmedeliwa.store.BuildConfig.FB_KEY
    const val PROJECT = "store-8d97b"
    private const val DOCS = "https://firestore.googleapis.com/v1/projects/store-8d97b/databases/(default)/documents"
    private const val IDENT = "https://identitytoolkit.googleapis.com/v1/accounts"
    private const val TOKENS = "https://securetoken.googleapis.com/v1/token"
    /* TEMPORARY. The shop's Firebase key is limited to the web app's own
       address, so until the Android app's own key exists in the Firebase
       console the phone says who it is the same way the page does. Remove this
       the moment the Android key is added: an Android app gets its own key,
       with its own package and signing fingerprint, and needs none of this. */
    private const val ORIGIN = "https://ahmedeliwa0.github.io/"

    /** who this app is, for the Android key in the Firebase console: the
        package and the fingerprint of the certificate that signed it. */
    private var pkg: String = ""
    private var cert: String = ""

    fun identify(ctx: android.content.Context) {
        runCatching {
            val pm = ctx.packageManager
            val name = ctx.packageName
            @Suppress("DEPRECATION")
            val info = pm.getPackageInfo(name, android.content.pm.PackageManager.GET_SIGNATURES)
            val sig = info.signatures?.firstOrNull() ?: return@runCatching
            val md = java.security.MessageDigest.getInstance("SHA-1")
            cert = md.digest(sig.toByteArray()).joinToString("") { "%02X".format(it) }
            pkg = name
        }
    }

    /** what Firebase itself said went wrong, kept as its own code so the screen
        can say it in Arabic the way the web app does */
    class Failure(val code: String) : Exception(code)

    data class Session(
        val uid: String,
        val email: String,
        val idToken: String,
        val refresh: String,
        val madeAt: Long,
    )

    /* ---------- sign in ---------- */

    suspend fun signIn(email: String, password: String): Session = withContext(Dispatchers.IO) {
        val body = JSONObject()
            .put("email", email.trim())
            .put("password", password)
            .put("returnSecureToken", true)
        val r = call("POST", "$IDENT:signInWithPassword?key=$KEY", body.toString(), null, json = true)
        Session(
            uid = r.optString("localId"),
            email = r.optString("email"),
            idToken = r.optString("idToken"),
            refresh = r.optString("refreshToken"),
            madeAt = System.currentTimeMillis(),
        )
    }

    suspend fun refresh(s: Session): Session = withContext(Dispatchers.IO) {
        val form = "grant_type=refresh_token&refresh_token=" + URLEncoder.encode(s.refresh, "UTF-8")
        val r = call("POST", "$TOKENS?key=$KEY", form, null, json = false)
        Session(
            uid = r.optString("user_id").ifEmpty { s.uid },
            email = s.email,
            idToken = r.optString("id_token"),
            refresh = r.optString("refresh_token").ifEmpty { s.refresh },
            madeAt = System.currentTimeMillis(),
        )
    }

    /* ---------- documents ---------- */

    /** Every document in one collection, each with its id under "_id". */
    suspend fun list(s: Session, coll: String): List<JSONObject> = withContext(Dispatchers.IO) {
        val out = ArrayList<JSONObject>()
        var page = ""
        var guard = 0
        while (guard++ < 40) {
            val url = StringBuilder("$DOCS/$coll?pageSize=300")
            if (page.isNotEmpty()) url.append("&pageToken=").append(URLEncoder.encode(page, "UTF-8"))
            val r = call("GET", url.toString(), null, s.idToken, json = true)
            val docs = r.optJSONArray("documents") ?: JSONArray()
            for (i in 0 until docs.length()) {
                val d = docs.getJSONObject(i)
                val o = plain(d.optJSONObject("fields") ?: JSONObject())
                o.put("_id", d.optString("name").substringAfterLast('/'))
                out.add(o)
            }
            page = r.optString("nextPageToken")
            if (page.isEmpty()) break
        }
        out
    }

    suspend fun get(s: Session, coll: String, id: String): JSONObject? = withContext(Dispatchers.IO) {
        try {
            val r = call("GET", "$DOCS/$coll/$id", null, s.idToken, json = true)
            plain(r.optJSONObject("fields") ?: JSONObject())
        } catch (e: Failure) {
            if (e.code == "NOT_FOUND") null else throw e
        }
    }

    /** Writes the given fields and leaves every other field in the document
        alone, so the web app's own fields survive. */
    suspend fun set(s: Session, coll: String, id: String, fields: Map<String, Any?>) = withContext(Dispatchers.IO) {
        val body = JSONObject().put("fields", fieldsJson(fields))
        val mask = fields.keys.joinToString("") { "&updateMask.fieldPaths=" + URLEncoder.encode(it, "UTF-8") }
        call("PATCH", "$DOCS/$coll/$id?key=$KEY$mask", body.toString(), s.idToken, json = true)
        Unit
    }

    suspend fun delete(s: Session, coll: String, id: String) = withContext(Dispatchers.IO) {
        call("DELETE", "$DOCS/$coll/$id?key=$KEY", null, s.idToken, json = false)
        Unit
    }

    /* ---------- the wire ---------- */

    private fun call(method: String, url: String, body: String?, token: String?, json: Boolean): JSONObject {
        val c = URL(url).openConnection() as HttpURLConnection
        try {
            c.requestMethod = method
            c.connectTimeout = 15000
            c.readTimeout = 20000
            if (token != null) c.setRequestProperty("Authorization", "Bearer $token")
            c.setRequestProperty("Referer", ORIGIN)
            c.setRequestProperty("Origin", ORIGIN.removeSuffix("/"))
            if (pkg.isNotEmpty()) {
                c.setRequestProperty("X-Android-Package", pkg)
                c.setRequestProperty("X-Android-Cert", cert)
            }
            if (body != null) {
                c.doOutput = true
                c.setRequestProperty(
                    "Content-Type",
                    if (json) "application/json; charset=utf-8" else "application/x-www-form-urlencoded",
                )
                c.outputStream.use { it.write(body.toByteArray()) }
            }
            val code = c.responseCode
            val stream = if (code in 200..299) c.inputStream else (c.errorStream ?: c.inputStream)
            val text = BufferedReader(InputStreamReader(stream, "UTF-8")).use { it.readText() }
            if (code !in 200..299) throw Failure(codeOf(text, code))
            if (text.isBlank()) return JSONObject()
            return JSONObject(text)
        } finally {
            c.disconnect()
        }
    }

    /** Firebase answers with a message like "EMAIL_NOT_FOUND" or
        "INVALID_ARGUMENT: ..."; the screen only needs the code. */
    private fun codeOf(text: String, status: Int): String {
        val code = runCatching {
            val err = JSONObject(text).optJSONObject("error")
            (err?.optString("message") ?: "").substringBefore(" ")
        }.getOrDefault("")
        if (code.isNotEmpty()) return code
        return when (status) {
            401 -> "UNAUTHENTICATED"
            403 -> "PERMISSION_DENIED"
            404 -> "NOT_FOUND"
            else -> "HTTP_$status"
        }
    }

    /* ---------- Firestore values <-> plain JSON ---------- */

    fun fieldsJson(map: Map<String, Any?>): JSONObject {
        val o = JSONObject()
        map.forEach { (k, v) -> o.put(k, valueJson(v)) }
        return o
    }

    private fun valueJson(v: Any?): JSONObject = when (v) {
        null -> JSONObject().put("nullValue", JSONObject.NULL)
        is Boolean -> JSONObject().put("booleanValue", v)
        is Int -> JSONObject().put("integerValue", v.toString())
        is Long -> JSONObject().put("integerValue", v.toString())
        is Double -> JSONObject().put("doubleValue", v)
        is Float -> JSONObject().put("doubleValue", v.toDouble())
        is String -> JSONObject().put("stringValue", v)
        is List<*> -> JSONObject().put("arrayValue", JSONObject().put("values", JSONArray().also { a -> v.forEach { a.put(valueJson(it)) } }))
        is Map<*, *> -> JSONObject().put("mapValue", JSONObject().put("fields", fieldsJson(v.entries.associate { it.key.toString() to it.value })))
        else -> JSONObject().put("stringValue", v.toString())
    }

    fun plain(fields: JSONObject): JSONObject {
        val o = JSONObject()
        fields.keys().forEach { k -> o.put(k, plainValue(fields.optJSONObject(k))) }
        return o
    }

    private fun plainValue(v: JSONObject?): Any? {
        if (v == null) return null
        if (v.has("nullValue")) return null
        if (v.has("stringValue")) return v.optString("stringValue")
        if (v.has("integerValue")) return v.optString("integerValue").toLongOrNull() ?: 0L
        if (v.has("doubleValue")) return v.optDouble("doubleValue")
        if (v.has("booleanValue")) return v.optBoolean("booleanValue")
        if (v.has("timestampValue")) return v.optString("timestampValue")
        if (v.has("arrayValue")) {
            val a = v.optJSONObject("arrayValue")?.optJSONArray("values") ?: JSONArray()
            return (0 until a.length()).map { plainValue(a.optJSONObject(it)) }
        }
        if (v.has("mapValue")) return plain(v.optJSONObject("mapValue")?.optJSONObject("fields") ?: JSONObject())
        return null
    }
}
