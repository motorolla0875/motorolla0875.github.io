// ── SIMÓN ──
// Mirá y escuchá la secuencia de colores, después repetila tocando los mismos botones.
// Cada ronda se agrega un color más. ¿Hasta dónde llegás?

(() => {
  const COL = [{ c: "#3fd16a", o: "#145a2a", f: 329.6 }, { c: "#ff3b4e", o: "#6a1420", f: 440 }, { c: "#ffd23d", o: "#6a5410", f: 277.2 }, { c: "#3d8bff", o: "#142a6a", f: 164.8 }];
  let A, L, sec, paso, estado, luz, record, actx, raf, timers = [];

  function tono(i, dur) {
    if (!A.sonidoActivo()) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.type = i < 0 ? "sawtooth" : "triangle"; o.frequency.value = i < 0 ? 90 : COL[i].f;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.35, t + 0.02); g.gain.setValueAtTime(0.35, t + dur - 0.05); g.gain.linearRampToValueAtTime(0, t + dur);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + 0.05);
    } catch (e) {}
  }
  function limpiar() { timers.forEach(clearTimeout); timers = []; }
  function empezar() {
    limpiar(); sec = []; estado = "espera"; luz = -1; sub(); dibujar();
    timers.push(setTimeout(ronda, 700));
  }
  function sub() { A.sub(({ es: "Ronda", en: "Round", pt: "Rodada" })[A.idioma] + ": " + sec.length + "  ·  " + A.t("record") + ": " + record); }
  function ronda() {
    sec.push(Math.floor(Math.random() * 4)); paso = 0; estado = "muestra"; sub();
    const vel = Math.max(220, 600 - sec.length * 25);
    sec.forEach((c, k) => {
      timers.push(setTimeout(() => { luz = c; tono(c, vel / 1000); dibujar(); }, 400 + k * (vel + 120)));
      timers.push(setTimeout(() => { luz = -1; dibujar(); }, 400 + k * (vel + 120) + vel));
    });
    timers.push(setTimeout(() => { estado = "turno"; dibujar(); }, 400 + sec.length * (vel + 120)));
  }
  function geo() { const W = L.w, H = L.h, R = Math.min(W, H) * 0.44; return { cx: W / 2, cy: H / 2, R, r: R * 0.36 }; }
  function dibujar() {
    if (!L) return;
    const { ctx } = L, { cx, cy, R, r } = geo();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#1a1a28"; ctx.beginPath(); ctx.arc(cx, cy, R + 12, 0, 7); ctx.fill();
    for (let i = 0; i < 4; i++) {
      const a0 = -Math.PI + (i * Math.PI) / 2 + 0.06, a1 = a0 + Math.PI / 2 - 0.12, on = luz === i;
      ctx.beginPath(); ctx.arc(cx, cy, R, a0, a1); ctx.arc(cx, cy, r + 10, a1, a0, true); ctx.closePath();
      ctx.fillStyle = on ? COL[i].c : COL[i].o; ctx.fill();
      if (on) { ctx.save(); ctx.shadowColor = COL[i].c; ctx.shadowBlur = 40; ctx.fill(); ctx.restore(); ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fill(); }
    }
    ctx.fillStyle = "#2a2a3e"; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `800 ${r * 0.7}px Fredoka, sans-serif`; ctx.fillText(sec.length, cx, cy - r * 0.12);
    ctx.font = `700 ${r * 0.22}px Fredoka, sans-serif`; ctx.fillStyle = "#aab";
    ctx.fillText(estado === "turno" ? ({ es: "¡Tu turno!", en: "Your turn!", pt: "Sua vez!" })[A.idioma] : estado === "muestra" ? ({ es: "Mirá...", en: "Watch...", pt: "Olhe..." })[A.idioma] : "", cx, cy + r * 0.45);
  }
  function toque(e) {
    if (estado !== "turno") return;
    const rc = L.cv.getBoundingClientRect(), { cx, cy, R, r } = geo(), dx = e.clientX - rc.left - cx, dy = e.clientY - rc.top - cy, d = Math.hypot(dx, dy);
    if (d < r || d > R + 10) return;
    const i = dx < 0 ? (dy < 0 ? 0 : 3) : dy < 0 ? 1 : 2;
    luz = i; dibujar(); timers.push(setTimeout(() => { if (luz === i) { luz = -1; dibujar(); } }, 220));
    if (i !== sec[paso]) {
      estado = "fin"; tono(-1, 0.7);
      const n = sec.length - 1;
      let txt = ({ es: "Llegaste a ", en: "You reached ", pt: "Você chegou a " })[A.idioma] + n;
      if (n > record) { record = n; A.guardar("record", n); txt = A.t("nuevo_record") + "  " + n; }
      timers.push(setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, estrellas: n >= 15 ? 3 : n >= 9 ? 2 : n >= 4 ? 1 : 0, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 800));
      return;
    }
    tono(i, 0.25); paso++;
    if (paso === sec.length) { estado = "espera"; timers.push(setTimeout(ronda, 700)); }
  }

  App.registrar({
    id: "simon",
    nombre: { es: "Repetí los colores", en: "Color Echo", pt: "Siga as cores" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => dibujar());
      L.cv.addEventListener("pointerdown", toque);
      empezar();
    },
    reiniciar() { empezar(); },
    salir() { limpiar(); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
