// ── BOLAS Y BLOQUES (estilo Ballz) ──
// Arrastrá el dedo para apuntar y soltá: salen todas tus bolas. Cada golpe le resta 1 al bloque.
// Agarrá los círculos verdes para tener más bolas. Si un bloque llega abajo, perdés.

(() => {
  const C = 7, F = 9;
  let A, L, raf, tAnt, bloques, extras, bolas, cant, ronda, origen, estado, apunta, salen, salidas, primeraX, record, chispas, sumadas;

  function m() {
    const c = Math.floor(Math.min((L.w - 12) / C, (L.h - 60) / (F + 1.2)));
    return { c, x0: Math.floor((L.w - c * C) / 2), y0: 36, piso: 36 + c * (F + 0.7), r: c * 0.13 };
  }

  function empezar() {
    bloques = []; extras = []; bolas = []; chispas = []; cant = 1; ronda = 0; estado = "apunta"; apunta = null; sumadas = 0;
    const M = m(); origen = M.x0 + (C * M.c) / 2;
    nuevaFila(); A.sub(A.t("record") + ": " + record);
  }

  function nuevaFila() {
    ronda++;
    for (const b of bloques) b.f++;
    for (const e of extras) e.f++;
    const libres = Util.mezclar([...Array(C).keys()]);
    const n = 1 + Math.floor(Math.random() * Math.min(5, 2 + ronda / 8));
    for (let i = 0; i < n; i++) bloques.push({ f: 1, c: libres[i], v: Math.random() < 0.25 ? ronda * 2 : ronda, golpe: 0 });
    extras.push({ f: 1, c: libres[n] });
    extras = extras.filter((e) => e.f < F);
    if (bloques.some((b) => b.f >= F)) return perder();
  }

  function perder() {
    estado = "fin"; A.sonido("pierde");
    const p = ronda;
    let txt = A.t("puntos") + ": " + p;
    if (p > record) { record = p; A.guardar("record", p); txt = A.t("nuevo_record") + "  " + p; }
    A.sub(A.t("record") + ": " + record);
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 500);
  }

  function lanzar(dx, dy) {
    estado = "vuela"; salidas = 0; primeraX = null; salen = { dx, dy, t: 0 }; sumadas = 0;
    A.sonido("toque");
  }

  function rect(b, M) { return { x: M.x0 + b.c * M.c + 2, y: M.y0 + b.f * M.c + 2, w: M.c - 4, h: M.c - 4 }; }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const M = m();
    if (estado === "vuela" && dt > 0) {
      const vel = M.c * 16;
      // salen de a una
      if (salidas < cant) { salen.t -= dt; if (salen.t <= 0) { bolas.push({ x: origen, y: M.piso - M.r, vx: salen.dx * vel, vy: salen.dy * vel }); salidas++; salen.t = 0.07; } }
      const pasos = 6;
      for (const b of bolas) {
        if (b.fuera) continue;
        for (let s = 0; s < pasos; s++) {
          b.x += (b.vx * dt) / pasos; b.y += (b.vy * dt) / pasos;
          if (b.x < M.x0 + M.r) { b.x = M.x0 + M.r; b.vx = Math.abs(b.vx); }
          if (b.x > M.x0 + C * M.c - M.r) { b.x = M.x0 + C * M.c - M.r; b.vx = -Math.abs(b.vx); }
          if (b.y < M.y0 + M.r) { b.y = M.y0 + M.r; b.vy = Math.abs(b.vy); }
          if (b.y >= M.piso - M.r && b.vy > 0) { b.fuera = true; b.y = M.piso - M.r; if (primeraX == null) primeraX = b.x; break; }
          for (const k of bloques) {
            const R = rect(k, M);
            const cx = Math.max(R.x, Math.min(b.x, R.x + R.w)), cy = Math.max(R.y, Math.min(b.y, R.y + R.h)), dx = b.x - cx, dy = b.y - cy;
            if (dx * dx + dy * dy < M.r * M.r) {
              if (b.x > R.x && b.x < R.x + R.w) b.vy = dy > 0 || (dy === 0 && b.vy < 0) ? Math.abs(b.vy) : -Math.abs(b.vy);
              else if (b.y > R.y && b.y < R.y + R.h) b.vx = dx > 0 || (dx === 0 && b.vx < 0) ? Math.abs(b.vx) : -Math.abs(b.vx);
              else { const d = Math.hypot(dx, dy) || 1, nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; } }
              b.x += (b.vx * dt) / pasos; b.y += (b.vy * dt) / pasos;
              k.v--; k.golpe = performance.now();
              if (k.v <= 0) { bloques.splice(bloques.indexOf(k), 1); A.sonido("pop"); const R2 = R; for (let i = 0; i < 8; i++) chispas.push({ x: R2.x + R2.w / 2, y: R2.y + R2.h / 2, vx: (Math.random() - 0.5) * 300, vy: (Math.random() - 0.5) * 300, t: performance.now(), col: colorDe(1) }); }
              else if (Math.random() < 0.3) A.sonido("caer");
              break;
            }
          }
          for (const e of extras) {
            if (e.tomada) continue;
            const ex = M.x0 + e.c * M.c + M.c / 2, ey = M.y0 + e.f * M.c + M.c / 2;
            if (Math.hypot(b.x - ex, b.y - ey) < M.c * 0.25 + M.r) { e.tomada = true; sumadas++; A.sonido("moneda"); }
          }
        }
        // evitar trayectorias casi horizontales
        if (Math.abs(b.vy) < vel * 0.08) b.vy = (b.vy < 0 ? -1 : 1) * vel * 0.08;
      }
      if (salidas >= cant && bolas.every((b) => b.fuera)) {
        bolas = []; cant += sumadas; extras = extras.filter((e) => !e.tomada);
        if (primeraX != null) origen = primeraX;
        estado = "apunta"; nuevaFila();
      }
    }
    dibujar(M, t);
    raf = requestAnimationFrame(bucle);
  }

  function colorDe(v) { const k = Math.min(1, v / Math.max(10, ronda * 1.5)); return `hsl(${200 - k * 200},85%,${55 - k * 5}%)`; }

  function dibujar(M, t) {
    const { ctx } = L, ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "rgba(10,2,30,.55)"; ctx.fillRect(M.x0, M.y0, C * M.c, M.piso - M.y0);
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(M.x0, M.piso); ctx.lineTo(M.x0 + C * M.c, M.piso); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "800 22px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ronda, L.w / 2, 18);
    for (const k of bloques) {
      const R = rect(k, M), sac = ahora - k.golpe < 80 ? 2 : 0;
      ctx.fillStyle = colorDe(k.v); Util.redondeado(ctx, R.x + sac, R.y, R.w, R.h, 6); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.2)"; Util.redondeado(ctx, R.x + 3, R.y + 3, R.w - 6, R.h * 0.35, 4); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(M.c * 0.36)}px Fredoka, sans-serif`; ctx.fillText(k.v, R.x + R.w / 2, R.y + R.h / 2 + 1);
    }
    for (const e of extras) {
      const ex = M.x0 + e.c * M.c + M.c / 2, ey = M.y0 + e.f * M.c + M.c / 2, p = 1 + Math.sin(ahora / 200) * 0.12;
      ctx.strokeStyle = "#3ccf4e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(ex, ey, M.c * 0.25 * p, 0, 7); ctx.stroke();
      ctx.fillStyle = "#3ccf4e"; ctx.beginPath(); ctx.arc(ex, ey, M.c * 0.11, 0, 7); ctx.fill();
    }
    chispas = chispas.filter((c) => ahora - c.t < 400);
    for (const c of chispas) { const q = (ahora - c.t) / 1000; ctx.globalAlpha = 1 - q * 2.5; ctx.fillStyle = c.col; ctx.fillRect(c.x + c.vx * q, c.y + c.vy * q, 5, 5); ctx.globalAlpha = 1; }
    for (const b of bolas) if (!b.fuera) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(b.x, b.y, M.r, 0, 7); ctx.fill(); }
    // bola de origen y cantidad
    if (estado !== "vuela" || salidas < cant) {
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(origen, M.piso - M.r, M.r, 0, 7); ctx.fill();
      ctx.font = "700 13px Fredoka, sans-serif"; ctx.fillText("x" + (estado === "vuela" ? cant - salidas : cant), origen, M.piso + 14);
    }
    if (apunta && estado === "apunta") {
      const d = dirApunta(); if (d) {
        ctx.fillStyle = "rgba(255,255,255,.8)";
        for (let i = 1; i < 14; i++) { ctx.beginPath(); ctx.arc(origen + d.dx * i * M.c * 0.55, M.piso - M.r + d.dy * i * M.c * 0.55, M.r * (1 - i / 18), 0, 7); ctx.fill(); }
      }
    }
  }

  function dirApunta() {
    const M = m();
    let dx = apunta.x - origen, dy = apunta.y - (M.piso - M.r);
    // también se puede apuntar tirando para abajo (como gomera)
    if (dy > 0) { dx = -(apunta.x - apunta.x0); dy = -(apunta.y - apunta.y0); }
    const d = Math.hypot(dx, dy); if (d < 10) return null;
    dx /= d; dy /= d;
    if (dy > -0.12) { dy = -0.12; const k = Math.hypot(dx, dy); dx /= k; dy /= k; }
    return { dx, dy };
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { if (estado !== "apunta") return; const [x, y] = pos(e); apunta = { x0: x, y0: y, x, y }; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) { if (!apunta) return; const [x, y] = pos(e); apunta.x = x; apunta.y = y; }
  function arriba() { if (!apunta || estado !== "apunta") { apunta = null; return; } const d = dirApunta(); apunta = null; if (d) lanzar(d.dx, d.dy); }

  App.registrar({
    id: "ballz",
    nombre: { es: "Bolas y bloques", en: "Balls & Bricks", pt: "Bolas e blocos" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
