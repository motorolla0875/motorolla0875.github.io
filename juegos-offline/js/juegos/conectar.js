// ── CONECTAR LETRAS (con los niveles de Letravio) ──
// Deslizá el dedo por las letras de la rueda para armar palabras. Cada palabra encontrada se escribe en el crucigrama.
// Palabras de más que existan en el diccionario dan monedas extra.

(() => {
  let A, L, nivel, nv, letras, encontradas, bonus, traza, pos, dedo, anim, dicc, mezcla;

  function armar(n) {
    const lista = NIVELES_CONECTAR[A.idioma] || NIVELES_CONECTAR.es;
    nivel = n; nv = lista[(n - 1) % lista.length];
    letras = [...nv.l]; mezcla = Util.mezclar(letras.map((_, i) => i));
    encontradas = new Set(); bonus = new Set(); traza = []; dedo = null; anim = null;
    if (!dicc) dicc = new Set((PALABRAS[A.idioma] || PALABRAS.es).split(" "));
    A.sub(A.t("nivel") + " " + nivel + "  ·  🪙 " + A.leer("monedas", 0));
    A.acciones([{ texto: "🔀", clase: "azul", accion: () => { mezcla = Util.mezclar(mezcla); A.sonido("toque"); dibujar(); } }, { texto: "💡 " + ({ es: "Pista", en: "Hint", pt: "Dica" })[A.idioma], clase: "naranja", accion: pista }]);
    dibujar();
  }
  function pista() {
    const falta = nv.p.find((p) => !encontradas.has(p[0])); if (!falta) return;
    const m = A.leer("monedas", 0);
    if (m < 10) { A.aviso("🪙 10"); A.sonido("error"); return; }
    A.guardar("monedas", m - 10); falta.pista = (falta.pista || 0) + 1; A.sonido("estrella");
    A.sub(A.t("nivel") + " " + nivel + "  ·  🪙 " + (m - 10)); dibujar();
  }
  function geo() {
    const W = L.w, H = L.h, zonaG = H * 0.55, c = Math.min((W - 30) / nv.W, (zonaG - 20) / nv.H, 56);
    const R = Math.min(W * 0.36, (H - zonaG) * 0.38), cx = W / 2, cy = zonaG + (H - zonaG) / 2 + 14;
    return { W, H, c, gx: (W - c * nv.W) / 2, gy: (zonaG - c * nv.H) / 2 + 4, R, cx, cy };
  }
  function posLetras(g) { const n = letras.length; return mezcla.map((i, k) => { const a = -Math.PI / 2 + (k / n) * Math.PI * 2; return { i, x: g.cx + Math.cos(a) * g.R * 0.68, y: g.cy + Math.sin(a) * g.R * 0.68 }; }); }
  function dibujar() {
    if (!L || !nv) return;
    const { ctx } = L, g = geo(), { c, gx, gy } = g;
    ctx.clearRect(0, 0, L.w, L.h);
    // celdas del crucigrama
    const celdas = new Map();
    for (const p of nv.p) for (let k = 0; k < p[0].length; k++) {
      const r = p[1] + (p[3] === "V" ? k : 0), col = p[2] + (p[3] === "H" ? k : 0), key = r * 100 + col, prev = celdas.get(key) || { ch: p[0][k], ver: false };
      if (encontradas.has(p[0]) || (p.pista || 0) > k) prev.ver = true; celdas.set(key, prev);
    }
    for (const [key, v] of celdas) {
      const r = Math.floor(key / 100), col = key % 100, x = gx + col * c, y = gy + r * c;
      ctx.fillStyle = v.ver ? "#ffb92e" : "rgba(255,255,255,.9)"; Util.redondeado(ctx, x + 2, y + 2, c - 4, c - 4, c * 0.18); ctx.fill();
      if (v.ver) { ctx.fillStyle = "#fff"; ctx.font = `800 ${c * 0.56}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(v.ch, x + c / 2, y + c / 2 + 2); }
    }
    // palabra que se está armando
    const actual = traza.map((i) => letras[i]).join("");
    if (actual) { ctx.font = "800 30px Fredoka, sans-serif"; const tw = ctx.measureText(actual).width + 30; ctx.fillStyle = "#ff8a3d"; Util.redondeado(ctx, g.cx - tw / 2, g.cy - g.R - 52, tw, 44, 14); ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(actual, g.cx, g.cy - g.R - 29); }
    else if (anim && performance.now() - anim.t < 900) { ctx.font = "800 26px Fredoka, sans-serif"; ctx.fillStyle = anim.col; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(anim.s, g.cx, g.cy - g.R - 29); }
    // rueda
    ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.beginPath(); ctx.arc(g.cx, g.cy, g.R, 0, 7); ctx.fill();
    const P = posLetras(g);
    if (traza.length) {
      ctx.strokeStyle = "#ff8a3d"; ctx.lineWidth = 10; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath();
      traza.forEach((i, k) => { const p = P.find((q) => q.i === i); k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); });
      if (pos) ctx.lineTo(pos[0], pos[1]); ctx.stroke();
    }
    const rl = Math.min(34, g.R * 0.26);
    for (const p of P) {
      const on = traza.includes(p.i);
      if (on) { ctx.fillStyle = "#ff8a3d"; ctx.beginPath(); ctx.arc(p.x, p.y, rl, 0, 7); ctx.fill(); }
      ctx.fillStyle = on ? "#fff" : "#4a2a8a"; ctx.font = `800 ${rl * 1.25}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(letras[p.i], p.x, p.y + 2);
    }
  }
  function letraEn(x, y) { const g = geo(), rl = Math.min(34, g.R * 0.26); const p = posLetras(g).find((q) => Math.hypot(q.x - x, q.y - y) < rl * 1.15); return p ? p.i : -1; }
  function xy(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { const [x, y] = xy(e), i = letraEn(x, y); if (i < 0) return; traza = [i]; pos = [x, y]; dedo = true; A.sonido("toque"); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} dibujar(); }
  function mueve(e) {
    if (!dedo) return; const [x, y] = xy(e); pos = [x, y]; const i = letraEn(x, y);
    if (i >= 0) { if (traza.length > 1 && traza[traza.length - 2] === i) traza.pop(); else if (!traza.includes(i)) { traza.push(i); A.sonido("toque"); } }
    dibujar();
  }
  function arriba() {
    if (!dedo) return; dedo = false; pos = null;
    const w = traza.map((i) => letras[i]).join(""); traza = [];
    if (w.length >= 3) {
      const p = nv.p.find((q) => q[0] === w);
      if (p && !encontradas.has(w)) { encontradas.add(w); anim = { s: w, col: "#3fd16a", t: performance.now() }; A.sonido("estrella"); }
      else if (encontradas.has(w) || bonus.has(w)) { anim = { s: "✓ " + w, col: "#ffd23d", t: performance.now() }; A.sonido("toque"); }
      else if (dicc.has(w)) { bonus.add(w); A.guardar("monedas", A.leer("monedas", 0) + 1); anim = { s: "+1 🪙 " + w, col: "#ffd23d", t: performance.now() }; A.sonido("ficha"); A.sub(A.t("nivel") + " " + nivel + "  ·  🪙 " + A.leer("monedas", 0)); }
      else { anim = { s: "✗", col: "#ff3b4e", t: performance.now() }; A.sonido("error"); }
      const f = () => { dibujar(); if (anim && performance.now() - anim.t < 900) requestAnimationFrame(f); else { anim = null; dibujar(); } }; requestAnimationFrame(f);
      if (nv.p.every((q) => encontradas.has(q[0]))) { A.guardar("nivel", nivel + 1); setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), texto: bonus.size ? "+" + bonus.size + " 🪙" : "", estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 700); }
    }
    dibujar();
  }

  App.registrar({
    id: "conectar",
    nombre: { es: "Conectar letras", en: "Word Connect", pt: "Conectar letras" },
    iniciar(api) {
      A = api; dicc = null;
      L = A.lienzo(() => dibujar());
      L.cv.addEventListener("pointerdown", abajo); L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba); L.cv.addEventListener("pointercancel", arriba);
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
