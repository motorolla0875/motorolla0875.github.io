// ── TRÍOS (estilo Threes) ──
// Deslizá: todas las fichas se mueven UN casillero. El 1 y el 2 se juntan y hacen 3.
// Desde el 3, se juntan dos iguales (3+3=6, 6+6=12…). Arriba ves qué ficha va a entrar.

(() => {
  let A, L, raf, tab, prox, mazo, puntos, record, fin, anim, toque;

  function sacar() {
    const max = Math.max(...tab.flat().filter(Boolean), 3);
    if (max >= 48 && Math.random() < 1 / 18) { const ops = []; for (let v = 6; v <= max / 8; v *= 2) ops.push(v); if (ops.length) return ops[Math.floor(Math.random() * ops.length)]; }
    if (!mazo.length) mazo = Util.mezclar([1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
    return mazo.pop();
  }
  function empezar() {
    tab = Array.from({ length: 4 }, () => [0, 0, 0, 0]); mazo = []; fin = false; anim = null;
    const lugares = Util.mezclar([...Array(16).keys()]).slice(0, 9);
    for (const k of lugares) tab[Math.floor(k / 4)][k % 4] = sacar();
    prox = sacar(); calcular();
  }
  const valorPuntos = (v) => (v < 3 ? 0 : Math.pow(3, Math.log2(v / 3) + 1));
  function calcular() { puntos = tab.flat().reduce((s, v) => s + valorPuntos(v), 0); A.sub(A.t("puntos") + ": " + puntos + "  ·  " + A.t("record") + ": " + record); }
  const junta = (a, b) => (a + b === 3 && a && b) || (a >= 3 && a === b);

  function mover(dx, dy) {
    if (fin || anim) return;
    const nuevo = tab.map((f) => f.slice()), movidas = [], filasMovidas = new Set();
    // recorrer desde el lado hacia donde se mueve
    const orden = [0, 1, 2, 3];
    const xs = dx > 0 ? [2, 1, 0] : dx < 0 ? [1, 2, 3] : orden, ys = dy > 0 ? [2, 1, 0] : dy < 0 ? [1, 2, 3] : orden;
    for (const y of ys) for (const x of xs) {
      const v = nuevo[y][x]; if (!v) continue;
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx > 3 || ny > 3) continue;
      const w = nuevo[ny][nx];
      if (!w || junta(v, w)) { nuevo[ny][nx] = w ? v + w : v; nuevo[y][x] = 0; movidas.push({ x, y, v, nx, ny, junta: !!w }); filasMovidas.add(dx ? y : x); }
    }
    if (!movidas.length) return;
    // entra la ficha nueva por el lado opuesto, en una fila que se movió
    const lineas = [...filasMovidas].filter((i) => (dx > 0 ? !nuevo[i][0] : dx < 0 ? !nuevo[i][3] : dy > 0 ? !nuevo[0][i] : !nuevo[3][i]));
    const i = lineas[Math.floor(Math.random() * lineas.length)];
    let entra = null;
    if (i !== undefined) {
      const ex = dx > 0 ? 0 : dx < 0 ? 3 : i, ey = dy > 0 ? 0 : dy < 0 ? 3 : i;
      const fx = dx ? ex : i, fy = dy ? ey : i;
      nuevo[fy][fx] = prox; entra = { x: fx, y: fy, v: prox, dx, dy };
      prox = sacar();
    }
    anim = { movidas, entra, t: performance.now(), viejo: tab };
    tab = nuevo;
    A.sonido(movidas.some((m) => m.junta) ? "pop" : "toque");
    setTimeout(() => { anim = null; calcular(); revisarFin(); }, 120);
  }
  function revisarFin() {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      if (!tab[y][x]) return;
      if (x < 3 && junta(tab[y][x], tab[y][x + 1])) return;
      if (y < 3 && junta(tab[y][x], tab[y + 1][x])) return;
    }
    fin = true; A.sonido("pierde");
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    setTimeout(() => A.ventana({ titulo: A.t("sin_lugar"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: () => { empezar(); } }] }), 500);
  }

  function ficha(ctx, x, y, w, h, v) {
    const col = v === 1 ? ["#66ccff", "#3a9ad0"] : v === 2 ? ["#ff6680", "#d03a58"] : ["#ffffff", "#ffcc66"];
    ctx.fillStyle = col[1]; Util.redondeado(ctx, x, y + 4, w, h, 10); ctx.fill();
    ctx.fillStyle = col[0]; Util.redondeado(ctx, x, y, w, h, 10); ctx.fill();
    ctx.fillStyle = v < 3 ? "#fff" : v >= 96 ? "#ff6680" : "#3a3a50";
    ctx.font = `800 ${Math.round(w * (v >= 1000 ? 0.28 : v >= 100 ? 0.34 : 0.42))}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(v, x + w / 2, y + h / 2 + 1);
  }

  function dibujar() {
    if (!L) return;
    const { ctx } = L, W = L.w, H = L.h, s = Math.floor(Math.min(W - 30, H - 170) / 4), w = s - 10, h = s * 1.2 - 10;
    const x0 = (W - s * 4) / 2, y0 = 120, ahora = performance.now();
    ctx.clearRect(0, 0, W, H);
    // próxima
    ctx.fillStyle = "#fff"; ctx.font = "700 14px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText(({ es: "Próxima", en: "Next", pt: "Próxima" })[A.idioma], W / 2, 18);
    ficha(ctx, W / 2 - 22, 30, 44, 56, prox > 3 ? "+" : prox);
    ctx.fillStyle = "#d8eef0"; Util.redondeado(ctx, x0 - 8, y0 - 8, s * 4 + 6, s * 1.2 * 4 + 6, 16); ctx.fill();
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { ctx.fillStyle = "#bcdde0"; Util.redondeado(ctx, x0 + x * s, y0 + y * s * 1.2, w, h, 10); ctx.fill(); }
    const k = anim ? Math.min(1, (ahora - anim.t) / 110) : 1;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      const v = tab[y][x]; if (!v) continue;
      if (anim) {
        const m = anim.movidas.find((m) => m.nx === x && m.ny === y);
        if (m) { ficha(ctx, x0 + (m.x + (m.nx - m.x) * k) * s, y0 + (m.y + (m.ny - m.y) * k) * s * 1.2, w, h, k < 1 && m.junta ? m.v : v); continue; }
        if (anim.entra && anim.entra.x === x && anim.entra.y === y) { ficha(ctx, x0 + (x - anim.entra.dx * (1 - k)) * s, y0 + (y - anim.entra.dy * (1 - k)) * s * 1.2, w, h, v); continue; }
      }
      ficha(ctx, x0 + x * s, y0 + y * s * 1.2, w, h, v);
    }
    raf = requestAnimationFrame(dibujar);
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { const [x, y] = pos(e); toque = { x, y }; L.cv.setPointerCapture(e.pointerId); }
  function arriba(e) {
    if (!toque) return;
    const [x, y] = pos(e), dx = x - toque.x, dy = y - toque.y; toque = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return;
    if (Math.abs(dx) > Math.abs(dy)) mover(Math.sign(dx), 0); else mover(0, Math.sign(dy));
  }
  function tecla(e) { const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (m && L) { e.preventDefault(); mover(...m); } }

  App.registrar({
    id: "trios",
    nombre: { es: "Tríos", en: "Threes Up", pt: "Trios" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointerup", arriba);
      window.addEventListener("keydown", tecla);
      empezar();
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("keydown", tecla); },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
