// ── FÓSFOROS ──
// La cuenta está mal. Mové UN solo fósforo para que quede bien.
// Tocá un fósforo para levantarlo y después tocá el lugar vacío donde lo querés poner.

(() => {
  // segmentos: a arriba, b arriba-der, c abajo-der, d abajo, e abajo-izq, f arriba-izq, g medio
  const DIG = { 0: "abcdef", 1: "bc", 2: "abged", 3: "abgcd", 4: "fgbc", 5: "afgcd", 6: "afgedc", 7: "abc", 8: "abcdefg", 9: "abcdfg" };
  const SEGS = "abcdefg";
  const aMask = (s) => [...s].reduce((m, ch) => m | (1 << SEGS.indexOf(ch)), 0);
  const MASK = Object.fromEntries(Object.entries(DIG).map(([d, s]) => [aMask(s), +d]));
  // ecuación: [dígito, op, dígito, "=", dígito] → máscaras; op usa bits 0 (horizontal) y 1 (vertical)
  let A, L, nivel, eq, mano, ganado;

  function valor(e) { const a = MASK[e[0]], op = e[1], b = MASK[e[2]], c = MASK[e[3]]; if (a === undefined || b === undefined || c === undefined || !(op & 1)) return null; return (op & 2 ? a + b : a - b) === c; }
  function todosLosMovs(e) {
    const r = [];
    const slots = []; for (let i = 0; i < 4; i++) for (let s = 0; s < (i === 1 ? 2 : 7); s++) slots.push([i, s]);
    for (const [i, s] of slots) if (e[i] & (1 << s)) for (const [j, t] of slots) { if ((i === j && s === t) || e[j] & (1 << t)) continue; const n = e.slice(); n[i] &= ~(1 << s); n[j] |= 1 << t; r.push(n); }
    return r;
  }
  function armar(k) {
    nivel = k; ganado = false; mano = null;
    const rnd = Util.semilla(k * 9173 + 5);
    for (let t = 0; t < 500; t++) {
      const suma = rnd() < 0.55, a = Math.floor(rnd() * 10), b = Math.floor(rnd() * 10), c = suma ? a + b : a - b;
      if (c < 0 || c > 9) continue;
      const bien = [aMask(DIG[a]), suma ? 3 : 1, aMask(DIG[b]), aMask(DIG[c])];
      const malas = todosLosMovs(bien).filter((n) => valor(n) === false);
      if (!malas.length) continue;
      eq = malas[Math.floor(rnd() * malas.length)];
      break;
    }
    copia = eq.slice();
    A.sub(A.t("nivel") + " " + nivel);
    dibujar();
  }
  function geo() {
    const W = L.w, H = L.h, cw = Math.min(W / 6.6, H / 3.2), x0 = (W - cw * 5.9) / 2, y0 = H / 2 - cw * 0.9;
    return { cw, x0, y0, h: cw * 1.8 };
  }
  // posición de cada fósforo: [x1,y1,x2,y2] relativo a la celda (ancho cw, alto h)
  function segPos(s, cw, h) { const m = cw * 0.12, w = cw * 0.8, hh = h / 2; return { a: [m, 0, m + w, 0], b: [m + w, 0, m + w, hh], c: [m + w, hh, m + w, h], d: [m, h, m + w, h], e: [m, hh, m, h], f: [m, 0, m, hh], g: [m, hh, m + w, hh] }[SEGS[s]]; }
  function fosforos() {
    const { cw, x0, y0, h } = geo(), lista = [];
    const celdas = [x0, x0 + cw * 1.2, x0 + cw * 2.4, x0 + cw * 4.9];
    for (const i of [0, 2, 3]) for (let s = 0; s < 7; s++) { const [a, b, c, d] = segPos(s, cw, h); lista.push({ i, s, x1: celdas[i] + a, y1: y0 + b, x2: celdas[i] + c, y2: y0 + d, on: !!(eq[i] & (1 << s)) }); }
    const ox = celdas[1] + cw * 0.5, oy = y0 + h / 2, l = cw * 0.4;
    lista.push({ i: 1, s: 0, x1: ox - l, y1: oy, x2: ox + l, y2: oy, on: !!(eq[1] & 1) }, { i: 1, s: 1, x1: ox, y1: oy - l, x2: ox, y2: oy + l, on: !!(eq[1] & 2) });
    return { lista, igual: [celdas[2] + cw * 1.75, oy, cw * 0.38] };
  }
  function dibujar() {
    if (!L || !eq) return;
    const { ctx } = L, { cw } = geo(), { lista, igual } = fosforos();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#2a1a10"; Util.redondeado(ctx, 10, L.h / 2 - cw * 1.6, L.w - 20, cw * 3.2, 20); ctx.fill();
    for (const f of lista) {
      if (!f.on) { if (mano) { ctx.strokeStyle = "rgba(255,255,255,.18)"; ctx.setLineDash([5, 5]); ctx.lineWidth = cw * 0.1; ctx.beginPath(); ctx.moveTo(f.x1, f.y1); ctx.lineTo(f.x2, f.y2); ctx.stroke(); ctx.setLineDash([]); } continue; }
      fosforo(ctx, f.x1, f.y1, f.x2, f.y2, cw, mano && mano.i === f.i && mano.s === f.s);
    }
    const [ix, iy, il] = igual; for (const dy of [-il * 0.35, il * 0.35]) fosforo(ctx, ix - il, iy + dy, ix + il, iy + dy, cw, false);
    if (ganado) { ctx.fillStyle = "#3fd16a"; ctx.font = `800 ${cw * 0.6}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.fillText("✔", L.w / 2, L.h / 2 + cw * 1.45); }
    else { ctx.fillStyle = "#ffd9a8"; ctx.font = "700 17px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText(({ es: "Mové 1 fósforo para que la cuenta dé bien", en: "Move 1 match to fix the equation", pt: "Mova 1 palito para a conta ficar certa" })[A.idioma], L.w / 2, L.h / 2 - cw * 1.3); }
  }
  function fosforo(ctx, x1, y1, x2, y2, cw, alzado) {
    const ang = Math.atan2(y2 - y1, x2 - x1), len = Math.hypot(x2 - x1, y2 - y1) - cw * 0.08, g = cw * 0.09;
    ctx.save(); ctx.translate((x1 + x2) / 2, (y1 + y2) / 2 - (alzado ? 8 : 0)); ctx.rotate(ang);
    if (alzado) { ctx.shadowColor = "#ffd23d"; ctx.shadowBlur = 14; }
    ctx.fillStyle = "#f0d29a"; Util.redondeado(ctx, -len / 2, -g / 2, len, g, g / 2); ctx.fill();
    ctx.fillStyle = "#d8283a"; ctx.beginPath(); ctx.ellipse(len / 2 - g * 0.6, 0, g * 0.9, g * 0.75, 0, 0, 7); ctx.fill();
    ctx.restore();
  }
  function toque(e) {
    if (ganado) return;
    const rc = L.cv.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top, { lista } = fosforos(), { cw } = geo();
    let mejor = null, md = cw * 0.3;
    for (const f of lista) { const d = distSeg(px, py, f.x1, f.y1, f.x2, f.y2); if (d < md) { md = d; mejor = f; } }
    if (!mejor) { mano = null; dibujar(); return; }
    if (mejor.on) { mano = mano && mano.i === mejor.i && mano.s === mejor.s ? null : { i: mejor.i, s: mejor.s }; A.sonido("madera"); dibujar(); return; }
    if (!mano) return;
    eq[mano.i] &= ~(1 << mano.s); eq[mejor.i] |= 1 << mejor.s; mano = null; A.sonido("madera");
    if (valor(eq) === true) { ganado = true; A.guardar("nivel", nivel + 1); setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 700); }
    else { setTimeout(() => { if (!ganado) { A.sonido("error"); A.aviso(({ es: "Todavía no… probá de nuevo", en: "Not yet… try again", pt: "Ainda não… tente de novo" })[A.idioma]); armarIgual(); } }, 500); }
    dibujar();
  }
  let copia;
  function armarIgual() { if (copia) { eq = copia.slice(); dibujar(); } }
  function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, q = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(px - ax - dx * q, py - ay - dy * q); }

  App.registrar({
    id: "fosforos",
    nombre: { es: "Fósforos", en: "Matchsticks", pt: "Palitos" },
    iniciar(api) {
      A = api; L = A.lienzo(() => dibujar()); L.cv.addEventListener("pointerdown", toque);
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
