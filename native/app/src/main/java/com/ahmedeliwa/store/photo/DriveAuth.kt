package com.ahmedeliwa.store.photo

/** The Drive permission the app asks for.

    `drive.file` is Google's narrow Drive scope: the app sees only the files it
    created itself, so it can never read the rest of the shop's Drive. It is a
    non-sensitive scope, so it needs no Google review.

    The access token lives one hour. Google's Android authorization client hands
    out a new one with no user interaction as long as the permission was granted
    once, which is why the token is kept in memory with a short expiry and asked
    for again when the app is open. */
object DriveAuth {

    const val SCOPE = "https://www.googleapis.com/auth/drive.file"

    private var token: String? = null
    private var expiresAt = 0L

    fun cached(): String? = token?.takeIf { System.currentTimeMillis() < expiresAt }

    fun set(accessToken: String?) {
        token = accessToken
        expiresAt = System.currentTimeMillis() + 55L * 60L * 1000L
    }

    fun clear() {
        token = null
        expiresAt = 0L
    }

    fun connected(): Boolean = cached() != null
}
