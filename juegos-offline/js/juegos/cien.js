// ── CIEN (estilo Hundreds) ──
// Mantené apretado un círculo para que crezca y sume. Llegá a 100 entre todos.
// ¡Cuidado! Si un círculo choca con otro mientras está creciendo, perdés. Las sierras también te hacen perder.

(() => {
  let A, L, raf, tAnt, nivel, circulos, sierras, estado, dedos, total, flash;

  function armar(n) {
    nivel = n;
    const cant = Math.min(2 + Math.floor((n + 1) / 2), 9), vel = 0.12 + Math.min(0.25, n * 0.015);
    circulos = [];
    for (let i = 0; i < cant; i++) {
      for (let k = 0; k < 50; k++) {
        const c = { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 1.0, v: 0, vx: (Math.random() - 0.5) * vel * 2, vy: (Math.random() - 0.5) * vel * 2 };
        if (circulos.every((o) => Math.hypot(o.x - c.x, o.y - c.y) > 0.2)) { circulos.push(c); break; }
      }
    }
    sierras = [];
    if (n >= 4) for (let i = 0; i < Math.min(1 + Math.floor((n - 4) / 3), 3); i++) sierras.push({ x: Math.random(), y: Math.random() * 1.3, vx: (Math.random() - 0.5) * 0.4, vy: (Math.random() - 0.5) * 0.4, r: 0.035 });
    estado = "juega"; dedos = {}; total = 0; flash = 0;
    A.sub(A.t("nivel") + " " + nivel);
  }
  const radio = (c) => 0.045 + c.v * 0.0045;

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      const crecen = new Set(Object.values(dedos).filter(Boolean));
      for (const c of circulos) {
        c.crece = crecen.has(c);
        if (c.crece) { c.v += dt * 14; if (Math.floor(c.v) !== Math.floor(c.v - dt * 14)) A.sonido("toque"); }
        const r = radio(c), lento = c.crece ? 0.35 : 1;
        c.x += c.vx * dt * lento; c.y += c.vy * dt * lento;
        if (c.x < r) { c.x = r; c.vx = Math.abs(c.vx); } if (c.x > 1 - r) { c.x = 1 - r; c.vx = -Math.abs(c.vx); }
        if (c.y < r) { c.y = r; c.vy = Math.abs(c.vy); } if (c.y > 1.35 - r) { c.y = 1.35 - r; c.vy = -Math.abs(c.vy); }
      }
      // choques entre círculos
      for (let i = 0; i < circulos.length; i++) for (let j = i + 1; j < circulos.length; j++) {
        const a = circulos[i], b = circulos[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), m = radio(a) + radio(b);
        if (d < m) {
          if (a.crece || b.crece) return perder(a.crece ? a : b), (raf = requestAnimationFrame(bucle));
          const nx = dx / d, ny = dy / d, sp = (m - d) / 2; a.x -= nx * sp; a.y -= ny * sp; b.x += nx * sp; b.y += ny * sp;
          const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (vn > 0) { a.vx -= vn * nx; a.vy -= vn * ny; b.vx += vn * nx; b.vy += vn * ny; }
        }
      }
      for (const s of sierras) {
        s.x += s.vx * dt; s.y += s.vy * dt;
        if (s.x < s.r || s.x > 1 - s.r) s.vx *= -1; if (s.y < s.r || s.y > 1.35 - s.r) s.vy *= -1;
        for (const c of circulos) if (Math.hypot(c.x - s.x, c.y - s.y) < radio(c) + s.r) { if (c.crece) return perder(c), (raf = requestAnimationFrame(bucle)); if (c.v > 0) { c.v = Math.max(0, c.v - dt * 30); } }
      }
      total = Math.floor(circulos.reduce((s, c) => s + c.v, 0));
      if (total >= 100) { estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1); setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: "100", estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }), 400); }
    }
    flash = Math.max(0, flash - dt * 2);
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }
  function perder(c) { estado = "fin"; flash = 1; c.rojo = true; A.sonido("pierde"); setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: total + " / 100", botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }), 600); }

  function medidas() { const s = Math.min(L.w - 10, (L.h - 20) / 1.35); return { s, x0: (L.w - s) / 2, y0: (L.h - s * 1.35) / 2 }; }

  function dibujar(t) {
    const { ctx } = L, { s, x0, y0 } = medidas(), X = (x) => x0 + x * s, Y = (y) => y0 + y * s;
    ctx.fillStyle = flash > 0 ? `rgb(${200 + flash * 55},${200 - flash * 120},${200 - flash * 120})` : "#c8c8c8";
    ctx.fillRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#d4d4d4"; ctx.fillRect(x0, y0, s, s * 1.35);
    ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.font = `800 ${Math.round(s * 0.42)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(total, L.w / 2, Y(0.67));
    for (const c of circulos) {
      const r = radio(c) * s;
      ctx.fillStyle = c.rojo ? "#e8384f" : c.crece ? "#e8384f" : "#1a1a1a";
      ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), r, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `700 ${Math.max(12, Math.round(r * 0.8))}px Fredoka, sans-serif`;
      ctx.fillText(Math.floor(c.v), X(c.x), Y(c.y) + 1);
    }
    for (const sr of sierras) {
      ctx.save(); ctx.translate(X(sr.x), Y(sr.y)); ctx.rotate(t / 60); ctx.fillStyle = "#555";
      ctx.beginPath(); for (let i = 0; i < 12; i++) { const a = (i * Math.PI) / 6, rr = i % 2 ? sr.r * s * 0.7 : sr.r * s; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill(); ctx.restore();
    }
  }

  function circuloEn(e) {
    const r = L.cv.getBoundingClientRect(), { s, x0, y0 } = medidas(), x = (e.clientX - r.left - x0) / s, y = (e.clientY - r.top - y0) / s;
    let mejor = null, md = 1e9;
    for (const c of circulos) { const d = Math.hypot(c.x - x, c.y - y); if (d < radio(c) + 0.04 && d < md) { md = d; mejor = c; } }
    return mejor;
  }
  function abajo(e) { if (estado !== "juega") return; dedos[e.pointerId] = circuloEn(e); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }
  function arriba(e) { delete dedos[e.pointerId]; }

  App.registrar({
    id: "cien",
    nombre: { es: "Cien", en: "Hundred", pt: "Cem" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      armar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
