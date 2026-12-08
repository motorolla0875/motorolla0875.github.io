// ── REVERSI ──
// Poné una ficha de modo que encierre fichas de la compu entre la tuya y otra tuya: esas fichas se dan vuelta.
// Gana quien tenga más fichas cuando el tablero se llena. Los puntitos muestran dónde podés jugar.

(() => {
  const PESO = [
    [100, -20, 10, 5, 5, 10, -20, 100], [-20, -50, -2, -2, -2, -2, -50, -20], [10, -2, 1, 1, 1, 1, -2, 10], [5, -2, 1, 0, 0, 1, -2, 5],
    [5, -2, 1, 0, 0, 1, -2, 5], [10, -2, 1, 1, 1, 1, -2, 10], [-20, -50, -2, -2, -2, -2, -50, -20], [100, -20, 10, 5, 5, 10, -20, 100]];
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  let A, L, tab, turno, estado, dificil, gira, ultima;

  function empezar() {
    tab = Array.from({ length: 8 }, () => Array(8).fill(0)); tab[3][3] = tab[4][4] = 2; tab[3][4] = tab[4][3] = 1;
    turno = 1; estado = "juega"; gira = []; ultima = null; dificil = A.leer("dificil", 0); botones(); sub(); dibujar();
  }
  function botones() { A.acciones([{ texto: dificil ? ({ es: "DIFÍCIL", en: "HARD", pt: "DIFÍCIL" })[A.idioma] : ({ es: "FÁCIL", en: "EASY", pt: "FÁCIL" })[A.idioma], clase: dificil ? "naranja" : "azul", accion: () => { dificil = 1 - dificil; A.guardar("dificil", dificil); botones(); } }]); }
  function cuenta(j) { return tab.flat().filter((v) => v === j).length; }
  function sub() { A.sub("⚫ " + cuenta(1) + "  ·  ⚪ " + cuenta(2) + (estado === "juega" ? "  ·  " + (turno === 1 ? ({ es: "Tu turno", en: "Your turn", pt: "Sua vez" })[A.idioma] : "🤖") : "")); }
  function volteos(t, r, c, j) {
    if (t[r][c]) return [];
    const res = [];
    for (const [dr, dc] of D) { const lin = []; let rr = r + dr, cc = c + dc; while (rr >= 0 && cc >= 0 && rr < 8 && cc < 8 && t[rr][cc] === 3 - j) { lin.push([rr, cc]); rr += dr; cc += dc; } if (lin.length && rr >= 0 && cc >= 0 && rr < 8 && cc < 8 && t[rr][cc] === j) res.push(...lin); }
    return res;
  }
  function movs(t, j) { const m = []; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { const v = volteos(t, r, c, j); if (v.length) m.push({ r, c, v }); } return m; }
  function jugar(r, c, j) {
    const v = volteos(tab, r, c, j); if (!v.length) return false;
    tab[r][c] = j; for (const [a, b] of v) tab[a][b] = j; gira = v.map(([a, b]) => ({ r: a, c: b, t: performance.now() })); ultima = [r, c];
    A.sonido("ficha"); return true;
  }
  function eval2(t) { let s = 0; for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) s += t[r][c] === 2 ? PESO[r][c] : t[r][c] === 1 ? -PESO[r][c] : 0; return s + (movs(t, 2).length - movs(t, 1).length) * 4; }
  function compu() {
    const ms = movs(tab, 2); if (!ms.length) return;
    let mejor = ms[0], mv = -1e9;
    for (const m of ms) {
      let v;
      if (!dificil) v = PESO[m.r][m.c] + m.v.length + Math.random() * 25;
      else { const t = tab.map((f) => f.slice()); t[m.r][m.c] = 2; for (const [a, b] of m.v) t[a][b] = 2; const resp = movs(t, 1); let peor = 1e9; for (const q of resp.length ? resp : [null]) { const t2 = t.map((f) => f.slice()); if (q) { t2[q.r][q.c] = 1; for (const [a, b] of q.v) t2[a][b] = 1; } peor = Math.min(peor, eval2(t2)); } v = peor; }
      if (v > mv) { mv = v; mejor = m; }
    }
    jugar(mejor.r, mejor.c, 2);
  }
  function siguiente() {
    const yo = movs(tab, 1).length, el = movs(tab, 2).length;
    if (!yo && !el) return fin();
    if (turno === 1) { turno = 2; if (!el) { turno = 1; A.aviso("🤖 " + ({ es: "pasa", en: "passes", pt: "passa" })[A.idioma]); } }
    else { turno = 1; if (!yo) { turno = 2; A.aviso(({ es: "No podés jugar, pasás", en: "No moves, you pass", pt: "Sem jogadas, você passa" })[A.idioma]); } }
    sub(); pintar();
    if (turno === 2) setTimeout(() => { if (!L || estado !== "juega") return; compu(); siguiente(); }, 650);
  }
  function fin() {
    estado = "fin"; sub(); const a = cuenta(1), b = cuenta(2);
    if (a > b) { A.guardar("ganadas", A.leer("ganadas", 0) + 1); A.sonido("gana"); } else A.sonido("pierde");
    A.ventana({ titulo: a > b ? A.t("ganaste") : a === b ? "=" : A.t("perdiste"), texto: "⚫ " + a + "  ·  ⚪ " + b, estrellas: a > b ? (a - b > 20 ? 3 : a - b > 8 ? 2 : 1) : 0, botones: [{ texto: A.t("otra_vez"), accion: empezar }] });
  }
  function geo() { const lado = Math.min(L.w - 20, L.h - 20), s = lado / 8; return { s, x0: (L.w - lado) / 2, y0: (L.h - lado) / 2, lado }; }
  function pintar() { const f = () => { if (!L) return; dibujar(); if (gira.some((g) => performance.now() - g.t < 320)) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  function dibujar() {
    if (!L || !tab) return;
    const { ctx } = L, { s, x0, y0, lado } = geo(), ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#1f6a3a"; Util.redondeado(ctx, x0 - 8, y0 - 8, lado + 16, lado + 16, 14); ctx.fill();
    ctx.fillStyle = "#2e8a4e"; ctx.fillRect(x0, y0, lado, lado);
    ctx.strokeStyle = "#1a5a30"; ctx.lineWidth = 2; for (let k = 0; k <= 8; k++) { ctx.beginPath(); ctx.moveTo(x0 + k * s, y0); ctx.lineTo(x0 + k * s, y0 + lado); ctx.moveTo(x0, y0 + k * s); ctx.lineTo(x0 + lado, y0 + k * s); ctx.stroke(); }
    const posibles = estado === "juega" && turno === 1 ? movs(tab, 1) : [];
    for (const m of posibles) { ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.arc(x0 + (m.c + 0.5) * s, y0 + (m.r + 0.5) * s, s * 0.12, 0, 7); ctx.fill(); }
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const v = tab[r][c]; if (!v) continue;
      const g = gira.find((q) => q.r === r && q.c === c); let esc = 1, col = v;
      if (g) { const q = Math.min(1, (ahora - g.t) / 300); esc = Math.abs(Math.cos(q * Math.PI)); if (q < 0.5) col = 3 - v; }
      const x = x0 + (c + 0.5) * s, y = y0 + (r + 0.5) * s;
      ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.05, esc), 1);
      ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.arc(2, 3, s * 0.4, 0, 7); ctx.fill();
      const gr = ctx.createRadialGradient(-s * 0.12, -s * 0.12, s * 0.05, 0, 0, s * 0.4); if (col === 1) { gr.addColorStop(0, "#5a5f78"); gr.addColorStop(1, "#14161e"); } else { gr.addColorStop(0, "#ffffff"); gr.addColorStop(1, "#c8ccd8"); }
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(0, 0, s * 0.4, 0, 7); ctx.fill(); ctx.restore();
    }
    if (ultima) { ctx.strokeStyle = "#ffd23d"; ctx.lineWidth = 3; ctx.strokeRect(x0 + ultima[1] * s + 3, y0 + ultima[0] * s + 3, s - 6, s - 6); }
  }
  function toque(e) {
    if (estado !== "juega" || turno !== 1) return;
    const r0 = L.cv.getBoundingClientRect(), { s, x0, y0 } = geo(), c = Math.floor((e.clientX - r0.left - x0) / s), r = Math.floor((e.clientY - r0.top - y0) / s);
    if (r < 0 || c < 0 || r > 7 || c > 7) return;
    if (!jugar(r, c, 1)) { A.sonido("error"); return; }
    siguiente();
  }

  App.registrar({
    id: "reversi",
    nombre: { es: "Reversi", en: "Reversi", pt: "Reversi" },
    iniciar(api) { A = api; L = A.lienzo(() => dibujar()); L.cv.addEventListener("pointerdown", toque); empezar(); },
    reiniciar() { empezar(); },
    salir() { L = null; },
    insignia: (api) => { const r = api.leer("ganadas", 0); return r ? "🏆" + r : ""; },
  });
})();
