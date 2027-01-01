package io.github.narski00.biblereader;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.content.res.Configuration;
import android.graphics.Rect;
import android.graphics.RectF;
import android.net.Uri;
import android.os.Build;
import android.view.DisplayCutout;
import android.view.View;
import android.view.WindowInsets;
import androidx.appcompat.app.AppCompatDelegate;
import androidx.core.content.ContextCompat;
import androidx.core.content.FileProvider;
import androidx.core.graphics.ColorUtils;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsAnimationCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/** Downloads Bible modules from CrossWire, and commentaries from our own GitHub releases, and keeps them as they came, as zip files in the app's own folder. */
@CapacitorPlugin(name = "Modules")
public class ModulesPlugin extends Plugin {

    private static final String SOURCE = "https://www.crosswire.org/ftpmirror/pub/sword/";
    private static final String OURS = "https://github.com/narski00/bible-commentaries/releases/download/files/";
    private static final String EBIBLE = "https://ebible.org/sword/zip/";
    private static final String CALENDAR = "https://www.luterilainen.net/kirkkovuosi-kalenteri/lista/?ical=1"; // the Sunday readings, this one address only
    private static final String RELEASES = "https://api.github.com/repos/narski00/pyha-sana/releases?per_page=10";
    private static final String RELEASED = "https://github.com/narski00/pyha-sana/releases/download/"; // newer versions of the app
    private static final long LIMIT = 200_000_000L;
    private final ExecutorService worker = Executors.newFixedThreadPool(2);

    private File file(String name) throws IOException {
        if (name == null || !name.matches("[A-Za-z0-9_+-]{1,80}")) throw new IOException("Bad name");
        File dir = new File(getContext().getFilesDir(), "modules");
        if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("No folder");
        return new File(dir, name + ".zip");
    }

    @PluginMethod
    public void list(PluginCall call) {
        JSArray names = new JSArray();
        String[] all = new File(getContext().getFilesDir(), "modules").list();
        if (all != null) for (String n : all) if (n.endsWith(".zip")) names.put(n.substring(0, n.length() - 4));
        call.resolve(new JSObject().put("names", names));
    }

    @PluginMethod
    public void path(PluginCall call) {
        try {
            File f = file(call.getString("name"));
            if (!f.isFile()) throw new IOException("Not downloaded");
            call.resolve(new JSObject().put("path", f.getAbsolutePath()));
        } catch (IOException e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void remove(PluginCall call) {
        try {
            File f = file(call.getString("name"));
            if (f.exists() && !f.delete()) throw new IOException("Could not remove");
            call.resolve();
        } catch (IOException e) {
            call.reject(e.getMessage());
        }
    }

    @PluginMethod
    public void download(PluginCall call) {
        worker.execute(() -> {
            try {
                String url = call.getString("url", "");
                if (!(url.startsWith(SOURCE) || url.startsWith(OURS) || url.startsWith(EBIBLE) || url.equals(CALENDAR) || url.equals(RELEASES)) || url.contains("..")) throw new IOException("Only from CrossWire or our own list");
                call.resolve(new JSObject().put("size", fetch(url, file(call.getString("name")))));
            } catch (Exception e) {
                call.reject(e.getMessage() == null ? e.toString() : e.getMessage());
            }
        });
    }

    /** A newer version of the app, fetched and handed to Android's installer, which asks the reader and checks the signing key. */
    @PluginMethod
    public void update(PluginCall call) {
        worker.execute(() -> {
            try {
                String url = call.getString("url", "");
                if (!url.startsWith(RELEASED) || !url.endsWith(".apk") || url.contains("..")) throw new IOException("Only our own releases");
                File apk = new File(getContext().getCacheDir(), "update.apk");
                fetch(url, apk);
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", apk);
                getActivity().startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(uri, "application/vnd.android.package-archive").addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION));
                call.resolve();
            } catch (Exception e) {
                call.reject(e.getMessage() == null ? e.toString() : e.getMessage());
            }
        });
    }

