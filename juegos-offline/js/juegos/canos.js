// ── CONECTAR CAÑOS ──
// Tocá los caños para girarlos y armá un camino para que el agua vaya de la canilla hasta la planta.
// Cuando todo esté conectado, el agua corre sola.

(() => {
  // bits: 1 arriba, 2 derecha, 4 abajo, 8 izquierda
  const DX = { 1: [0, -1], 2: [1, 0], 4: [0, 1], 8: [-1, 0] }, OP = { 1: 4, 2: 8, 4: 1, 8: 2 };
  const rot = (m) => ((m << 1) | (m >> 3)) & 15;
  let A, L, nivel, n, celdas, ini, fin, agua, anim, raf, ganado;

  function armar(k) {
    nivel = k; n = Math.min(8, 4 + Math.floor((k - 1) / 3)); ganado = false;
    const rnd = Util.semilla(k * 5333 + 17);
    // camino al azar (sin repetir celdas) desde la izquierda hasta la derecha
    let camino, logrado = false;
    for (let t = 0; t < 400; t++) {
      const y0 = Math.floor(rnd() * n); camino = [[0, y0]]; const vis = new Set([y0 * n]);
      let ok = false;
      for (let paso = 0; paso < n * n * 2; paso++) {
        const [x, y] = camino[camino.length - 1];
        if (x === n - 1 && camino.length >= n + Math.floor(k / 2)) { ok = true; break; }
        const op = [[1, 0], [0, 1], [0, -1], [-1, 0], [1, 0]].filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < n && ny < n && !vis.has(ny * n + nx); });
        if (!op.length) break;
        const [dx, dy] = op[Math.floor(rnd() * op.length)]; camino.push([x + dx, y + dy]); vis.add((y + dy) * n + x + dx);
      }
      if (ok) { logrado = true; break; }
    }
    if (!logrado) { const y0 = Math.floor(rnd() * n); camino = []; for (let x = 0; x < n; x++) camino.push([x, y0]); }
    celdas = Array.from({ length: n * n }, () => ({ m: 0, r: 0 }));
    for (let i = 0; i < camino.length; i++) {
      const [x, y] = camino[i]; let m = 0;
      const prev = i ? camino[i - 1] : [x - 1, y], next = i < camino.length - 1 ? camino[i + 1] : [x + 1, y];
      for (const [px, py] of [prev, next]) { const dx = px - x, dy = py - y; m |= dy < 0 ? 1 : dx > 0 ? 2 : dy > 0 ? 4 : 8; }
      celdas[y * n + x].m = m; celdas[y * n + x].camino = true;
    }
    ini = camino[0]; fin = camino[camino.length - 1];
    // el resto: caños al azar para confundir
    const formas = [5, 10, 3, 6, 12, 9, 7, 11, 13, 14];
    for (const c of celdas) if (!c.m) c.m = formas[Math.floor(rnd() * formas.length)];
    for (const c of celdas) { const g = Math.floor(rnd() * 4); for (let q = 0; q < g; q++) c.m = rot(c.m); c.r = 0; }
    calcular();
    while (ganado) { const c = celdas[ini[1] * n + ini[0]]; c.m = rot(c.m); calcular(); }
    A.sub(A.t("nivel") + " " + nivel);
    pintar();
  }
  function calcular() {
    agua = new Set(); const [sx, sy] = ini;
    if (!(celdas[sy * n + sx].m & 8)) return;
    const pila = [[sx, sy]]; agua.add(sy * n + sx);
    while (pila.length) {
      const [x, y] = pila.pop(), m = celdas[y * n + x].m;
      for (const b of [1, 2, 4, 8]) if (m & b) {
        const nx = x + DX[b][0], ny = y + DX[b][1];
        if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue;
        const v = ny * n + nx; if (agua.has(v) || !(celdas[v].m & OP[b])) continue;
        agua.add(v); pila.push([nx, ny]);
      }
    }
    const f = celdas[fin[1] * n + fin[0]];
    ganado = agua.has(fin[1] * n + fin[0]) && !!(f.m & 2);
  }
  function geo() { const s = Math.floor(Math.min((L.w - 110) / n, (L.h - 30) / n)); return { s, x0: (L.w - s * n) / 2, y0: (L.h - s * n) / 2 }; }
  function pintar() { cancelAnimationFrame(raf); const f = () => { if (!L) return; const sigue = dibujar(); if (sigue) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  function dibujar() {
    const { ctx } = L, { s, x0, y0 } = geo(); let sigue = false;
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#3a4a5a"; Util.redondeado(ctx, x0 - 6, y0 - 6, s * n + 12, s * n + 12, 12); ctx.fill();
    for (let i = 0; i < n * n; i++) {
      const c = celdas[i], x = x0 + (i % n) * s, y = y0 + Math.floor(i / n) * s, conAgua = agua.has(i);
      ctx.fillStyle = (i + Math.floor(i / n)) % 2 ? "#4a5a6a" : "#506070"; ctx.fillRect(x, y, s, s);
      if (Math.abs(c.r) > 0.01) { c.r *= 0.7; sigue = true; } else c.r = 0;
      ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.rotate(c.r);
      dibCano(ctx, c.m, s, conAgua);
      ctx.restore();
    }
    // canilla y planta
    const [ix, iy] = ini, [fx, fy] = fin, cy1 = y0 + (iy + 0.5) * s, cy2 = y0 + (fy + 0.5) * s;
    ctx.fillStyle = "#b8bcc8"; ctx.fillRect(x0 - 30, cy1 - s * 0.14, 30, s * 0.28); ctx.fillStyle = "#3d8bff"; ctx.fillRect(x0 - 30, cy1 - s * 0.08, 30, s * 0.16);
    ctx.font = `${Math.min(34, s * 0.7)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText("🚰", x0 - 26, cy1 - s * 0.45);
    ctx.fillStyle = "#b8bcc8"; ctx.fillRect(x0 + n * s, cy2 - s * 0.14, 14, s * 0.28);
    ctx.fillText(ganado ? "🌻" : "🌱", x0 + n * s + 32, cy2);
    void ix; void fx;
    return sigue;
  }
  function dibCano(ctx, m, s, conAgua) {
    const g = s * 0.3;
    ctx.lineCap = "butt";
    for (const [ancho, col] of [[g, "#8a8f9e"], [g * 0.78, "#c8ccd8"], [g * 0.45, conAgua ? "#3d9bff" : "#2a3440"]]) {
      ctx.strokeStyle = col; ctx.lineWidth = ancho;
      for (const b of [1, 2, 4, 8]) if (m & b) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(DX[b][0] * s / 2, DX[b][1] * s / 2); ctx.stroke(); }
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(0, 0, ancho / 2, 0, 7); ctx.fill();
    }
  }
  function toque(e) {
    if (ganado) return;
    const rc = L.cv.getBoundingClientRect(), { s, x0, y0 } = geo(), x = Math.floor((e.clientX - rc.left - x0) / s), y = Math.floor((e.clientY - rc.top - y0) / s);
    if (x < 0 || y < 0 || x >= n || y >= n) return;
    const c = celdas[y * n + x]; c.m = rot(c.m); c.r -= Math.PI / 2; A.sonido("metal");
    calcular(); pintar();
    if (ganado) { A.guardar("nivel", nivel + 1); setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 700); }
  }

  App.registrar({
    id: "canos",
    nombre: { es: "Conectar caños", en: "Pipe Connect", pt: "Conectar canos" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => celdas && dibujar());
      L.cv.addEventListener("pointerdown", toque);
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
