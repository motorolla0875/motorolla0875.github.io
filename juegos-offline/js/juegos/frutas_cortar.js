// ── CORTAR FRUTAS ──
// Deslizá el dedo para cortar las frutas que saltan. ¡No toques las bombas!
// Si se te caen 3 frutas sin cortar, perdés. Cortar varias de un solo tajo da combo.

(() => {
  const FR = [
    { e: "🍉", c: "#ff4d6d", r: 0.075 }, { e: "🍊", c: "#ff9f1a", r: 0.06 }, { e: "🍎", c: "#ff3b3b", r: 0.058 },
    { e: "🍋", c: "#ffe066", r: 0.055 }, { e: "🍍", c: "#ffc531", r: 0.07 }, { e: "🥝", c: "#9be15d", r: 0.05 }, { e: "🍑", c: "#ffb3a0", r: 0.058 },
  ];
  let A, L, raf, tAnt, cosas, mitades, manchas, rastro, puntos, record, falladas, estado, proximo, tiempo, textos, ultimoTajo;

  function empezar() {
    cosas = []; mitades = []; manchas = []; rastro = []; textos = [];
    puntos = 0; falladas = 0; estado = "juega"; proximo = 0.8; tiempo = 0;
    A.sub(A.t("record") + ": " + record);
  }

  function lanzar() {
    const n = 1 + Math.floor(Math.random() * Math.min(5, 1 + tiempo / 15));
    const bombaProb = Math.min(0.22, 0.05 + tiempo / 300);
    for (let i = 0; i < n; i++) {
      const x = 0.15 + Math.random() * 0.7, bomba = Math.random() < bombaProb;
      const f = FR[Math.floor(Math.random() * FR.length)];
      cosas.push({ x, y: 1.75, vx: (0.5 - x) * (0.4 + Math.random() * 0.4), vy: -(1.55 + Math.random() * 0.35), r: bomba ? 0.055 : f.r, f, bomba, rot: 0, vr: (Math.random() - 0.5) * 6, t0: tiempo + i * 0.12 });
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      tiempo += dt;
      proximo -= dt;
      if (proximo <= 0) { lanzar(); proximo = Math.max(0.7, 1.8 - tiempo / 60) + Math.random() * 0.6; }
      const G = 1.25;
      for (const c of cosas) {
        if (tiempo < c.t0) continue;
        c.vy += G * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
        if (c.y > 1.85 && c.vy > 0 && !c.fuera) { c.fuera = true; if (!c.bomba && !c.cortada) { falladas++; A.sonido("error"); if (falladas >= 3) perder(); } }
      }
      cosas = cosas.filter((c) => !c.fuera && !c.cortada);
      for (const m of mitades) { m.vy += G * dt; m.x += m.vx * dt; m.y += m.vy * dt; m.rot += m.vr * dt; }
      mitades = mitades.filter((m) => m.y < 2);
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function cortar(a, b) {
    let n = 0;
    for (const c of cosas) {
      if (c.cortada || tiempo < c.t0) continue;
      // distancia del centro al segmento del tajo
      const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1e-6;
      let k = ((c.x - a[0]) * dx + (c.y - a[1]) * dy) / l2; k = Math.max(0, Math.min(1, k));
      if (Math.hypot(c.x - (a[0] + dx * k), c.y - (a[1] + dy * k)) < c.r) {
        if (c.bomba) { explotar(c); return; }
        c.cortada = true; n++;
        const ang = Math.atan2(dy, dx);
        for (const s of [-1, 1]) mitades.push({ x: c.x, y: c.y, vx: c.vx + Math.cos(ang + Math.PI / 2) * s * 0.25, vy: c.vy * 0.3 - 0.15, rot: ang, vr: s * 4, f: c.f, lado: s, r: c.r });
        manchas.push({ x: c.x, y: c.y, col: c.f.c, t: performance.now(), r: c.r });
        puntos++; A.sonido("pop");
      }
    }
    if (n) {
      ultimoTajo.n += n;
      if (ultimoTajo.n >= 3 && !ultimoTajo.avisado) { ultimoTajo.avisado = true; puntos += ultimoTajo.n; textos.push({ s: "Combo ×" + ultimoTajo.n, t: performance.now(), x: b[0], y: b[1] }); A.sonido("limpiar"); }
      A.sub(A.t("puntos") + ": " + puntos + "  ·  " + A.t("record") + ": " + record);
    }
  }

  function explotar(c) {
    estado = "boom"; c.boom = performance.now(); A.sonido("pierde"); navigator.vibrate && navigator.vibrate(200);
    setTimeout(() => terminar(), 900);
  }
  function perder() { estado = "boom"; setTimeout(() => terminar(), 500); }
  function terminar() {
    if (!L) return;
    estado = "fin"; A.sonido("pierde");
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    A.sub(A.t("record") + ": " + record);
    A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] });
  }

  function medidas() { const s = Math.min(L.w, L.h / 1.75); return { s, x0: (L.w - s) / 2, y0: L.h - s * 1.75 }; }

  function dibujar(t) {
    const { ctx } = L, M = medidas(), X = (x) => M.x0 + x * M.s, Y = (y) => M.y0 + y * M.s, ahora = performance.now();
    // fondo de madera
    const g = ctx.createLinearGradient(0, 0, L.w, 0); g.addColorStop(0, "#7a4a24"); g.addColorStop(0.5, "#a06a3a"); g.addColorStop(1, "#7a4a24");
    ctx.fillStyle = g; ctx.fillRect(0, 0, L.w, L.h);
    ctx.strokeStyle = "rgba(60,30,10,.35)"; ctx.lineWidth = 3;
    for (let x = 0; x < L.w; x += L.w / 5) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, L.h); ctx.stroke(); }
    manchas = manchas.filter((m) => ahora - m.t < 2500);
    for (const m of manchas) { ctx.globalAlpha = 0.45 * (1 - (ahora - m.t) / 2500); ctx.fillStyle = m.col; ctx.beginPath(); ctx.arc(X(m.x), Y(m.y), m.r * M.s * 1.4, 0, 7); ctx.fill(); for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(X(m.x) + Math.cos(i * 1.3) * m.r * M.s * 1.8, Y(m.y) + Math.sin(i * 1.3) * m.r * M.s * 1.8, m.r * M.s * 0.3, 0, 7); ctx.fill(); } }
    ctx.globalAlpha = 1;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const c of cosas) {
      if (tiempo < c.t0) continue;
      ctx.save(); ctx.translate(X(c.x), Y(c.y)); ctx.rotate(c.rot);
      if (c.bomba) {
        const r = c.r * M.s;
        Util.bola(ctx, 0, 0, r, "#2a2a3a");
        ctx.strokeStyle = "#c08040"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -r); ctx.quadraticCurveTo(r * 0.4, -r * 1.4, r * 0.6, -r * 1.3); ctx.stroke();
        ctx.fillStyle = Math.floor(ahora / 80) % 2 ? "#ffd43b" : "#ff4d1a"; ctx.beginPath(); ctx.arc(r * 0.6, -r * 1.3, 4, 0, 7); ctx.fill();
        ctx.fillStyle = "#ff4d1a"; ctx.font = `800 ${Math.round(r)}px sans-serif`; ctx.fillText("✖", 0, 2);
        if (c.boom) { const q = Math.min(1, (ahora - c.boom) / 500); ctx.globalAlpha = 1 - q; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 0, r * (1 + q * 12), 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
      } else { ctx.font = `${Math.round(c.r * M.s * 2.1)}px sans-serif`; ctx.fillText(c.f.e, 0, 0); }
      ctx.restore();
    }
    for (const m of mitades) {
      ctx.save(); ctx.translate(X(m.x), Y(m.y)); ctx.rotate(m.rot);
      ctx.beginPath(); ctx.rect(-m.r * M.s * 1.3, m.lado < 0 ? -m.r * M.s * 1.3 : 0, m.r * M.s * 2.6, m.r * M.s * 1.3); ctx.clip();
      ctx.font = `${Math.round(m.r * M.s * 2.1)}px sans-serif`; ctx.fillText(m.f.e, 0, 0);
      ctx.restore();
    }
    // rastro del dedo
    rastro = rastro.filter((p) => ahora - p.t < 160);
    if (rastro.length > 1) {
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let i = 1; i < rastro.length; i++) { const k = i / rastro.length; ctx.strokeStyle = `rgba(255,255,255,${k})`; ctx.lineWidth = 2 + k * 9; ctx.beginPath(); ctx.moveTo(X(rastro[i - 1].x), Y(rastro[i - 1].y)); ctx.lineTo(X(rastro[i].x), Y(rastro[i].y)); ctx.stroke(); }
    }
    textos = textos.filter((e) => ahora - e.t < 900);
    for (const e of textos) { const q = (ahora - e.t) / 900; ctx.globalAlpha = 1 - q; ctx.font = "800 28px Fredoka, sans-serif"; ctx.lineWidth = 6; ctx.strokeStyle = "#6a1fb0"; ctx.fillStyle = "#ffd43b"; ctx.strokeText(e.s, X(e.x), Y(e.y) - q * 40); ctx.fillText(e.s, X(e.x), Y(e.y) - q * 40); ctx.globalAlpha = 1; }
    // puntos y cruces
    ctx.textAlign = "left"; ctx.font = "800 30px Fredoka, sans-serif"; ctx.fillStyle = "#ffd43b"; ctx.strokeStyle = "#4a2a10"; ctx.lineWidth = 5;
    ctx.strokeText(puntos, 14, 30); ctx.fillText(puntos, 14, 30);
    ctx.textAlign = "right"; ctx.font = "800 26px Fredoka, sans-serif";
    for (let i = 0; i < 3; i++) { ctx.fillStyle = i < falladas ? "#ff2d3c" : "rgba(255,255,255,.35)"; ctx.fillText("✖", L.w - 14 - i * 30, 28); }
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(), M = medidas(); return [(e.clientX - r.left - M.x0) / M.s, (e.clientY - r.top - M.y0) / M.s]; }
  let previo = null;
  function abajo(e) { if (estado !== "juega") return; previo = pos(e); ultimoTajo = { n: 0, avisado: false }; rastro.push({ x: previo[0], y: previo[1], t: performance.now() }); L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) {
    if (!previo || estado !== "juega") return;
    const p = pos(e);
    rastro.push({ x: p[0], y: p[1], t: performance.now() });
    if (Math.hypot(p[0] - previo[0], p[1] - previo[1]) > 0.008) cortar(previo, p);
    previo = p;
  }
  function arriba() { previo = null; }

  App.registrar({
    id: "cortar",
    nombre: { es: "Cortar frutas", en: "Fruit Slice", pt: "Cortar frutas" },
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
