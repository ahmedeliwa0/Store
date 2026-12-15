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
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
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
                /* the two soft glows the web page paints behind everything: a
                   violet one at the top-right, a green one at the top-left */
                Box(
                    Modifier.fillMaxSize().background(C.Bg).drawBehind {
                        drawRect(
                            Brush.radialGradient(
                                colors = listOf(Color(0x1A7466F7), Color.Transparent),
                                center = Offset(size.width, -size.height * 0.05f),
                                radius = size.width * 1.1f,
                            )
                        )
                        drawRect(
                            Brush.radialGradient(
                                colors = listOf(Color(0x0D4CD68A), Color.Transparent),
                                center = Offset(0f, 0f),
                                radius = size.width * 0.9f,
                            )
                        )
                    }
                ) {
                    when (val r = vm.route) {
                        is Route.Gallery -> GalleryScreen(vm)
                        /* the piece and the form are panels over the gallery,
                           the way the web app opens them */
                        is Route.Detail -> { GalleryScreen(vm); DetailScreen(vm, r.id) }
                        is Route.Editor -> { GalleryScreen(vm); EditorScreen(vm) }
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
                    CardActionsSheet(vm)
                    ToastHost(vm)
                    BusyHost(vm)
                    ConfirmHost(vm)
                    LowHost(vm)
                    CountHost(vm)
                    UsersHost(vm)
                    SizesHost(vm)
                    CsvHost(vm)
                    FilterSheet(vm)
                    StockEditSheet(vm)
                    ExpenseSheet(vm)
                    ReportsSheet(vm)
                    DaysSheet(vm)
                    SaleDetailSheet(vm)
                    LabelsSheet(vm)
                    CsvSheet(vm)
                    AdvancedSheet(vm)
                    RulesSheet(vm)
                    if (vm.askExit) ExitDialog(vm) { (ctx as? Activity)?.finish() }
                }
            }
        }
    }
}
