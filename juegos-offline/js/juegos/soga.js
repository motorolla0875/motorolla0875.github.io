// ── CORTAR LA SOGA ──
// Deslizá el dedo sobre una soga para cortarla. Hacé que el caramelo llegue a la boca del monstruito.
// Juntá las 3 estrellas en el camino para sacar la mejor nota.

(() => {
  // mundo de 10 x 16
  const NIV = [
    { sogas: [[5, 2, 5]], dulce: [5, 7], boca: [5, 13.5], estrellas: [[5, 9], [5, 10.5], [5, 12]] },
    { sogas: [[2, 2, 6]], dulce: [2, 8], boca: [7.5, 13], estrellas: [[4, 9.5], [6, 10.5], [7.2, 11.6]] },
    { sogas: [[2, 2, 4.5], [8, 2, 4.5]], dulce: [5, 5.5], boca: [2.5, 13.5], estrellas: [[6.5, 7], [4, 9], [2.5, 11.5]] },
    { sogas: [[8.5, 1.5, 7]], dulce: [8.5, 8.5], boca: [2, 12], estrellas: [[6.5, 10], [4.5, 11], [3, 11.6]] },
    { sogas: [[1.5, 2, 4], [5, 1, 5], [8.5, 2, 4]], dulce: [5, 6], boca: [8, 14], estrellas: [[3, 7.5], [7, 9], [8, 12]] },
    { sogas: [[2, 1.5, 3.5], [8, 1.5, 7]], dulce: [4, 4.5], boca: [8.2, 13.8], estrellas: [[6, 6], [7.5, 9], [8, 11.5]] },
  ];
  let A, L, raf, tAnt, nivel, pts, uniones, dulce, boca, estrellas, juntadas, estado, corte, rastro, come;

  function armar(n) {
    nivel = n;
    const d = NIV[(n - 1) % NIV.length], esp = Math.floor((n - 1) / NIV.length) % 2 === 1, fx = (x) => (esp ? 10 - x : x);
    pts = []; uniones = [];
    dulce = { x: fx(d.dulce[0]), y: d.dulce[1], px: fx(d.dulce[0]), py: d.dulce[1], fijo: false, dulce: true };
    pts.push(dulce);
    for (const [ax, ay, largo] of d.sogas) {
      const ancla = { x: fx(ax), y: ay, px: fx(ax), py: ay, fijo: true };
      pts.push(ancla);
      const dist = Math.hypot(dulce.x - ancla.x, dulce.y - ancla.y), n2 = Math.max(6, Math.round(largo * 3));
      const seg = largo / n2;
      let prev = ancla;
      for (let i = 1; i < n2; i++) {
        const k = i / n2, p = { x: ancla.x + (dulce.x - ancla.x) * k, y: ancla.y + (dulce.y - ancla.y) * k, fijo: false };
        p.px = p.x; p.py = p.y; pts.push(p);
        uniones.push({ a: prev, b: p, l: seg, viva: true });
        prev = p;
      }
      uniones.push({ a: prev, b: dulce, l: seg, viva: true });
    }
    boca = { x: fx(d.boca[0]), y: d.boca[1] };
    estrellas = d.estrellas.map(([x, y]) => ({ x: fx(x), y, tomada: false }));
    juntadas = 0; estado = "juega"; rastro = []; come = 0;
    A.sub(A.t("nivel") + " " + nivel);
  }

  function fisica(dt) {
    for (const p of pts) {
      if (p.fijo) continue;
      const vx = (p.x - p.px) * 0.995, vy = (p.y - p.py) * 0.995;
      p.px = p.x; p.py = p.y;
      p.x += vx; p.y += vy + 14 * dt * dt * (p.dulce ? 1 : 1);
    }
    for (let it = 0; it < 18; it++) for (const u of uniones) {
      if (!u.viva) continue;
      const dx = u.b.x - u.a.x, dy = u.b.y - u.a.y, d = Math.hypot(dx, dy) || 1e-6;
      if (d <= u.l) continue; // la soga solo tira, no empuja
      const dif = (d - u.l) / d;
      const wa = u.a.fijo ? 0 : u.b.dulce ? 0.8 : 0.5, wb = u.b.fijo ? 0 : u.b.dulce ? 0.2 : 0.5;
      const s = wa + wb || 1;
      u.a.x += (dx * dif * wa) / s; u.a.y += (dy * dif * wa) / s;
      u.b.x -= (dx * dif * wb) / s; u.b.y -= (dy * dif * wb) / s;
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = 1 / 60;
    if (estado === "juega") {
      fisica(dt);
      for (const e of estrellas) if (!e.tomada && Math.hypot(e.x - dulce.x, e.y - dulce.y) < 0.6) { e.tomada = true; juntadas++; A.sonido("estrella"); }
      const db = Math.hypot(boca.x - dulce.x, boca.y - dulce.y);
      come = db < 2.5 ? 1 : 0;
      if (db < 0.7) { estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1); setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: "⭐ " + juntadas + " / 3", estrellas: juntadas, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }), 500); }
      if (dulce.y > 17.5 || dulce.x < -2 || dulce.x > 12) { estado = "fin"; A.sonido("pierde"); setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: "🍬", botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }), 300); }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function medidas() { const s = Math.min((L.w - 10) / 10, (L.h - 10) / 16); return { s, x0: (L.w - s * 10) / 2, y0: (L.h - s * 16) / 2 }; }

  function dibujar(t) {
    const { ctx } = L, M = medidas(), X = (x) => M.x0 + x * M.s, Y = (y) => M.y0 + y * M.s, ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#d8b88a"; Util.redondeado(ctx, M.x0, M.y0, M.s * 10, M.s * 16, 18); ctx.fill();
    ctx.fillStyle = "rgba(150,100,50,.15)"; for (let i = 0; i < 16; i++) ctx.fillRect(M.x0, Y(i), M.s * 10, 2);
    // estrellas
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#ffc531";
    for (const e of estrellas) if (!e.tomada) { ctx.font = `${Math.round(M.s * 0.9 * (1 + Math.sin(ahora / 250 + e.x) * 0.06))}px sans-serif`; ctx.fillText("⭐", X(e.x), Y(e.y)); }
    // monstruito
    const bx = X(boca.x), by = Y(boca.y), br = M.s * 0.85;
    ctx.fillStyle = "#3ccf4e"; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill();
    ctx.fillStyle = "#2f9e44"; ctx.beginPath(); ctx.arc(bx - br * 0.6, by - br * 0.8, br * 0.25, 0, 7); ctx.arc(bx + br * 0.6, by - br * 0.8, br * 0.25, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx - br * 0.35, by - br * 0.3, br * 0.25, 0, 7); ctx.arc(bx + br * 0.35, by - br * 0.3, br * 0.25, 0, 7); ctx.fill();
    const mira = Math.atan2(Y(dulce.y) - by, X(dulce.x) - bx);
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(bx - br * 0.35 + Math.cos(mira) * br * 0.1, by - br * 0.3 + Math.sin(mira) * br * 0.1, br * 0.12, 0, 7); ctx.arc(bx + br * 0.35 + Math.cos(mira) * br * 0.1, by - br * 0.3 + Math.sin(mira) * br * 0.1, br * 0.12, 0, 7); ctx.fill();
    ctx.fillStyle = "#7a1030"; ctx.beginPath(); ctx.ellipse(bx, by + br * 0.35, br * 0.4, br * (0.1 + come * 0.25), 0, 0, 7); ctx.fill();
    // sogas
    ctx.lineCap = "round";
    for (const u of uniones) { if (!u.viva) continue; ctx.strokeStyle = "#8a5a2a"; ctx.lineWidth = Math.max(3, M.s * 0.12); ctx.beginPath(); ctx.moveTo(X(u.a.x), Y(u.a.y)); ctx.lineTo(X(u.b.x), Y(u.b.y)); ctx.stroke(); }
    for (const p of pts) if (p.fijo) { ctx.fillStyle = "#6a7388"; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), M.s * 0.22, 0, 7); ctx.fill(); ctx.fillStyle = "#c0c8d8"; ctx.beginPath(); ctx.arc(X(p.x), Y(p.y), M.s * 0.12, 0, 7); ctx.fill(); }
    // caramelo
    if (!(estado === "fin" && Math.hypot(boca.x - dulce.x, boca.y - dulce.y) < 0.8)) {
      const dx = X(dulce.x), dy = Y(dulce.y), r = M.s * 0.42;
      ctx.fillStyle = "#ff4d6d";
      for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(dx + s * r * 0.8, dy); ctx.lineTo(dx + s * r * 1.6, dy - r * 0.5); ctx.lineTo(dx + s * r * 1.6, dy + r * 0.5); ctx.fill(); }
      Util.bola(ctx, dx, dy, r, "#ff4d6d");
      ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(dx, dy, r * 0.6, 0.5, 2.5); ctx.stroke();
    }
    // rastro del corte
    rastro = rastro.filter((p) => ahora - p.t < 180);
    if (rastro.length > 1) { ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 4; ctx.beginPath(); rastro.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y)))); ctx.stroke(); }
  }

  const cruza = (p1, p2, p3, p4) => { const d = (a, b, c) => (c.x - a.x) * (b.y - a.y) - (c.y - a.y) * (b.x - a.x); return (d(p3, p4, p1) > 0) !== (d(p3, p4, p2) > 0) && (d(p1, p2, p3) > 0) !== (d(p1, p2, p4) > 0); };
  function pos(e) { const r = L.cv.getBoundingClientRect(), M = medidas(); return { x: (e.clientX - r.left - M.x0) / M.s, y: (e.clientY - r.top - M.y0) / M.s }; }
  function abajo(e) { corte = pos(e); rastro.push({ ...corte, t: performance.now() }); L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) {
    if (!corte || estado !== "juega") return;
    const p = pos(e);
    rastro.push({ ...p, t: performance.now() });
    let cortó = false;
    for (const u of uniones) if (u.viva && cruza(corte, p, u.a, u.b)) {
      // corta toda la soga desde ese punto (todas las uniones de esa cadena hacia el caramelo quedan sueltas)
      u.viva = false; cortó = true;
    }
    if (cortó) A.sonido("pop");
    corte = p;
  }
  function arriba() { corte = null; }

  App.registrar({
    id: "soga",
    nombre: { es: "Cortar la soga", en: "Snip the Rope", pt: "Corte a corda" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      armar(A.leer("nivel", 1));
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
