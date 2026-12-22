package com.dmithbuilds.adhani;

import android.app.AlarmManager;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.media.AudioAttributes;
import android.media.RingtoneManager;
import android.os.Build;
import org.json.JSONArray;
import org.json.JSONObject;

/** Guarda la lista de oraciones que manda la app y deja programada SOLO la próxima alarma exacta. */
public class Alarmas {
    static final String PREFS = "adhani";
    static final String CH_AZAN = "adhani_azan", CH_AVISO = "adhani_aviso", CH_SILENCIO = "adhani_silencio";

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences(PREFS, Context.MODE_PRIVATE); }

    static void guardar(Context c, JSONArray ev, String stop) {
        prefs(c).edit().putString("events", ev.toString()).putString("stop", stop == null ? "Stop" : stop).apply();
    }

    static JSONObject proxima(Context c) {
        try {
            JSONArray a = new JSONArray(prefs(c).getString("events", "[]"));
            long now = System.currentTimeMillis();
            for (int i = 0; i < a.length(); i++) {
                JSONObject o = a.getJSONObject(i);
                if (o.getLong("at") > now + 1000) return o;
            }
        } catch (Exception e) {}
        return null;
    }

    static JSONObject buscar(Context c, long at) {
        try {
            JSONArray a = new JSONArray(prefs(c).getString("events", "[]"));
            for (int i = 0; i < a.length(); i++) if (a.getJSONObject(i).getLong("at") == at) return a.getJSONObject(i);
        } catch (Exception e) {}
        return null;
    }

    static boolean puedeExacta(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        return Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms();
    }

    static void programar(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        Intent it = new Intent(c, AzanReceiver.class).setAction("com.dmithbuilds.adhani.ALARMA");
        JSONObject o = proxima(c);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;
        if (o == null) { am.cancel(PendingIntent.getBroadcast(c, 1, it, flags)); return; }
        long at = o.optLong("at");
        it.putExtra("at", at);
        PendingIntent pi = PendingIntent.getBroadcast(c, 1, it, flags);
        try {
            if (puedeExacta(c)) am.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        } catch (SecurityException e) {
            am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at, pi);
        }
    }

    static void canales(Context c) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager nm = c.getSystemService(NotificationManager.class);
        NotificationChannel az = new NotificationChannel(CH_AZAN, "Azan", NotificationManager.IMPORTANCE_HIGH);
        az.setSound(null, null); // el Azan lo reproduce el servicio, no la notificación
        az.enableVibration(true);
        nm.createNotificationChannel(az);
        NotificationChannel av = new NotificationChannel(CH_AVISO, "Notification", NotificationManager.IMPORTANCE_HIGH);
        av.setSound(RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION),
            new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_NOTIFICATION_EVENT).build());
        nm.createNotificationChannel(av);
        NotificationChannel si = new NotificationChannel(CH_SILENCIO, "Silent", NotificationManager.IMPORTANCE_DEFAULT);
        si.setSound(null, null);
        nm.createNotificationChannel(si);
    }

    static PendingIntent abrirApp(Context c) {
        Intent i = c.getPackageManager().getLaunchIntentForPackage(c.getPackageName());
        if (i == null) i = new Intent(c, MainActivity.class);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 2, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }
}
