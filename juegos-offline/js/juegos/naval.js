// ── BATALLA NAVAL ──
// Tocá una casilla del mar de la compu para disparar. 💥 = le diste, 💧 = agua.
// La compu también te dispara. Gana quien hunde primero todos los barcos del otro.

(() => {
  const N = 8, BARCOS = [4, 3, 3, 2, 2];
  let A, L, mio, suyo, tirosMios, tirosSuyos, turno, estado, ia, anim;

  function flota() {
    const t = Array.from({ length: N * N }, () => 0), barcos = [];
    for (const largo of BARCOS) {
      for (let intento = 0; intento < 500; intento++) {
        const h = Math.random() < 0.5, r = Math.floor(Math.random() * (h ? N : N - largo + 1)), c = Math.floor(Math.random() * (h ? N - largo + 1 : N));
        const celdas = Array.from({ length: largo }, (_, k) => (r + (h ? 0 : k)) * N + c + (h ? k : 0));
        // que no se toquen
        if (celdas.some((i) => { const x = i % N, y = Math.floor(i / N); for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N && t[ny * N + nx]) return true; } return false; })) continue;
        const id = barcos.length + 1; celdas.forEach((i) => (t[i] = id)); barcos.push({ id, celdas, h }); break;
      }
    }
    return { t, barcos };
  }
  function empezar() {
    mio = flota(); suyo = flota(); tirosMios = new Map(); tirosSuyos = new Map(); turno = 0; estado = "juega"; ia = { pend: [] }; anim = null;
    A.acciones([{ texto: "🔄 " + ({ es: "Mover mis barcos", en: "Shuffle my ships", pt: "Mudar meus navios" })[A.idioma], clase: "azul", accion: () => { if (tirosMios.size || tirosSuyos.size) return; mio = flota(); A.sonido("toque"); dibujar(); } }]);
    sub(); dibujar();
  }
  const hundido = (fl, b, tiros) => b.celdas.every((i) => tiros.has(i));
  const vivos = (fl, tiros) => fl.barcos.filter((b) => !hundido(fl, b, tiros)).length;
  function sub() { A.sub("🚢 " + vivos(mio, tirosSuyos) + "  vs  " + vivos(suyo, tirosMios) + " 🤖  ·  " + (turno === 0 ? ({ es: "Tu turno", en: "Your turn", pt: "Sua vez" })[A.idioma] : "🤖")); }
  function geo() {
    const W = L.w, H = L.h, grande = Math.min(W - 24, H * 0.56), s = grande / N, chico = Math.min(W * 0.62, H - grande - 60), sc = chico / N;
    return { W, H, s, sc, gx: (W - grande) / 2, gy: 30, cx: (W - chico) / 2, cy: 30 + grande + 34 };
  }
  function mar(ctx, x0, y0, s, fl, tiros, mostrar, titulo) {
    ctx.fillStyle = "#1a5aa8"; Util.redondeado(ctx, x0 - 4, y0 - 4, s * N + 8, s * N + 8, 10); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 15px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "bottom"; ctx.fillText(titulo, x0, y0 - 8);
    for (let i = 0; i < N * N; i++) {
      const x = x0 + (i % N) * s, y = y0 + Math.floor(i / N) * s;
      ctx.fillStyle = (i + Math.floor(i / N)) % 2 ? "#2a7ad8" : "#3486e0"; ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
    }
    for (const b of fl.barcos) {
      const muerto = hundido(fl, b, tiros); if (!mostrar && !muerto) continue;
      const xs = b.celdas.map((i) => i % N), ys = b.celdas.map((i) => Math.floor(i / N)), x = x0 + Math.min(...xs) * s, y = y0 + Math.min(...ys) * s, w = (Math.max(...xs) - Math.min(...xs) + 1) * s, h = (Math.max(...ys) - Math.min(...ys) + 1) * s;
      ctx.fillStyle = muerto ? "#5a4a4a" : "#9aa2b8"; Util.redondeado(ctx, x + s * 0.12, y + s * 0.12, w - s * 0.24, h - s * 0.24, s * 0.35); ctx.fill();
      ctx.fillStyle = muerto ? "#3a2a2a" : "#6a7288"; for (const i of b.celdas) { ctx.beginPath(); ctx.arc(x0 + (i % N + 0.5) * s, y0 + (Math.floor(i / N) + 0.5) * s, s * 0.12, 0, 7); ctx.fill(); }
    }
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `${s * 0.55}px sans-serif`;
    for (const [i, toc] of tiros) ctx.fillText(toc ? "💥" : "💧", x0 + (i % N + 0.5) * s, y0 + (Math.floor(i / N) + 0.5) * s + 1);
  }
  function dibujar() {
    if (!L || !mio) return;
    const { ctx } = L, g = geo();
    ctx.clearRect(0, 0, g.W, g.H);
    mar(ctx, g.gx, g.gy, g.s, suyo, tirosMios, estado !== "juega", "🤖 " + ({ es: "Mar de la compu", en: "Computer's sea", pt: "Mar do computador" })[A.idioma]);
    mar(ctx, g.cx, g.cy, g.sc, mio, tirosSuyos, true, "🙂 " + ({ es: "Tus barcos", en: "Your ships", pt: "Seus navios" })[A.idioma]);
    if (anim && performance.now() - anim.t < 900) { ctx.font = "800 28px Fredoka, sans-serif"; ctx.fillStyle = "#ffd23d"; ctx.fillText(anim.s, g.W / 2, g.gy + g.s * N / 2); }
  }
  function disparo(fl, tiros, i) {
    const id = fl.t[i]; tiros.set(i, !!id);
    if (!id) return "agua";
    const b = fl.barcos[id - 1]; return hundido(fl, b, tiros) ? "hundido" : "tocado";
  }
  function avisar(r) { anim = { s: r === "hundido" ? ({ es: "¡HUNDIDO!", en: "SUNK!", pt: "AFUNDOU!" })[A.idioma] : r === "tocado" ? "💥" : "", t: performance.now() }; const f = () => { dibujar(); if (anim && performance.now() - anim.t < 900) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  function toque(e) {
    if (estado !== "juega" || turno !== 0) return;
    const r = L.cv.getBoundingClientRect(), g = geo(), c = Math.floor((e.clientX - r.left - g.gx) / g.s), f = Math.floor((e.clientY - r.top - g.gy) / g.s);
    if (c < 0 || f < 0 || c >= N || f >= N) return; const i = f * N + c; if (tirosMios.has(i)) return;
    const res = disparo(suyo, tirosMios, i); A.sonido(res === "agua" ? "pop" : "explosion"); avisar(res);
    if (!vivos(suyo, tirosMios)) return fin(true);
    if (res === "agua") { turno = 1; sub(); setTimeout(compu, 800); } else sub();
    dibujar();
  }
  function compu() {
    if (!L || estado !== "juega") return;
    let i;
    ia.pend = ia.pend.filter((q) => !tirosSuyos.has(q));
    if (ia.pend.length) i = ia.pend.shift();
    else { const libres = []; for (let k = 0; k < N * N; k++) if (!tirosSuyos.has(k) && ((k % N) + Math.floor(k / N)) % 2 === 0) libres.push(k); if (!libres.length) for (let k = 0; k < N * N; k++) if (!tirosSuyos.has(k)) libres.push(k); i = libres[Math.floor(Math.random() * libres.length)]; }
    const res = disparo(mio, tirosSuyos, i); A.sonido(res === "agua" ? "pop" : "explosion");
    if (res === "tocado") { const x = i % N, y = Math.floor(i / N); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N && !tirosSuyos.has(ny * N + nx)) ia.pend.unshift(ny * N + nx); } }
    if (res === "hundido") ia.pend = [];
    dibujar();
    if (!vivos(mio, tirosSuyos)) return fin(false);
    if (res === "agua") { turno = 0; sub(); } else setTimeout(compu, 700);
  }
  function fin(gane) {
    estado = "fin"; sub(); dibujar(); A.sonido(gane ? "gana" : "pierde");
    if (gane) A.guardar("ganadas", A.leer("ganadas", 0) + 1);
    setTimeout(() => A.ventana({ titulo: gane ? A.t("ganaste") : A.t("perdiste"), estrellas: gane ? (tirosMios.size <= 32 ? 3 : tirosMios.size <= 45 ? 2 : 1) : 0, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 700);
  }

  App.registrar({
    id: "naval",
    nombre: { es: "Batalla naval", en: "Battleship", pt: "Batalha naval" },
    iniciar(api) { A = api; L = A.lienzo(() => dibujar()); L.cv.addEventListener("pointerdown", toque); empezar(); },
    reiniciar() { empezar(); },
    salir() { L = null; },
    insignia: (api) => { const r = api.leer("ganadas", 0); return r ? "🏆" + r : ""; },
  });
})();
