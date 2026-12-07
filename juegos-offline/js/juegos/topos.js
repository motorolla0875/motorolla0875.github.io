// ── TOPOS ──
// Golpeá a los topos cuando salen de los pozos. Tenés 45 segundos.
// El topo dorado vale más; si tocás una bomba perdés puntos y tiempo.

(() => {
  let A, L, raf, tAnt, pozos, puntos, record, tiempo, estado, combo, golpes, prox;

  function empezar() {
    pozos = Array.from({ length: 9 }, () => ({ tipo: null, t: 0, dur: 0, golpeado: 0 }));
    puntos = 0; tiempo = 45; estado = "juega"; combo = 0; golpes = []; prox = 0.6;
  }
  function geo() { const W = L.w, H = L.h, s = Math.min(W / 3.2, (H - 60) / 3.4), x0 = (W - s * 3) / 2, y0 = 60 + (H - 60 - s * 3.2) / 2; return { s, x0, y0 }; }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      tiempo -= dt;
      const ritmo = Math.max(0.28, 0.75 - (45 - tiempo) * 0.011);
      prox -= dt;
      if (prox <= 0) {
        prox = ritmo * (0.6 + Math.random() * 0.6);
        const libres = pozos.filter((p) => !p.tipo);
        if (libres.length) {
          const p = libres[Math.floor(Math.random() * libres.length)], r = Math.random();
          p.tipo = r < 0.12 ? "bomba" : r < 0.2 ? "oro" : "topo"; p.t = 0; p.dur = Math.max(0.6, 1.3 - (45 - tiempo) * 0.012); p.golpeado = 0;
        }
      }
      for (const p of pozos) if (p.tipo) {
        p.t += dt;
        if (p.golpeado) { p.golpeado += dt; if (p.golpeado > 0.35) p.tipo = null; }
        else if (p.t > p.dur) { if (p.tipo !== "bomba") combo = 0; p.tipo = null; }
      }
      if (tiempo <= 0) fin();
      A.sub("⏱ " + Math.max(0, Math.ceil(tiempo)) + "  ·  " + A.t("puntos") + ": " + puntos + (combo > 2 ? "  ·  x" + combo : ""));
    }
    golpes = golpes.filter((g) => t - g.t < 700);
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }
  function fin() {
    estado = "fin"; tiempo = 0; A.sonido("gana");
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    A.ventana({ titulo: ({ es: "¡Tiempo!", en: "Time's up!", pt: "Tempo!" })[A.idioma], texto: txt, estrellas: puntos >= 600 ? 3 : puntos >= 350 ? 2 : puntos >= 150 ? 1 : 0, botones: [{ texto: A.t("otra_vez"), accion: empezar }] });
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, { s, x0, y0 } = geo();
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#8ee06a"); g.addColorStop(1, "#4fa83a"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(255,255,255,.12)"; for (let i = 0; i < 40; i++) { const x = (i * 97) % W, y = (i * 53) % H; ctx.fillRect(x, y, 3, 8); }
    // barra de tiempo
    ctx.fillStyle = "rgba(0,0,0,.2)"; Util.redondeado(ctx, 20, 18, W - 40, 16, 8); ctx.fill();
    ctx.fillStyle = tiempo < 10 ? "#ff3b4e" : "#ffd23d"; Util.redondeado(ctx, 20, 18, (W - 40) * Math.max(0, tiempo / 45), 16, 8); ctx.fill();
    pozos.forEach((p, i) => {
      const cx = x0 + (i % 3 + 0.5) * s, cy = y0 + (Math.floor(i / 3) + 0.7) * s * 1.05, rw = s * 0.4, rh = s * 0.14;
      ctx.fillStyle = "#3a2410"; ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, 7); ctx.fill();
      if (p.tipo) {
        let sube = Math.min(1, p.t / 0.12, (p.dur - p.t) / 0.12 + (p.golpeado ? 1 : 0)); if (p.golpeado) sube = Math.max(0, 1 - p.golpeado / 0.35);
        const h = s * 0.55 * Math.max(0, sube);
        ctx.save(); ctx.beginPath(); ctx.rect(cx - rw * 1.2, cy - s, rw * 2.4, s); ctx.clip();
        const by = cy - h + s * 0.1, r = s * 0.27;
        if (p.tipo === "bomba") {
          Util.bola(ctx, cx, by + r * 0.3, r, "#2a2a3a");
          ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(cx + r * 0.4, by - r * 0.5); ctx.quadraticCurveTo(cx + r * 0.8, by - r, cx + r * 0.6, by - r * 1.2); ctx.stroke();
          ctx.fillStyle = Math.floor(t / 80) % 2 ? "#ffd23d" : "#ff6a3d"; ctx.beginPath(); ctx.arc(cx + r * 0.6, by - r * 1.25, 6, 0, 7); ctx.fill();
        } else {
          const oro = p.tipo === "oro";
          ctx.fillStyle = oro ? "#ffc531" : "#9a6a3e"; Util.redondeado(ctx, cx - r, by - r, r * 2, r * 3, r); ctx.fill();
          ctx.fillStyle = oro ? "#fff0b0" : "#d9b48a"; ctx.beginPath(); ctx.ellipse(cx, by + r * 0.35, r * 0.6, r * 0.45, 0, 0, 7); ctx.fill();
          ctx.fillStyle = "#ff8aa8"; ctx.beginPath(); ctx.ellipse(cx, by + r * 0.05, r * 0.2, r * 0.14, 0, 0, 7); ctx.fill();
          if (p.golpeado) { ctx.strokeStyle = "#1a1030"; ctx.lineWidth = 3; for (const sx of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + sx * r * 0.5 - 5, by - r * 0.4 - 5); ctx.lineTo(cx + sx * r * 0.5 + 5, by - r * 0.4 + 5); ctx.moveTo(cx + sx * r * 0.5 + 5, by - r * 0.4 - 5); ctx.lineTo(cx + sx * r * 0.5 - 5, by - r * 0.4 + 5); ctx.stroke(); } }
          else { ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(cx - r * 0.45, by - r * 0.35, r * 0.13, 0, 7); ctx.arc(cx + r * 0.45, by - r * 0.35, r * 0.13, 0, 7); ctx.fill(); }
          ctx.fillStyle = "#fff"; ctx.fillRect(cx - r * 0.12, by + r * 0.45, r * 0.11, r * 0.18); ctx.fillRect(cx + r * 0.01, by + r * 0.45, r * 0.11, r * 0.18);
          if (oro) { ctx.fillStyle = "#ffd23d"; ctx.beginPath(); for (let k = 0; k < 5; k++) { ctx.lineTo(cx - r * 0.6 + k * r * 0.3, by - r * (k % 2 ? 1.05 : 1.45)); } ctx.lineTo(cx + r * 0.6, by - r * 0.9); ctx.lineTo(cx - r * 0.6, by - r * 0.9); ctx.fill(); }
        }
        ctx.restore();
      }
      ctx.fillStyle = "#6a4420"; ctx.beginPath(); ctx.ellipse(cx, cy + rh * 0.35, rw * 1.05, rh * 0.75, 0, 0, Math.PI); ctx.fill();
    });
    for (const g2 of golpes) { const q = (t - g2.t) / 700; ctx.globalAlpha = 1 - q; ctx.fillStyle = g2.col; ctx.font = "800 26px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText(g2.s, g2.x, g2.y - q * 40); ctx.globalAlpha = 1; }
  }
  function toque(e) {
    if (estado !== "juega") return;
    const r = L.cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, { s, x0, y0 } = geo();
    let mejor = -1, md = 1e9;
    pozos.forEach((p, i) => { if (!p.tipo || p.golpeado) return; const cx = x0 + (i % 3 + 0.5) * s, cy = y0 + (Math.floor(i / 3) + 0.7) * s * 1.05 - s * 0.3, d = Math.hypot(px - cx, py - cy); if (d < s * 0.5 && d < md) { md = d; mejor = i; } });
    if (mejor < 0) return;
    const p = pozos[mejor]; p.golpeado = 0.001;
    let v;
    if (p.tipo === "bomba") { v = -50; tiempo = Math.max(0, tiempo - 3); combo = 0; A.sonido("explosion"); golpes.push({ x: px, y: py, s: "-50 ⏱-3", col: "#ff3b4e", t: performance.now() }); }
    else { combo++; v = (p.tipo === "oro" ? 50 : 10) * Math.min(4, 1 + Math.floor(combo / 4)); A.sonido("golpe"); golpes.push({ x: px, y: py, s: "+" + v, col: p.tipo === "oro" ? "#ffd23d" : "#fff", t: performance.now() }); }
    puntos = Math.max(0, puntos + v);
  }

  App.registrar({
    id: "topos",
    nombre: { es: "Golpeá al topo", en: "Whack the Mole", pt: "Acerte a toupeira" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", toque);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
