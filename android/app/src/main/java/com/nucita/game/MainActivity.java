package com.nucita.game;

import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.content.ClipData;
import android.provider.MediaStore;
import android.widget.Toast;
import android.net.Uri;
import android.view.View;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.File;
import java.io.InputStream;
import java.util.Collections;
import androidx.core.content.FileProvider;

/** Offline game with user-initiated gallery/camera access; no network or JS bridge. */
public class MainActivity extends Activity {
    private WebView webView;
    private ValueCallback<Uri[]> fileChooser;
    private Uri cameraUri;
    private File cameraFile;
    private String chooserMime = "image/";
    private static final int FILE_REQUEST = 41, CAMERA_REQUEST = 42;
    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        webView.setBackgroundColor(0xFF231B33);
        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        // Access is limited to the document/photo explicitly selected by the user.
        settings.setAllowContentAccess(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSupportZoom(false);
        WebView.setWebContentsDebuggingEnabled(BuildConfig.DEBUG);
        webView.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                finishChooser(null);
                clearCapture();
                fileChooser = callback;
                chooserMime = "image/";
                for (String type : params.getAcceptTypes()) if (type.startsWith("audio/")) chooserMime = "audio/";
                try {
                    if (params.isCaptureEnabled() && chooserMime.equals("image/")) {
                        File directory = new File(getCacheDir(), "anniversary-captures");
                        if (!directory.exists() && !directory.mkdirs()) throw new IOException("Capture directory");
                        cameraFile = File.createTempFile("anniversary-", ".jpg", directory);
                        cameraUri = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".photos", cameraFile);
                        Intent capture = new Intent(MediaStore.ACTION_IMAGE_CAPTURE);
                        capture.putExtra(MediaStore.EXTRA_OUTPUT, cameraUri);
                        capture.setClipData(ClipData.newRawUri("Nuestro aniversario", cameraUri));
                        capture.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
                        startActivityForResult(capture, CAMERA_REQUEST);
                    } else {
                        Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                        intent.addCategory(Intent.CATEGORY_OPENABLE);
                        intent.setType(chooserMime + "*");
                        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                        startActivityForResult(intent, FILE_REQUEST);
                    }
                } catch (android.content.ActivityNotFoundException | SecurityException | IOException error) {
                    clearCapture();
                    finishChooser(null);
                    Toast.makeText(MainActivity.this, "No se pudo abrir la cámara o la galería. Prueba la otra opción.", Toast.LENGTH_LONG).show();
                }
                return true;
            }
        });
        webView.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !"nucita.local".equals(request.getUrl().getHost());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                String host = request.getUrl().getHost();
                String path = request.getUrl().getPath();
                if (!"https".equals(request.getUrl().getScheme()) || !"nucita.local".equals(host) || path == null || path.contains("..") || path.contains("\\")) return missing();
                if (path.equals("/")) path = "/index.html";
                String type = path.endsWith(".js") ? "text/javascript" : path.endsWith(".css") ? "text/css" : path.endsWith(".svg") ? "image/svg+xml" : path.endsWith(".json") ? "application/json" : path.endsWith(".webmanifest") ? "application/manifest+json" : (path.endsWith(".jpg") || path.endsWith(".jpeg")) ? "image/jpeg" : path.endsWith(".webp") ? "image/webp" : path.endsWith(".avif") ? "image/avif" : path.endsWith(".png") ? "image/png" : path.endsWith(".mp3") ? "audio/mpeg" : path.endsWith(".m4a") ? "audio/mp4" : path.endsWith(".ogg") ? "audio/ogg" : path.endsWith(".wav") ? "audio/wav" : "text/html";
                try {
                    return new WebResourceResponse(type, "UTF-8", 200, "OK", Collections.singletonMap("Cache-Control", "no-cache"), getAssets().open("game" + path));
                } catch (IOException error) { return missing(); }
            }
        });
        setContentView(webView);
        immersive();
        webView.loadUrl("https://nucita.local/index.html");
    }
    private static WebResourceResponse missing() {
        return new WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", Collections.emptyMap(), new ByteArrayInputStream(new byte[0]));
    }
    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == CAMERA_REQUEST) {
            Uri selected = resultCode == RESULT_OK && cameraFile != null && cameraFile.length() > 0 ? cameraUri : null;
            finishChooser(selected);
            // Keep a successful capture until WebView has imported it. Only a future
            // user-initiated selection or Activity destruction removes this temp file.
            if (selected == null) clearCapture();
        } else if (requestCode == FILE_REQUEST) {
            Uri selected = resultCode == RESULT_OK && data != null ? data.getData() : null;
            finishChooser(isReadableSelection(selected) ? selected : null);
        }
    }
    private boolean isReadableSelection(Uri uri) {
        if (uri == null || !"content".equals(uri.getScheme()) || (getPackageName() + ".photos").equals(uri.getAuthority())) return false;
        try {
            String type = getContentResolver().getType(uri);
            if (type == null || !type.startsWith(chooserMime)) return false;
            try (InputStream stream = getContentResolver().openInputStream(uri)) { return stream != null; }
        } catch (IOException | SecurityException error) { return false; }
    }
    private void finishChooser(Uri selected) {
        if (fileChooser != null) { fileChooser.onReceiveValue(selected == null ? null : new Uri[]{selected}); fileChooser = null; }
    }
    private void clearCapture() {
        if (cameraUri != null) revokeUriPermission(cameraUri, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        if (cameraFile != null) cameraFile.delete();
        cameraUri = null; cameraFile = null;
    }
    @SuppressWarnings("deprecation") private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE);
    }
    @Override public void onWindowFocusChanged(boolean hasFocus) { super.onWindowFocusChanged(hasFocus); if (hasFocus) immersive(); }
    @Override protected void onPause() { webView.evaluateJavascript("window.nucitaPause && window.nucitaPause()", null); webView.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); if (webView != null) { webView.onResume(); webView.evaluateJavascript("window.nucitaResume && window.nucitaResume()", null); } }
    @SuppressWarnings("deprecation") @Override public void onBackPressed() {
        webView.evaluateJavascript("window.nucitaBack ? window.nucitaBack() : false", result -> { if ("false".equals(result)) finish(); });
    }
    @Override protected void onDestroy() { finishChooser(null); clearCapture(); webView.destroy(); super.onDestroy(); }
}
