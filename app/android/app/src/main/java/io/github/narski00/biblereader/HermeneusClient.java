package io.github.narski00.biblereader;

import android.content.Context;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.os.ParcelFileDescriptor;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.io.ByteArrayInputStream;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.security.MessageDigest;
import java.util.Collections;
import java.util.Map;

/**
 * Gives the page the installed Hermeneus's own files at /_herm/ (mockup/herm.js shows them in a sheet). They are read from its package, nothing is copied.
 * The works downloaded in it are files of its own, which it hands over (its WorksProvider, from 0.18 on): /_herm/_lib/<file>, whole or ?o=place&n=length of it.
 * Only the Hermeneus signed with its author's key is believed: its page runs inside ours.
 */
public class HermeneusClient extends BridgeWebViewClient {

    static final String PKG = "io.github.narski00.hermeneus";
    private static final String KEY = "05128cd8a88ea53c813346443947606eb0a5cb08f7994e246fb8364c634ea076"; // SHA-256 of the certificate
    private static final String PATH = "/_herm/";
    private static final Map<String, String> HEADERS = Collections.singletonMap("Cache-Control", "no-cache");

    private final Context app;
    private final String host;
    private Context herm;

    public HermeneusClient(Bridge bridge) {
        super(bridge);
        app = bridge.getContext().getApplicationContext();
        host = bridge.getHost();
    }

    @Override
    public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
        String file = fileOf(request.getUrl(), host);
        if (file == null) return super.shouldInterceptRequest(view, request);
        if (file.startsWith("_lib/")) return work(file.substring(5), request.getUrl());
        // its own glue to the phone (the Back button, the system bars) would get in the way of ours
        if (file.equals("app.js") || file.equals("capacitor.js") || file.startsWith("cordova")) return answer(200, "OK", type(file), new ByteArrayInputStream(new byte[0]));
        try {
            return answer(200, "OK", type(file), open(file));
        } catch (IOException e) {
            return answer(404, "Not Found", "text/plain", new ByteArrayInputStream(new byte[0]));
        }
    }

    private WebResourceResponse work(String name, Uri asked) {
        String n = asked.getQueryParameter("n");
        try {
            if (!name.matches("[a-z0-9]+") || !installed(app)) throw new IOException("No such file");
            ParcelFileDescriptor fd = app.getContentResolver().openFileDescriptor(Uri.parse("content://" + PKG + ".works/" + name), "r");
            if (fd == null) throw new IOException("No such file");
            InputStream in = new ParcelFileDescriptor.AutoCloseInputStream(fd);
            if (n == null) return answer(200, "OK", "application/octet-stream", in);
            try (FileInputStream part = (FileInputStream) in) {
                return answer(200, "OK", "application/octet-stream", new ByteArrayInputStream(part(part, Long.parseLong(asked.getQueryParameter("o")), Integer.parseInt(n))));
            }
        } catch (Exception e) { // an older Hermeneus, or nothing downloaded in it
            return answer(404, "Not Found", "text/plain", new ByteArrayInputStream(new byte[0]));
        }
    }

    static byte[] part(FileInputStream in, long from, int length) throws IOException {
        if (from < 0 || length < 0 || from + length > in.getChannel().size()) throw new IOException("Beyond the end");
        in.getChannel().position(from);
        byte[] b = new byte[length];
        for (int at = 0, k; at < length; at += k) if ((k = in.read(b, at, length - at)) < 0) throw new IOException("Too short");
        return b;
    }

    private synchronized InputStream open(String file) throws IOException {
        if (herm == null) {
            if (!installed(app)) throw new IOException("No Hermeneus");
            try {
                herm = app.createPackageContext(PKG, 0);
            } catch (PackageManager.NameNotFoundException e) {
                throw new IOException(e);
            }
        }
        return herm.getAssets().open("public/" + file);
    }

    private static WebResourceResponse answer(int status, String reason, String type, InputStream body) {
        return new WebResourceResponse(type, type.startsWith("text/") || type.endsWith("json") ? "utf-8" : null, status, reason, HEADERS, body);
    }

    /** The file of Hermeneus that an address asks for; null: not Hermeneus's */
    private static String fileOf(Uri url, String host) {
        return host.equals(url.getHost()) ? fileOf(url.getPath()) : null;
    }

    static String fileOf(String path) {
        if (path == null || !path.startsWith(PATH) || path.contains("..")) return null;
        String file = path.substring(PATH.length());
        return file.isEmpty() ? "index.html" : file;
    }

    static String type(String file) {
        switch (file.substring(file.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "txt": return "text/plain";
            case "json": return "application/json";
            case "svg": return "image/svg+xml";
            case "png": return "image/png";
            case "woff2": return "font/woff2";
            case "wasm": return "application/wasm";
            default: return "application/octet-stream";
        }
    }

    @SuppressWarnings("deprecation") // Android 8 has only the older way
    static boolean installed(Context c) {
        try {
            PackageManager pm = c.getPackageManager();
            if (Build.VERSION.SDK_INT >= 28) return pm.hasSigningCertificate(PKG, bytes(KEY), PackageManager.CERT_INPUT_SHA256);
            PackageInfo p = pm.getPackageInfo(PKG, PackageManager.GET_SIGNATURES);
            for (Signature s : p.signatures) if (MessageDigest.isEqual(bytes(KEY), MessageDigest.getInstance("SHA-256").digest(s.toByteArray()))) return true;
            return false;
        } catch (Exception e) {
            return false;
        }
    }

    static byte[] bytes(String hex) {
        byte[] b = new byte[hex.length() / 2];
        for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(hex.substring(2 * i, 2 * i + 2), 16);
        return b;
    }
}
