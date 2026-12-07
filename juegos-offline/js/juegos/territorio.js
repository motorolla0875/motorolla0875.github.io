// ── PINTAR TERRITORIO (estilo Paper.io) ──
// Deslizá para cambiar de dirección. Salí de tu zona, dibujá una vuelta y volvé: todo lo de adentro es tuyo.
// Si alguien toca tu línea mientras estás afuera, perdés. ¡Y si vos tocás la de otro, lo eliminás!

(() => {
  const N = 56;
  const COLS = ["#3d8bff", "#ff4d6d", "#3ccf4e", "#ffc531", "#a45bff", "#ff8a1a"];
  const NOMB = ["", "Lola", "Tito", "Pepa", "Coco", "Mora"];
  let A, L, raf, tAnt, dueño, rastro, jugadores, estado, acum, toque, nivel;

  function empezar() {
    dueño = new Int8Array(N * N).fill(-1); rastro = new Int8Array(N * N).fill(-1);
    jugadores = [];
    const lugares = [[N / 2, N / 2], [10, 10], [N - 11, 10], [10, N - 11], [N - 11, N - 11], [N / 2, 8]];
    for (let i = 0; i < 6; i++) {
      const [cx, cy] = lugares[i].map(Math.floor);
      for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) dueño[y * N + x] = i;
      jugadores.push({ i, x: cx, y: cy, dx: 1, dy: 0, sig: null, vivo: true, bot: i > 0, plan: [], afuera: false, puntos: [], muere: 0 });
    }
    estado = "juega"; acum = 0;
  }

  const idx = (x, y) => y * N + x;
  const porcentaje = (i) => { let c = 0; for (let k = 0; k < N * N; k++) if (dueño[k] === i) c++; return (c / (N * N)) * 100; };

  function cerrar(j) {
    // marca el rastro como propio y rellena lo encerrado
    for (let k = 0; k < N * N; k++) if (rastro[k] === j.i) { rastro[k] = -1; dueño[k] = j.i; }
    const visto = new Uint8Array(N * N), cola = [];
    for (let x = 0; x < N; x++) for (const y of [0, N - 1]) if (dueño[idx(x, y)] !== j.i && !visto[idx(x, y)]) { visto[idx(x, y)] = 1; cola.push(idx(x, y)); }
    for (let y = 0; y < N; y++) for (const x of [0, N - 1]) if (dueño[idx(x, y)] !== j.i && !visto[idx(x, y)]) { visto[idx(x, y)] = 1; cola.push(idx(x, y)); }
    while (cola.length) {
      const k = cola.pop(), x = k % N, y = (k / N) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const n = idx(nx, ny); if (!visto[n] && dueño[n] !== j.i) { visto[n] = 1; cola.push(n); } }
    }
    let nuevas = 0;
    for (let k = 0; k < N * N; k++) if (!visto[k] && dueño[k] !== j.i) { const otro = dueño[k]; dueño[k] = j.i; nuevas++; }
    if (j.i === 0 && nuevas) A.sonido("limpiar");
    // si encerró la cabeza de otro, lo elimina
    for (const o of jugadores) if (o !== j && o.vivo && !visto[idx(o.x, o.y)] && dueño[idx(o.x, o.y)] === j.i && o.afuera) matar(o, j);
  }

  function matar(o, por) {
    o.vivo = false; o.muere = performance.now();
    for (let k = 0; k < N * N; k++) { if (rastro[k] === o.i) rastro[k] = -1; }
    if (o.i === 0) {
      estado = "fin"; A.sonido("pierde");
      const p = Math.round(porcentaje(0));
      for (let k = 0; k < N * N; k++) if (dueño[k] === 0) dueño[k] = -1;
      const rec = A.leer("record", 0); let txt = p + "%";
      if (p > rec) { A.guardar("record", p); txt = A.t("nuevo_record") + "  " + p + "%"; }
      setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 700);
    } else {
      if (por && por.i === 0) A.sonido("premio");
      for (let k = 0; k < N * N; k++) if (dueño[k] === o.i) dueño[k] = -1;
      setTimeout(() => { if (!L || estado !== "juega") return; renacer(o); }, 3000);
    }
  }
  function renacer(o) {
    for (let t = 0; t < 50; t++) {
      const cx = 4 + Math.floor(Math.random() * (N - 8)), cy = 4 + Math.floor(Math.random() * (N - 8));
      let libre = true; for (let y = cy - 2; y <= cy + 2 && libre; y++) for (let x = cx - 2; x <= cx + 2; x++) if (dueño[idx(x, y)] !== -1) { libre = false; break; }
      if (!libre) continue;
      for (let y = cy - 2; y <= cy + 2; y++) for (let x = cx - 2; x <= cx + 2; x++) dueño[idx(x, y)] = o.i;
      Object.assign(o, { x: cx, y: cy, dx: 1, dy: 0, vivo: true, plan: [], afuera: false });
      return;
    }
  }

  function pensar(j) {
    // bots: salen un poco, dan la vuelta y vuelven
    if (j.plan.length) return;
    const casa = dueño[idx(j.x, j.y)] === j.i;
    if (casa) {
      const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !(dx === -j.dx && dy === -j.dy));
      const [dx, dy] = dirs[Math.floor(Math.random() * dirs.length)];
      const a = 3 + Math.floor(Math.random() * 6), b = 2 + Math.floor(Math.random() * 6), giro = Math.random() < 0.5 ? 1 : -1;
      const px = -dy * giro, py = dx * giro;
      for (let k = 0; k < a; k++) j.plan.push([dx, dy]);
      for (let k = 0; k < b; k++) j.plan.push([px, py]);
      for (let k = 0; k < a + 2; k++) j.plan.push([-dx, -dy]);
    } else {
      // volver a la casa más cercana
      let mejor = null, md = 1e9;
      for (let k = 0; k < N * N; k += 1) if (dueño[k] === j.i) { const x = k % N, y = (k / N) | 0, d = Math.abs(x - j.x) + Math.abs(y - j.y); if (d < md) { md = d; mejor = [x, y]; } }
      if (mejor) { const dx = Math.sign(mejor[0] - j.x), dy = Math.sign(mejor[1] - j.y); j.plan.push(dx && !(dx === -j.dx) ? [dx, 0] : dy ? [0, dy] : [dx, 0]); }
    }
  }

  function paso() {
    for (const j of jugadores) {
      if (!j.vivo) continue;
      if (j.bot) { pensar(j); const d = j.plan.shift(); if (d && !(d[0] === -j.dx && d[1] === -j.dy)) { j.dx = d[0]; j.dy = d[1]; } }
      else if (j.sig && !(j.sig[0] === -j.dx && j.sig[1] === -j.dy)) { j.dx = j.sig[0]; j.dy = j.sig[1]; j.sig = null; }
      let nx = j.x + j.dx, ny = j.y + j.dy;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) { if (j.bot) { j.dx = -j.dx; j.dy = -j.dy; j.plan = []; continue; } else { matar(j, null); continue; } }
      const k = idx(nx, ny);
      // pisar un rastro: el dueño de ese rastro muere (si es el propio, muere él)
      if (rastro[k] >= 0) { const o = jugadores[rastro[k]]; matar(o, j); if (o === j) continue; }
      j.x = nx; j.y = ny;
      if (dueño[k] === j.i) { if (j.afuera) { j.afuera = false; cerrar(j); } }
      else { j.afuera = true; rastro[k] = j.i; }
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.05, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      acum += dt;
      const vel = 0.11;
      while (acum >= vel) { acum -= vel; paso(); if (estado !== "juega") break; }
      if (estado === "juega" && porcentaje(0) >= 60) { estado = "fin"; A.sonido("gana"); A.guardar("record", Math.max(60, A.leer("record", 0))); A.ventana({ titulo: A.t("ganaste"), texto: "60%", estrellas: 3, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }); }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, c = Math.max(12, Math.min(W, H) / 22);
    const yo = jugadores[0], k = Math.min(1, acum / 0.11);
    const camx = (yo.x + (yo.vivo ? yo.dx * k : 0)) * c, camy = (yo.y + (yo.vivo ? yo.dy * k : 0)) * c;
    const X = (x) => W / 2 + x * c - camx, Y = (y) => H / 2 + y * c - camy;
    ctx.fillStyle = "#2a2440"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#f4f0fa"; ctx.fillRect(X(0), Y(0), N * c, N * c);
    const x0 = Math.max(0, Math.floor((camx - W / 2) / c) - 1), x1 = Math.min(N - 1, Math.ceil((camx + W / 2) / c) + 1);
    const y0 = Math.max(0, Math.floor((camy - H / 2) / c) - 1), y1 = Math.min(N - 1, Math.ceil((camy + H / 2) / c) + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = dueño[idx(x, y)], r = rastro[idx(x, y)];
      if (d >= 0) { ctx.fillStyle = COLS[d]; ctx.fillRect(X(x), Y(y), c + 0.5, c + 0.5); ctx.fillStyle = "rgba(0,0,0,.1)"; ctx.fillRect(X(x), Y(y) + c * 0.8, c + 0.5, c * 0.2); }
      if (r >= 0) { ctx.fillStyle = COLS[r]; ctx.globalAlpha = 0.5; ctx.fillRect(X(x) + c * 0.15, Y(y) + c * 0.15, c * 0.7, c * 0.7); ctx.globalAlpha = 1; }
    }
    for (const j of jugadores) {
      if (!j.vivo) continue;
      const kk = j === yo ? k : Math.min(1, acum / 0.11);
      const px = X(j.x + j.dx * kk) + c / 2, py = Y(j.y + j.dy * kk) + c / 2;
      ctx.fillStyle = Util.tono(COLS[j.i], -0.3); Util.redondeado(ctx, px - c * 0.55, py - c * 0.45, c * 1.1, c * 1.1, c * 0.25); ctx.fill();
      ctx.fillStyle = COLS[j.i]; Util.redondeado(ctx, px - c * 0.55, py - c * 0.6, c * 1.1, c * 1.1, c * 0.25); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(px - c * 0.2, py - c * 0.12, c * 0.15, 0, 7); ctx.arc(px + c * 0.2, py - c * 0.12, c * 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(px - c * 0.2 + j.dx * 3, py - c * 0.12 + j.dy * 3, c * 0.07, 0, 7); ctx.arc(px + c * 0.2 + j.dx * 3, py - c * 0.12 + j.dy * 3, c * 0.07, 0, 7); ctx.fill();
      if (j.bot) { ctx.fillStyle = "#1a1030"; ctx.font = "700 11px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText(NOMB[j.i], px, py - c * 0.9); }
    }
    // ranking
    const lista = jugadores.map((j) => ({ j, p: porcentaje(j.i) })).sort((a, b) => b.p - a.p).slice(0, 4);
    ctx.fillStyle = "rgba(0,0,0,.4)"; Util.redondeado(ctx, W - 118, 8, 110, 16 + lista.length * 18, 10); ctx.fill();
    ctx.font = "700 12px Fredoka, sans-serif"; ctx.textBaseline = "middle";
    lista.forEach((e, i) => { ctx.fillStyle = COLS[e.j.i]; ctx.fillRect(W - 110, 22 + i * 18, 10, 10); ctx.fillStyle = "#fff"; ctx.textAlign = "left"; ctx.fillText(e.j.i === 0 ? ({ es: "Vos", en: "You", pt: "Você" })[A.idioma] : NOMB[e.j.i], W - 94, 27 + i * 18); ctx.textAlign = "right"; ctx.fillText(e.p.toFixed(1) + "%", W - 14, 27 + i * 18); });
    ctx.fillStyle = "rgba(0,0,0,.4)"; Util.redondeado(ctx, 8, 8, 86, 32, 10); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "800 20px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.fillText(porcentaje(0).toFixed(1) + "%", 16, 25);
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { const [x, y] = pos(e); toque = { x, y }; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) {
    if (!toque) return;
    const [x, y] = pos(e), dx = x - toque.x, dy = y - toque.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
    jugadores[0].sig = Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
    toque = { x, y };
  }
  function arriba() { toque = null; }
  function tecla(e) { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (m && L) { e.preventDefault(); jugadores[0].sig = m; } }

  App.registrar({
    id: "territorio",
    nombre: { es: "Pintar territorio", en: "Paint Territory", pt: "Pintar território" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      window.addEventListener("keydown", tecla);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("keydown", tecla); },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r + "%" : ""; },
  });
})();
