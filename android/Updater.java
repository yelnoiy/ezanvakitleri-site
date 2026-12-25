package com.aura.prayer;

import android.app.Activity;
import android.app.ActivityManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInstaller;
import android.net.ConnectivityManager;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.view.View;
import android.view.ViewGroup;
import android.webkit.WebView;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.ref.WeakReference;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.List;
import java.util.Locale;
import org.json.JSONObject;

/*
 * Otomatik güncelleme. Uygulama açılınca sitedeki surum.json'a bakar, yeni APK'yı indirir,
 * özetini (sha256) doğrular. Android 12+ ve izin verilmişse uygulama arka plana geçince
 * sormadan kurar; yoksa kullanıcı "Güncelle"ye basınca Android'in onay penceresi açılır.
 * İmzayı Android ayrıca denetler: başka anahtarla imzalı dosya kurulamaz.
 *
 * MainActivity bağlantıları: onResume -> resumed(this), onStop -> stopped(this),
 * Bridge.updateState/checkUpdate/installUpdate.
 */
public final class Updater extends BroadcastReceiver {
    private static final String TAG = "Updater";
    private static final String[] BASES = {
        "https://yelnoiy.github.io/ezanvakitleri-site/",
        "https://ezanvakitleri-site.vercel.app/"
    };
    private static final long EVERY_MS = 6 * 3600000L;
    private static final long MAX_APK = 80L * 1024 * 1024;
    private static final Handler MAIN = new Handler(Looper.getMainLooper());

    /* bos | bakiliyor | guncel | var | iniyor | hazir | kuruluyor | hata */
    private static volatile String state = "bos";
    private static volatile String version = "";
    private static volatile boolean running;
    private static volatile boolean installWhenReady;
    private static volatile boolean waitingPermission;
    private static volatile boolean visible;
    private static WeakReference<Activity> screen = new WeakReference<Activity>(null);

    /* ---------- MainActivity ---------- */

    static void resumed(Activity a) {
        visible = true;
        AdhanService.opened(a, a.getIntent());
        screen = new WeakReference<Activity>(a);
        if (waitingPermission) {
            waitingPermission = false;
            if (allowed(a)) { install(a, true); return; }
        }
        if ("kuruluyor".equals(state)) set("hazir"); /* onay penceresinden dönüldü */
        check(a, false);
    }

    static void stopped(final Activity a) {
        visible = false;
        final Context c = a.getApplicationContext();
        if (Build.VERSION.SDK_INT < 31) return;
        MAIN.postDelayed(new Runnable() {
            @Override public void run() {
                if (!visible && "hazir".equals(state) && allowed(c) && idle(c)) install(c, false);
            }
        }, 5000);
    }

    static String stateJson() {
        try { return new JSONObject().put("durum", state).put("surum", version).toString(); }
        catch (Exception e) { return "{}"; }
    }

    static void userInstall(Activity a) {
        if ("hazir".equals(state)) install(a, true);
        else { installWhenReady = true; start(a, true, true); }
    }

    static void check(Activity a, boolean manual) {
        start(a, manual, false);
    }

    /* ---------- Denetle ve indir ---------- */

    private static void start(Context ctx, final boolean manual, final boolean anyNetwork) {
        final Context c = ctx.getApplicationContext();
        synchronized (Updater.class) {
            if (running) return;
            SharedPreferences p = prefs(c);
            boolean pending = p.getInt("kod", 0) > ownCode(c);
            if (!manual && !pending && Math.abs(System.currentTimeMillis() - p.getLong("bakildi", 0)) < EVERY_MS) return;
            if (!manual && "hazir".equals(state)) return;
            running = true;
        }
        new Thread(new Runnable() {
            @Override public void run() {
                try { work(c, manual, anyNetwork); }
                catch (Throwable t) {
                    Log.w(TAG, "check failed: " + t);
                    installWhenReady = false;
                    set(manual ? "hata" : "bos");
                } finally { running = false; }
                if (installWhenReady && "hazir".equals(state)) {
                    installWhenReady = false;
                    MAIN.post(new Runnable() { @Override public void run() { install(c, true); } });
                }
            }
        }, "guncelleme").start();
    }

