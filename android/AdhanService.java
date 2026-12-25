package com.aura.prayer;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.PowerManager;
import android.os.SystemClock;
import android.util.Log;

/*
 * Vakit girince ezanı okur. Susturma yolları: bildirimdeki "Ezanı sustur", bildirimi kaydırmak ya da
 * bildirime dokunmak, telefonu ters çevirmek, güç tuşuyla ekranı kapatmak.
 */
public class AdhanService extends Service implements SensorEventListener {
    private static final String TAG = "AdhanService";
    private static final String ACTION_STOP = "com.aura.prayer.ADHAN_STOP";
    private static final String EXTRA_TAP = "ezan_sustur";
    private static final String CHANNEL = "aura_ezan_v2";
    private static final int NOTIF_ID = 4301;
    private static final long MAX_PLAY_MS = 900000;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private final Runnable guard = new Runnable() { @Override public void run() { stop("süre doldu"); } };
    private MediaPlayer player;
    private String title = "", body = "";
    private long startedAt, screenOnAt, downSince;
    private boolean watching, unlocked, seenUp, screenOn;

    /* Ezan başlatılabildiyse true; false ise çağıran normal bildirim gösterir. */
    static boolean start(Context c, String title, String body) {
        try {
            Intent i = new Intent(c, AdhanService.class).putExtra("title", title).putExtra("body", body);
            if (Build.VERSION.SDK_INT >= 26) c.startForegroundService(i); else c.startService(i);
            return true;
        } catch (Throwable t) { Log.w(TAG, "start failed: " + t); return false; }
    }

