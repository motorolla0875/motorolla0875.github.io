// ── PARCHÍS (Ludo) ──
// Tirá el dado. Con un 6 sacás una ficha de la casa y volvés a tirar.
// Si caés donde hay una ficha rival (fuera de las estrellas), la mandás a su casa. Llevá las 4 fichas al centro.

(() => {
  const CAMINO = [];
  (() => {
    const add = (x, y) => CAMINO.push([x, y]);
    for (let x = 1; x <= 5; x++) add(x, 6);
    for (let y = 5; y >= 0; y--) add(6, y);
    add(7, 0); add(8, 0);
    for (let y = 1; y <= 5; y++) add(8, y);
    for (let x = 9; x <= 14; x++) add(x, 6);
    add(14, 7); add(14, 8);
    for (let x = 13; x >= 9; x--) add(x, 8);
    for (let y = 9; y <= 14; y++) add(8, y);
    add(7, 14); add(6, 14);
    for (let y = 13; y >= 9; y--) add(6, y);
    for (let x = 5; x >= 0; x--) add(x, 8);
    add(0, 7); add(0, 6);
  })();
  const SEGUROS = new Set([0, 8, 13, 21, 26, 34, 39, 47]);
  // jugadores: 0 rojo (arriba izq), 1 verde (arriba der), 2 amarillo (abajo der), 3 azul (abajo izq)
  const J = [
    { col: "#ff4d5e", inicio: 0, casa: [[1, 7], [2, 7], [3, 7], [4, 7], [5, 7]], base: [0, 0] },
    { col: "#3ccf4e", inicio: 13, casa: [[7, 1], [7, 2], [7, 3], [7, 4], [7, 5]], base: [9, 0] },
    { col: "#ffc531", inicio: 26, casa: [[13, 7], [12, 7], [11, 7], [10, 7], [9, 7]], base: [9, 9] },
    { col: "#3d8bff", inicio: 39, casa: [[7, 13], [7, 12], [7, 11], [7, 10], [7, 9]], base: [0, 9] },
  ];
  const ORDEN = [3, 0, 1, 2];
  const NOMBRES = [{ es: "Rojo", en: "Red", pt: "Vermelho" }, { es: "Verde", en: "Green", pt: "Verde" }, { es: "Amarillo", en: "Yellow", pt: "Amarelo" }, { es: "Azul", en: "Blue", pt: "Azul" }];
  let A, L, raf, fichas, turnoI, dado, estado, humanos, seises, moviendo, rodando, fin, ganadas;

  // posición relativa: -1 en casa, 0..50 camino, 51..55 pasillo final, 56 llegó
  const casilla = (j, rel) => (rel < 0 || rel > 50 ? null : (J[j].inicio + rel) % 52);
  function coord(j, k) {
    const f = fichas[j][k];
    if (f < 0) { const b = J[j].base; return [b[0] + 2 + (k % 2) * 2, b[1] + 2 + Math.floor(k / 2) * 2]; }
    if (f <= 50) { const c = CAMINO[casilla(j, f)]; return [c[0] + 0.5, c[1] + 0.5]; }
    if (f <= 55) { const c = J[j].casa[f - 51]; return [c[0] + 0.5, c[1] + 0.5]; }
    const centro = [[6.9, 7.5], [7.5, 6.9], [8.1, 7.5], [7.5, 8.1]][j];
    return [centro[0] + (k % 2 - 0.5) * 0.3, centro[1] + (Math.floor(k / 2) - 0.5) * 0.3];
  }

  const jugador = () => ORDEN[turnoI];
  const esHumano = (j) => ORDEN.indexOf(j) < humanos;

  function empezar() {
    fichas = [0, 1, 2, 3].map(() => [-1, -1, -1, -1]);
    turnoI = 0; dado = 0; estado = "tirar"; seises = 0; moviendo = null; rodando = 0; fin = false;
    sub(); siguiente(true);
  }
  function sub() {
    const j = jugador();
    A.sub(esHumano(j) ? (humanos === 1 ? ({ es: "Tu turno", en: "Your turn", pt: "Sua vez" })[A.idioma] : A.tx(NOMBRES[j])) : A.tx(NOMBRES[j]) + " …");
  }

  function movibles(j, d) {
    const r = [];
    for (let k = 0; k < 4; k++) {
      const f = fichas[j][k];
      if (f < 0) { if (d === 6 && !bloqueado(j, 0)) r.push(k); }
      else if (f < 56 && f + d <= 56) r.push(k);
    }
    return r;
  }
  // dos fichas propias en la salida no dejan salir a otra (lo dejamos simple: nunca bloquea)
  const bloqueado = () => false;

  function tirar() {
    if (estado !== "tirar" || fin) return;
    estado = "rodando"; rodando = performance.now();
    A.sonido("toque");
    setTimeout(() => {
      if (!L) return;
      dado = 1 + Math.floor(Math.random() * 6);
      const j = jugador();
      // la compu tiene un poquito de suerte cuando todas sus fichas están en casa
      if (!esHumano(j) && fichas[j].every((f) => f < 0) && dado !== 6 && Math.random() < 0.15) dado = 6;
      if (dado === 6) { seises++; if (seises === 3) { A.aviso("3 × 6"); seises = 0; return pasar(); } }
      const op = movibles(j, dado);
      if (!op.length) { estado = "nada"; setTimeout(() => pasar(dado === 6), 700); return; }
      estado = "elegir";
      if (!esHumano(j)) setTimeout(() => mover(j, elegirCompu(j, op)), 550);
      else if (op.length === 1 || op.every((k) => fichas[j][k] === fichas[j][op[0]])) setTimeout(() => estado === "elegir" && mover(j, op[0]), 350);
    }, 450);
  }

  function elegirCompu(j, op) {
    let mejor = op[0], mp = -1e9;
    for (const k of op) {
      const f = fichas[j][k], n = f < 0 ? 0 : f + dado;
      let p = n * 0.1;
      if (f < 0) p += 30;
      if (n === 56) p += 40;
      if (n > 50 && f <= 50) p += 20;
      const c = casilla(j, n);
      if (c != null && !SEGUROS.has(c)) for (let o = 0; o < 4; o++) if (o !== j) for (const fo of fichas[o]) if (casilla(o, fo) === c) p += 50;
      if (c != null && SEGUROS.has(c)) p += 8;
      // ¿está en peligro ahora?
      const ca = casilla(j, f);
      if (ca != null && !SEGUROS.has(ca)) for (let o = 0; o < 4; o++) if (o !== j) for (const fo of fichas[o]) { const co = casilla(o, fo); if (co != null) { const d = (ca - co + 52) % 52; if (d > 0 && d <= 6) p += 12; } }
      if (p > mp) { mp = p; mejor = k; }
    }
    return mejor;
  }

  function mover(j, k) {
    if (estado !== "elegir") return;
    estado = "moviendo";
    const desde = fichas[j][k], hasta = desde < 0 ? 0 : desde + dado;
    const pasos = desde < 0 ? [0] : Array.from({ length: dado }, (_, i) => desde + i + 1);
    moviendo = { j, k };
    let i = 0;
    const paso = () => {
      if (!L) return;
      fichas[j][k] = pasos[i]; A.sonido("caer"); i++;
      if (i < pasos.length) return setTimeout(paso, 150);
      moviendo = null;
      let extra = dado === 6;
      // comer
      const c = casilla(j, hasta);
      if (c != null && !SEGUROS.has(c)) for (let o = 0; o < 4; o++) if (o !== j) fichas[o].forEach((fo, ko) => { if (casilla(o, fo) === c) { fichas[o][ko] = -1; extra = true; A.sonido("pop"); A.aviso("💥"); } });
      if (hasta === 56) { extra = true; A.sonido("estrella"); }
      if (fichas[j].every((f) => f === 56)) return ganar(j);
      setTimeout(() => pasar(extra), 250);
    };
    paso();
  }

  function pasar(otraVez) {
    if (!otraVez) { turnoI = (turnoI + 1) % 4; seises = 0; }
    estado = "tirar"; dado = otraVez ? dado : 0;
    sub(); siguiente();
  }
  function siguiente() { const j = jugador(); if (!esHumano(j) && !fin) setTimeout(tirar, 500); }

  function ganar(j) {
    fin = true; estado = "fin";
    const yo = esHumano(j);
    if (humanos === 1 && yo) A.guardar("ganadas", A.leer("ganadas", 0) + 1);
    A.sonido(yo ? "gana" : "pierde");
    const titulo = humanos === 1 ? (yo ? A.t("ganaste") : A.t("perdiste")) : "🏆 " + A.tx(NOMBRES[j]);
    setTimeout(() => A.ventana({ titulo, texto: humanos === 1 && !yo ? "🏆 " + A.tx(NOMBRES[j]) : "", botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 500);
  }

  function medidas() {
    const c = Math.floor(Math.min(L.w - 16, L.h - 130) / 15);
    return { c, x0: Math.floor((L.w - c * 15) / 2), y0: 8 + Math.floor((L.h - 120 - c * 15) / 2) };
  }

  function dibujar() {
    if (!L) return;
    const { ctx } = L, M = medidas(), { c, x0, y0 } = M, ahora = performance.now();
    const R = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x0 + x * c, y0 + y * c, w * c, h * c); };
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#fff"; Util.redondeado(ctx, x0 - 6, y0 - 6, c * 15 + 12, c * 15 + 12, 14); ctx.fill();
    // casas grandes
    J.forEach((p, j) => {
      R(p.base[0], p.base[1], 6, 6, p.col);
      ctx.fillStyle = "#fff"; Util.redondeado(ctx, x0 + (p.base[0] + 1) * c, y0 + (p.base[1] + 1) * c, 4 * c, 4 * c, c * 0.6); ctx.fill();
      for (let k = 0; k < 4; k++) { ctx.fillStyle = Util.tono(p.col, 0.55); ctx.beginPath(); ctx.arc(x0 + (p.base[0] + 2 + (k % 2) * 2) * c, y0 + (p.base[1] + 2 + Math.floor(k / 2) * 2) * c, c * 0.62, 0, 7); ctx.fill(); }
      for (const [x, y] of p.casa) R(x, y, 1, 1, p.col);
      const s = CAMINO[p.inicio]; R(s[0], s[1], 1, 1, p.col);
    });
    // grilla del camino
    ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 1;
    for (const [x, y] of CAMINO) ctx.strokeRect(x0 + x * c, y0 + y * c, c, c);
    J.forEach((p) => p.casa.forEach(([x, y]) => ctx.strokeRect(x0 + x * c, y0 + y * c, c, c)));
    for (const i of SEGUROS) if (!J.some((p) => p.inicio === i)) { const [x, y] = CAMINO[i]; ctx.fillStyle = "#c8c8d8"; ctx.font = `${Math.round(c * 0.7)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("★", x0 + (x + 0.5) * c, y0 + (y + 0.55) * c); }
    // centro
    const cx = x0 + 7.5 * c, cy = y0 + 7.5 * c;
    [[0, [6, 6], [6, 9]], [1, [6, 6], [9, 6]], [2, [9, 6], [9, 9]], [3, [6, 9], [9, 9]]].forEach(([j, a, b]) => {
      ctx.fillStyle = J[j].col; ctx.beginPath(); ctx.moveTo(x0 + a[0] * c, y0 + a[1] * c); ctx.lineTo(x0 + b[0] * c, y0 + b[1] * c); ctx.lineTo(cx, cy); ctx.fill();
    });
    // fichas
    const turnoJ = jugador();
    const op = estado === "elegir" && esHumano(turnoJ) ? movibles(turnoJ, dado) : [];
    const dibujadas = {};
    for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) {
      let [x, y] = coord(j, k);
      const key = x.toFixed(2) + "," + y.toFixed(2);
      const n = (dibujadas[key] = (dibujadas[key] || 0) + 1);
      if (n > 1 && fichas[j][k] >= 0 && fichas[j][k] < 56) { x += (n - 1) * 0.18; y -= (n - 1) * 0.18; }
      const px = x0 + x * c, py = y0 + y * c, r = c * (fichas[j][k] === 56 ? 0.25 : 0.38);
      const brilla = op.includes(k) && j === turnoJ;
      const salto = brilla ? Math.abs(Math.sin(ahora / 180)) * c * 0.15 : 0;
      ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(px, py + r * 0.7, r * 0.8, r * 0.3, 0, 0, 7); ctx.fill();
      Util.bola(ctx, px, py - salto, r, J[j].col);
      if (brilla) { ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py - salto, r + 3, 0, 7); ctx.stroke(); }
    }
    // dado
    const ds = Math.min(70, c * 2.6), dx = L.w / 2 - ds / 2, dy = y0 + c * 15 + 22;
    const col = J[turnoJ].col;
    ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, dx + 3, dy + 5, ds, ds, ds * 0.2); ctx.fill();
    ctx.fillStyle = "#fff"; Util.redondeado(ctx, dx, dy, ds, ds, ds * 0.2); ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = col; ctx.stroke();
    let cara = dado;
    if (estado === "rodando") cara = 1 + (Math.floor(ahora / 70) % 6);
    const pts = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[cara] || [];
    ctx.fillStyle = "#1a1030";
    for (const [a, b] of pts) { ctx.beginPath(); ctx.arc(dx + ds / 2 + a * ds * 0.25, dy + ds / 2 + b * ds * 0.25, ds * 0.08, 0, 7); ctx.fill(); }
    if (estado === "tirar" && esHumano(turnoJ)) {
      const k = 1 + Math.sin(ahora / 200) * 0.06;
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 3; Util.redondeado(ctx, dx - 6 * k, dy - 6 * k, ds + 12 * k, ds + 12 * k, ds * 0.25); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = "700 15px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText(({ es: "Tocá el dado", en: "Tap the die", pt: "Toque o dado" })[A.idioma], L.w / 2, dy + ds + 12);
    }
    raf = requestAnimationFrame(dibujar);
  }

  function tocar(e) {
    const j = jugador();
    if (!esHumano(j) || fin) return;
    const rc = L.cv.getBoundingClientRect(), M = medidas(), px = e.clientX - rc.left, py = e.clientY - rc.top;
    if (estado === "tirar") { if (py > M.y0 + M.c * 15) tirar(); return; }
    if (estado !== "elegir") return;
    const op = movibles(j, dado);
    let mejor = null, md = 1e9;
    for (const k of op) { const [x, y] = coord(j, k), d = Math.hypot(M.x0 + x * M.c - px, M.y0 + y * M.c - py); if (d < md) { md = d; mejor = k; } }
    if (mejor != null && md < M.c * 1.6) mover(j, mejor);
  }

  function botones() {
    const t = { es: humanos === 1 ? "1 JUGADOR" : humanos + " JUGADORES", en: humanos === 1 ? "1 PLAYER" : humanos + " PLAYERS", pt: humanos === 1 ? "1 JOGADOR" : humanos + " JOGADORES" };
    A.acciones([{ texto: A.tx(t), clase: "naranja", accion: () => { humanos = (humanos % 4) + 1; A.guardar("humanos", humanos); botones(); empezar(); } }]);
  }

  App.registrar({
    id: "parchis",
    nombre: { es: "Parchís", en: "Ludo", pt: "Ludo" },
    iniciar(api) {
      A = api; humanos = A.leer("humanos", 1);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
      botones(); empezar();
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; fin = true; },
    insignia: (api) => { const g = api.leer("ganadas", 0); return g ? g : ""; },
  });
})();
