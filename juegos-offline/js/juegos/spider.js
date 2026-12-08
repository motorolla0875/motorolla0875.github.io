// ── SPIDER (solitario) ──
// Armá escaleras completas del Rey al As del mismo palo: cuando se completa una, sale del tablero.
// Podés mover una carta sobre otra que sea uno más alta. Varias cartas juntas se mueven si son del mismo palo y van en orden.
// Tocá el mazo para repartir una carta más en cada columna.

(() => {
  const VAL = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"], PALOS = ["♠", "♥", "♣", "♦"];
  let A, L, cols, mazo, hechas, movs, hist, palos, arr, sel;

  function empezar() {
    palos = A.leer("palos", 1);
    const cartas = []; for (let k = 0; k < 8; k++) for (let r = 1; r <= 13; r++) cartas.push({ r, s: palos === 1 ? 0 : palos === 2 ? (k % 2 ? 1 : 0) : k % 4, up: false });
    Util.mezclar(cartas);
    cols = Array.from({ length: 10 }, () => []);
    for (let i = 0; i < 54; i++) cols[i % 10].push(cartas.pop());
    cols.forEach((c) => (c[c.length - 1].up = true));
    mazo = cartas; hechas = 0; movs = 0; hist = []; sel = null; arr = null;
    botones(); sub(); dibujar();
  }
  function botones() {
    A.acciones([
      { texto: "↶", clase: "azul", accion: deshacer },
      { texto: (palos === 1 ? "♠" : palos === 2 ? "♠♥" : "♠♥♣♦"), clase: "naranja", accion: () => { palos = palos === 1 ? 2 : palos === 2 ? 4 : 1; A.guardar("palos", palos); empezar(); } },
    ]);
  }
  function sub() { A.sub(({ es: "Escaleras", en: "Runs", pt: "Sequências" })[A.idioma] + ": " + hechas + "/8  ·  " + ({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma] + ": " + movs); }
  const copia = () => ({ cols: cols.map((c) => c.map((x) => ({ ...x }))), mazo: mazo.map((x) => ({ ...x })), hechas, movs });
  function deshacer() { const h = hist.pop(); if (!h) return; cols = h.cols; mazo = h.mazo; hechas = h.hechas; movs = h.movs; sel = null; sub(); dibujar(); A.sonido("toque"); }
  function movible(ci, k) { const c = cols[ci]; if (!c[k] || !c[k].up) return false; for (let q = k; q < c.length - 1; q++) if (c[q + 1].s !== c[q].s || c[q + 1].r !== c[q].r - 1) return false; return true; }
  function puedeIr(carta, ci) { const c = cols[ci]; if (!c.length) return true; const t = c[c.length - 1]; return t.up && t.r === carta.r + 1; }
  function mover(de, k, a) {
    hist.push(copia()); if (hist.length > 60) hist.shift();
    const g = cols[de].splice(k); cols[a].push(...g); if (cols[de].length) cols[de][cols[de].length - 1].up = true;
    movs++; A.sonido("carta"); revisar(a);
  }
  function revisar(ci) {
    const c = cols[ci]; if (c.length < 13) return;
    const k = c.length - 13; if (c[k].r === 13 && movible(ci, k) && c[c.length - 1].r === 1) {
      c.splice(k); if (c.length) c[c.length - 1].up = true; hechas++; A.sonido("estrella");
      if (hechas === 8) { A.guardar("ganadas_" + palos, A.leer("ganadas_" + palos, 0) + 1); setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), texto: ({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma] + ": " + movs, estrellas: movs < 250 ? 3 : movs < 400 ? 2 : 1, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }); }, 500); }
    }
    sub();
  }
  function repartir() {
    if (!mazo.length) return;
    if (cols.some((c) => !c.length)) { A.aviso(({ es: "Primero llená las columnas vacías", en: "Fill empty columns first", pt: "Preencha as colunas vazias" })[A.idioma]); A.sonido("error"); return; }
    hist.push(copia());
    for (let i = 0; i < 10; i++) { const c = mazo.pop(); c.up = true; cols[i].push(c); }
    movs++; A.sonido("carta"); for (let i = 0; i < 10; i++) revisar(i); dibujar();
  }
  function geo() { const W = L.w, H = L.h, cw = (W - 12) / 10 - 3, ch = cw * 1.45; return { W, H, cw, ch, x0: 6, paso: cw + 3, y0: 8 + ch + 12 }; }
  function sep(ci, g) { const c = cols[ci], alto = L.h - g.y0 - g.ch - 6; let su = g.ch * 0.28, sd = g.ch * 0.1; const tot = c.slice(0, -1).reduce((a, x) => a + (x.up ? su : sd), 0); if (tot > alto) { su *= alto / tot; sd *= alto / tot; } return [sd, su]; }
  function posY(ci, k, g) { const [sd, su] = sep(ci, g); let y = g.y0; for (let q = 0; q < k; q++) y += cols[ci][q].up ? su : sd; return y; }
  function carta(ctx, x, y, g, c) {
    Util.redondeado(ctx, x, y, g.cw, g.ch, g.cw * 0.12);
    if (!c.up) { const gr = ctx.createLinearGradient(x, y, x + g.cw, y + g.ch); gr.addColorStop(0, "#3fae5a"); gr.addColorStop(1, "#1f6a3a"); ctx.fillStyle = gr; ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke(); return; }
    ctx.fillStyle = "#fff"; ctx.fill(); ctx.strokeStyle = "#b9b0d6"; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = c.s % 2 ? "#e0283c" : "#1a1f3d"; ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.font = `700 ${g.cw * 0.38}px Fredoka, sans-serif`; ctx.fillText(VAL[c.r], x + g.cw * 0.07, y + g.ch * 0.02);
    ctx.font = `${g.cw * 0.32}px sans-serif`; ctx.textAlign = "right"; ctx.fillText(PALOS[c.s], x + g.cw * 0.96, y + g.ch * 0.03);
    ctx.font = `${g.cw * 0.6}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(PALOS[c.s], x + g.cw / 2, y + g.ch * 0.62);
  }
  function dibujar() {
    if (!L || !cols) return;
    const { ctx } = L, g = geo();
    ctx.clearRect(0, 0, g.W, g.H);
    // mazo y escaleras hechas
    for (let k = 0; k < Math.ceil(mazo.length / 10); k++) carta(ctx, g.W - g.cw - 8 - k * 6, 8, g, { up: false });
    for (let k = 0; k < hechas; k++) { carta(ctx, 8 + k * g.cw * 0.4, 8, g, { up: true, r: 13, s: 0 }); }
    for (let i = 0; i < 10; i++) {
      const x = g.x0 + i * g.paso;
      if (!cols[i].length) { ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.setLineDash([4, 4]); ctx.lineWidth = 2; Util.redondeado(ctx, x, g.y0, g.cw, g.ch, g.cw * 0.12); ctx.stroke(); ctx.setLineDash([]); }
      cols[i].forEach((c, k) => { if (arr && arr.de === i && k >= arr.k && arr.movio) return; carta(ctx, x, posY(i, k, g), g, c); if (sel && sel.de === i && k >= sel.k) { ctx.strokeStyle = "#ffd23d"; ctx.lineWidth = 3; Util.redondeado(ctx, x, posY(i, k, g), g.cw, g.ch, g.cw * 0.12); ctx.stroke(); } });
    }
    if (arr && arr.movio) { const [sd, su] = sep(arr.de, g); cols[arr.de].slice(arr.k).forEach((c, q) => carta(ctx, arr.x - arr.dx, arr.y - arr.dy + q * su, g, c)); }
  }
  function cartaEn(px, py) {
    const g = geo(), i = Math.floor((px - g.x0) / g.paso); if (i < 0 || i > 9) return null;
    for (let k = cols[i].length - 1; k >= 0; k--) { const y = posY(i, k, g); if (py >= y && py <= y + g.ch) return { de: i, k }; }
    if (!cols[i].length || py > posY(i, cols[i].length - 1, g)) return { de: i, k: -1 };
    return null;
  }
  function soltarEn(de, k, a) { if (a === de) return false; if (!puedeIr(cols[de][k], a)) return false; mover(de, k, a); return true; }
  function abajo(e) {
    const r = L.cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, g = geo();
    if (py < g.y0 - 6 && px > g.W - g.cw - 60) { sel = null; repartir(); return; }
    const h = cartaEn(px, py); if (!h) { sel = null; dibujar(); return; }
    if (sel && h.de !== sel.de) { if (soltarEn(sel.de, sel.k, h.de)) { sel = null; dibujar(); return; } }
    if (h.k < 0 || !movible(h.de, h.k)) { sel = null; dibujar(); return; }
    arr = { de: h.de, k: h.k, x: px, y: py, dx: px - (g.x0 + h.de * g.paso), dy: py - posY(h.de, h.k, g), sx: px, sy: py, movio: false };
    try { L.cv.setPointerCapture(e.pointerId); } catch (er) {}
  }
  function mueve(e) { if (!arr) return; const r = L.cv.getBoundingClientRect(); arr.x = e.clientX - r.left; arr.y = e.clientY - r.top; if (Math.hypot(arr.x - arr.sx, arr.y - arr.sy) > 8) arr.movio = true; if (arr.movio) dibujar(); }
  function arriba() {
    if (!arr) return; const a = arr; arr = null; const g = geo();
    if (a.movio) { const dest = Math.floor((a.x - a.dx + g.cw / 2 - g.x0) / g.paso); if (dest >= 0 && dest < 10 && soltarEn(a.de, a.k, dest)) { sel = null; dibujar(); return; } dibujar(); return; }
    // tocar: intenta ir solo al mejor lugar (columna con carta uno más alta y del mismo palo; si no, cualquiera; si no, vacía)
    const c = cols[a.de][a.k]; let mejor = -1;
    for (let i = 0; i < 10; i++) if (i !== a.de && cols[i].length && puedeIr(c, i) && cols[i][cols[i].length - 1].s === c.s) { mejor = i; break; }
    if (mejor < 0) for (let i = 0; i < 10; i++) if (i !== a.de && cols[i].length && puedeIr(c, i)) { mejor = i; break; }
    if (mejor < 0 && a.k > 0) for (let i = 0; i < 10; i++) if (!cols[i].length) { mejor = i; break; }
    if (mejor >= 0) { mover(a.de, a.k, mejor); sel = null; } else { sel = { de: a.de, k: a.k }; A.sonido("error"); }
    dibujar();
  }

  App.registrar({
    id: "spider",
    nombre: { es: "Spider", en: "Spider Solitaire", pt: "Paciência Spider" },
    iniciar(api) {
      A = api; L = A.lienzo(() => dibujar());
      L.cv.addEventListener("pointerdown", abajo); L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba); L.cv.addEventListener("pointercancel", () => { arr = null; dibujar(); });
      empezar();
    },
    reiniciar() { empezar(); },
    salir() { L = null; },
    insignia: (api) => { const r = api.leer("ganadas_1", 0) + api.leer("ganadas_2", 0) + api.leer("ganadas_4", 0); return r ? "🏆" + r : ""; },
  });
})();
