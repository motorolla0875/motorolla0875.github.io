// ── CORREDOR DE MULTITUD ──
// Arrastrá a los costados para elegir por qué puerta pasar: las azules suman o multiplican tu grupo, las rojas restan o dividen.
// Esquivá las trampas y al final enfrentá al grupo rival: ganás si llegás con más gente.

(() => {
  const ANCHO = 1;
  let A, L, raf, tAnt, nivel, z, x, cant, puertas, trampas, largo, rival, estado, dedo, xIni, efectos, pelea;

  function armar(n) {
    nivel = n; z = 0; x = 0; cant = 5; estado = "corre"; efectos = []; pelea = null;
    const rnd = Util.semilla(n * 331 + 5); largo = 120 + n * 15; puertas = []; trampas = [];
    let esperado = 5, primera = true;
    for (let zz = 18; zz < largo - 15; zz += 14 + rnd() * 6) {
      if (!primera && rnd() < 0.22 + Math.min(0.2, n * 0.02)) { trampas.push({ z: zz, tipo: rnd() < 0.5 ? "sierra" : "barra", x: rnd() * 1.4 - 0.7, fase: rnd() * 6 }); continue; }
      const buena = () => { const r = rnd(); return r < 0.45 ? { op: "+", v: 5 + Math.floor(rnd() * 25) } : r < 0.75 ? { op: "×", v: 2 } : { op: "×", v: 3 }; };
      const mala = () => (rnd() < 0.6 ? { op: "-", v: 5 + Math.floor(rnd() * 20) } : { op: "÷", v: 2 });
      const a = buena(), b = !primera && rnd() < 0.55 ? mala() : buena(); primera = false;
      const [izq, der] = rnd() < 0.5 ? [a, b] : [b, a];
      puertas.push({ z: zz, izq, der, usada: false });
      const mejor = Math.max(aplicar(esperado, izq), aplicar(esperado, der)); esperado = Math.min(mejor, 400);
    }
    rival = Math.max(5, Math.floor(esperado * (0.45 + Math.min(0.35, n * 0.03))));
    sub();
  }
  function aplicar(c, p) { return Math.max(0, p.op === "+" ? c + p.v : p.op === "-" ? c - p.v : p.op === "×" ? c * p.v : Math.floor(c / p.v)); }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  👥 " + cant); }
  function radio() { return Math.min(0.85, 0.08 + Math.sqrt(cant) * 0.035); }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "corre" && dt > 0) {
      z += 9 * dt;
      const R = radio(); x = Math.max(-ANCHO + R * 0.6, Math.min(ANCHO - R * 0.6, x));
      for (const p of puertas) if (!p.usada && z >= p.z) {
        p.usada = true; const lado = x < 0 ? p.izq : p.der, antes = cant; cant = aplicar(cant, lado);
        efectos.push({ s: lado.op + lado.v, col: cant >= antes ? "#3fd16a" : "#ff3b4e", t: performance.now() });
        A.sonido(cant >= antes ? "estrella" : "error"); sub();
        if (cant <= 0) return perder(), (raf = requestAnimationFrame(bucle));
      }
      for (const tr of trampas) {
        if (Math.abs(z - tr.z) > 0.8) continue;
        const tx = tr.tipo === "sierra" ? Math.sin(t / 500 + tr.fase) * 0.7 : tr.x;
        const golpe = Math.max(0, R - Math.abs(x - tx) + 0.15);
        if (golpe > 0 && !tr.hecho) { tr.hecho = true; const pierde = Math.max(1, Math.round(cant * Math.min(0.6, golpe * 1.4))); cant -= pierde; efectos.push({ s: "-" + pierde, col: "#ff3b4e", t: performance.now() }); A.sonido("corte"); sub(); if (cant <= 0) return perder(), (raf = requestAnimationFrame(bucle)); }
      }
      if (z >= largo) { estado = "pelea"; pelea = { t: 0, yo: cant, el: rival }; A.sonido("golpe"); }
    } else if (estado === "pelea" && dt > 0) {
      pelea.t += dt;
      if (pelea.t > 0.6 && pelea.yo > 0 && pelea.el > 0) {
        const q = Math.max(1, Math.ceil(Math.min(pelea.yo, pelea.el) * dt * 1.8));
        pelea.yo -= q; pelea.el -= q; cant = Math.max(0, pelea.yo); sub();
        if (Math.random() < 0.3) A.sonido("pop");
      }
      if (pelea.yo <= 0 || pelea.el <= 0) { if (pelea.el <= 0 && pelea.yo > 0) ganar(); else perder(); }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }
  function ganar() { estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1); const r = pelea.yo; A.ventana({ titulo: A.t("ganaste"), texto: "👥 " + r, estrellas: r >= rival ? 3 : r >= rival / 3 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }
  function perder() { estado = "fin"; A.sonido("pierde"); setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: "👥 0", botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }), 500); }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, hor = H * 0.28, camZ = z - 4, camH = 3.2, foco = H * 0.55;
    const P = (wx, wz) => { const dz = Math.max(0.3, wz - camZ); return [W / 2 + (wx * W * 0.42 * 2.2) / dz * 1.0, hor + (camH * foco) / dz]; };
    const S = (wz) => (W * 0.42 * 2.2) / Math.max(0.3, wz - camZ);
    const g = ctx.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, "#7ad0ff"); g.addColorStop(1, "#d8f4ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, hor);
    ctx.fillStyle = "#4aa8e0"; ctx.fillRect(0, hor, W, H - hor);
    // pista
    const z1 = camZ + 0.5, z2 = Math.min(largo + 8, camZ + 90);
    const [a1x, a1y] = P(-ANCHO, z1), [b1x] = P(ANCHO, z1), [a2x, a2y] = P(-ANCHO, z2), [b2x] = P(ANCHO, z2);
    ctx.fillStyle = "#e8e2f4"; ctx.beginPath(); ctx.moveTo(a1x, a1y); ctx.lineTo(b1x, a1y); ctx.lineTo(b2x, a2y); ctx.lineTo(a2x, a2y); ctx.fill();
    ctx.fillStyle = "#d4cce8"; for (let zz = Math.ceil(z1 / 4) * 4; zz < z2; zz += 8) { const [p1x, p1y] = P(-ANCHO, zz), [q1x] = P(ANCHO, zz), [p2x, p2y] = P(-ANCHO, zz + 4), [q2x] = P(ANCHO, zz + 4); ctx.beginPath(); ctx.moveTo(p1x, p1y); ctx.lineTo(q1x, p1y); ctx.lineTo(q2x, p2y); ctx.lineTo(p2x, p2y); ctx.fill(); }
    // meta
    if (largo < z2) { const [mx, my] = P(-ANCHO, largo), [nx] = P(ANCHO, largo), h = S(largo) * 0.08; for (let k = 0; k < 10; k++) { ctx.fillStyle = k % 2 ? "#fff" : "#1a1030"; ctx.fillRect(mx + ((nx - mx) * k) / 10, my - h, (nx - mx) / 10, h); } }
    // cosas de lejos a cerca
    const cosas = [];
    for (const p of puertas) if (p.z > camZ + 0.5 && p.z < z2) cosas.push({ z: p.z, f: () => dibPuerta(ctx, p, P, S) });
    for (const tr of trampas) if (tr.z > camZ + 0.5 && tr.z < z2) cosas.push({ z: tr.z, f: () => dibTrampa(ctx, tr, P, S, t) });
    if (largo + 2 < z2) cosas.push({ z: largo + 2, f: () => dibGrupo(ctx, 0, largo + 2, estado === "pelea" || estado === "fin" ? Math.max(0, pelea ? pelea.el : rival) : rival, "#ff3b4e", P, S, t, false) });
    cosas.push({ z: z, f: () => dibGrupo(ctx, x, z, cant, "#3d8bff", P, S, t, true) });
    cosas.sort((a, b) => b.z - a.z).forEach((c) => c.f());
    const ahora = performance.now();
    efectos = efectos.filter((e) => ahora - e.t < 800);
    for (const e of efectos) { const q = (ahora - e.t) / 800; ctx.globalAlpha = 1 - q; ctx.fillStyle = e.col; ctx.font = "800 34px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText(e.s, W / 2, H * 0.5 - q * 60); ctx.globalAlpha = 1; }
    // barra de progreso
    ctx.fillStyle = "rgba(0,0,0,.2)"; Util.redondeado(ctx, W * 0.2, 12, W * 0.6, 10, 5); ctx.fill();
    ctx.fillStyle = "#ffd23d"; Util.redondeado(ctx, W * 0.2, 12, W * 0.6 * Math.min(1, z / largo), 10, 5); ctx.fill();
    if (z < 3 && estado === "corre") { ctx.fillStyle = "#1a3a6a"; ctx.font = "700 17px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText(({ es: "Arrastrá a los costados", en: "Drag left and right", pt: "Arraste para os lados" })[A.idioma], W / 2, H * 0.2); }
  }
  function dibPuerta(ctx, p, P, S) {
    for (const [lado, d] of [[-1, p.izq], [1, p.der]]) {
      const [x1, y] = P(lado < 0 ? -ANCHO : 0.03, p.z), [x2] = P(lado < 0 ? -0.03 : ANCHO, p.z), h = S(p.z) * 0.55, buena = d.op === "+" || d.op === "×";
      ctx.fillStyle = p.usada ? "rgba(200,200,200,.3)" : buena ? "rgba(61,139,255,.55)" : "rgba(255,59,78,.55)"; ctx.fillRect(x1, y - h, x2 - x1, h);
      ctx.strokeStyle = buena ? "#1a5ac8" : "#a0142a"; ctx.lineWidth = Math.max(1, h * 0.04); ctx.strokeRect(x1, y - h, x2 - x1, h);
      if (!p.usada) { ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.max(8, h * 0.35)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(d.op + d.v, (x1 + x2) / 2, y - h / 2); }
    }
  }
  function dibTrampa(ctx, tr, P, S, t) {
    const s = S(tr.z);
    if (tr.tipo === "sierra") {
      const tx = Math.sin(t / 500 + tr.fase) * 0.7, [x, y] = P(tx, tr.z), r = s * 0.18;
      ctx.save(); ctx.translate(x, y - r); ctx.rotate(t / 60); ctx.fillStyle = "#b8bcc8"; ctx.beginPath();
      for (let k = 0; k < 16; k++) { const a = (k / 16) * Math.PI * 2, rr = k % 2 ? r : r * 0.8; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } ctx.fill();
      ctx.fillStyle = "#6a6f80"; ctx.beginPath(); ctx.arc(0, 0, r * 0.25, 0, 7); ctx.fill(); ctx.restore();
    } else {
      const [x1, y] = P(tr.x - 0.3, tr.z), [x2] = P(tr.x + 0.3, tr.z), h = s * 0.12;
      ctx.fillStyle = "#ff7a1a"; ctx.fillRect(x1, y - h, x2 - x1, h); ctx.fillStyle = "#1a1030"; for (let k = 0; k < 6; k++) ctx.fillRect(x1 + ((x2 - x1) * k) / 6, y - h, (x2 - x1) / 12, h);
    }
  }
  function dibGrupo(ctx, gx, gz, n, col, P, S, t, yo) {
    const mostrar = Math.min(n, 160), R = Math.min(0.85, 0.08 + Math.sqrt(n) * 0.035), gold = Math.PI * (3 - Math.sqrt(5));
    const pts = [];
    for (let i = 0; i < mostrar; i++) { const r = R * Math.sqrt((i + 0.5) / mostrar), a = i * gold; pts.push([gx + Math.cos(a) * r, gz + Math.sin(a) * r * 0.8]); }
    pts.sort((a, b) => b[1] - a[1]);
    for (const [px, pz] of pts) {
      const [sx, sy] = P(px, pz), s = S(pz) * 0.085, b = Math.sin(t / 80 + px * 30) * s * 0.3;
      ctx.fillStyle = col; Util.redondeado(ctx, sx - s * 0.6, sy - s * 2.2 + b, s * 1.2, s * 1.6, s * 0.5); ctx.fill();
      ctx.beginPath(); ctx.arc(sx, sy - s * 2.6 + b, s * 0.55, 0, 7); ctx.fill();
      ctx.fillRect(sx - s * 0.5, sy - s * 0.7, s * 0.35, s * 0.7 + b); ctx.fillRect(sx + s * 0.15, sy - s * 0.7, s * 0.35, s * 0.7 - b);
    }
    const [lx, ly] = P(gx, gz + R + 0.2);
    ctx.font = "800 20px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
    const sc = S(gz) * 0.085; ctx.fillStyle = "rgba(0,0,0,.4)"; Util.redondeado(ctx, lx - 26, ly - sc * 3.4 - 28, 52, 26, 13); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.fillText(Math.max(0, n), lx, ly - sc * 3.4 - 3);
  }

  function abajo(e) { dedo = e.clientX; xIni = x; try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }
  function mueve(e) { if (dedo == null || estado !== "corre") return; x = xIni + ((e.clientX - dedo) / L.w) * 3; }

  App.registrar({
    id: "multitud",
    nombre: { es: "Multitud", en: "Crowd Run", pt: "Multidão" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo); L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", () => (dedo = null)); L.cv.addEventListener("pointercancel", () => (dedo = null));
      armar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
