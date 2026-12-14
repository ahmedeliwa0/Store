package com.ahmedeliwa.store.ui

import android.app.Activity
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLayoutDirection
import androidx.compose.ui.unit.LayoutDirection
import androidx.lifecycle.compose.collectAsStateWithLifecycle

@Composable
fun AppRoot(vm: StoreViewModel) {
    CompositionLocalProvider(LocalLayoutDirection provides LayoutDirection.Rtl) {
        StoreTheme {
            val items by vm.items.collectAsStateWithLifecycle()
            val ctx = LocalContext.current

            LaunchedEffect(items.ready) {
                if (items.ready) vm.openPending(items.list)
            }

            /* the phone's back gesture steps back one screen, and the first
               screen asks before the app closes */
            BackHandler(enabled = true) {
                if (!vm.pop()) vm.askExit = true
            }

            Surface(color = C.Bg, modifier = Modifier.fillMaxSize()) {
                if (!vm.signedIn && !vm.debugBypass) {
                    LoginScreen(vm)
                    return@Surface
                }
                if (vm.gate.isNotEmpty()) {
                    GateScreen(vm)
                    return@Surface
                }
                Box(Modifier.fillMaxSize().background(C.Bg)) {
                    when (val r = vm.route) {
                        is Route.Gallery -> GalleryScreen(vm)
                        is Route.Detail -> DetailScreen(vm, r.id)
                        is Route.Editor -> EditorScreen(vm)
                        is Route.Order -> OrderScreen(vm)
                        is Route.Scan -> ScanScreen(vm)
                    }
                    ChooserHost(vm)
                    DayHost(vm)
                    DayEndHost(vm)
                    ReturnHost(vm)
                    BoxHost(vm)
                    ScanResultHost(vm)
                    ExpenseHost(vm)
                    ToolsHost(vm)
                    ToastHost(vm)
                    BusyHost(vm)
                    ConfirmHost(vm)
                    if (vm.askExit) ExitDialog(vm) { (ctx as? Activity)?.finish() }
                }
            }
        }
    }
}
