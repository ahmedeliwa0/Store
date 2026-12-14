package com.ahmedeliwa.store.photo

import android.content.Context
import android.net.Uri
import com.google.mlkit.vision.barcode.BarcodeScannerOptions
import com.google.mlkit.vision.barcode.BarcodeScanning
import com.google.mlkit.vision.barcode.common.Barcode
import com.google.mlkit.vision.common.InputImage
import kotlinx.coroutines.suspendCancellableCoroutine
import kotlin.coroutines.resume

/** Reads a barcode out of a picture the shop already has. */
object Barcodes {

    suspend fun fromImage(ctx: Context, uri: Uri): String? = suspendCancellableCoroutine { cont ->
        val scanner = BarcodeScanning.getClient(
            BarcodeScannerOptions.Builder()
                .setBarcodeFormats(
                    Barcode.FORMAT_CODE_128, Barcode.FORMAT_EAN_13, Barcode.FORMAT_EAN_8,
                    Barcode.FORMAT_CODE_39, Barcode.FORMAT_QR_CODE,
                )
                .build()
        )
        runCatching { InputImage.fromFilePath(ctx, uri) }
            .onFailure { cont.resume(null) }
            .onSuccess { image ->
                scanner.process(image)
                    .addOnSuccessListener { codes ->
                        cont.resume(codes.firstOrNull { !it.rawValue.isNullOrBlank() }?.rawValue)
                    }
                    .addOnFailureListener { cont.resume(null) }
            }
    }
}
