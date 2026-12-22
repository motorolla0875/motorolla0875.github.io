package com.dmithbuilds.adhani;

import android.app.Notification;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.content.res.AssetFileDescriptor;
import android.media.AudioAttributes;
import android.media.MediaPlayer;
import android.media.RingtoneManager;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import androidx.core.app.NotificationCompat;

/** Reproduce el Azan completo con una notificación que tiene el botón "Detener". */
public class AzanService extends Service {
    static final String STOP = "com.dmithbuilds.adhani.STOP";
    MediaPlayer mp;
    PowerManager.WakeLock wl;

    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && STOP.equals(intent.getAction())) { terminar(); return START_NOT_STICKY; }
        Alarmas.canales(this);
        String title = intent != null ? intent.getStringExtra("title") : null;
        String body = intent != null ? intent.getStringExtra("body") : null;
        if (title == null || title.isEmpty()) title = "Azan";
        Intent st = new Intent(this, AzanService.class).setAction(STOP);
        PendingIntent pst = PendingIntent.getService(this, 3, st, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        String stopTxt = Alarmas.prefs(this).getString("stop", "Stop");
        Notification n = new NotificationCompat.Builder(this, Alarmas.CH_AZAN)
            .setSmallIcon(R.drawable.ic_stat_adhani)
            .setContentTitle(title)
            .setContentText(body == null ? "" : body)
            .setCategory(NotificationCompat.CATEGORY_ALARM)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setOngoing(true)
            .setContentIntent(Alarmas.abrirApp(this))
            .setDeleteIntent(pst)
            .addAction(0, stopTxt, pst)
            .build();
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(21, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(21, n);
        } catch (Exception e) { stopSelf(); return START_NOT_STICKY; }
        String file = intent != null ? intent.getStringExtra("file") : null;
        sonar(file == null || file.isEmpty() ? "azan.mp3" : file);
        return START_NOT_STICKY;
    }

    void sonar(String file) {
        parar();
        try {
            PowerManager pm = (PowerManager) getSystemService(Context.POWER_SERVICE);
            wl = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "adhani:azan");
            wl.acquire(6 * 60 * 1000L);
        } catch (Exception e) {}
        mp = new MediaPlayer();
        mp.setAudioAttributes(new AudioAttributes.Builder()
            .setUsage(AudioAttributes.USAGE_ALARM)
            .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build());
        try {
            AssetFileDescriptor fd = getAssets().openFd("public/" + file);
            mp.setDataSource(fd.getFileDescriptor(), fd.getStartOffset(), fd.getLength());
            fd.close();
        } catch (Exception e) {
            try { mp.setDataSource(this, RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)); }
            catch (Exception e2) { terminar(); return; }
        }
        mp.setOnCompletionListener(m -> terminar());
        mp.setOnErrorListener((m, a, b) -> { terminar(); return true; });
        try { mp.prepare(); mp.start(); } catch (Exception e) { terminar(); }
    }

    void parar() {
        if (mp != null) { try { mp.stop(); } catch (Exception e) {} mp.release(); mp = null; }
        if (wl != null && wl.isHeld()) { try { wl.release(); } catch (Exception e) {} }
    }

    void terminar() {
        parar();
        if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE); else stopForeground(true);
        stopSelf();
    }

    @Override public void onDestroy() { parar(); super.onDestroy(); }
}
