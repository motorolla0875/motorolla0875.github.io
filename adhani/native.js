// Puente con la parte nativa (solo dentro de la app de Android/iPhone; en la web no hace nada).
// La app nativa recibe la lista de los próximos 30 días de oraciones y programa una alarma exacta por vez.
(function () {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform() || !C.Plugins || !C.Plugins.Adhani) return;
  const P = C.Plugins.Adhani;

  const NT = {
    en: ["It's time for {p}", "Suhoor ends in 30 minutes", "Stop"],
    es: ["Es la hora de {p}", "El Suhoor termina en 30 minutos", "Detener"],
    ar: ["حان الآن موعد {p}", "ينتهي السحور بعد 30 دقيقة", "إيقاف"],
    tr: ["{p} vakti girdi", "İmsak vaktine 30 dakika kaldı", "Durdur"],
    id: ["Waktunya {p}", "Imsak 30 menit lagi", "Berhenti"],
    ms: ["Sudah masuk waktu {p}", "Imsak dalam 30 minit", "Berhenti"],
    ur: ["{p} کا وقت ہو گیا", "سحری 30 منٹ میں ختم ہو گی", "روکیں"],
    fr: ["C'est l'heure de {p}", "Le Suhoor se termine dans 30 minutes", "Arrêter"],
    de: ["Zeit für {p}", "Suhur endet in 30 Minuten", "Stopp"],
    bn: ["{p}-এর সময় হয়েছে", "সেহরি ৩০ মিনিট পর শেষ", "বন্ধ করুন"]
  };

  let timer = null, last = "";
  function build(S, times, FIVE) {
    const file = S.azLen === "short" ? "azan-corto.mp3" : "azan.mp3", L = NT[S.lang] || NT.en, tt = window.__t || (k => k), ev = [];
    const now = Date.now(), base = new Date();
    for (let d = 0; d < 30; d++) {
      const day = new Date(base.getFullYear(), base.getMonth(), base.getDate() + d, 12);
      const tm = times(day); if (!tm) continue;
      for (const k of FIVE) {
        let mode = (S.azan && S.azan[k]) || "azan";
        if (mode === "azan" && window.__adhaniLocked && window.__adhaniLocked()) mode = "beep"; // sin Premium: tono simple
        const at = tm[k].getTime();
        if (mode !== "silent" && at > now) ev.push({ at, kind: k, mode, file, title: tt(k), body: L[0].replace("{p}", tt(k)) + (S.place ? " · " + S.place : "") });
      }
      const ram = window.__isRamadan ? window.__isRamadan(day) : false;
      if (S.suhAl && ram) {
        const at = tm.fajr.getTime() - 30 * 60000;
        if (at > now) ev.push({ at, kind: "suhoor", mode: "beep", title: tt("suhoor") || "Suhoor", body: L[1] });
      }
    }
    ev.sort((a, b) => a.at - b.at);
    return { events: ev, stop: L[2] };
  }

  window.AdhaniNative = {
    schedule(S, times, FIVE) {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          const o = build(S, times, FIVE), sig = JSON.stringify(o);
          if (sig === last) return; last = sig;
          P.schedule(o).catch(() => {});
        } catch (e) {}
      }, 400);
    },
    requestNotifications() { return P.ask().catch(() => {}); },
    openSettings(which) { return P.openSettings({ which: which || "app" }).catch(() => {}); },
    playAzan(o) { return P.play(o || {}).catch(() => {}); },
    /* Azan real (servicio con notificación) para el próximo rezo; lo usa el botón temporal del video para Google */
    azanAhora(S, k) {
      const L = NT[S.lang] || NT.en, tt = window.__t || (x => x);
      return P.play({ title: tt(k), body: L[0].replace("{p}", tt(k)) + (S.place ? " · " + S.place : ""), file: S.azLen === "short" ? "azan-corto.mp3" : "azan.mp3" }).catch(() => {});
    },
    stopAzan() { return P.stop().catch(() => {}); },
    /* brújula nativa de Android: cb(rumbo en grados, precisión 0-3). Devuelve false si no hay. */
    compass: (function () {
      let h = null;
      return {
        ok: () => C.getPlatform() === "android",
        async start(cb) {
          if (C.getPlatform() !== "android") return false;
          try {
            if (!h) h = await P.addListener("compass", d => cb(d.heading, d.accuracy));
            await P.compassStart(); return true;
          } catch (e) { return false; }
        },
        stop() { try { if (h) { h.remove(); h = null; } } catch (e) {} P.compassStop().catch(() => {}); }
      };
    })()
  };
})();