    private static void work(Context c, boolean manual, boolean anyNetwork) throws Exception {
        if (manual) set("bakiliyor");
        Exception last = null;
        for (String base : BASES) {
            try {
                JSONObject j = new JSONObject(text(base + "surum.json"));
                int code = j.getInt("kod");
                String name = j.getString("apk"), sha = j.getString("sha256").toLowerCase(Locale.US);
                if (!name.matches("[A-Za-z0-9._-]+\\.apk") || sha.length() != 64) throw new Exception("bad surum.json");
                prefs(c).edit().putLong("bakildi", System.currentTimeMillis()).putInt("kod", code).putString("sha", sha).apply();
                version = j.getString("ad");
                File f = file(c);
                if (code <= ownCode(c)) { f.delete(); installWhenReady = false; set("guncel"); return; }
                if (f.exists() && sha.equals(sha256(f))) { set("hazir"); return; }
                f.delete();
                ConnectivityManager cm = (ConnectivityManager) c.getSystemService(Context.CONNECTIVITY_SERVICE);
                if (!anyNetwork && (cm == null || cm.isActiveNetworkMetered())) { set("var"); return; }
                set("iniyor");
                download(base + name, f);
                if (!sha.equals(sha256(f))) { f.delete(); throw new Exception("sha256 mismatch"); }
                set("hazir");
                return;
            } catch (Exception e) { Log.w(TAG, base + " " + e); last = e; }
        }
        throw last;
    }

    private static HttpURLConnection open(String url) throws Exception {
        HttpURLConnection h = (HttpURLConnection) new URL(url).openConnection();
        h.setConnectTimeout(15000);
        h.setReadTimeout(30000);
        h.setUseCaches(false);
        if (h.getResponseCode() != 200) { h.disconnect(); throw new Exception("HTTP " + h.getResponseCode()); }
        return h;
    }

