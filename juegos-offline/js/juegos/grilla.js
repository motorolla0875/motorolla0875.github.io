// ── LETRAS EN GRILLA (estilo Boggle) ──
// Uní letras vecinas (también en diagonal) para formar palabras de 3 o más letras. No se puede repetir una casilla.
// Tenés 2 minutos. Las palabras largas valen más.

(() => {
  const PTS = [0, 0, 0, 1, 1, 2, 3, 5, 11];
  let A, L, raf, tAnt, grid, dicc, trie, hallables, encontradas, puntos, tiempo, estado, traza, dedo, pos, anim, record;

  function hacerTrie(ws) { const t = {}; for (const w of ws) { let n = t; for (const ch of w) n = n[ch] || (n[ch] = {}); n.$ = 1; } return t; }
  function todas(g) {
    const res = new Set(), vis = Array(16).fill(false);
    const dfs = (i, n, s) => { const ch = g[i], m = n[ch]; if (!m) return; vis[i] = true; const w = s + ch; if (m.$ && w.length >= 3) res.add(w);
      const x = i % 4, y = Math.floor(i / 4);
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if ((dx || dy) && nx >= 0 && ny >= 0 && nx < 4 && ny < 4 && !vis[ny * 4 + nx]) dfs(ny * 4 + nx, m, w); }
      vis[i] = false; };
    for (let i = 0; i < 16; i++) dfs(i, trie, "");
    return res;
  }
  function empezar() {
    const ws = (PALABRAS[A.idioma] || PALABRAS.es).split(" ");
    if (!dicc || dicc._l !== A.idioma) { dicc = new Set(ws); dicc._l = A.idioma; trie = hacerTrie(ws); }
    // letras según cuánto aparecen en el idioma, y mejor tablero de varios intentos
    const freq = {}; for (const w of ws.slice(0, 4000)) for (const ch of w) freq[ch] = (freq[ch] || 0) + 1;
    const bolsa = []; for (const [ch, n] of Object.entries(freq)) for (let k = 0; k < Math.round(n / 40); k++) bolsa.push(ch);
    let mejor = null;
    for (let t = 0; t < 25; t++) { const g = Array.from({ length: 16 }, () => bolsa[Math.floor(Math.random() * bolsa.length)]); const h = todas(g); if (!mejor || h.size > mejor.h.size) mejor = { g, h }; if (h.size > 60) break; }
    grid = mejor.g; hallables = mejor.h;
    encontradas = []; puntos = 0; tiempo = 120; estado = "juega"; traza = []; dedo = false; anim = null;
  }
  function geo() { const W = L.w, H = L.h, lado = Math.min(W - 40, H * 0.55), c = lado / 4; return { W, H, c, x0: (W - lado) / 2, y0: H * 0.16, lado }; }
  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.05, (t - (tAnt || t)) / 1000); tAnt = t;
    if (estado === "juega" && dt > 0) { tiempo -= dt; if (tiempo <= 0) fin(); A.sub("⏱ " + Math.max(0, Math.ceil(tiempo)) + "  ·  " + A.t("puntos") + ": " + puntos); }
    dibujar(t); raf = requestAnimationFrame(bucle);
  }
  function fin() {
    estado = "fin"; tiempo = 0; A.sonido("gana");
    let txt = A.t("puntos") + ": " + puntos + "\n" + encontradas.length + " / " + hallables.size;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "\n" + txt; }
    const largas = [...hallables].sort((a, b) => b.length - a.length).slice(0, 3).join(", ");
    A.ventana({ titulo: ({ es: "¡Tiempo!", en: "Time's up!", pt: "Tempo!" })[A.idioma], texto: txt + "\n💡 " + largas, estrellas: puntos >= 40 ? 3 : puntos >= 20 ? 2 : puntos >= 8 ? 1 : 0, botones: [{ texto: A.t("otra_vez"), accion: empezar }] });
  }
  function dibujar(t) {
    const { ctx } = L, { W, H, c, x0, y0, lado } = geo();
    ctx.clearRect(0, 0, W, H);
    // barra de tiempo
    ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, 20, 14, W - 40, 14, 7); ctx.fill();
    ctx.fillStyle = tiempo < 20 ? "#ff3b4e" : "#3fd16a"; Util.redondeado(ctx, 20, 14, (W - 40) * Math.max(0, tiempo / 120), 14, 7); ctx.fill();
    const actual = traza.map((i) => grid[i]).join("");
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (actual) { ctx.font = "800 30px Fredoka, sans-serif"; ctx.fillStyle = "#fff"; ctx.fillText(actual, W / 2, y0 - 40); }
    else if (anim && performance.now() - anim.t < 900) { ctx.font = "800 26px Fredoka, sans-serif"; ctx.fillStyle = anim.col; ctx.fillText(anim.s, W / 2, y0 - 40); }
    ctx.fillStyle = "#6a3a1a"; Util.redondeado(ctx, x0 - 10, y0 - 10, lado + 20, lado + 20, 20); ctx.fill();
    if (traza.length) { ctx.strokeStyle = "rgba(255,138,61,.8)"; ctx.lineWidth = c * 0.22; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.beginPath(); traza.forEach((i, k) => { const x = x0 + (i % 4 + 0.5) * c, y = y0 + (Math.floor(i / 4) + 0.5) * c; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
    for (let i = 0; i < 16; i++) {
      const x = x0 + (i % 4) * c, y = y0 + Math.floor(i / 4) * c, on = traza.includes(i);
      ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, x + 5, y + 9, c - 10, c - 10, c * 0.18); ctx.fill();
      ctx.fillStyle = on ? "#ffb92e" : "#fff4dc"; Util.redondeado(ctx, x + 5, y + 5, c - 10, c - 10, c * 0.18); ctx.fill();
      ctx.fillStyle = on ? "#fff" : "#4a2a1a"; ctx.font = `800 ${c * 0.5}px Fredoka, sans-serif`; ctx.fillText(grid[i], x + c / 2, y + c / 2 + 3);
    }
    // palabras encontradas
    ctx.font = "700 16px Fredoka, sans-serif"; ctx.fillStyle = "#fff"; ctx.textAlign = "left";
    let lx = 20, ly = y0 + lado + 34;
    for (const w of encontradas.slice().reverse()) { const tw = ctx.measureText(w).width + 18; if (lx + tw > W - 20) { lx = 20; ly += 30; } if (ly > H - 10) break; ctx.fillStyle = "rgba(255,255,255,.18)"; Util.redondeado(ctx, lx, ly - 12, tw - 6, 24, 12); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillText(w, lx + 6, ly + 1); lx += tw; }
  }
  function celda(e) {
    const r = L.cv.getBoundingClientRect(), { c, x0, y0 } = geo(), px = e.clientX - r.left - x0, py = e.clientY - r.top - y0, cx = Math.floor(px / c), cy = Math.floor(py / c);
    if (cx < 0 || cy < 0 || cx > 3 || cy > 3) return -1;
    const fx = px / c - cx - 0.5, fy = py / c - cy - 0.5; if (Math.hypot(fx, fy) > 0.42) return -2; // el centro de la casilla, así la diagonal es fácil
    return cy * 4 + cx;
  }
  function vecina(a, b) { return Math.abs((a % 4) - (b % 4)) <= 1 && Math.abs(Math.floor(a / 4) - Math.floor(b / 4)) <= 1; }
  function abajo(e) { if (estado !== "juega") return; const i = celda(e); if (i < 0) return; traza = [i]; dedo = true; A.sonido("toque"); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }
  function mueve(e) { if (!dedo) return; const i = celda(e); if (i < 0) return; if (traza.length > 1 && traza[traza.length - 2] === i) traza.pop(); else if (!traza.includes(i) && vecina(i, traza[traza.length - 1])) { traza.push(i); A.sonido("toque"); } }
  function arriba() {
    if (!dedo) return; dedo = false; const w = traza.map((i) => grid[i]).join(""); traza = [];
    if (w.length < 3) return;
    if (encontradas.includes(w)) { anim = { s: "✓ " + w, col: "#ffd23d", t: performance.now() }; A.sonido("toque"); }
    else if (dicc.has(w)) { encontradas.push(w); const p = PTS[Math.min(8, w.length)]; puntos += p; anim = { s: "+" + p + "  " + w, col: "#3fd16a", t: performance.now() }; A.sonido("estrella"); }
    else { anim = { s: "✗ " + w, col: "#ff3b4e", t: performance.now() }; A.sonido("error"); }
  }

  App.registrar({
    id: "grilla",
    nombre: { es: "Letras en grilla", en: "Word Grid", pt: "Letras na grade" },
    iniciar(api) {
      A = api; record = A.leer("record", 0); dicc = null;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo); L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba); L.cv.addEventListener("pointercancel", arriba);
      empezar(); tAnt = 0; raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
