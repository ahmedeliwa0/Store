package com.ahmedeliwa.store

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.IntentSenderRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.viewModels
import androidx.lifecycle.lifecycleScope
import com.ahmedeliwa.store.data.Seed
import com.ahmedeliwa.store.photo.DriveAuth
import com.ahmedeliwa.store.ui.AppRoot
import com.ahmedeliwa.store.ui.StoreViewModel
import com.google.android.gms.auth.api.identity.AuthorizationRequest
import com.google.android.gms.auth.api.identity.Identity
import com.google.android.gms.common.api.Scope
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {

    private val vm: StoreViewModel by viewModels()

    private val authorizeDrive = registerForActivityResult(ActivityResultContracts.StartIntentSenderForResult()) { result ->
        runCatching {
            val auth = Identity.getAuthorizationClient(this).getAuthorizationResultFromIntent(result.data)
            val token = auth.accessToken
            if (token.isNullOrBlank()) vm.onDriveError("مفيش صلاحية") else {
                DriveAuth.set(token)
                vm.onDriveConnected()
            }
        }.onFailure { vm.onDriveError(it.message ?: "الربط فشل") }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        vm.connectDrive = { connectDrive() }
        vm.driveConnected = DriveAuth.connected()

        /* Debug builds only: a launch flag that fills the app with demo pieces
           and one that opens a given screen, so the build can be photographed on
           an emulator without anyone tapping through it. */
        if (BuildConfig.DEBUG) {
            if (intent.getBooleanExtra("seed", false)) {
                val repo = (application as StoreApp).repo
                lifecycleScope.launch { Seed.load(this@MainActivity, repo) }
            }
            intent.getStringExtra("screen")?.let { vm.pendingScreen = it }
        }

        setContent { AppRoot(vm) }
    }

    /** Google's own consent screen for the shop's Drive folder. Asked once; the
        answer is remembered by the phone, so this only runs again if the
        permission was removed. */
    private fun connectDrive() {
        val request = AuthorizationRequest.builder()
            .setRequestedScopes(listOf(Scope(DriveAuth.SCOPE)))
            .build()
        Identity.getAuthorizationClient(this).authorize(request)
            .addOnSuccessListener { result ->
                val token = result.accessToken
                if (result.hasResolution()) {
                    val pending = result.pendingIntent
                    if (pending == null) vm.onDriveError("مفيش نافذة موافقة") else {
                        authorizeDrive.launch(IntentSenderRequest.Builder(pending.intentSender).build())
                    }
                } else if (!token.isNullOrBlank()) {
                    DriveAuth.set(token)
                    vm.onDriveConnected()
                } else {
                    vm.onDriveError("مفيش صلاحية")
                }
            }
            .addOnFailureListener { e -> vm.onDriveError(e.message ?: "الربط فشل") }
    }
}
