package com.dmithbuilds.adhani;

import android.Manifest;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONArray;

@CapacitorPlugin(name = "Adhani", permissions = { @Permission(strings = { Manifest.permission.POST_NOTIFICATIONS }, alias = "notif") })
public class AdhaniPlugin extends Plugin {

    @Override public void load() { Alarmas.canales(getContext()); Alarmas.programar(getContext()); }

    @PluginMethod
    public void schedule(PluginCall call) {
        try {
            JSArray ev = call.getArray("events", new JSArray());
            Alarmas.guardar(getContext(), new JSONArray(ev.toString()), call.getString("stop", "Stop"));
            Alarmas.programar(getContext());
            JSObject r = new JSObject(); r.put("count", ev.length()); r.put("exact", Alarmas.puedeExacta(getContext()));
            call.resolve(r);
        } catch (Exception e) { call.reject(e.getMessage()); }
    }

    /** Pide el permiso de notificaciones (Android 13+) y después el de alarmas exactas. */
    @PluginMethod
    public void ask(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 33 && getPermissionState("notif") != PermissionState.GRANTED) {
            requestPermissionForAlias("notif", call, "notifCb");
        } else exacta(call);
    }

    @PermissionCallback
    private void notifCb(PluginCall call) { exacta(call); }

    private void exacta(PluginCall call) {
        if (!Alarmas.puedeExacta(getContext())) {
            try {
                Intent i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getContext().getPackageName()));
                getActivity().startActivity(i);
            } catch (Exception e) {}
        }
        estado(call);
    }

    @PluginMethod
    public void estado(PluginCall call) {
        JSObject r = new JSObject();
        r.put("notif", Build.VERSION.SDK_INT < 33 || getPermissionState("notif") == PermissionState.GRANTED);
        r.put("exact", Alarmas.puedeExacta(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        String w = call.getString("which", "app");
        String pkg = getContext().getPackageName();
        Intent i;
        if ("battery".equals(w)) i = new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS);
        else if ("exact".equals(w) && Build.VERSION.SDK_INT >= 31) i = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + pkg));
        else if (Build.VERSION.SDK_INT >= 26) i = new Intent(Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(Settings.EXTRA_APP_PACKAGE, pkg);
        else i = new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + pkg));
        try { getActivity().startActivity(i); }
        catch (Exception e) {
            try { getActivity().startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + pkg))); } catch (Exception e2) {}
        }
        call.resolve();
    }

    @PluginMethod
    public void play(PluginCall call) {
        Intent s = new Intent(getContext(), AzanService.class).putExtra("title", call.getString("title", "Azan")).putExtra("body", call.getString("body", "")).putExtra("file", call.getString("file", "azan.mp3"));
        try { androidx.core.content.ContextCompat.startForegroundService(getContext(), s); call.resolve(); }
        catch (Exception e) { call.reject(e.getMessage()); }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        getContext().startService(new Intent(getContext(), AzanService.class).setAction(AzanService.STOP));
        call.resolve();
    }
}
