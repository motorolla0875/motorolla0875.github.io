// ── DIBUJAR EL CAMINO ──
// Dibujá un camino desde cada personaje hasta su puerta del mismo color.
// Los caminos no se pueden cruzar ni pasar por las paredes. Cuando están todos, ¡caminan!

(() => {
  const COLS = ["#ff4d6d", "#3d8bff", "#3ccf4e", "#ffb020"];
  let A, L, raf, tAnt, nivel, pares, paredes, caminos, trazando, estado, avance;

  function armar(n) {
    nivel = n;
    const rnd = Util.semilla(n * 271 + 5);
    const k = Math.min(2 + Math.floor((n - 1) / 3), 4);
    for (let intento = 0; intento < 200; intento++) {
      pares = []; paredes = [];
      const libre = (x, y) => pares.every((p) => Math.hypot(p.a[0] - x, p.a[1] - y) > 0.22 && Math.hypot(p.b[0] - x, p.b[1] - y) > 0.22);
      for (let i = 0; i < k; i++) {
        let a, b;
        for (let t = 0; t < 50; t++) { a = [0.12 + rnd() * 0.76, 0.12 + rnd() * 1.36]; if (libre(...a)) break; }
        for (let t = 0; t < 50; t++) { b = [0.12 + rnd() * 0.76, 0.12 + rnd() * 1.36]; if (libre(...b) && Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.5) break; }
        pares.push({ a, b, col: COLS[i] });
      }
      // que al menos dos líneas rectas se crucen (si no, es muy fácil)
      let cruces = 0;
      for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) if (cruza(pares[i].a, pares[i].b, pares[j].a, pares[j].b)) cruces++;
      if (cruces >= Math.min(k - 1, 2)) break;
    }
    if (n >= 3) {
      const np = Math.min(1 + Math.floor(n / 4), 3);
      for (let i = 0; i < np; i++) {
        for (let t = 0; t < 40; t++) {
          const x = 0.1 + rnd() * 0.6, y = 0.2 + rnd() * 1.2, w = 0.2 + rnd() * 0.15;
          const r = [x, y, x + w, y + 0.05];
          if (pares.every((p) => !dentroR(p.a, r, 0.1) && !dentroR(p.b, r, 0.1))) { paredes.push(r); break; }
        }
      }
    }
    caminos = pares.map(() => null); trazando = null; estado = "dibuja"; avance = 0;
    A.sub(A.t("nivel") + " " + nivel);
  }
  const dentroR = (p, r, m) => p[0] > r[0] - m && p[0] < r[2] + m && p[1] > r[1] - m && p[1] < r[3] + m;
  function cruza(p1, p2, p3, p4) {
    const d = (a, b, c) => (c[0] - a[0]) * (b[1] - a[1]) - (c[1] - a[1]) * (b[0] - a[0]);
    const d1 = d(p3, p4, p1), d2 = d(p3, p4, p2), d3 = d(p1, p2, p3), d4 = d(p1, p2, p4);
    return ((d1 > 0) !== (d2 > 0)) && ((d3 > 0) !== (d4 > 0));
  }
  function segParedes(a, b) {
    for (const r of paredes) {
      const c = [[r[0], r[1]], [r[2], r[1]], [r[2], r[3]], [r[0], r[3]]];
      for (let i = 0; i < 4; i++) if (cruza(a, b, c[i], c[(i + 1) % 4])) return true;
      if (dentroR(b, r, 0)) return true;
    }
    return false;
  }
  function chocaOtros(a, b, yo) {
    for (let j = 0; j < caminos.length; j++) {
      if (j === yo || !caminos[j]) continue;
      const c = caminos[j];
      for (let i = 0; i < c.length - 1; i++) if (cruza(a, b, c[i], c[i + 1])) return true;
    }
    // tampoco pasar por encima de otro personaje o puerta
    for (let j = 0; j < pares.length; j++) if (j !== yo) for (const q of [pares[j].a, pares[j].b]) if (Math.hypot(b[0] - q[0], b[1] - q[1]) < 0.06) return true;
    return false;
  }

  function largo(c) { let l = 0; for (let i = 1; i < c.length; i++) l += Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); return l; }
  function enCamino(c, d) {
    for (let i = 1; i < c.length; i++) { const s = Math.hypot(c[i][0] - c[i - 1][0], c[i][1] - c[i - 1][1]); if (d <= s) { const k = d / s; return [c[i - 1][0] + (c[i][0] - c[i - 1][0]) * k, c[i - 1][1] + (c[i][1] - c[i - 1][1]) * k]; } d -= s; }
    return c[c.length - 1];
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "camina") {
      avance += dt * 0.42;
      // si dos personajes se acercan mucho en el mismo momento, chocan
      const pos = caminos.map((c) => enCamino(c, avance));
      for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
        const li = largo(caminos[i]), lj = largo(caminos[j]);
        if (avance < li && avance < lj && Math.hypot(pos[i][0] - pos[j][0], pos[i][1] - pos[j][1]) < 0.05) { estado = "fin"; A.sonido("pierde"); setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: "💥", botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }), 500); }
      }
      if (estado === "camina" && caminos.every((c) => avance >= largo(c))) { estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1); A.ventana({ titulo: A.t("ganaste"), texto: "🚪✨", estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function medidas() { const s = Math.min(L.w - 16, (L.h - 16) / 1.6); return { s, x0: (L.w - s) / 2, y0: (L.h - s * 1.6) / 2 }; }

  function personaje(ctx, x, y, r, col, t, anda) {
    const b = anda ? Math.abs(Math.sin(t / 90)) * r * 0.25 : 0;
    ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(x, y + r * 0.9, r * 0.7, r * 0.2, 0, 0, 7); ctx.fill();
    ctx.fillStyle = col; Util.redondeado(ctx, x - r * 0.55, y - r * 0.1 - b, r * 1.1, r, r * 0.4); ctx.fill();
    ctx.fillStyle = "#ffd8b0"; ctx.beginPath(); ctx.arc(x, y - r * 0.55 - b, r * 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(x - r * 0.18, y - r * 0.6 - b, r * 0.07, 0, 7); ctx.arc(x + r * 0.18, y - r * 0.6 - b, r * 0.07, 0, 7); ctx.fill();
    ctx.strokeStyle = "#a8402a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y - r * 0.42 - b, r * 0.15, anda ? 0.2 : 3.4, anda ? 2.9 : 6.0); ctx.stroke();
  }
  function puerta(ctx, x, y, r, col) {
    ctx.fillStyle = Util.tono(col, -0.35); Util.redondeado(ctx, x - r * 0.7, y - r * 1.1, r * 1.4, r * 2, r * 0.5); ctx.fill();
    ctx.fillStyle = col; Util.redondeado(ctx, x - r * 0.55, y - r * 0.95, r * 1.1, r * 1.75, r * 0.4); ctx.fill();
    ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.arc(x + r * 0.3, y, r * 0.1, 0, 7); ctx.fill();
  }

  function dibujar(t) {
    const { ctx } = L, M = medidas(), X = (x) => M.x0 + x * M.s, Y = (y) => M.y0 + y * M.s, r = M.s * 0.065;
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#fff8ec"; Util.redondeado(ctx, M.x0, M.y0, M.s, M.s * 1.6, 18); ctx.fill();
    for (const w of paredes) { ctx.fillStyle = "#5a4a78"; Util.redondeado(ctx, X(w[0]), Y(w[1]), (w[2] - w[0]) * M.s, (w[3] - w[1]) * M.s, 6); ctx.fill(); }
    caminos.forEach((c, i) => {
      const pts = trazando && trazando.i === i ? trazando.pts : c;
      if (!pts) return;
      ctx.strokeStyle = pares[i].col; ctx.globalAlpha = estado === "camina" ? 0.35 : 0.85; ctx.lineWidth = Math.max(5, M.s * 0.018); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); pts.forEach((p, k) => (k ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.stroke(); ctx.globalAlpha = 1;
    });
    if (trazando && trazando.error) { const p = trazando.pts[trazando.pts.length - 1]; ctx.fillStyle = "#ff2d3c"; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 10, 0, 7); ctx.fill(); }
    pares.forEach((p, i) => puerta(ctx, X(p.b[0]), Y(p.b[1]), r, p.col));
    pares.forEach((p, i) => {
      let q = p.a, anda = false;
      if (estado === "camina" || estado === "fin") { if (caminos[i]) { q = enCamino(caminos[i], avance); anda = avance < largo(caminos[i]); } }
      if (estado === "fin" && caminos[i] && avance >= largo(caminos[i])) return;
      personaje(ctx, X(q[0]), Y(q[1]), r, p.col, t, anda);
    });
    if (estado === "dibuja") { ctx.fillStyle = "#5a4a78"; ctx.font = "700 15px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(({ es: "Uní cada uno con su puerta", en: "Connect each one to their door", pt: "Ligue cada um à sua porta" })[A.idioma], L.w / 2, M.y0 + M.s * 1.6 - 16); }
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(), M = medidas(); return [(e.clientX - r.left - M.x0) / M.s, (e.clientY - r.top - M.y0) / M.s]; }
  function abajo(e) {
    if (estado !== "dibuja") return;
    const p = pos(e);
    const i = pares.findIndex((q) => Math.hypot(q.a[0] - p[0], q.a[1] - p[1]) < 0.09);
    if (i < 0) return;
    caminos[i] = null;
    trazando = { i, pts: [pares[i].a.slice()], error: false };
    A.sonido("toque"); L.cv.setPointerCapture(e.pointerId);
  }
  function mueve(e) {
    if (!trazando || trazando.error) return;
    const p = pos(e), u = trazando.pts[trazando.pts.length - 1];
    if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 0.012) return;
    if (p[0] < 0.02 || p[0] > 0.98 || p[1] < 0.02 || p[1] > 1.58) return;
    if (segParedes(u, p) || chocaOtros(u, p, trazando.i)) { trazando.error = true; trazando.pts.push(p); A.sonido("error"); return; }
    trazando.pts.push(p);
    const dest = pares[trazando.i].b;
    if (Math.hypot(p[0] - dest[0], p[1] - dest[1]) < 0.06) { trazando.pts.push(dest.slice()); terminarTrazo(); }
  }
  function terminarTrazo() {
    const tr = trazando; trazando = null;
    const dest = pares[tr.i].b, fin = tr.pts[tr.pts.length - 1];
    if (!tr.error && Math.hypot(fin[0] - dest[0], fin[1] - dest[1]) < 0.06) {
      caminos[tr.i] = tr.pts; A.sonido("ok");
      if (caminos.every(Boolean)) setTimeout(() => { if (L && estado === "dibuja") { estado = "camina"; avance = 0; } }, 400);
    }
  }
  function arriba() { if (trazando) terminarTrazo(); }

  App.registrar({
    id: "caminos",
    nombre: { es: "Dibujar el camino", en: "Draw the Path", pt: "Desenhe o caminho" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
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
