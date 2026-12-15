package com.ahmedeliwa.store.ui

import android.Manifest
import android.content.pm.PackageManager
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.camera.core.CameraSelector
import androidx.camera.core.ImageAnalysis
import androidx.camera.core.Preview
import androidx.camera.lifecycle.ProcessCameraProvider
import androidx.camera.view.PreviewView
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.navigationBarsPadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalLifecycleOwner
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import androidx.core.content.ContextCompat
import com.ahmedeliwa.store.data.CodeHit
import com.ahmedeliwa.store.data.N
import com.ahmedeliwa.store.data.rowLabel
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.common.InputImage
import java.util.concurrent.Executors

/** The scanner: the phone's camera reads the label, and the piece it belongs to
    opens. A picture from the gallery works the same way. */
@Composable
fun ScanScreen(vm: StoreViewModel) {
    val ctx = LocalContext.current
    var granted by remember {
        mutableStateOf(ContextCompat.checkSelfPermission(ctx, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED)
    }
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { granted = it }
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickVisualMedia()) { uri ->
        if (uri != null) vm.scanImage(uri)
    }
    LaunchedEffect(Unit) { if (!granted) ask.launch(Manifest.permission.CAMERA) }
    var typed by remember { mutableStateOf("") }

    Column(Modifier.fillMaxSize().background(C.Bg).navigationBarsPadding()) {
        BackBar { vm.pop() }
        if (granted) {
            CameraPreview(Modifier.weight(1f)) { code -> vm.handleScan(code) }
        } else {
            Box(Modifier.weight(1f).fillMaxWidth(), contentAlignment = Alignment.Center) {
                Text("التطبيق محتاج إذن الكاميرا عشان يمسح", color = C.Mut, fontSize = 14.sp)
            }
        }
        /* the web app also lets the shop type the code under the camera */
        Row(Modifier.fillMaxWidth().padding(horizontal = 16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Field("", typed, { typed = it }, Modifier.weight(1f), placeholder = "اكتب الكود هنا…")
            Btn("بحث", {
                val c = typed.trim()
                if (c.isNotEmpty()) {
                    typed = ""
                    vm.handleScan(c)
                }
            }, kind = 1, fontSize = 14.sp)
        }
        Row(Modifier.fillMaxWidth().padding(16.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            Btn(
                "من صورة",
                { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) },
                Modifier.weight(1f), kind = 1, fontSize = 14.sp,
            )
            Btn("رجوع", { vm.pop() }, Modifier.weight(1f), kind = 1, fontSize = 14.sp)
        }
    }
}

@Composable
private fun CameraPreview(modifier: Modifier, onCode: (String) -> Unit) {
    val ctx = LocalContext.current
    val owner = LocalLifecycleOwner.current
    val previewView = remember {
        PreviewView(ctx).apply { scaleType = PreviewView.ScaleType.FILL_CENTER }
    }
    val scanner = remember {
        BarcodeScanning.getClient(
            BarcodeScannerOptions.Builder()
                .setBarcodeFormats(
                    Barcode.FORMAT_CODE_128, Barcode.FORMAT_EAN_13, Barcode.FORMAT_EAN_8,
                    Barcode.FORMAT_CODE_39, Barcode.FORMAT_QR_CODE,
                )
                .build()
        )
    }
    var handled by remember { mutableStateOf(false) }

    DisposableEffect(Unit) {
        val future = ProcessCameraProvider.getInstance(ctx)
        val main = ContextCompat.getMainExecutor(ctx)
        val worker = Executors.newSingleThreadExecutor()
        future.addListener({
            runCatching {
                val provider = future.get()
                val preview = Preview.Builder().build().also { it.setSurfaceProvider(previewView.surfaceProvider) }
                val analysis = ImageAnalysis.Builder()
                    .setBackpressureStrategy(ImageAnalysis.STRATEGY_KEEP_ONLY_LATEST)
                    .build()
                analysis.setAnalyzer(worker) { proxy ->
                    val media = proxy.image
                    if (media == null || handled) {
                        proxy.close()
                    } else {
                        val input = InputImage.fromMediaImage(media, proxy.imageInfo.rotationDegrees)
                        scanner.process(input)
                            .addOnSuccessListener { codes ->
                                val raw = codes.firstOrNull { !it.rawValue.isNullOrBlank() }?.rawValue
                                if (!handled && raw != null) {
                                    handled = true
                                    onCode(raw)
                                }
                            }
                            .addOnCompleteListener { proxy.close() }
                    }
                }
                provider.unbindAll()
                provider.bindToLifecycle(owner, CameraSelector.DEFAULT_BACK_CAMERA, preview, analysis)
            }
        }, main)
        onDispose {
            runCatching { future.get().unbindAll() }
            worker.shutdown()
        }
    }
    AndroidView(factory = { previewView }, modifier = modifier.fillMaxWidth())
}

/** What the scan found: the piece, its size and colour, and the way in. */
@Composable
fun ScanResultHost(vm: StoreViewModel) {
    val hit: CodeHit? = vm.scanHit
    val miss: String? = vm.scanMiss
    if (hit == null && miss == null) return
    Sheet(onDismiss = { vm.scanHit = null; vm.scanMiss = null }) {
        Column {
            if (hit != null) {
                Text(hit.item.name, color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
                val row = hit.item.sizes.getOrNull(hit.sizeIndex)
                Text(
                    listOfNotNull(row?.let { rowLabel(it) }, hit.color.takeIf { c -> c.isNotBlank() })
                        .joinToString(" • ").ifBlank { "القطعة كلها" },
                    color = C.Mut, fontSize = 13.sp, modifier = Modifier.padding(top = 4.dp),
                )
                Text("${N(hit.item.price)} ج • ${hit.item.total} متاح", color = C.Ac, fontSize = 15.sp, fontWeight = FontWeight.Bold, modifier = Modifier.padding(top = 6.dp))
                Btn("بيع", {
                    val id = hit.item.id
                    vm.scanHit = null
                    vm.sell(id)
                }, Modifier.fillMaxWidth().padding(top = 14.dp))
                Btn("افتح القطعة", {
                    val id = hit.item.id
                    vm.scanHit = null
                    vm.push(Route.Detail(id))
                }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 14.sp)
            } else {
                Text("مفيش قطعة بالكود ده", color = C.Tx, fontSize = 17.sp, fontWeight = FontWeight.SemiBold)
                Text(miss ?: "", color = C.Mut, fontSize = 14.sp, modifier = Modifier.padding(top = 8.dp))
                Btn("أضف قطعة بالكود ده", {
                    vm.scanMiss = null
                    vm.openEditor(null)
                    vm.draft?.code = miss ?: ""
                }, Modifier.fillMaxWidth().padding(top = 14.dp))
            }
            Btn("إغلاق", { vm.scanHit = null; vm.scanMiss = null }, Modifier.fillMaxWidth().padding(top = 8.dp), kind = 1, fontSize = 14.sp)
        }
    }
}
