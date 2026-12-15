package com.ahmedeliwa.store

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.lifecycle.lifecycleScope
import com.ahmedeliwa.store.data.Seed
import com.ahmedeliwa.store.ui.AppRoot
import com.ahmedeliwa.store.ui.StoreViewModel
import kotlinx.coroutines.launch

class MainActivity : ComponentActivity() {

    private val vm: StoreViewModel by viewModels()

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()

        /* Debug builds only: a launch flag that fills the app with demo pieces
           and one that opens a given screen, so the build can be photographed on
           an emulator without anyone tapping through it. */
        if (BuildConfig.DEBUG) {
            if (intent.getBooleanExtra("seed", false)) {
                val repo = (application as StoreApp).repo
                lifecycleScope.launch { Seed.load(this@MainActivity, repo) }
            }
            if (intent.getBooleanExtra("seed", false) || intent.getStringExtra("screen") != null) {
                vm.debugBypass = true
                /* the photographs stand for the shop owner's own view — the same
                   one the web's own screens show, role line and all */
                if (vm.myEmail.isBlank()) vm.myEmail = "admin@gmail.com"
                if (vm.role.isBlank()) vm.role = "admin"
            }
            intent.getStringExtra("theme")?.let { vm.chooseTheme(it) }
            intent.getStringExtra("screen")?.let { vm.pendingScreen = it }
        }

        setContent { AppRoot(vm) }
    }
}
