package com.dmithbuilds.adhani;

import android.app.NotificationManager;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.media.AudioManager;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import org.json.JSONObject;

/** Llega la hora de una oración: suena el Azan (servicio) o un aviso, y se programa la siguiente. */
public class AzanReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context c, Intent intent) {
        String act = intent.getAction() == null ? "" : intent.getAction();
        if (!act.equals("com.dmithbuilds.adhani.ALARMA")) { Alarmas.programar(c); return; } // reinicio, cambio de hora, permiso
        Alarmas.canales(c);
        long at = intent.getLongExtra("at", 0);
        JSONObject o = Alarmas.buscar(c, at);
        // si la alarma llegó muy tarde (teléfono apagado), no suena el Azan viejo
        boolean tarde = System.currentTimeMillis() - at > 15 * 60 * 1000;
        if (o != null && !tarde) {
            String mode = o.optString("mode", "azan");
            AudioManager am = (AudioManager) c.getSystemService(Context.AUDIO_SERVICE);
            NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
            boolean callado = am.getRingerMode() != AudioManager.RINGER_MODE_NORMAL
                || (nm != null && nm.getCurrentInterruptionFilter() > NotificationManager.INTERRUPTION_FILTER_ALL);
            if (mode.equals("azan") && !callado) {
                Intent s = new Intent(c, AzanService.class).putExtra("title", o.optString("title")).putExtra("body", o.optString("body")).putExtra("file", o.optString("file", "azan.mp3"));
                try { ContextCompat.startForegroundService(c, s); }
                catch (Exception e) { avisar(c, o, Alarmas.CH_AVISO); }
            } else {
                // modo silencio del teléfono o "Aviso": notificación (vibra o suena el tono del sistema)
                avisar(c, o, callado ? Alarmas.CH_SILENCIO : Alarmas.CH_AVISO);
            }
        }
        Alarmas.programar(c);
    }

    static void avisar(Context c, JSONObject o, String canal) {
        NotificationCompat.Builder b = new NotificationCompat.Builder(c, canal)
            .setSmallIcon(R.drawable.ic_stat_adhani)
            .setContentTitle(o.optString("title"))
            .setContentText(o.optString("body"))
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setAutoCancel(true)
            .setContentIntent(Alarmas.abrirApp(c));
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        try { nm.notify(20, b.build()); } catch (SecurityException e) {}
    }
}
