// ── GENERALA ──
// Tirás 5 dados hasta 3 veces por turno; tocá los dados que querés guardar antes de volver a tirar.
// Después anotá el resultado en una casilla de la tabla. Jugás contra la compu: gana quien suma más al final.

(() => {
  const CAT = ["1", "2", "3", "4", "5", "6", "esc", "full", "poker", "gen"];
  const NOMB = { esc: { es: "Escalera", en: "Straight", pt: "Sequência" }, full: { es: "Full", en: "Full house", pt: "Full" }, poker: { es: "Póker", en: "4 of a kind", pt: "Quadra" }, gen: { es: "Generala", en: "Five of a kind", pt: "General" } };
  let A, L, dados, guard, tiros, hoja, turno, estado, rodando, ronda, record;

  function empezar() {
    dados = [1, 2, 3, 4, 5]; guard = [false, false, false, false, false]; tiros = 0; turno = 0; ronda = 1; estado = "juega"; rodando = 0;
    hoja = [{}, {}]; sub(); botones(); dibujar();
  }
  function sub() { A.sub(({ es: "Ronda", en: "Round", pt: "Rodada" })[A.idioma] + " " + Math.min(10, ronda) + "/10  ·  " + (turno === 0 ? ({ es: "Tu turno", en: "Your turn", pt: "Sua vez" })[A.idioma] : "🤖")); }
  function botones() {
    if (turno !== 0 || estado !== "juega") { A.acciones([]); return; }
    A.acciones([{ texto: "🎲 " + ({ es: "Tirar", en: "Roll", pt: "Rolar" })[A.idioma] + " (" + (3 - tiros) + ")", clase: tiros < 3 ? "verde" : "azul", accion: tirar }]);
  }
  function tirar() {
    if (tiros >= 3 || rodando) return;
    tiros++; for (let i = 0; i < 5; i++) if (!guard[i] || tiros === 1) { guard[i] = guard[i] && tiros > 1; }
    if (tiros === 1) guard = [false, false, false, false, false];
    rodando = performance.now(); A.sonido("dados");
    const f = () => { if (!L) return; const q = (performance.now() - rodando) / 500; for (let i = 0; i < 5; i++) if (!guard[i]) dados[i] = 1 + Math.floor(Math.random() * 6); dibujar(); if (q < 1) requestAnimationFrame(f); else { rodando = 0; botones(); dibujar(); if (turno === 1) setTimeout(cpuPaso, 600); } };
    requestAnimationFrame(f); botones();
  }
  function puntaje(cat, d, servida) {
    const n = [0, 0, 0, 0, 0, 0, 0]; for (const v of d) n[v]++; const cs = n.slice(1).sort((a, b) => b - a);
    if (/^[1-6]$/.test(cat)) return n[+cat] * +cat;
    const esc = [1, 2, 3, 4, 5].every((v) => n[v]) || [2, 3, 4, 5, 6].every((v) => n[v]);
    if (cat === "esc") return esc ? (servida ? 25 : 20) : 0;
    if (cat === "full") return cs[0] === 3 && cs[1] === 2 ? (servida ? 35 : 30) : 0;
    if (cat === "poker") return cs[0] >= 4 ? (servida ? 45 : 40) : 0;
    if (cat === "gen") return cs[0] === 5 ? (servida ? 100 : 50) : 0;
  }
  const total = (h) => Object.values(h).reduce((a, b) => a + b, 0);
  function anotar(cat) {
    const h = hoja[turno]; if (cat in h || tiros === 0 || rodando) return;
    h[cat] = puntaje(cat, dados, tiros === 1); A.sonido(h[cat] ? "estrella" : "madera");
    if (cat === "gen" && h[cat] === 100) { /* generala servida: gana en el acto */ return terminar(turno); }
    tiros = 0; guard = [false, false, false, false, false];
    if (turno === 1) ronda++;
    turno = 1 - turno; sub(); botones(); dibujar();
    if (Object.keys(hoja[0]).length === 10 && Object.keys(hoja[1]).length === 10) return terminar();
    if (turno === 1) setTimeout(cpuPaso, 700);
  }
  function cpuPaso() {
    if (!L || estado !== "juega" || turno !== 1 || rodando) return;
    const h = hoja[1], libres = CAT.filter((c) => !(c in h));
    if (tiros === 0) return tirar();
    // si algo grande ya está, anotarlo
    const mejor = libres.map((c) => ({ c, v: puntaje(c, dados, tiros === 1) })).sort((a, b) => b.v - a.v)[0];
    if (tiros === 3 || (mejor.v >= 25 && !/^[1-6]$/.test(mejor.c))) {
      let elec = mejor; if (elec.v === 0) { const orden = ["1", "2", "gen", "3", "poker", "4", "esc", "full", "5", "6"]; elec = { c: orden.find((c) => libres.includes(c)) }; }
      setTimeout(() => anotar(elec.c), 700); return;
    }
    // guardar el número que más se repite
    const n = [0, 0, 0, 0, 0, 0, 0]; for (const v of dados) n[v]++; let mv = 6; for (let v = 6; v >= 1; v--) if (n[v] > n[mv]) mv = v;
    guard = dados.map((v) => v === mv); dibujar(); setTimeout(tirar, 600);
  }
  function terminar(ganadorDirecto) {
    estado = "fin"; botones(); dibujar(); const a = total(hoja[0]), b = total(hoja[1]);
    const gane = ganadorDirecto !== undefined ? ganadorDirecto === 0 : a > b;
    if (a > record) { record = a; A.guardar("record", a); }
    A.sonido(gane ? "gana" : "pierde");
    A.ventana({ titulo: gane ? A.t("ganaste") : A.t("perdiste"), texto: (ganadorDirecto !== undefined ? "🎲 GENERALA!\n" : "") + "🙂 " + a + "  ·  🤖 " + b, estrellas: gane ? 3 : 0, botones: [{ texto: A.t("otra_vez"), accion: empezar }] });
  }
  function geo() { const W = L.w, H = L.h, d = Math.min(64, (W - 40) / 5.6); return { W, H, d, dy: 14, ty: 14 + d + 26, fh: Math.min(44, (H - d - 70) / 12) }; }
  function dado(ctx, x, y, s, v, g) {
    ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, x, y + 4, s, s, s * 0.2); ctx.fill();
    ctx.fillStyle = g ? "#ffe07a" : "#fff"; Util.redondeado(ctx, x, y, s, s, s * 0.2); ctx.fill();
    if (g) { ctx.strokeStyle = "#e09000"; ctx.lineWidth = 3; ctx.stroke(); }
    const P = { 1: [[0.5, 0.5]], 2: [[0.28, 0.28], [0.72, 0.72]], 3: [[0.25, 0.25], [0.5, 0.5], [0.75, 0.75]], 4: [[0.28, 0.28], [0.72, 0.28], [0.28, 0.72], [0.72, 0.72]], 5: [[0.25, 0.25], [0.75, 0.25], [0.5, 0.5], [0.25, 0.75], [0.75, 0.75]], 6: [[0.28, 0.22], [0.72, 0.22], [0.28, 0.5], [0.72, 0.5], [0.28, 0.78], [0.72, 0.78]] }[v];
    ctx.fillStyle = v === 1 ? "#e0283c" : "#1a1f3d"; for (const [px, py] of P) { ctx.beginPath(); ctx.arc(x + px * s, y + py * s, s * 0.09, 0, 7); ctx.fill(); }
  }
  function dibujar() {
    if (!L || !dados) return;
    const { ctx } = L, { W, H, d, dy, ty, fh } = geo();
    ctx.clearRect(0, 0, W, H);
    const x0 = (W - d * 5 - 4 * d * 0.15) / 2;
    dados.forEach((v, i) => dado(ctx, x0 + i * d * 1.15, dy, d, v, guard[i] && tiros > 0));
    // tabla
    const c0 = 16, c1 = W * 0.5, c2 = W * 0.75, ancho = W - 32;
    ctx.fillStyle = "rgba(255,255,255,.95)"; Util.redondeado(ctx, c0, ty, ancho, fh * 12 + 8, 14); ctx.fill();
    ctx.font = "800 17px Fredoka, sans-serif"; ctx.textBaseline = "middle"; ctx.fillStyle = "#6a3fe0"; ctx.textAlign = "center";
    ctx.fillText("🙂", (c1 + c2) / 2, ty + fh / 2 + 4); ctx.fillText("🤖", (c2 + W - 16) / 2, ty + fh / 2 + 4);
    CAT.forEach((cat, k) => {
      const y = ty + 4 + (k + 1) * fh, libre0 = !(cat in hoja[0]);
      if (k % 2) { ctx.fillStyle = "rgba(106,63,224,.06)"; ctx.fillRect(c0, y, ancho, fh); }
      ctx.textAlign = "left"; ctx.fillStyle = "#2a2d4e"; ctx.font = "700 17px Fredoka, sans-serif";
      ctx.fillText(/^[1-6]$/.test(cat) ? ["", "⚀ 1", "⚁ 2", "⚂ 3", "⚃ 4", "⚄ 5", "⚅ 6"][+cat] : A.tx(NOMB[cat]), c0 + 12, y + fh / 2);
      ctx.textAlign = "center";
      if (!libre0) { ctx.fillStyle = "#2a2d4e"; ctx.fillText(hoja[0][cat] || "—", (c1 + c2) / 2, y + fh / 2); }
      else if (turno === 0 && tiros > 0 && estado === "juega" && !rodando) { const p = puntaje(cat, dados, tiros === 1); ctx.fillStyle = p ? "#3fae5a" : "#c0c4d8"; Util.redondeado(ctx, (c1 + c2) / 2 - 26, y + 4, 52, fh - 8, 8); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillText(p, (c1 + c2) / 2, y + fh / 2); }
      if (cat in hoja[1]) { ctx.fillStyle = "#2a2d4e"; ctx.fillText(hoja[1][cat] || "—", (c2 + W - 16) / 2, y + fh / 2); }
    });
    const yt = ty + 4 + 12 * fh; ctx.fillStyle = "#6a3fe0"; ctx.font = "800 19px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.fillText(({ es: "Total", en: "Total", pt: "Total" })[A.idioma], c0 + 12, yt - fh / 2);
    ctx.textAlign = "center"; ctx.fillText(total(hoja[0]), (c1 + c2) / 2, yt - fh / 2); ctx.fillText(total(hoja[1]), (c2 + W - 16) / 2, yt - fh / 2);
  }
  function toque(e) {
    if (estado !== "juega" || turno !== 0 || rodando) return;
    const r = L.cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, { W, d, dy, ty, fh } = geo(), x0 = (W - d * 5 - 4 * d * 0.15) / 2;
    if (py >= dy && py <= dy + d && tiros > 0 && tiros < 3) { const i = Math.floor((px - x0) / (d * 1.15)); if (i >= 0 && i < 5) { guard[i] = !guard[i]; A.sonido("toque"); dibujar(); } return; }
    const k = Math.floor((py - ty - 4) / fh) - 1; if (k >= 0 && k < 10 && px > W * 0.45 && px < W * 0.8) anotar(CAT[k]);
  }

  App.registrar({
    id: "generala",
    nombre: { es: "Generala", en: "Yatzy Dice", pt: "General" },
    iniciar(api) { A = api; record = A.leer("record", 0); L = A.lienzo(() => dibujar()); L.cv.addEventListener("pointerdown", toque); empezar(); },
    reiniciar() { empezar(); },
    salir() { L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
