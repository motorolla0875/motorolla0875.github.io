package com.dmithbuilds.adhani;

import android.Manifest;
import android.content.Context;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.view.Surface;
import android.view.WindowManager;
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

    /* ---------- brújula nativa (la del navegador interno no anda en muchos Android) ---------- */
    private SensorManager sm;
    private SensorEventListener brujula;
    private final float[] rot = new float[9], rot2 = new float[9], ori = new float[3], grav = new float[3], mag = new float[3];
    private boolean hayGrav = false, hayMag = false;
    private long ultimo = 0;
    private int precision = 3;

    @PluginMethod
    public void compassStart(PluginCall call) {
        if (brujula != null) { call.resolve(); return; }
        sm = (SensorManager) getContext().getSystemService(Context.SENSOR_SERVICE);
        Sensor rv = sm.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR);
        Sensor acc = sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER), mg = sm.getDefaultSensor(Sensor.TYPE_MAGNETIC_FIELD);
        if (rv == null && (acc == null || mg == null)) { call.reject("sin brujula"); return; }
        brujula = new SensorEventListener() {
            @Override public void onSensorChanged(SensorEvent e) {
                int t = e.sensor.getType();
                if (t == Sensor.TYPE_ROTATION_VECTOR) SensorManager.getRotationMatrixFromVector(rot, e.values);
                else {
                    if (t == Sensor.TYPE_ACCELEROMETER) { System.arraycopy(e.values, 0, grav, 0, 3); hayGrav = true; }
                    if (t == Sensor.TYPE_MAGNETIC_FIELD) { System.arraycopy(e.values, 0, mag, 0, 3); hayMag = true; }
                    if (!hayGrav || !hayMag || !SensorManager.getRotationMatrix(rot, null, grav, mag)) return;
                }
                long ahora = System.currentTimeMillis();
                if (ahora - ultimo < 50) return;
                ultimo = ahora;
                int ax = SensorManager.AXIS_X, ay = SensorManager.AXIS_Y;
                int giro = Surface.ROTATION_0;
                try { giro = ((WindowManager) getContext().getSystemService(Context.WINDOW_SERVICE)).getDefaultDisplay().getRotation(); } catch (Exception ex) {}
                if (giro == Surface.ROTATION_90) { ax = SensorManager.AXIS_Y; ay = SensorManager.AXIS_MINUS_X; }
                else if (giro == Surface.ROTATION_180) { ax = SensorManager.AXIS_MINUS_X; ay = SensorManager.AXIS_MINUS_Y; }
                else if (giro == Surface.ROTATION_270) { ax = SensorManager.AXIS_MINUS_Y; ay = SensorManager.AXIS_X; }
                SensorManager.remapCoordinateSystem(rot, ax, ay, rot2);
                SensorManager.getOrientation(rot2, ori);
                double h = (Math.toDegrees(ori[0]) + 360) % 360;
                JSObject r = new JSObject();
                r.put("heading", h);
                r.put("accuracy", precision);
                notifyListeners("compass", r);
            }
            @Override public void onAccuracyChanged(Sensor sensor, int a) {
                if (sensor.getType() == Sensor.TYPE_MAGNETIC_FIELD || sensor.getType() == Sensor.TYPE_ROTATION_VECTOR) precision = a;
            }
        };
        if (rv != null) sm.registerListener(brujula, rv, SensorManager.SENSOR_DELAY_GAME);
        else { sm.registerListener(brujula, acc, SensorManager.SENSOR_DELAY_GAME); sm.registerListener(brujula, mg, SensorManager.SENSOR_DELAY_GAME); }
        if (mg != null && rv != null) sm.registerListener(brujula, mg, SensorManager.SENSOR_DELAY_UI); // solo para saber la precisión
        call.resolve();
    }

    @PluginMethod
    public void compassStop(PluginCall call) {
        if (sm != null && brujula != null) sm.unregisterListener(brujula);
        brujula = null; hayGrav = false; hayMag = false;
        call.resolve();
    }

    @Override protected void handleOnPause() { if (sm != null && brujula != null) sm.unregisterListener(brujula); brujula = null; super.handleOnPause(); }
}