    /* Ezan bildirimine dokunup uygulamayı açmak da susturur. */
    static void opened(Context c, Intent i) {
        if (i == null || !i.getBooleanExtra(EXTRA_TAP, false)) return;
        i.removeExtra(EXTRA_TAP);
        c.stopService(new Intent(c, AdhanService.class));
    }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent i, int flags, int id) {
        if (i == null || ACTION_STOP.equals(i.getAction())) { stop("bildirim"); return START_NOT_STICKY; }
        title = text(i.getStringExtra("title"), "Ezan okunuyor");
        body = text(i.getStringExtra("body"), "");
        try {
            Notification n = notification(true);
            if (Build.VERSION.SDK_INT >= 29) startForeground(NOTIF_ID, n, 2 /* mediaPlayback */);
            else startForeground(NOTIF_ID, n);
            play();
            watch();
        } catch (Throwable t) {
            Log.w(TAG, "play failed: " + t);
            finished();
        }
        return START_NOT_STICKY;
    }

    @Override public void onDestroy() {
        handler.removeCallbacks(guard);
        handler.removeCallbacks(poll);
        if (watching) {
            watching = false;
            try { unregisterReceiver(unlock); } catch (Throwable ignored) { }
            SensorManager sm = (SensorManager) getSystemService(SENSOR_SERVICE);
            if (sm != null) sm.unregisterListener(this);
        }
        release();
        super.onDestroy();
    }

    private void play() throws Exception {
        release();
        MediaPlayer p = new MediaPlayer();
        player = p;
        p.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
        try (AssetFileDescriptor f = getAssets().openFd("adhan.mp3")) { p.setDataSource(f.getFileDescriptor(), f.getStartOffset(), f.getLength()); }
        p.setWakeMode(this, 1 /* PARTIAL_WAKE_LOCK */);
        p.setOnCompletionListener(new MediaPlayer.OnCompletionListener() { @Override public void onCompletion(MediaPlayer m) { finished(); } });
        p.setOnErrorListener(new MediaPlayer.OnErrorListener() { @Override public boolean onError(MediaPlayer m, int a, int b) { Log.w(TAG, "player error " + a + "/" + b); finished(); return true; } });
        p.prepare();
        p.start();
        handler.removeCallbacks(guard);
        handler.postDelayed(guard, MAX_PLAY_MS);
    }

    private void release() {
        if (player == null) return;
        try { player.stop(); } catch (Throwable ignored) { }
        player.release();
        player = null;
    }

    private void stop(String why) {
        Log.i(TAG, "sustu: " + why);
        release();
        stopForeground(true);
        stopSelf();
    }

    /* Ezan bitti (ya da çalınamadı): vakit bildirimi düğmesiz olarak kalsın. */
    private void finished() {
        Log.i(TAG, "bitti");
        release();
        stopForeground(true);
        try {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (nm != null) nm.notify(NOTIF_ID + 1, notification(false));
        } catch (Throwable t) { Log.w(TAG, "notify: " + t); }
        stopSelf();
    }

    /* ---------- Ters çevirme ve güç tuşu ---------- */

    private void watch() {
        startedAt = SystemClock.elapsedRealtime();
        screenOnAt = downSince = 0;
        unlocked = seenUp = false;
        if (watching) return;
        watching = true;
        registerReceiver(unlock, new IntentFilter(Intent.ACTION_USER_PRESENT));
        screenOn = interactive();
        handler.postDelayed(poll, 250);
        SensorManager sm = (SensorManager) getSystemService(SENSOR_SERVICE);
        Sensor s = sm == null ? null : sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER);
        if (s != null) sm.registerListener(this, s, 100000);
    }

    private final BroadcastReceiver unlock = new BroadcastReceiver() {
        @Override public void onReceive(Context c, Intent i) { unlocked = true; }
    };

    /* SCREEN_OFF yayını bazen saniyelerce gecikiyor; ekranın durumuna doğrudan bakmak anında yakalıyor. */
    private final Runnable poll = new Runnable() {
        @Override public void run() {
            if (!watching) return;
            boolean on = interactive();
            if (on != screenOn) {
                screenOn = on;
                if (on) screenOnAt = SystemClock.elapsedRealtime();
                else if (!closedByItself()) { stop("ekran kapandı"); return; }
            }
            handler.postDelayed(this, 250);
        }
    };

    /* Bazı telefonlar bildirim gelince ekranı kendisi açıp birkaç saniye sonra kapatır; o kapanış sayılmaz. */
    private boolean closedByItself() {
        boolean self = screenOnAt > 0 && screenOnAt - startedAt < 2000 && SystemClock.elapsedRealtime() - screenOnAt > 4500 && !unlocked;
        screenOnAt = 0;
        return self;
    }

    private boolean interactive() {
        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        return pm != null && pm.isInteractive();
    }

    @Override public void onSensorChanged(SensorEvent e) {
        float x = e.values[0], y = e.values[1], z = e.values[2];
        boolean down = z < -7.5f && Math.abs(x) < 4f && Math.abs(y) < 4f;
        /* Ezan başlarken zaten ters duruyorsa önce kaldırılmasını bekle. */
        if (z > -4f) seenUp = true;
        if (!down) { downSince = 0; return; }
        long now = SystemClock.elapsedRealtime();
        if (downSince == 0) downSince = now;
        else if (seenUp && now - downSince >= 400) { seenUp = false; stop("ters çevrildi"); }
    }

    @Override public void onAccuracyChanged(Sensor s, int a) { }

    /* ---------- Bildirim ---------- */

    private Notification notification(boolean playing) {
        Notification.Builder b;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            NotificationChannel ch = new NotificationChannel(CHANNEL, "Ezan", NotificationManager.IMPORTANCE_HIGH);
            ch.setDescription("Ezan okunurken çıkan bildirim ve susturma düğmesi");
            ch.setSound(null, null);
            ch.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            nm.createNotificationChannel(ch);
            nm.deleteNotificationChannel("aura_ezan_v1");
            b = new Notification.Builder(this, CHANNEL);
        } else b = new Notification.Builder(this).setPriority(Notification.PRIORITY_HIGH);
        int im = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        Intent open = new Intent(this, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP).putExtra(EXTRA_TAP, playing);
        int icon = getResources().getIdentifier("ic_stat_aura", "drawable", "com.aura.prayer");
        if (icon == 0) icon = getResources().getIdentifier("ic_stat_aura", "drawable", getPackageName());
        String info = playing ? (body.isEmpty() ? "" : body + "\n") + "Susturmak için telefonu ters çevir ya da ekranı kapat." : body;
        b.setSmallIcon(icon).setContentTitle(title).setContentText(playing ? "Susturmak için telefonu ters çevir ya da ekranı kapat." : body)
            .setStyle(new Notification.BigTextStyle().bigText(info))
            .setColor(Color.rgb(201, 168, 75)).setVisibility(Notification.VISIBILITY_PUBLIC)
            .setCategory(playing ? Notification.CATEGORY_ALARM : Notification.CATEGORY_REMINDER)
            .setOnlyAlertOnce(true).setAutoCancel(!playing).setOngoing(playing)
            .setContentIntent(PendingIntent.getActivity(this, playing ? 1 : 2, open, im));
        if (playing) {
            PendingIntent stop = PendingIntent.getService(this, 1, new Intent(this, AdhanService.class).setAction(ACTION_STOP), im);
            b.setDeleteIntent(stop).addAction(icon, "Ezanı sustur", stop);
            if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        } else if (Build.VERSION.SDK_INT >= 26) b.setGroupAlertBehavior(Notification.GROUP_ALERT_SUMMARY).setGroup("bitti");
        return b.build();
    }

    private static String text(String s, String d) { return s == null || s.isEmpty() ? d : s; }
}
