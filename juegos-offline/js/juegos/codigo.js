// ── CÓDIGO SECRETO ──
// Adiviná la combinación secreta de 4 colores. Después de cada intento te dice:
// ● negra = color correcto en el lugar correcto · ○ blanca = color correcto en otro lugar.

(() => {
  const COL = ["#ff3b4e", "#3d8bff", "#3fd16a", "#ffd23d", "#a45bff", "#ff8a3d", "#6af0ff", "#ff7ad8"];
  let A, L, nivel, nCol, largo, maxInt, secreta, intentos, actual, ganado, perdido;

  function armar(k) {
    nivel = k; nCol = Math.min(8, 5 + Math.floor((k - 1) / 3)); largo = k >= 7 ? 5 : 4; maxInt = 10;
    secreta = Array.from({ length: largo }, () => Math.floor(Math.random() * nCol));
    intentos = []; actual = []; ganado = perdido = false;
    A.sub(A.t("nivel") + " " + nivel + "  ·  " + nCol + " " + ({ es: "colores", en: "colors", pt: "cores" })[A.idioma]);
    dibujar();
  }
  function evaluar(p) {
    let negras = 0, blancas = 0; const s = {}, q = {};
    for (let i = 0; i < largo; i++) { if (p[i] === secreta[i]) negras++; else { s[secreta[i]] = (s[secreta[i]] || 0) + 1; q[p[i]] = (q[p[i]] || 0) + 1; } }
    for (const c in q) blancas += Math.min(q[c], s[c] || 0);
    return { negras, blancas };
  }
  function geo() {
    const W = L.w, H = L.h, paleta = 64, filaH = Math.min(52, (H - paleta - 30) / (maxInt + 1)), r = Math.min(filaH * 0.38, (W - 120) / (largo * 2.6));
    return { W, H, filaH, r, x0: W / 2 - (largo * r * 2.6) / 2 - 20, y0: 10, py: H - paleta + 6 };
  }
  function dibujar() {
    if (!L || !secreta) return;
    const { ctx } = L, { W, H, filaH, r, x0, y0, py } = geo();
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#6a4a2a"; Util.redondeado(ctx, x0 - 20, y0, largo * r * 2.6 + 90, filaH * (maxInt + 1) + 10, 16); ctx.fill();
    // fila secreta arriba
    const fin = ganado || perdido;
    for (let i = 0; i < largo; i++) { const x = x0 + r * 1.3 + i * r * 2.6, y = y0 + filaH / 2 + 5; if (fin) Util.bola(ctx, x, y, r, COL[secreta[i]]); else { ctx.fillStyle = "#3a2a1a"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.fillStyle = "#c8a878"; ctx.font = `800 ${r}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", x, y + 1); } }
    ctx.fillStyle = "#4a3018"; ctx.fillRect(x0 - 10, y0 + filaH + 4, largo * r * 2.6 + 70, 3);
    for (let f = 0; f < maxInt; f++) {
      const y = y0 + (f + 1.5) * filaH + 8, it = intentos[f], esAct = f === intentos.length && !fin;
      if (esAct) { ctx.fillStyle = "rgba(255,255,255,.12)"; ctx.fillRect(x0 - 12, y - filaH / 2, largo * r * 2.6 + 74, filaH); }
      for (let i = 0; i < largo; i++) {
        const x = x0 + r * 1.3 + i * r * 2.6, c = it ? it.p[i] : esAct ? actual[i] : undefined;
        if (c !== undefined) Util.bola(ctx, x, y, r * 0.92, COL[c]); else { ctx.fillStyle = "#4a3018"; ctx.beginPath(); ctx.arc(x, y, r * 0.35, 0, 7); ctx.fill(); }
      }
      if (it) {
        const bx = x0 + largo * r * 2.6 + 18, pins = [...Array(it.negras).fill(1), ...Array(it.blancas).fill(2)];
        for (let k = 0; k < largo; k++) { const x = bx + (k % 3) * r * 0.75, yy = y - r * 0.4 + Math.floor(k / 3) * r * 0.8; ctx.fillStyle = pins[k] === 1 ? "#111" : pins[k] === 2 ? "#fff" : "#4a3018"; ctx.beginPath(); ctx.arc(x, yy, r * 0.25, 0, 7); ctx.fill(); }
      }
    }
    // paleta
    const pr = Math.min(22, (W - 20) / (nCol * 2.4 + 3));
    for (let c = 0; c < nCol; c++) Util.bola(ctx, 14 + pr * 1.2 + c * pr * 2.4, py + 26, pr, COL[c]);
    const bx = 14 + nCol * pr * 2.4 + pr * 0.4;
    ctx.font = `800 ${pr * 1.1}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#fff";
    ctx.fillText("⌫", bx + pr, py + 26);
  }
  function toque(e) {
    if (ganado || perdido) return;
    const rc = L.cv.getBoundingClientRect(), px = e.clientX - rc.left, py2 = e.clientY - rc.top, { W, filaH, r, x0, y0, py } = geo();
    const pr = Math.min(22, (W - 20) / (nCol * 2.4 + 3));
    if (py2 > py - 4) {
      for (let c = 0; c < nCol; c++) if (Math.hypot(px - (14 + pr * 1.2 + c * pr * 2.4), py2 - (py + 26)) < pr * 1.2) { if (actual.length < largo) { actual.push(c); A.sonido("ficha"); if (actual.length === largo) probar(); } dibujar(); return; }
      const bx = 14 + nCol * pr * 2.4 + pr * 0.4; if (Math.abs(px - bx - pr) < pr * 1.3) { actual.pop(); A.sonido("toque"); dibujar(); }
      return;
    }
    // tocar un hueco de la fila actual lo borra
    const f = intentos.length, y = y0 + (f + 1.5) * filaH + 8;
    if (Math.abs(py2 - y) < filaH / 2) for (let i = 0; i < actual.length; i++) if (Math.abs(px - (x0 + r * 1.3 + i * r * 2.6)) < r * 1.2) { actual.splice(i, 1); dibujar(); return; }
  }
  function probar() {
    const res = evaluar(actual); intentos.push({ p: actual, ...res }); actual = [];
    A.sonido(res.negras === largo ? "estrella" : "madera");
    if (res.negras === largo) {
      ganado = true; A.guardar("nivel", nivel + 1); const n = intentos.length;
      setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), texto: n + " / " + maxInt, estrellas: n <= 5 ? 3 : n <= 7 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 700);
    } else if (intentos.length >= maxInt) {
      perdido = true; setTimeout(() => { A.sonido("pierde"); A.ventana({ titulo: A.t("perdiste"), botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }); }, 900);
    }
    dibujar();
  }

  App.registrar({
    id: "codigo",
    nombre: { es: "Código secreto", en: "Secret Code", pt: "Código secreto" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => dibujar());
      L.cv.addEventListener("pointerdown", toque);
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
