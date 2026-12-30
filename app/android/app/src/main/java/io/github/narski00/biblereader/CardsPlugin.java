package io.github.narski00.biblereader;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Cards into AnkiDroid through its content provider, as Hermeneus does it (its AnkiDroidPlugin.java), one at a time, and they can be corrected and removed.
 * Where the collection has Hermeneus's note type "Reading mining", the card takes it and Hermeneus's deck. Otherwise it takes our own note type "Raamattu", made with the first card.
 *
 * JS: Cards.apps() -> { herm, anki }: which of the two are installed
 *     Cards.add({ deck, ownDeck, tags: [], fields: { Lemma, Gloss, Definition, Sentence, Source } }) -> { id }; the same word with the same sentence is not added twice
 *     Cards.update({ id, fields: only those to change }), Cards.remove({ id })
 *     errors (code): PERMISSION, SYNC (Hermeneus's note type has not come from the PC yet), GONE (no such note any more), ANKI
 */
@CapacitorPlugin(name = "Cards", permissions = { @Permission(strings = { CardsPlugin.PERM }, alias = "anki") })
public class CardsPlugin extends Plugin {

    static final String PERM = "com.ichi2.anki.permission.READ_WRITE_DATABASE";
    private static final String PKG = "com.ichi2.anki", AUTHORITY = "com.ichi2.anki.flashcards", SEP = "\u001f";
    private static final Uri BASE = Uri.parse("content://" + AUTHORITY), NOTES = Uri.withAppendedPath(BASE, "notes"), NOTES_V2 = Uri.withAppendedPath(BASE, "notes_v2"),
        MODELS = Uri.withAppendedPath(BASE, "models"), DECKS = Uri.withAppendedPath(BASE, "decks");
    private static final String THEIRS = "Reading mining", OURS = "Raamattu";
    private static final String[] FIELDS = { "Lemma", "Gloss", "Definition", "Sentence", "Source" };

    private final ExecutorService worker = Executors.newSingleThreadExecutor(); // one after the other: two cards at once would make the note type twice

    private static class Fail extends Exception {
        final String code;

        Fail(String code, String message) {
            super(message);
            this.code = code;
        }
    }

    private static class Model {
        final long id;
        final String name;
        final String[] fields;

        Model(long id, String name, String[] fields) {
            this.id = id;
            this.name = name;
            this.fields = fields;
        }
    }

    static boolean hasAnki(Context c) {
        PackageManager pm = c.getPackageManager();
        try {
            pm.getPackageInfo(PKG, 0);
            return true;
        } catch (PackageManager.NameNotFoundException e) {
            return pm.resolveContentProvider(AUTHORITY, 0) != null;
        }
    }

    @PluginMethod
    public void apps(PluginCall call) {
        call.resolve(new JSObject().put("herm", HermeneusClient.installed(getContext())).put("anki", hasAnki(getContext())));
    }

    @PluginMethod
    public void add(PluginCall call) {
        allowed(call);
    }

    @PluginMethod
    public void update(PluginCall call) {
        allowed(call);
    }

    @PluginMethod
    public void remove(PluginCall call) {
        allowed(call);
    }

    private void allowed(PluginCall call) {
        if (getPermissionState("anki") == PermissionState.GRANTED) run(call);
        else requestPermissionForAlias("anki", call, "asked");
    }

    @PermissionCallback
    private void asked(PluginCall call) {
        if (getPermissionState("anki") == PermissionState.GRANTED) run(call);
        else call.reject("No permission to add cards to AnkiDroid", "PERMISSION");
    }

    private void run(PluginCall call) {
        worker.execute(() -> {
            try {
                ContentResolver cr = getContext().getContentResolver();
                JSObject r = new JSObject();
                switch (call.getMethodName()) {
                    case "add": r.put("id", String.valueOf(addNote(cr, call))); break;
                    case "update": change(cr, note(call), call.getObject("fields", new JSObject())); break;
                    default: cr.delete(note(call), null, null); // one that is gone already: nothing to do
                }
                call.resolve(r);
            } catch (Fail e) {
                call.reject(e.getMessage(), e.code);
            } catch (SecurityException e) {
                call.reject("AnkiDroid refused: " + e.getMessage(), "PERMISSION");
            } catch (Exception e) {
                call.reject("AnkiDroid: " + e.getMessage(), "ANKI");
            }
        });
    }

    private static Uri note(PluginCall call) {
        return Uri.withAppendedPath(NOTES, String.valueOf(Long.parseLong(call.getString("id", ""))));
    }

    private long addNote(ContentResolver cr, PluginCall call) throws Exception {
        JSONObject f = call.getObject("fields", new JSObject());
        Model m = model(cr, THEIRS);
        boolean theirs = m != null;
        if (m == null) m = model(cr, OURS);
        if (m == null) {
            // with Hermeneus the note type comes from Anki on the PC: a new one here would only make the first sync harder
            if (HermeneusClient.installed(getContext())) throw new Fail("SYNC", "AnkiDroid has no note type \"" + THEIRS + "\" yet");
            m = makeModel(cr);
        }
        String[] vals = new String[m.fields.length];
        for (int k = 0; k < vals.length; k++) vals[k] = valueFor(f, m.fields[k]);
        long same = sameNote(cr, m.id, vals[0], valueFor(f, "Sentence"));
        if (same >= 0) return same;
        long deck = deck(cr, call.getString(theirs ? "deck" : "ownDeck", OURS));
        ContentValues v = new ContentValues();
        v.put("mid", m.id);
        v.put("flds", String.join(SEP, vals));
        v.put("tags", joinTags(call.getArray("tags")));
        Uri made = cr.insert(NOTES, v);
        if (made == null) throw new Fail("ANKI", "AnkiDroid did not add the note");
        if (deck >= 0) moveCards(cr, made, deck);
        return Long.parseLong(made.getLastPathSegment());
    }

    // only the fields given; what the reader has written into the others in Anki stays
    private void change(ContentResolver cr, Uri note, JSONObject f) throws Exception {
        long mid;
        String[] vals;
        try (Cursor c = cr.query(note, new String[] { "mid", "flds" }, null, null, null)) {
            if (c == null || !c.moveToFirst()) throw new Fail("GONE", "The note is no longer in AnkiDroid");
            mid = c.getLong(0);
            vals = c.getString(1).split(SEP, -1);
        }
        for (Model m : models(cr)) if (m.id == mid) for (int k = 0; k < vals.length && k < m.fields.length; k++) if (findKey(f, m.fields[k]) != null) vals[k] = valueFor(f, m.fields[k]);
        ContentValues v = new ContentValues();
        v.put("flds", String.join(SEP, vals));
        cr.update(note, v, null, null);
    }

    private static List<Model> models(ContentResolver cr) throws Fail {
        List<Model> all = new ArrayList<>();
        try (Cursor c = cr.query(MODELS, new String[] { "_id", "name", "field_names" }, null, null, null)) {
            if (c == null) throw new Fail("ANKI", "AnkiDroid did not answer");
            while (c.moveToNext()) all.add(new Model(c.getLong(0), c.getString(1), c.getString(2).split(SEP, -1)));
        }
        return all;
    }

    // a note type of that name with our fields
    private static Model model(ContentResolver cr, String name) throws Fail {
        for (Model m : models(cr)) if (name.equalsIgnoreCase(m.name) && indexOf(m.fields, "Lemma") >= 0 && indexOf(m.fields, "Gloss") >= 0) return m;
        return null;
    }

    private static Model makeModel(ContentResolver cr) throws Fail {
        ContentValues v = new ContentValues();
        v.put("name", OURS);
        v.put("field_names", String.join(SEP, FIELDS));
        v.put("num_cards", 1);
        v.put("css", ".card{font-family:serif;font-size:20px;line-height:1.5;text-align:center}.w{font-size:34px}.s{margin:14px 0}.d{text-align:left;font-size:16px}.m{opacity:.6;font-size:15px}");
        Uri made = cr.insert(MODELS, v);
        if (made == null) throw new Fail("ANKI", "AnkiDroid did not make the note type");
        ContentValues t = new ContentValues();
        String front = "<div class=\"w\" dir=\"auto\">{{Lemma}}</div><div class=\"s\" dir=\"auto\">{{Sentence}}</div>";
        t.put("question_format", front);
        t.put("answer_format", front + "<hr id=answer><div class=\"g\">{{Gloss}}</div><div class=\"m\">{{Source}}</div><div class=\"d\">{{Definition}}</div>");
        cr.update(Uri.withAppendedPath(Uri.withAppendedPath(made, "templates"), "0"), t, null, null);
        return new Model(Long.parseLong(made.getLastPathSegment()), OURS, FIELDS);
    }

    private static long deck(ContentResolver cr, String name) {
        try (Cursor c = cr.query(DECKS, new String[] { "deck_id", "deck_name" }, null, null, null)) {
            if (c != null) while (c.moveToNext()) if (name.equals(c.getString(1))) return c.getLong(0);
        }
        ContentValues v = new ContentValues();
        v.put("deck_name", name);
        Uri made = cr.insert(DECKS, v);
        return made == null ? -1 : Long.parseLong(made.getLastPathSegment());
    }

    // the cards of a new note go to the deck (the provider puts them into the note type's last one)
    private static void moveCards(ContentResolver cr, Uri note, long deck) {
        Uri cards = Uri.withAppendedPath(note, "cards");
        List<String> ords = new ArrayList<>();
        try (Cursor c = cr.query(cards, null, null, null, null)) {
            if (c == null) return;
            int at = c.getColumnIndex("ord");
            while (c.moveToNext()) ords.add(c.getString(at));
        }
        for (String ord : ords) {
            ContentValues v = new ContentValues();
            v.put("deck_id", deck);
            cr.update(Uri.withAppendedPath(cards, ord), v, null, null);
        }
    }

    // Anki finds duplicates by a checksum of the first field; -1: no such note
    private static long sameNote(ContentResolver cr, long mid, String first, String sentence) {
        try (Cursor c = cr.query(NOTES_V2, new String[] { "_id", "flds" }, String.format(Locale.US, "csum=%d and mid=%d", fieldChecksum(first), mid), null, null)) {
            if (c != null) while (c.moveToNext()) for (String x : c.getString(1).split(SEP, -1)) if (x.equals(sentence)) return c.getLong(0);
        } catch (Exception e) {
            // an AnkiDroid without this query: add the note
        }
        return -1;
    }

    // a field of the note type gets the value sent under its name (case does not matter); others stay empty
    static String valueFor(JSONObject f, String name) {
        String k = findKey(f, name);
        return k == null ? "" : f.optString(k, "");
    }

    static String findKey(JSONObject f, String name) {
        for (Iterator<String> it = f.keys(); it.hasNext(); ) {
            String k = it.next();
            if (k.trim().equalsIgnoreCase(name.trim())) return k;
        }
        return null;
    }

    static int indexOf(String[] a, String s) {
        for (int i = 0; i < a.length; i++) if (a[i].trim().equalsIgnoreCase(s)) return i;
        return -1;
    }

    static String joinTags(JSONArray tags) {
        List<String> out = new ArrayList<>();
        for (int i = 0; tags != null && i < tags.length(); i++) {
            String t = tags.optString(i, "").trim().replace(' ', '_');
            if (!t.isEmpty()) out.add(t);
        }
        return String.join(" ", out);
    }

    static long fieldChecksum(String html) throws Exception {
        String s = html.replaceAll("(?s)<!--.*?-->", "").replaceAll("(?si)<(style|script).*?</\\1>", "").replaceAll("<[^>]*>", "")
            .replace("&nbsp;", " ").replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&#39;", "'").replace("&amp;", "&").trim();
        byte[] d = MessageDigest.getInstance("SHA1").digest(s.getBytes(StandardCharsets.UTF_8));
        return ((d[0] & 0xffL) << 24) | ((d[1] & 0xffL) << 16) | ((d[2] & 0xffL) << 8) | (d[3] & 0xffL);
    }
}
