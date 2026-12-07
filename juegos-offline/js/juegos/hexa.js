// ── HEXA SORT ──
// Arrastrá una pila de hexágonos a una casilla libre. Las pilas vecinas con el mismo color arriba se juntan.
// Cuando hay 10 o más del mismo color arriba, desaparecen y sumás puntos. Llegá a la meta antes de llenar el tablero.

(() => {
  const PAL = ["#ff4d6d", "#3d8bff", "#3ccf4e", "#ffc531", "#a45bff", "#29d4d0", "#ff8a1a"];
  const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
  let A, L, raf, nivel, celdas, ofertas, arr, ocupado, puntos, meta, colores, cola, fin, pops, radio;

  const clave = (q, r) => q + "," + r;
  function armar(n) {
    nivel = n; radio = n < 4 ? 2 : 3;
    colores = Math.min(3 + Math.floor((n + 1) / 2), PAL.length);
    meta = 40 + n * 25;
    celdas = new Map();
    for (let q = -radio; q <= radio; q++) for (let r = -radio; r <= radio; r++) if (Math.abs(q + r) <= radio) celdas.set(clave(q, r), { q, r, pila: [] });
    // algunas pilas de arranque
    const rnd = Util.semilla(n * 31 + 1), lista = [...celdas.values()];
    for (let i = 0; i < Math.min(2 + n, 6); i++) { const c = lista[Math.floor(rnd() * lista.length)]; if (!c.pila.length) c.pila = nuevaPila(rnd); }
    ofertas = [0, 1, 2].map(() => nuevaPila(Math.random));
    puntos = 0; cola = []; ocupado = false; fin = false; pops = []; arr = null;
    sub();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + puntos + " / " + meta); }

  function nuevaPila(rnd) {
    const p = [], tramos = 1 + Math.floor(rnd() * Math.min(3, colores - 1));
    let ult = -1;
    for (let i = 0; i < tramos; i++) {
      let c; do { c = Math.floor(rnd() * colores); } while (c === ult);
      ult = c;
      const k = 1 + Math.floor(rnd() * 3);
      for (let j = 0; j < k; j++) p.push(c);
    }
    return p;
  }
  const tope = (p) => p[p.length - 1];
  function racha(p) { if (!p.length) return 0; const c = tope(p); let k = 0; for (let i = p.length - 1; i >= 0 && p[i] === c; i--) k++; return k; }
  const vecinos = (c) => DIRS.map(([dq, dr]) => celdas.get(clave(c.q + dq, c.r + dr))).filter(Boolean);

  // resuelve las uniones de a un paso, con animación
  function procesar() {
    if (!cola.length) { ocupado = false; revisarFin(); return; }
    const c = cola.shift();
    if (!c.pila.length) return procesar();
    const col = tope(c.pila);
    // buscar un vecino con el mismo color arriba
    const v = vecinos(c).find((n) => n.pila.length && tope(n.pila) === col);
    if (v) {
      // pasa la racha del que tenga menos al que tenga más (así se ve más ordenado)
      const [de, a] = racha(v.pila) <= racha(c.pila) ? [v, c] : [c, v];
      const k = racha(de.pila);
      const movidas = de.pila.splice(de.pila.length - k, k);
      a.pila.push(...movidas);
      A.sonido("toque");
      cola.unshift(a, de, ...vecinos(a), ...vecinos(de));
      return setTimeout(procesar, 180);
    }
    if (racha(c.pila) >= 10) {
      const k = racha(c.pila);
      c.pila.splice(c.pila.length - k, k);
      puntos += k; sub(); A.sonido("limpiar");
      pops.push({ c, col, t: performance.now(), k });
      cola.unshift(c, ...vecinos(c));
      return setTimeout(procesar, 280);
    }
    procesar();
  }

  function revisarFin() {
    if (fin) return;
    if (puntos >= meta) { fin = true; A.sonido("gana"); A.guardar("nivel", nivel + 1); setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: puntos + " / " + meta, estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }), 400); return; }
    if ([...celdas.values()].every((c) => c.pila.length)) { fin = true; A.sonido("pierde"); setTimeout(() => A.ventana({ titulo: A.t("sin_lugar"), texto: puntos + " / " + meta, botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }), 400); }
  }

  function medidas() {
    const zonaH = L.h - 150, d = radio * 2 + 1;
    const s = Math.min((L.w - 20) / (d * 1.75), zonaH / (d * 1.55));
    return { s, cx: L.w / 2, cy: zonaH / 2 + 14, oy: L.h - 80 };
  }
  const centro = (c, M) => [M.cx + M.s * 1.732 * (c.q + c.r / 2), M.cy + M.s * 1.5 * c.r];

  function hex(ctx, x, y, s) { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + (i * Math.PI) / 3; ctx.lineTo(x + Math.cos(a) * s, y + Math.sin(a) * s * 0.62); } ctx.closePath(); }
  function dibujarPila(ctx, p, x, y, s, alto) {
    const g = Math.min(s * 0.16, 7);
    for (let i = 0; i < p.length; i++) {
      const yy = y - i * g;
      ctx.fillStyle = Util.tono(PAL[p[i]], -0.35); hex(ctx, x, yy + g * 0.6, s * 0.9); ctx.fill();
      ctx.fillStyle = PAL[p[i]]; hex(ctx, x, yy, s * 0.9); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 1.2; ctx.stroke();
    }
    if (alto && p.length) { ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(s * 0.5)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(racha(p), x, y - (p.length - 1) * g); }
  }

  function dibujar() {
    if (!L) return;
    const { ctx } = L, M = medidas(), ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    // meta
    const bw = Math.min(260, L.w - 40), bx = (L.w - bw) / 2;
    ctx.fillStyle = "rgba(20,5,50,.35)"; Util.redondeado(ctx, bx, 4, bw, 12, 6); ctx.fill();
    ctx.fillStyle = "#ffd43b"; Util.redondeado(ctx, bx, 4, Math.max(12, Math.min(1, puntos / meta) * bw), 12, 6); ctx.fill();
    const lista = [...celdas.values()].sort((a, b) => a.r - b.r || a.q - b.q);
    for (const c of lista) { const [x, y] = centro(c, M); ctx.fillStyle = "rgba(255,255,255,.14)"; hex(ctx, x, y, M.s * 0.95); ctx.fill(); }
    if (arr) { const dest = celdaEn(arr.x, arr.y); if (dest && !dest.pila.length) { const [x, y] = centro(dest, M); ctx.fillStyle = "rgba(255,255,255,.4)"; hex(ctx, x, y, M.s * 0.95); ctx.fill(); } }
    for (const c of lista) { const [x, y] = centro(c, M); dibujarPila(ctx, c.pila, x, y, M.s, true); }
    pops = pops.filter((p) => ahora - p.t < 500);
    for (const p of pops) { const q = (ahora - p.t) / 500, [x, y] = centro(p.c, M); ctx.globalAlpha = 1 - q; ctx.fillStyle = PAL[p.col]; ctx.font = "800 22px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText("+" + p.k, x, y - 20 - q * 40); ctx.globalAlpha = 1; }
    // ofertas
    ofertas.forEach((p, i) => {
      if (!p || (arr && arr.i === i)) return;
      const x = L.w / 2 + (i - 1) * Math.min(110, L.w / 3.3), y = M.oy;
      ctx.fillStyle = "rgba(255,255,255,.12)"; Util.redondeado(ctx, x - 44, y - 50, 88, 80, 16); ctx.fill();
      dibujarPila(ctx, p, x, y + 10, M.s * 0.85, false);
    });
    if (arr) dibujarPila(ctx, ofertas[arr.i], arr.x, arr.y, M.s, false);
    raf = requestAnimationFrame(dibujar);
  }

  function celdaEn(x, y) { const M = medidas(); let mejor = null, md = M.s * 0.9; for (const c of celdas.values()) { const [cx, cy] = centro(c, M), d = Math.hypot(cx - x, (cy - y) * 1.2); if (d < md) { md = d; mejor = c; } } return mejor; }
  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) {
    if (ocupado || fin) return;
    const [x, y] = pos(e), M = medidas();
    for (let i = 0; i < 3; i++) { const ox = L.w / 2 + (i - 1) * Math.min(110, L.w / 3.3); if (ofertas[i] && Math.abs(x - ox) < 50 && Math.abs(y - M.oy) < 60) { arr = { i, x, y: y - 50 }; A.sonido("toque"); L.cv.setPointerCapture(e.pointerId); return; } }
  }
  function mueve(e) { if (!arr) return; const [x, y] = pos(e); arr.x = x; arr.y = y - 50; }
  function arriba() {
    if (!arr) return;
    const d = celdaEn(arr.x, arr.y), i = arr.i; arr = null;
    if (!d || d.pila.length) return;
    d.pila = ofertas[i]; ofertas[i] = null; A.sonido("caer");
    if (ofertas.every((o) => !o)) ofertas = [0, 1, 2].map(() => nuevaPila(Math.random));
    ocupado = true; cola = [d]; setTimeout(procesar, 150);
  }

  App.registrar({
    id: "hexa",
    nombre: { es: "Hexa Sort", en: "Hexa Sort", pt: "Hexa Sort" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      armar(A.leer("nivel", 1));
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
