package com.ahmedeliwa.store.data

import android.content.Context

/** The signed-in account as this phone remembers it.

    The refresh token is kept on the phone so the shop opens without a network
    and without typing the password again; the password itself is never stored. */
class SessionStore(ctx: Context) {

    private val prefs = ctx.applicationContext.getSharedPreferences("session", Context.MODE_PRIVATE)

    fun stored(): Fs.Session? {
        val uid = prefs.getString("uid", "") ?: ""
        val refresh = prefs.getString("refresh", "") ?: ""
        if (uid.isEmpty() || refresh.isEmpty()) return null
        return Fs.Session(
            uid = uid,
            email = prefs.getString("email", "") ?: "",
            idToken = "",
            refresh = refresh,
            madeAt = 0L,
        )
    }

    fun role(): String = prefs.getString("role", "") ?: ""

    fun save(s: Fs.Session) {
        prefs.edit()
            .putString("uid", s.uid)
            .putString("email", s.email)
            .putString("refresh", s.refresh)
            .apply()
    }

    fun saveRole(role: String) {
        prefs.edit().putString("role", role).apply()
    }

    fun clear() {
        prefs.edit().clear().apply()
    }

    companion object {
        /* the shop owner's account, the same one the web app knows */
        const val OWNER_UID = "6yqtWHAjZkP7pppc0bhflEpB4Tz1"
    }
}
