// ── PUENTES ──
// Uní las islas con puentes. El número de cada isla dice cuántos puentes salen de ella.
// Entre dos islas puede haber 1 o 2 puentes, siempre en línea recta y sin cruzarse. Todas tienen que quedar conectadas.
// Deslizá desde una isla hacia otra para poner un puente (otra vez = 2 puentes, otra vez = quitar).

(() => {
  const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]];
  let A, L, nivel, n, islas, puentes, arr, ganado;

  function generar(k) {
    const rnd = Util.semilla(k * 3907 + 29); n = Math.min(9, 6 + Math.floor(k / 4));
    const meta = Math.min(18, 5 + k);
    for (let t = 0; t < 50; t++) {
      const ocup = new Map(), isl = [], pts = [];
      const ponerIsla = (x, y) => { const id = isl.length; isl.push({ x, y, num: 0 }); ocup.set(y * n + x, "i" + id); return id; };
      ponerIsla(Math.floor(rnd() * n), Math.floor(rnd() * n));
      for (let paso = 0; paso < 400 && isl.length < meta; paso++) {
        const a = Math.floor(rnd() * isl.length), [dx, dy] = DIR[Math.floor(rnd() * 4)], largo = 2 + Math.floor(rnd() * 3);
        const { x, y } = isl[a], nx = x + dx * largo, ny = y + dy * largo;
        if (nx < 0 || ny < 0 || nx >= n || ny >= n || ocup.has(ny * n + nx)) continue;
        let libre = true; for (let q = 1; q < largo; q++) if (ocup.has((y + dy * q) * n + x + dx * q)) libre = false;
        if (!libre) continue;
        // que la isla nueva no quede pegada a otra
        if (DIR.some(([ex, ey]) => { const v = ocup.get((ny + ey) * n + nx + ex); return v && v[0] === "i" && nx + ex >= 0 && nx + ex < n; })) continue;
        const b = ponerIsla(nx, ny), cant = rnd() < 0.35 ? 2 : 1;
        for (let q = 1; q < largo; q++) ocup.set((y + dy * q) * n + x + dx * q, "p");
        pts.push({ a, b, cant }); isl[a].num += cant; isl[b].num += cant;
      }
      if (isl.length >= Math.min(meta, 5) || t === 49) return isl;
    }
  }
  function armar(k) {
    nivel = k; islas = generar(k);
    const xs = islas.map((i) => i.x), ys = islas.map((i) => i.y), ox = Math.floor((n - (Math.max(...xs) - Math.min(...xs) + 1)) / 2) - Math.min(...xs), oy = Math.floor((n - (Math.max(...ys) - Math.min(...ys) + 1)) / 2) - Math.min(...ys);
    islas.forEach((i) => { i.x += ox; i.y += oy; }); puentes = []; ganado = false; arr = null; A.sub(A.t("nivel") + " " + nivel); dibujar(); }
  function cuenta(i) { return puentes.reduce((s, p) => s + (p.a === i || p.b === i ? p.cant : 0), 0); }
  function geo() { const s = Math.min((L.w - 20) / n, (L.h - 20) / n); return { s, x0: (L.w - s * n) / 2, y0: (L.h - s * n) / 2 }; }
  function dibujar() {
    if (!L || !islas) return;
    const { ctx } = L, { s, x0, y0 } = geo(), P = (i) => [x0 + (islas[i].x + 0.5) * s, y0 + (islas[i].y + 0.5) * s];
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#2a8ac8"; Util.redondeado(ctx, x0 - 6, y0 - 6, s * n + 12, s * n + 12, 18); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.08)"; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { ctx.beginPath(); ctx.arc(x0 + (i + 0.5) * s, y0 + (j + 0.5) * s, 2, 0, 7); ctx.fill(); }
    for (const p of puentes) {
      const [ax, ay] = P(p.a), [bx, by] = P(p.b), hor = ay === by;
      ctx.strokeStyle = "#a8743a"; ctx.lineWidth = s * 0.09;
      const offs = p.cant === 2 ? [-s * 0.1, s * 0.1] : [0];
      for (const o of offs) { ctx.beginPath(); ctx.moveTo(ax + (hor ? 0 : o), ay + (hor ? o : 0)); ctx.lineTo(bx + (hor ? 0 : o), by + (hor ? o : 0)); ctx.stroke(); }
    }
    if (arr && arr.dest !== undefined) { const [ax, ay] = P(arr.de), [bx, by] = P(arr.dest); ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = s * 0.08; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by); ctx.stroke(); ctx.setLineDash([]); }
    islas.forEach((isla, i) => {
      const [x, y] = P(i), c = cuenta(i), r = s * 0.38, ok = c === isla.num, pasado = c > isla.num;
      ctx.fillStyle = "#e8d8a0"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.fillStyle = ok ? "#3fae5a" : pasado ? "#ff3b4e" : "#6ac04a"; ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${r}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(isla.num, x, y + 1);
    });
  }
  function islaEn(px, py) { const { s, x0, y0 } = geo(); const x = Math.floor((px - x0) / s), y = Math.floor((py - y0) / s); return islas.findIndex((i) => i.x === x && i.y === y); }
  function vecina(i, dx, dy) { const { x, y } = islas[i]; for (let q = 1; q < n; q++) { const j = islas.findIndex((o) => o.x === x + dx * q && o.y === y + dy * q); if (j >= 0) return j; } return -1; }
  function cruza(a, b) {
    const A1 = islas[a], B1 = islas[b];
    for (const p of puentes) {
      if (p.a === a || p.b === a || p.a === b || p.b === b) continue;
      const C = islas[p.a], D = islas[p.b];
      if (A1.y === B1.y && C.x === D.x) { const x = C.x, y = A1.y; if (x > Math.min(A1.x, B1.x) && x < Math.max(A1.x, B1.x) && y > Math.min(C.y, D.y) && y < Math.max(C.y, D.y)) return true; }
      if (A1.x === B1.x && C.y === D.y) { const x = A1.x, y = C.y; if (x > Math.min(C.x, D.x) && x < Math.max(C.x, D.x) && y > Math.min(A1.y, B1.y) && y < Math.max(A1.y, B1.y)) return true; }
    }
    return false;
  }
  function abajo(e) { if (ganado) return; const rc = L.cv.getBoundingClientRect(), i = islaEn(e.clientX - rc.left, e.clientY - rc.top); if (i < 0) return; arr = { de: i, x: e.clientX, y: e.clientY }; try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }
  function direccion(e) { const dx = e.clientX - arr.x, dy = e.clientY - arr.y; if (Math.hypot(dx, dy) < 15) return null; return Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]; }
  function mueve(e) { if (!arr) return; const d = direccion(e); const j = d ? vecina(arr.de, ...d) : -1; arr.dest = j >= 0 ? j : undefined; dibujar(); }
  function arriba(e) {
    if (!arr) return; const d = direccion(e), de = arr.de; arr = null;
    const j = d ? vecina(de, ...d) : -1;
    if (j < 0) { dibujar(); return; }
    const a = Math.min(de, j), b = Math.max(de, j), ex = puentes.find((p) => p.a === a && p.b === b);
    if (ex) { if (ex.cant === 1) ex.cant = 2; else puentes.splice(puentes.indexOf(ex), 1); A.sonido("madera"); }
    else { if (cruza(a, b)) { A.sonido("error"); dibujar(); return; } puentes.push({ a, b, cant: 1 }); A.sonido("madera"); }
    dibujar();
    if (islas.every((isla, i) => cuenta(i) === isla.num) && conectado()) { ganado = true; A.guardar("nivel", nivel + 1); setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 500); }
  }
  function conectado() { const vis = new Set([0]), pila = [0]; while (pila.length) { const i = pila.pop(); for (const p of puentes) { const o = p.a === i ? p.b : p.b === i ? p.a : -1; if (o >= 0 && !vis.has(o)) { vis.add(o); pila.push(o); } } } return vis.size === islas.length; }

  App.registrar({
    id: "puentes",
    nombre: { es: "Puentes", en: "Bridges", pt: "Pontes" },
    iniciar(api) {
      A = api; L = A.lienzo(() => dibujar());
      L.cv.addEventListener("pointerdown", abajo); L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba); L.cv.addEventListener("pointercancel", () => { arr = null; dibujar(); });
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
