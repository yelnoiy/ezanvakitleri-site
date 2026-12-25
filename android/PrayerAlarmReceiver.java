package com.aura.prayer;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/* AlarmManager'ın çaldırdığı alarm: "adhan" ile başlayan anahtarlarda ezan, diğerlerinde bildirim. */
public class PrayerAlarmReceiver extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        if (i == null) return;
        String key = i.getStringExtra("key"), title = i.getStringExtra("title"), body = i.getStringExtra("body");
        if (key == null) key = "vakit";
        /* Uygulama ekrandayken vakti sayfa bildirir; hatırlatma, sabah alarmı ve test yine buradan. */
        if (MainActivity.isVisible() && !key.startsWith("r_") && !key.contains("wake") && !key.contains("test")) return;
        if (key.startsWith("adhan") && AdhanService.start(c, title, body)) return;
        Notify.show(c, title, body, Math.abs(key.hashCode() % 100000) + 1);
    }
}