    private static String text(String url) throws Exception {
        HttpURLConnection h = open(url);
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            copy(h.getInputStream(), o, 65536);
            return o.toString("UTF-8");
        } finally { h.disconnect(); }
    }

    private static void download(String url, File f) throws Exception {
        HttpURLConnection h = open(url);
        try (OutputStream o = new FileOutputStream(f)) { copy(h.getInputStream(), o, MAX_APK); }
        finally { h.disconnect(); }
    }

    private static void copy(InputStream in, OutputStream out, long max) throws Exception {
        byte[] b = new byte[65536];
        long total = 0;
        for (int n; (n = in.read(b)) > 0; ) {
            if ((total += n) > max) throw new Exception("too large");
            out.write(b, 0, n);
        }
    }

    private static String sha256(File f) throws Exception {
        MessageDigest d = MessageDigest.getInstance("SHA-256");
        try (InputStream in = new FileInputStream(f)) {
            byte[] b = new byte[65536];
            for (int n; (n = in.read(b)) > 0; ) d.update(b, 0, n);
        }
        StringBuilder s = new StringBuilder();
        for (byte x : d.digest()) s.append(String.format(Locale.US, "%02x", x & 255));
        return s.toString();
    }

    /* ---------- Kur ---------- */

    private static boolean allowed(Context c) {
        return Build.VERSION.SDK_INT < 26 || c.getPackageManager().canRequestPackageInstalls();
    }

    /* Dosya seçici ya da ayar ekranı açıkken, ezan okunurken kurma: kurulum uygulamayı kapatır. */
    private static boolean idle(Context c) {
        ActivityManager am = (ActivityManager) c.getSystemService(Context.ACTIVITY_SERVICE);
        if (am == null) return false;
        for (ActivityManager.RunningServiceInfo s : am.getRunningServices(100))
            if (AdhanService.class.getName().equals(s.service.getClassName())) return false;
        List<ActivityManager.AppTask> tasks = am.getAppTasks();
        for (ActivityManager.AppTask t : tasks) {
            ActivityManager.RecentTaskInfo i = t.getTaskInfo();
            if (i != null && i.topActivity != null && !c.getPackageName().equals(i.topActivity.getPackageName())) return false;
        }
        return true;
    }

    private static void install(final Context ctx, final boolean asked) {
        if (!allowed(ctx)) {
            Activity a = screen.get();
            if (!asked || a == null) return;
            try {
                waitingPermission = true;
                a.startActivity(new Intent("android.settings.MANAGE_UNKNOWN_APP_SOURCES", Uri.parse("package:" + a.getPackageName())));
            } catch (Exception e) { waitingPermission = false; set("hata"); }
            return;
        }
        final Context c = ctx.getApplicationContext();
        set("kuruluyor");
        new Thread(new Runnable() {
            @Override public void run() {
                PackageInstaller.Session s = null;
                try {
                    File f = file(c);
                    if (!f.exists() || !prefs(c).getString("sha", "").equals(sha256(f))) { f.delete(); throw new Exception("apk missing"); }
                    PackageInstaller pi = c.getPackageManager().getPackageInstaller();
                    PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
                    sp.setAppPackageName(c.getPackageName());
                    sp.setSize(f.length());
                    if (Build.VERSION.SDK_INT >= 31) sp.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
                    int id = pi.createSession(sp);
                    s = pi.openSession(id);
                    try (InputStream in = new FileInputStream(f); OutputStream o = s.openWrite("apk", 0, f.length())) {
                        copy(in, o, MAX_APK);
                        s.fsync(o);
                    }
                    Intent i = new Intent(c, Updater.class).putExtra("asked", asked);
                    int flags = PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                    if (!asked && visible) throw new Exception("user came back");
                    s.commit(PendingIntent.getBroadcast(c, id, i, flags).getIntentSender());
                } catch (Throwable t) {
                    Log.w(TAG, "install failed: " + t);
                    if (s != null) try { s.abandon(); } catch (Throwable ignored) { }
                    set(file(c).exists() ? (asked ? "hata" : "hazir") : "hata");
                } finally { if (s != null) s.close(); }
            }
        }, "kurulum").start();
    }

    /* Kurulum sonucu */
    @Override public void onReceive(Context c, Intent i) {
        int status = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
        Log.i(TAG, "install status " + status + " " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE));
        if (status == PackageInstaller.STATUS_SUCCESS) return;
        if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
            Intent ok = i.getParcelableExtra(Intent.EXTRA_INTENT);
            if (i.getBooleanExtra("asked", false) && ok != null) {
                try { c.startActivity(ok.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); return; } catch (Exception e) { Log.w(TAG, "confirm: " + e); }
            }
            try { c.getPackageManager().getPackageInstaller().abandonSession(i.getIntExtra(PackageInstaller.EXTRA_SESSION_ID, -1)); } catch (Exception ignored) { }
            set("hazir");
            return;
        }
        set(status == PackageInstaller.STATUS_FAILURE_ABORTED ? "hazir" : "hata");
    }

    /* ---------- Ortak ---------- */

    private static void set(String s) {
        state = s;
        MAIN.post(new Runnable() {
            @Override public void run() {
                Activity a = screen.get();
                if (a == null) return;
                View v = a.findViewById(android.R.id.content);
                if (v instanceof ViewGroup && ((ViewGroup) v).getChildAt(0) instanceof WebView)
                    ((WebView) ((ViewGroup) v).getChildAt(0)).evaluateJavascript("window.guncellemeDurumu&&guncellemeDurumu(" + stateJson() + ")", null);
            }
        });
    }

    private static File file(Context c) { return new File(c.getCacheDir(), "guncelleme.apk"); }

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("guncelleme", Context.MODE_PRIVATE); }

    private static int ownCode(Context c) {
        try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode; }
        catch (Exception e) { return Integer.MAX_VALUE; }
    }
}