    /** The whole file or nothing: written beside it first. */
    private long fetch(String url, File to) throws IOException {
        File part = new File(to.getPath() + ".part");
        HttpURLConnection c = null;
        boolean done = false;
        try {
            c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            if (c.getResponseCode() != 200) throw new IOException("HTTP " + c.getResponseCode());
            long expected = c.getContentLengthLong(), got = 0;
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(part)) {
                byte[] buffer = new byte[65536];
                for (int n; (n = in.read(buffer)) > 0; ) {
                    if ((got += n) > LIMIT) throw new IOException("Too large");
                    out.write(buffer, 0, n);
                }
            }
            if (expected >= 0 && got != expected) throw new IOException("Broken off");
            if (!part.renameTo(to)) throw new IOException("Could not save");
            done = true;
            return got;
        } finally {
            if (!done) part.delete();
            if (c != null) c.disconnect();
        }
    }

    /** Text to the clipboard. */
    @PluginMethod
    public void copy(PluginCall call) {
        ClipboardManager board = (ClipboardManager) getContext().getSystemService(Context.CLIPBOARD_SERVICE);
        board.setPrimaryClip(ClipData.newPlainText("", call.getString("text", "")));
        call.resolve();
    }

    /** Text to another app: the phone's own list of them. */
    @PluginMethod
    public void share(PluginCall call) {
        Intent send = new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, call.getString("text", ""));
        getActivity().startActivity(Intent.createChooser(send, null));
        call.resolve();
    }

    /** A text file to another app: a reading plan, or search results as a table. */
    @PluginMethod
    public void shareFile(PluginCall call) {
        try {
            String name = call.getString("name", "");
            if (!name.matches("[\\p{L}\\p{M}\\p{Nd}_ -]{1,60}\\.(json|csv)")) throw new IOException("Bad name");
            File dir = new File(getContext().getCacheDir(), "shared");
            if (!dir.isDirectory() && !dir.mkdirs()) throw new IOException("No folder");
            File file = new File(dir, name);
            try (FileOutputStream out = new FileOutputStream(file)) {
                out.write(call.getString("text", "").getBytes(StandardCharsets.UTF_8));
            }
            Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
            Intent send = new Intent(Intent.ACTION_SEND).setType(name.endsWith(".csv") ? "text/csv" : "application/json").putExtra(Intent.EXTRA_STREAM, uri).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            send.setClipData(ClipData.newRawUri(null, uri));
            getActivity().startActivity(Intent.createChooser(send, null));
            call.resolve();
        } catch (IOException | IllegalArgumentException e) {
            call.reject(e.getMessage());
        }
    }

    /** A file opened with the app, or shared to it: its text goes to the page, which looks at whether it is a plan. Kept until the page listens. */
    private void received(Intent intent) {
        if (intent == null || (intent.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        String action = intent.getAction();
        Uri uri = Intent.ACTION_VIEW.equals(action) ? intent.getData() : Intent.ACTION_SEND.equals(action) ? (Uri) intent.getParcelableExtra(Intent.EXTRA_STREAM) : null;
        if (uri == null || !"content".equals(uri.getScheme())) return;
        worker.execute(() -> {
            String text = "";
            try (InputStream in = getContext().getContentResolver().openInputStream(uri)) {
                ByteArrayOutputStream out = new ByteArrayOutputStream();
                byte[] part = new byte[8192];
                for (int n; in != null && (n = in.read(part)) > 0 && out.size() < 200_000; ) out.write(part, 0, n);
                text = out.toString("UTF-8");
            } catch (IOException | SecurityException e) {
                // cannot be read: the page says that it is no plan
            }
            notifyListeners("file", new JSObject().put("text", text), true);
        });
    }

    @Override
    protected void handleOnNewIntent(Intent intent) {
        super.handleOnNewIntent(intent);
        received(intent);
    }

    /** Light, dark or as the phone: for the first picture at the next start. And the colour of the page's top bar, which the system's bars take. */
    @PluginMethod
    public void theme(PluginCall call) {
        getContext().getSharedPreferences("look", Context.MODE_PRIVATE).edit().putString("theme", call.getString("theme", "auto")).putInt("bar", 0xFF000000 | call.getInt("bar", 0)).apply();
        int mode = nightMode(call.getString("theme", "auto"));
        getActivity().runOnUiThread(() -> {
            AppCompatDelegate.setDefaultNightMode(mode);
            paintBars();
        });
        call.resolve();
    }

    /**
     * The status and navigation bars are see-through: what shows is the window behind them. Posted twice, so that it comes after
     * Capacitor's SystemBars, which paints the window in the page colour when it starts and when light changes to dark, and shows both bars when it starts.
     * The status bar is hidden: a swipe down from the top edge brings it for a moment, over the page. Room for the camera is still kept (layOut).
     */
    private void paintBars() {
        View decor = getActivity().getWindow().getDecorView();
        decor.post(() -> decor.post(() -> {
            // The colour as the page has it: Android's own idea of light and dark can differ from the page's (a light app on a dark phone had black bars).
            int bar = getContext().getSharedPreferences("look", Context.MODE_PRIVATE).getInt("bar", ContextCompat.getColor(getActivity(), R.color.bar));
            decor.setBackgroundColor(bar);
            WindowInsetsControllerCompat icons = WindowCompat.getInsetsController(getActivity().getWindow(), decor);
            icons.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            icons.hide(WindowInsetsCompat.Type.statusBars());
            boolean light = ColorUtils.calculateLuminance(bar) > 0.5; // dark icons on a light bar
            icons.setAppearanceLightStatusBars(light);
            icons.setAppearanceLightNavigationBars(light);
            if (Build.VERSION.SDK_INT >= 29) getActivity().getWindow().setNavigationBarContrastEnforced(false); // else a veil lies over the three buttons
        }));
    }

    /**
     * Where the page may lie, instead of Capacitor's SystemBars: it leaves out the whole of the phone's gesture line, and of the strip beside the camera.
     * Where the phone tells the camera's shape, the page gets that strip too and is told where the hole is ("camera"; camera() in app.js), upright and turned.
     * With gestures the line lies over the page (it lets taps through) and the page is told how high it is; the three buttons still get room of their own.
     */
    private void layOut() {
        View decor = getActivity().getWindow().getDecorView();
        float density = getContext().getResources().getDisplayMetrics().density;
        ViewCompat.setOnApplyWindowInsetsListener(decor, (v, insets) -> {
            Insets bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            boolean line = Build.VERSION.SDK_INT >= 29 && insets.getInsets(WindowInsetsCompat.Type.tappableElement()).bottom == 0;
            JSObject hole = camera(insets, density);
            String side = hole.getString("side", "");
            v.setPadding("left".equals(side) ? 0 : bars.left, "top".equals(side) ? 0 : bars.top, "right".equals(side) ? 0 : bars.right, line ? 0 : bars.bottom);
            if (!hole.toString().equals(this.hole)) {
                this.hole = hole.toString();
                notifyListeners("camera", hole, true);
            }
            int foot = line ? Math.round(bars.bottom / density) : 0;
            if (foot != this.foot) notifyListeners("foot", new JSObject().put("px", this.foot = foot), true);
            // the page itself gets none of them, nor the keyboard's, which lies over it (see SystemBars, withoutOverlayingKeyboard)
            return new WindowInsetsCompat.Builder(insets)
                .setInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout(), Insets.NONE)
                .setInsets(WindowInsetsCompat.Type.ime(), Insets.NONE).setVisible(WindowInsetsCompat.Type.ime(), false).build();
        });
        ViewCompat.requestApplyInsets(decor);
    }

    private int foot = -1;
    private String hole = "";

    /**
     * The camera's hole, in the page's own measure. side: the one edge it is at (top, left, right); px: how far it reaches from there; from: where it begins along that edge; rest: the room after it.
     * side is empty, and the page keeps clear of the whole strip, when the phone does not tell the shape (before Android 12), when there are holes at several edges, and when the phone's buttons are at the same edge.
     */
    private JSObject camera(WindowInsetsCompat insets, float density) {
        JSObject none = new JSObject().put("side", "");
        WindowInsets w = insets.toWindowInsets();
        DisplayCutout hole = Build.VERSION.SDK_INT < 31 || w == null ? null : w.getDisplayCutout();
        if (hole == null || hole.getCutoutPath() == null || getActivity().isInMultiWindowMode()) return none; // on half a screen the status bar cannot be hidden, and lies there
        Insets cut = insets.getInsets(WindowInsetsCompat.Type.displayCutout()), bars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
        boolean top = cut.top > 0, left = cut.left > 0, right = cut.right > 0;
        if (cut.bottom > 0 || (top ? 1 : 0) + (left ? 1 : 0) + (right ? 1 : 0) != 1) return none;
        if (top ? bars.top > cut.top : left ? bars.left > 0 : bars.right > 0) return none;
        RectF r = new RectF();
        hole.getCutoutPath().computeBounds(r, true);
        Rect window = getActivity().getWindowManager().getCurrentWindowMetrics().getBounds();
        float reach = top ? r.bottom : left ? r.right : window.width() - r.left, from = top ? r.left : r.top, rest = top ? window.width() - r.right : window.height() - r.bottom;
        if (r.isEmpty() || reach <= 0 || reach > 2 * Math.max(cut.top, Math.max(cut.left, cut.right))) return none;
        return new JSObject().put("side", top ? "top" : left ? "left" : "right").put("px", Math.round(reach / density)).put("from", Math.round(from / density)).put("rest", Math.round(rest / density));
    }

    @Override
    protected void handleOnConfigurationChanged(Configuration config) {
        super.handleOnConfigurationChanged(config);
        paintBars();
    }

    static int nightMode(Context c) {
        return nightMode(c.getSharedPreferences("look", Context.MODE_PRIVATE).getString("theme", "auto"));
    }

    private static int nightMode(String theme) {
        return "dark".equals(theme) ? AppCompatDelegate.MODE_NIGHT_YES : "light".equals(theme) ? AppCompatDelegate.MODE_NIGHT_NO : AppCompatDelegate.MODE_NIGHT_FOLLOW_SYSTEM;
    }

    /** Tells the page when the keyboard starts to rise and when it is up, for the measurements. */
    @Override
    public void load() {
        paintBars();
        layOut();
        received(getActivity().getIntent());
        ViewCompat.setWindowInsetsAnimationCallback(getBridge().getWebView(), new WindowInsetsAnimationCompat.Callback(WindowInsetsAnimationCompat.Callback.DISPATCH_MODE_STOP) {
            private void tell(WindowInsetsAnimationCompat a, boolean up) {
                if ((a.getTypeMask() & WindowInsetsCompat.Type.ime()) != 0) notifyListeners("keyboard", new JSObject().put("up", up).put("at", System.currentTimeMillis()));
            }

            @Override
            public WindowInsetsAnimationCompat.BoundsCompat onStart(WindowInsetsAnimationCompat a, WindowInsetsAnimationCompat.BoundsCompat b) {
                tell(a, false);
                return b;
            }

            @Override
            public WindowInsetsCompat onProgress(WindowInsetsCompat insets, List<WindowInsetsAnimationCompat> running) {
                return insets;
            }

            @Override
            public void onEnd(WindowInsetsAnimationCompat a) {
                tell(a, true);
            }
        });
    }
}
