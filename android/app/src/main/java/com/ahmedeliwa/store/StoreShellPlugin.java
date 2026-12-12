package com.ahmedeliwa.store;

import android.app.Activity;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Environment;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintManager;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

/**
 * The three things the shop app needs from Android that a WebView does not give it for free:
 * printing the barcode label sheet, saving an exported file (backup JSON / CSV) somewhere the
 * phone can find it, and reading the installed build number.
 */
@CapacitorPlugin(name = "StoreShell")
public class StoreShellPlugin extends Plugin {

    /** Opens the Android print dialog for whatever is on screen (the label sheet is in print CSS). */
    @PluginMethod
    public void print(PluginCall call) {
        final Context context = getContext();
        getActivity().runOnUiThread(() -> {
            try {
                WebView webView = getBridge().getWebView();
                PrintManager manager = (PrintManager) context.getSystemService(Context.PRINT_SERVICE);
                String job = "store-labels-" + System.currentTimeMillis();
                PrintDocumentAdapter adapter = webView.createPrintDocumentAdapter(job);
                manager.print(job, adapter, new PrintAttributes.Builder()
                        .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
                        .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
                        .build());
                call.resolve();
            } catch (Exception e) {
                call.reject("print failed: " + e.getMessage());
            }
        });
    }

    /**
     * Writes an exported file where the phone can open it again. Android 10+ puts it in the
     * public Downloads folder; older phones get the share sheet instead.
     */
    @PluginMethod
    public void saveFile(PluginCall call) {
        String name = call.getString("filename", "file");
        String mime = call.getString("mime", "application/octet-stream");
        String b64 = call.getString("base64", "");
        if (name == null || name.isEmpty()) name = "file";
        if (b64 == null || b64.isEmpty()) {
            call.reject("empty file");
            return;
        }
        byte[] bytes;
        try {
            bytes = Base64.decode(b64, Base64.DEFAULT);
        } catch (Exception e) {
            call.reject("could not read the file data");
            return;
        }
        try {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                ContentResolver resolver = getContext().getContentResolver();
                ContentValues values = new ContentValues();
                values.put(MediaStore.MediaColumns.DISPLAY_NAME, name);
                values.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);
                Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                if (uri == null) {
                    call.reject("could not create the file in Downloads");
                    return;
                }
                OutputStream out = resolver.openOutputStream(uri);
                out.write(bytes);
                out.close();
                JSObject result = new JSObject();
                result.put("saved", true);
                result.put("location", "Download/" + name);
                toast("اتحفظ في التنزيلات: " + name);
                call.resolve(result);
            } else {
                File dir = new File(getContext().getExternalFilesDir(null), "exports");
                if (!dir.exists()) dir.mkdirs();
                File file = new File(dir, name);
                FileOutputStream out = new FileOutputStream(file);
                out.write(bytes);
                out.close();
                Uri uri = FileProvider.getUriForFile(getContext(),
                        getContext().getPackageName() + ".fileprovider", file);
                Intent send = new Intent(Intent.ACTION_SEND);
                send.setType(mime);
                send.putExtra(Intent.EXTRA_STREAM, uri);
                send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getActivity().startActivity(Intent.createChooser(send, "حفظ الملف"));
                JSObject result = new JSObject();
                result.put("saved", true);
                result.put("location", file.getAbsolutePath());
                call.resolve(result);
            }
        } catch (Exception e) {
            call.reject("save failed: " + e.getMessage());
        }
    }

    /**
     * Closes the app for real. A page cannot close itself (window.close is ignored for a page
     * the user opened), so the exit flow calls this and the activity finishes, taking the task
     * out of recents: opening the app again starts it fresh instead of resuming the old screen.
     */
    @PluginMethod
    public void exit(PluginCall call) {
        final Activity activity = getActivity();
        JSObject result = new JSObject();
        result.put("closed", true);
        call.resolve(result);
        if (activity == null) return;
        activity.runOnUiThread(() -> {
            try {
                activity.finishAndRemoveTask();
            } catch (Exception e) {
                activity.finish();
            }
        });
    }

    /** The installed build, read from the package itself so the number shown is the real APK. */
    @PluginMethod
    public void appInfo(PluginCall call) {
        try {
            Context context = getContext();
            PackageManager pm = context.getPackageManager();
            PackageInfo info = pm.getPackageInfo(context.getPackageName(), 0);
            JSObject out = new JSObject();
            out.put("versionName", info.versionName == null ? "" : info.versionName);
            out.put("versionCode", Build.VERSION.SDK_INT >= Build.VERSION_CODES.P
                    ? info.getLongVersionCode() : (long) info.versionCode);
            out.put("packageName", context.getPackageName());
            call.resolve(out);
        } catch (Exception e) {
            call.reject("appInfo failed: " + e.getMessage());
        }
    }

    private void toast(String message) {
        getActivity().runOnUiThread(() -> {
            try {
                Toast.makeText(getContext(), message, Toast.LENGTH_LONG).show();
            } catch (Exception ignored) {
            }
        });
    }
}
