// ── TANGRAM ──
// Armá la figura gris con las 7 piezas. Arrastrá cada pieza hasta su lugar; tocala para girarla.
// Cuando una pieza queda bien puesta, se acomoda sola.

(() => {
  // piezas del cuadrado clásico (lado 4)
  const BASE = [
    { k: "G", c: "#ff3b4e", p: [[0, 0], [4, 0], [2, 2]] },
    { k: "G", c: "#3d8bff", p: [[0, 0], [2, 2], [0, 4]] },
    { k: "C", c: "#ffd23d", p: [[4, 0], [4, 2], [3, 1]] },
    { k: "Q", c: "#3fd16a", p: [[2, 2], [3, 1], [4, 2], [3, 3]] },
    { k: "C", c: "#ff8a3d", p: [[2, 2], [3, 3], [1, 3]] },
    { k: "M", c: "#a45bff", p: [[4, 2], [4, 4], [2, 4]] },
    { k: "P", c: "#3dd6ff", p: [[0, 4], [1, 3], [3, 3], [2, 4]] },
  ];
  let A, L, nivel, slots, piezas, arr, ganado, vista;

  const centro = (p) => [p.reduce((a, v) => a + v[0], 0) / p.length, p.reduce((a, v) => a + v[1], 0) / p.length];
  const rotar = (p, q) => { let r = p.map((v) => v.slice()); for (let i = 0; i < q; i++) r = r.map(([x, y]) => [-y, x]); return r; };
  const mover = (p, dx, dy) => p.map(([x, y]) => [x + dx, y + dy]);
  function dentro(pt, poly) { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c; } return c; }
  function choca(a, b) {
    const xs = a.map((v) => v[0]), ys = a.map((v) => v[1]);
    for (let x = Math.min(...xs) + 0.125; x < Math.max(...xs); x += 0.25) for (let y = Math.min(...ys) + 0.125; y < Math.max(...ys); y += 0.25) if (dentro([x, y], a) && dentro([x, y], b)) return true;
    return false;
  }

  // arma una figura nueva juntando las piezas borde con borde (el nivel 1 es el cuadrado)
  function generar(k) {
    if (k === 1) return BASE.map((b) => ({ k: b.k, c: b.c, p: b.p }));
    const rnd = Util.semilla(k * 613 + 11);
    for (let intento = 0; intento < 30; intento++) {
      const orden = Util.mezclar(BASE.slice(), rnd), puestas = [];
      let ok = true;
      for (const b of orden) {
        const q = Math.floor(rnd() * 4), forma = rotar(b.p, q);
        if (!puestas.length) { puestas.push({ k: b.k, c: b.c, p: forma }); continue; }
        const verts = []; for (const s of puestas) for (const v of s.p) verts.push(v);
        const cands = [];
        for (const v of verts) for (const w of forma) {
          const cand = mover(forma, v[0] - w[0], v[1] - w[1]);
          const comp = cand.filter((c) => verts.some((u) => Math.abs(u[0] - c[0]) < 1e-6 && Math.abs(u[1] - c[1]) < 1e-6)).length;
          if (comp < 2 || puestas.some((s) => choca(cand, s.p))) continue;
          const todos = verts.concat(cand), ancho = Math.max(...todos.map((t) => t[0])) - Math.min(...todos.map((t) => t[0])), alto = Math.max(...todos.map((t) => t[1])) - Math.min(...todos.map((t) => t[1]));
          cands.push({ cand, val: Math.max(ancho, alto) * 2 + ancho * alto * 0.1 + rnd() * 3 });
        }
        if (!cands.length) { ok = false; break; }
        cands.sort((a, b2) => a.val - b2.val);
        puestas.push({ k: b.k, c: b.c, p: cands[Math.floor(rnd() * Math.min(3, cands.length))].cand });
      }
      if (ok) return puestas;
    }
    return BASE.map((b) => ({ k: b.k, c: b.c, p: b.p }));
  }

  function armar(k) {
    nivel = k; ganado = false;
    slots = generar(k);
    const todos = slots.flatMap((s) => s.p), mx = Math.min(...todos.map((v) => v[0])), my = Math.min(...todos.map((v) => v[1]));
    slots.forEach((s) => (s.p = mover(s.p, -mx, -my)));
    vista = { w: Math.max(...slots.flatMap((s) => s.p.map((v) => v[0]))), h: Math.max(...slots.flatMap((s) => s.p.map((v) => v[1]))) };
    // piezas sueltas en la bandeja (en la orientación base, girada al azar)
    piezas = BASE.map((b, i) => { const q = Math.floor(Math.random() * 4), forma = rotar(b.p, q), c = centro(forma); return { k: b.k, c: b.c, p: mover(forma, -c[0], -c[1]), q, x: 0, y: 0, puesta: false, i }; });
    slots.forEach((s) => (s.lleno = false));
    bandeja();
    A.sub(A.t("nivel") + " " + nivel);
    dibujar();
  }
  function geo() {
    const W = L.w, H = L.h, zona = H * 0.6, s = Math.min((W - 30) / vista.w, (zona - 30) / vista.h, 70);
    return { W, H, s, x0: (W - vista.w * s) / 2, y0: (zona - vista.h * s) / 2 + 6, zona };
  }
  function bandeja() {
    if (!L) return;
    const { W, H, zona, s } = geo(), libres = piezas.filter((p) => !p.puesta);
    libres.forEach((p, j) => { const col = j % 4, fila = Math.floor(j / 4); p.x = ((col + 0.5) * W) / 4 / s; p.y = (zona + (fila + 0.5) * (H - zona) / 2) / s; });
  }
  function dibujar() {
    if (!L || !slots) return;
    const { ctx } = L, { W, H, s, x0, y0, zona } = geo();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "rgba(0,0,0,.18)"; Util.redondeado(ctx, 8, zona + 4, W - 16, H - zona - 12, 16); ctx.fill();
    // silueta
    for (const sl of slots) poly(ctx, sl.p.map(([x, y]) => [x0 + x * s, y0 + y * s]), ganado ? sl.c : "#3a3e5e", ganado ? "#fff" : "#3a3e5e");
    for (const p of piezas) {
      if (p.puesta) { poly(ctx, p.puesta.p.map(([x, y]) => [x0 + x * s, y0 + y * s]), p.c, "rgba(255,255,255,.7)"); continue; }
      const enMano = arr && arr.p === p, esc = enMano ? s : s * 0.5;
      poly(ctx, p.p.map(([x, y]) => [p.x * s + x * esc, p.y * s + y * esc]), p.c, "rgba(255,255,255,.8)");
    }
  }
  function poly(ctx, pts, fill, borde) { ctx.beginPath(); pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = borde; ctx.lineWidth = 2; ctx.lineJoin = "round"; ctx.stroke(); }
  function encima(px, py) {
    const { s } = geo();
    for (let i = piezas.length - 1; i >= 0; i--) { const p = piezas[i]; if (p.puesta) continue; if (dentro([(px / s - p.x) * 2, (py / s - p.y) * 2], p.p) || Math.hypot(px / s - p.x, py / s - p.y) < 0.9) return p; }
    return null;
  }
  function abajo(e) {
    if (ganado) return;
    const rc = L.cv.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top, p = encima(px, py);
    if (!p) return;
    const { s } = geo(); arr = { p, dx: px / s - p.x, dy: py / s - p.y, px, py, movio: false };
    piezas.splice(piezas.indexOf(p), 1); piezas.push(p);
    try { L.cv.setPointerCapture(e.pointerId); } catch (er) {}
    dibujar();
  }
  function mueve(e) { if (!arr) return; const rc = L.cv.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top, { s } = geo(); if (Math.hypot(px - arr.px, py - arr.py) > 8) arr.movio = true; arr.p.x = px / s - arr.dx * (arr.movio ? 1 : 1); arr.p.y = py / s - arr.dy - (arr.movio ? 0.6 : 0); dibujar(); }
  function arriba() {
    if (!arr) return; const p = arr.p, movio = arr.movio; arr = null;
    if (!movio) { p.p = rotar(p.p, 1); p.q = (p.q + 1) % 4; A.sonido("toque"); bandeja(); dibujar(); return; }
    // ¿encaja en algún hueco del mismo tipo?
    const { s, x0, y0 } = geo(), cx = p.x - x0 / s, cy = p.y - y0 / s;
    for (const sl of slots) {
      if (sl.lleno || sl.k !== p.k) continue;
      const c = centro(sl.p); if (Math.hypot(c[0] - cx, c[1] - cy) > 0.8) continue;
      const rel = sl.p.map(([x, y]) => [x - c[0], y - c[1]]);
      const igual = rel.every((v) => p.p.some((w) => Math.abs(w[0] - v[0]) < 0.05 && Math.abs(w[1] - v[1]) < 0.05));
      if (!igual) continue;
      sl.lleno = true; p.puesta = { p: sl.p }; A.sonido("estrella");
      if (slots.every((x) => x.lleno)) { ganado = true; A.guardar("nivel", nivel + 1); setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 600); }
      break;
    }
    if (!p.puesta) A.sonido("madera");
    bandeja(); dibujar();
  }

  App.registrar({
    id: "tangram",
    nombre: { es: "Tangram", en: "Tangram", pt: "Tangram" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => { bandeja(); dibujar(); });
      L.cv.addEventListener("pointerdown", abajo); L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba); L.cv.addEventListener("pointercancel", () => { arr = null; bandeja(); dibujar(); });
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
