// ── PIEZAS QUE CAEN (estilo Tetris) ──
// ◀ ▶ mueven, ⟳ gira, ▼ baja rápido y ⤓ la tira de una. También: tocá para girar y deslizá para mover o tirar.
// Completá filas para borrarlas. Cada 10 filas sube el nivel y va más rápido.

(() => {
  const C = 10, F = 20;
  const PIEZAS = {
    I: { c: "#29d4d0", f: [[0, 1], [1, 1], [2, 1], [3, 1]] }, O: { c: "#ffd43b", f: [[1, 0], [2, 0], [1, 1], [2, 1]] },
    T: { c: "#a45bff", f: [[1, 0], [0, 1], [1, 1], [2, 1]] }, S: { c: "#3ccf4e", f: [[1, 0], [2, 0], [0, 1], [1, 1]] },
    Z: { c: "#ff4d5e", f: [[0, 0], [1, 0], [1, 1], [2, 1]] }, J: { c: "#3d8bff", f: [[0, 0], [0, 1], [1, 1], [2, 1]] },
    L: { c: "#ff8a1a", f: [[2, 0], [0, 1], [1, 1], [2, 1]] },
  };
  let A, L, raf, tAnt, tab, pieza, sig, bolsa, guardada, puedeGuardar, lineas, puntos, record, estado, caida, dedos, botonesP, toque, borrando, repite;

  function nuevaBolsa() { return Util.mezclar(Object.keys(PIEZAS)); }
  function sacar() { if (!bolsa.length) bolsa = nuevaBolsa(); return bolsa.pop(); }
  function crear(t) { return { t, x: 3, y: 0, f: PIEZAS[t].f.map((p) => p.slice()), tam: t === "I" ? 4 : t === "O" ? 4 : 3 }; }
  function empezar() {
    tab = Array.from({ length: F }, () => new Array(C).fill(null)); bolsa = [];
    sig = sacar(); pieza = crear(sacar()); guardada = null; puedeGuardar = true;
    lineas = 0; puntos = 0; estado = "juega"; caida = 0; dedos = {}; borrando = null; repite = {};
    sub();
  }
  const nivel = () => 1 + Math.floor(lineas / 10);
  function sub() { A.sub(A.t("nivel") + " " + nivel() + "  ·  " + A.t("puntos") + ": " + puntos); }
  const celdas = (p, dx = 0, dy = 0, f = p.f) => f.map(([x, y]) => [p.x + x + dx, p.y + y + dy]);
  const choca = (p, dx = 0, dy = 0, f) => celdas(p, dx, dy, f).some(([x, y]) => x < 0 || x >= C || y >= F || (y >= 0 && tab[y][x]));

  function mover(dx) { if (estado === "juega" && !choca(pieza, dx, 0)) { pieza.x += dx; A.sonido("toque"); } }
  function girar() {
    if (estado !== "juega" || pieza.t === "O") return;
    const n = pieza.tam - 1, f = pieza.f.map(([x, y]) => [n - y, x]);
    for (const k of [0, -1, 1, -2, 2]) if (!choca(pieza, k, 0, f)) { pieza.f = f; pieza.x += k; A.sonido("toque"); return; }
    if (!choca(pieza, 0, -1, f)) { pieza.f = f; pieza.y -= 1; }
  }
  function bajar() { if (estado !== "juega") return false; if (!choca(pieza, 0, 1)) { pieza.y++; return true; } fijar(); return false; }
  function tirar() { if (estado !== "juega") return; let n = 0; while (!choca(pieza, 0, 1)) { pieza.y++; n++; } puntos += n * 2; fijar(); }
  function guardar() {
    if (estado !== "juega" || !puedeGuardar) return;
    const t = pieza.t; if (guardada) pieza = crear(guardada); else { pieza = crear(sig); sig = sacar(); } guardada = t; puedeGuardar = false; A.sonido("toque");
  }
  function fijar() {
    for (const [x, y] of celdas(pieza)) { if (y < 0) return perder(); tab[y][x] = PIEZAS[pieza.t].c; }
    A.sonido("caer");
    const llenas = []; for (let y = 0; y < F; y++) if (tab[y].every(Boolean)) llenas.push(y);
    if (llenas.length) {
      borrando = { filas: llenas, t: performance.now() }; estado = "borra";
      A.sonido(llenas.length >= 4 ? "premio" : "limpiar");
      setTimeout(() => {
        for (const y of llenas) { tab.splice(y, 1); tab.unshift(new Array(C).fill(null)); }
        lineas += llenas.length; puntos += [0, 100, 300, 500, 800][llenas.length] * nivel();
        borrando = null; estado = "juega"; nueva();
      }, 220);
    } else nueva();
  }
  function nueva() { pieza = crear(sig); sig = sacar(); puedeGuardar = true; sub(); if (choca(pieza)) perder(); }
  function perder() {
    estado = "fin"; A.sonido("pierde");
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 500);
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.05, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      const vel = Math.max(0.06, 0.8 * Math.pow(0.85, nivel() - 1));
      const rapido = Object.values(dedos).includes("abajo");
      caida += dt;
      if (caida >= (rapido ? 0.04 : vel)) { caida = 0; if (bajar() && rapido) puntos += 1; }
      // mantener apretado ◀ ▶ repite
      for (const k of ["izq", "der"]) {
        if (Object.values(dedos).includes(k)) { repite[k] = (repite[k] || 0) + dt; if (repite[k] > 0.18) { mover(k === "izq" ? -1 : 1); repite[k] = 0.12; } }
        else repite[k] = 0;
      }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function medidas() { const c = Math.floor(Math.min((L.w - 100) / C, (L.h - 110) / F)); return { c, x0: Math.floor((L.w - c * C) / 2) - 30, y0: 8 }; }
  function bloque(ctx, x, y, c, col, alfa = 1) { ctx.globalAlpha = alfa; Util.bloque(ctx, x, y, c, c, col); ctx.globalAlpha = 1; }

  function dibujar(t) {
    const { ctx } = L, { c, x0, y0 } = medidas(), ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "rgba(10,2,30,.6)"; Util.redondeado(ctx, x0 - 4, y0 - 4, c * C + 8, c * F + 8, 8); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.05)"; ctx.lineWidth = 1;
    for (let x = 0; x <= C; x++) { ctx.beginPath(); ctx.moveTo(x0 + x * c, y0); ctx.lineTo(x0 + x * c, y0 + F * c); ctx.stroke(); }
    for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) if (tab[y][x]) {
      if (borrando && borrando.filas.includes(y)) { ctx.fillStyle = `rgba(255,255,255,${1 - (ahora - borrando.t) / 220})`; ctx.fillRect(x0 + x * c, y0 + y * c, c, c); }
      else bloque(ctx, x0 + x * c, y0 + y * c, c, tab[y][x]);
    }
    if (estado === "juega") {
      // sombra
      let g = 0; while (!choca(pieza, 0, g + 1)) g++;
      for (const [x, y] of celdas(pieza, 0, g)) if (y >= 0) { ctx.strokeStyle = PIEZAS[pieza.t].c; ctx.lineWidth = 2; ctx.strokeRect(x0 + x * c + 2, y0 + y * c + 2, c - 4, c - 4); }
      for (const [x, y] of celdas(pieza)) if (y >= 0) bloque(ctx, x0 + x * c, y0 + y * c, c, PIEZAS[pieza.t].c);
    }
    // próxima y guardada
    const px = x0 + c * C + 14, ps = Math.min(16, c * 0.6);
    ctx.fillStyle = "#fff"; ctx.font = "700 12px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "top";
    const mini = (t, y, titulo) => { ctx.fillText(titulo, px, y); ctx.fillStyle = "rgba(10,2,30,.5)"; Util.redondeado(ctx, px, y + 16, ps * 4.6, ps * 3, 8); ctx.fill(); if (t) for (const [x, yy] of PIEZAS[t].f) bloque(ctx, px + 4 + x * ps, y + 22 + yy * ps, ps, PIEZAS[t].c); ctx.fillStyle = "#fff"; };
    mini(sig, y0, ({ es: "Próxima", en: "Next", pt: "Próxima" })[A.idioma]);
    mini(guardada, y0 + ps * 3 + 30, ({ es: "Guardada", en: "Hold", pt: "Guardada" })[A.idioma]);
    ctx.fillText(({ es: "Líneas", en: "Lines", pt: "Linhas" })[A.idioma] + ": " + lineas, px, y0 + ps * 6 + 60);
    // botones
    botonesP = armarBotones();
    for (const b of botonesP) {
      const act = Object.values(dedos).includes(b.k);
      ctx.fillStyle = act ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.25)"; Util.redondeado(ctx, b.x, b.y, b.w, b.h, 14); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(b.h * 0.42)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 2);
    }
  }

  function armarBotones() {
    const h = Math.min(70, L.h * 0.09), y = L.h - h - 10, w = (L.w - 20 - 5 * 6) / 6;
    return [["◀", "izq"], ["▶", "der"], ["▼", "abajo"], ["⤓", "tirar"], ["⟳", "girar"], ["⇄", "guardar"]].map(([t, k], i) => ({ x: 10 + i * (w + 6), y, w, h, t, k }));
  }
  function buscar(e) { const r = L.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const b = (botonesP || []).find((b) => x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 10 && y <= b.y + b.h + 8); return b ? b.k : null; }
  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) {
    const k = buscar(e);
    try { L.cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (k) {
      dedos[e.pointerId] = k;
      if (k === "izq") mover(-1); if (k === "der") mover(1); if (k === "girar") girar(); if (k === "tirar") tirar(); if (k === "guardar") guardar();
      return;
    }
    const [x, y] = pos(e); toque = { x, y, mx: x, movio: false, id: e.pointerId };
  }
  function mueve(e) {
    if (!toque || toque.id !== e.pointerId) return;
    const [x, y] = pos(e), { c } = medidas();
    while (x - toque.mx > c) { mover(1); toque.mx += c; toque.movio = true; }
    while (toque.mx - x > c) { mover(-1); toque.mx -= c; toque.movio = true; }
    if (y - toque.y > c * 4 && !toque.movio) { tirar(); toque = null; }
  }
  function arriba(e) { delete dedos[e.pointerId]; if (toque && toque.id === e.pointerId) { if (!toque.movio) girar(); toque = null; } }
  function tecla(e) {
    if (!L || e.type !== "keydown") return;
    const m = { ArrowLeft: () => mover(-1), ArrowRight: () => mover(1), ArrowUp: girar, ArrowDown: bajar, Space: tirar, KeyC: guardar }[e.code];
    if (m) { e.preventDefault(); m(); }
  }

  App.registrar({
    id: "tetris",
    nombre: { es: "Piezas que caen", en: "Block Drop", pt: "Peças que caem" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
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
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
