// ── NONOGRAMA ──
// Los números de cada fila y columna dicen cuántos cuadritos seguidos hay que pintar, en orden.
// Tocá para pintar. Con el botón ✖ marcás los que seguro van vacíos. Al terminar aparece un dibujo.

(() => {
  // dibujos propios (1 = pintado)
  const DIBUJOS = [
    ["01010", "11111", "11111", "01110", "00100"], // corazón
    ["00100", "01110", "11111", "00100", "00100"], // árbol
    ["10001", "11111", "10101", "11111", "01110"], // gato
    ["00100", "01110", "11111", "01010", "01010"], // casa
    ["01110", "10001", "10101", "10001", "01110"], // ojo
    ["0011100", "0111110", "1101011", "1111111", "1011101", "1100011", "0111110"], // cara
    ["0001000", "0011100", "0111110", "1111111", "0011100", "0011100", "0011100"], // flecha
    ["1100011", "1110111", "0111110", "0011100", "0111110", "1110111", "1100011"], // cruz
    ["0110110", "1111111", "1111111", "1111111", "0111110", "0011100", "0001000"], // corazón grande
    ["0000110", "0001111", "0011110", "0111100", "1111000", "1110000", "0100000"], // hoja
    ["0011111100", "0111111110", "1100110011", "1100110011", "1111111111", "1111111111", "1011111101", "1100000011", "0111111110", "0011111100"], // calavera simpática
    ["0000110000", "0001111000", "0011111100", "0111111110", "1111111111", "0000110000", "0000110000", "0000110000", "0001111000", "0011111100"], // pino
    ["0011001100", "0111111110", "1111111111", "1111111111", "1111111111", "0111111110", "0011111100", "0001111000", "0000110000", "0000000000"], // corazón 10
    ["0000000000", "0011111100", "0100000010", "1011001101", "1000000001", "1010000101", "1001111001", "0100000010", "0011111100", "0000000000"], // carita
  ];
  let A, L, nivel, sol, n, m, est, modo, pistasF, pistasC, ganado, arr;

  function armar(k) {
    nivel = k; ganado = false; modo = "pintar";
    if (k <= DIBUJOS.length) sol = DIBUJOS[k - 1].map((f) => f.split("").map(Number));
    else { const rnd = Util.semilla(k * 101 + 3), t = k < 25 ? 10 : 12; sol = Array.from({ length: t }, () => Array.from({ length: t }, () => (rnd() < 0.58 ? 1 : 0))); }
    n = sol.length; m = sol[0].length;
    est = sol.map((f) => f.map(() => 0)); // 0 vacío, 1 pintado, 2 marcado X
    pistasF = sol.map(pista); pistasC = Array.from({ length: m }, (_, c) => pista(sol.map((f) => f[c])));
    A.sub(A.t("nivel") + " " + nivel + " (" + m + "×" + n + ")");
    botones(); dibujar();
  }
  function pista(lin) { const r = []; let c = 0; for (const v of lin) { if (v) c++; else if (c) { r.push(c); c = 0; } } if (c) r.push(c); return r.length ? r : [0]; }
  function botones() { A.acciones([{ texto: modo === "pintar" ? "■ " + ({ es: "Pintar", en: "Fill", pt: "Pintar" })[A.idioma] : "✖ " + ({ es: "Marcar", en: "Mark", pt: "Marcar" })[A.idioma], clase: modo === "pintar" ? "azul" : "naranja", accion: () => { modo = modo === "pintar" ? "marcar" : "pintar"; botones(); } }]); }
  function geo() {
    const maxF = Math.max(...pistasF.map((p) => p.length)), maxC = Math.max(...pistasC.map((p) => p.length));
    const s = Math.floor(Math.min((L.w - 16) / (m + maxF * 0.62), (L.h - 16) / (n + maxC * 0.62)));
    const pw = maxF * 0.62 * s, ph = maxC * 0.62 * s, tot = pw + m * s, totH = ph + n * s;
    return { s, x0: (L.w - tot) / 2 + pw, y0: (L.h - totH) / 2 + ph };
  }
  function cumple(lin, p) { const q = pista(lin.map((v) => (v === 1 ? 1 : 0))); return q.length === p.length && q.every((v, i) => v === p[i]); }
  function dibujar() {
    if (!L || !sol) return;
    const { ctx } = L, { s, x0, y0 } = geo();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#fff"; ctx.fillRect(x0, y0, m * s, n * s);
    ctx.font = `700 ${s * 0.45}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    pistasF.forEach((p, f) => { const ok = cumple(est[f], p); ctx.fillStyle = ok ? "#9aa" : "#fff"; p.slice().reverse().forEach((v, i) => ctx.fillText(v, x0 - (i + 0.5) * s * 0.62, y0 + (f + 0.5) * s)); });
    pistasC.forEach((p, c) => { const ok = cumple(est.map((f) => f[c]), p); ctx.fillStyle = ok ? "#9aa" : "#fff"; p.slice().reverse().forEach((v, i) => ctx.fillText(v, x0 + (c + 0.5) * s, y0 - (i + 0.5) * s * 0.62)); });
    for (let f = 0; f < n; f++) for (let c = 0; c < m; c++) {
      const x = x0 + c * s, y = y0 + f * s, v = est[f][c];
      if (v === 1) { ctx.fillStyle = ganado ? "#6a3fe0" : "#2a2d4e"; ctx.fillRect(x + 1, y + 1, s - 2, s - 2); }
      else if (v === 2 && !ganado) { ctx.strokeStyle = "#ff6a7a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + s * 0.3, y + s * 0.3); ctx.lineTo(x + s * 0.7, y + s * 0.7); ctx.moveTo(x + s * 0.7, y + s * 0.3); ctx.lineTo(x + s * 0.3, y + s * 0.7); ctx.stroke(); }
    }
    ctx.strokeStyle = "#c8ccd8"; ctx.lineWidth = 1;
    for (let f = 0; f <= n; f++) { ctx.lineWidth = f % 5 === 0 ? 2.5 : 1; ctx.strokeStyle = f % 5 === 0 ? "#6a6f88" : "#c8ccd8"; ctx.beginPath(); ctx.moveTo(x0, y0 + f * s); ctx.lineTo(x0 + m * s, y0 + f * s); ctx.stroke(); }
    for (let c = 0; c <= m; c++) { ctx.lineWidth = c % 5 === 0 ? 2.5 : 1; ctx.strokeStyle = c % 5 === 0 ? "#6a6f88" : "#c8ccd8"; ctx.beginPath(); ctx.moveTo(x0 + c * s, y0); ctx.lineTo(x0 + c * s, y0 + n * s); ctx.stroke(); }
  }
  function celda(e) { const rc = L.cv.getBoundingClientRect(), { s, x0, y0 } = geo(), c = Math.floor((e.clientX - rc.left - x0) / s), f = Math.floor((e.clientY - rc.top - y0) / s); return c >= 0 && f >= 0 && c < m && f < n ? [f, c] : null; }
  function abajo(e) {
    if (ganado) return; const p = celda(e); if (!p) return;
    const [f, c] = p, obj = modo === "pintar" ? 1 : 2, nuevo = est[f][c] === obj ? 0 : obj;
    arr = { valor: nuevo }; aplicar(f, c); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {}
  }
  function mueve(e) { if (!arr) return; const p = celda(e); if (p) aplicar(...p); }
  function aplicar(f, c) {
    if (est[f][c] === arr.valor) return;
    est[f][c] = arr.valor; A.sonido(arr.valor === 1 ? "toque" : "madera");
    if (pistasF.every((p, i) => cumple(est[i], p)) && pistasC.every((p, i) => cumple(est.map((r) => r[i]), p))) {
      ganado = true; arr = null; A.guardar("nivel", nivel + 1);
      setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 900);
    }
    dibujar();
  }

  App.registrar({
    id: "nonograma",
    nombre: { es: "Nonograma", en: "Nonogram", pt: "Nonograma" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => dibujar());
      L.cv.addEventListener("pointerdown", abajo); L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", () => (arr = null)); L.cv.addEventListener("pointercancel", () => (arr = null));
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
