// ── BLOQUES DE COLORES ──
// Tablero de 8×8. Arrastrás las 3 piezas de abajo al tablero; cada fila o columna
// completa se borra y suma puntos. Se termina cuando ninguna pieza entra.

(() => {
  const N = 8;
  const FORMAS = [
    [[0, 0]], [[0, 0], [0, 1]], [[0, 0], [1, 0]], [[0, 0], [0, 1], [0, 2]], [[0, 0], [1, 0], [2, 0]],
    [[0, 0], [0, 1], [0, 2], [0, 3]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]], [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]],
    [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [0, 2], [1, 0], [1, 1], [1, 2], [2, 0], [2, 1], [2, 2]],
    [[0, 0], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 1], [1, 0], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [2, 1]], [[0, 0], [0, 1], [0, 2], [1, 0]], [[0, 0], [0, 1], [1, 1], [2, 1]], [[0, 2], [1, 0], [1, 1], [1, 2]],
    [[0, 0], [0, 1], [0, 2], [1, 1]], [[0, 1], [1, 0], [1, 1], [2, 1]], [[0, 0], [1, 0], [1, 1], [2, 0]], [[0, 1], [1, 0], [1, 1], [1, 2]],
    [[0, 0], [0, 1], [1, 1], [1, 2]], [[0, 1], [0, 2], [1, 0], [1, 1]],
    [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2]], [[0, 0], [0, 1], [0, 2], [1, 2], [2, 2]],
  ];
  const PALETA = ["#ff4d5e", "#3d8bff", "#38c75a", "#ffc531", "#a45bff", "#ff8a2b", "#29d4d0", "#ff6fc1"];

  let A, L, tablero, bandeja, puntos, record, arrastre, brillos, raf, terminado;

  const cabe = (forma, f, c) => forma.every(([a, b]) => {
    const r = f + a, k = c + b;
    return r >= 0 && k >= 0 && r < N && k < N && !tablero[r][k];
  });
  const entraEnAlgunLado = (forma) => {
    for (let f = 0; f < N; f++) for (let c = 0; c < N; c++) if (cabe(forma, f, c)) return true;
    return false;
  };

  function nuevaBandeja() {
    for (let intento = 0; intento < 12; intento++) {
      bandeja = [0, 1, 2].map(() => ({
        forma: FORMAS[Math.floor(Math.random() * FORMAS.length)],
        color: PALETA[Math.floor(Math.random() * PALETA.length)],
      }));
      if (bandeja.some((p) => entraEnAlgunLado(p.forma))) return;
    }
  }

  function medidas() {
    const lado = Math.min(L.w - 24, L.h * 0.66);
    const s = lado / N;
    const x0 = (L.w - lado) / 2, y0 = 34;
    const yb = y0 + lado + 22;
    const hb = L.h - yb - 8;
    return { s, x0, y0, lado, yb, hb, sb: Math.min(s * 0.55, hb / 5.5, (L.w / 3 - 10) / 5.2) };
  }
  const tam = (forma) => [Math.max(...forma.map((p) => p[0])) + 1, Math.max(...forma.map((p) => p[1])) + 1];
  function lugarBandeja(i, m) {
    const p = bandeja[i];
    const [h, w] = tam(p.forma);
    const cx = L.w / 6 + (i * L.w) / 3;
    return { x: cx - (w * m.sb) / 2, y: m.yb + m.hb / 2 - (h * m.sb) / 2, w: w * m.sb, h: h * m.sb };
  }

  function celdaArrastre(m) {
    if (!arrastre) return null;
    const p = bandeja[arrastre.i];
    const x = arrastre.x - arrastre.ox * m.s, y = arrastre.y - arrastre.oy * m.s;
    return { f: Math.round((y - m.y0 - m.s / 2) / m.s), c: Math.round((x - m.x0 - m.s / 2) / m.s), x, y, p };
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx;
    const m = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    // puntos
    ctx.fillStyle = "#ffd84a";
    ctx.font = "700 28px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(puntos, L.w / 2, 16);
    // tablero
    Util.redondeado(ctx, m.x0 - 8, m.y0 - 8, m.lado + 16, m.lado + 16, 16);
    ctx.fillStyle = "#0b1a3e";
    ctx.fill();
    ctx.strokeStyle = "#2f5bb0";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let f = 0; f < N; f++) for (let c = 0; c < N; c++) {
      Util.redondeado(ctx, m.x0 + c * m.s + 2, m.y0 + f * m.s + 2, m.s - 4, m.s - 4, 6);
      ctx.fillStyle = "rgba(60,100,180,.22)";
      ctx.fill();
    }
    // sombra de dónde va a caer
    const ca = celdaArrastre(m);
    let filasVan = new Set(), colsVan = new Set();
    if (ca && cabe(ca.p.forma, ca.f, ca.c)) {
      ca.p.forma.forEach(([a, b]) => {
        Util.redondeado(ctx, m.x0 + (ca.c + b) * m.s + 2, m.y0 + (ca.f + a) * m.s + 2, m.s - 4, m.s - 4, 6);
        ctx.fillStyle = "rgba(255,255,255,.22)";
        ctx.fill();
      });
      // filas y columnas que se van a borrar: se marcan
      const prueba = tablero.map((r) => r.slice());
      ca.p.forma.forEach(([a, b]) => (prueba[ca.f + a][ca.c + b] = ca.p.color));
      for (let f = 0; f < N; f++) if (prueba[f].every(Boolean)) filasVan.add(f);
      for (let c = 0; c < N; c++) if (prueba.every((r) => r[c])) colsVan.add(c);
    }
    for (let f = 0; f < N; f++) for (let c = 0; c < N; c++) {
      if (!tablero[f][c]) continue;
      const col = filasVan.has(f) || colsVan.has(c) ? (ca ? ca.p.color : tablero[f][c]) : tablero[f][c];
      Util.caramelo(ctx, m.x0 + c * m.s + 1.5, m.y0 + f * m.s + 1.5, m.s - 3, m.s - 3, 7, col);
    }
    // destellos de lo que se borró
    const ahora = performance.now();
    brillos = brillos.filter((b) => ahora - b.t < 450);
    brillos.forEach((b) => {
      const k = (ahora - b.t) / 450;
      const sz = (m.s - 3) * (1 - k * 0.6);
      ctx.globalAlpha = 1 - k;
      Util.caramelo(ctx, m.x0 + b.c * m.s + m.s / 2 - sz / 2, m.y0 + b.f * m.s + m.s / 2 - sz / 2, sz, sz, 7, b.color);
      ctx.globalAlpha = 1;
    });
    // bandeja
    bandeja.forEach((p, i) => {
      if (!p || (arrastre && arrastre.i === i)) return;
      const r = lugarBandeja(i, m);
      const puede = entraEnAlgunLado(p.forma);
      ctx.globalAlpha = puede ? 1 : 0.35;
      p.forma.forEach(([a, b]) => Util.caramelo(ctx, r.x + b * m.sb + 1, r.y + a * m.sb + 1, m.sb - 2, m.sb - 2, 5, p.color));
      ctx.globalAlpha = 1;
    });
    // pieza que se arrastra
    if (ca) ca.p.forma.forEach(([a, b]) => Util.caramelo(ctx, ca.x + b * m.s + 1.5 - m.s / 2, ca.y + a * m.s + 1.5 - m.s / 2, m.s - 3, m.s - 3, 7, ca.p.color));
    if (brillos.length) raf = requestAnimationFrame(dibujar);
  }

  function pos(e) {
    const r = L.cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  function abajo(e) {
    if (terminado) return;
    const [x, y] = pos(e);
    const m = medidas();
    for (let i = 0; i < 3; i++) {
      if (!bandeja[i]) continue;
      const r = lugarBandeja(i, m);
      if (x > r.x - 24 && x < r.x + r.w + 24 && y > r.y - 30 && y < r.y + r.h + 30) {
        const [h, w] = tam(bandeja[i].forma);
        // la pieza queda arriba del dedo para que se vea
        arrastre = { i, x, y: y - m.s * 1.6, ox: (w - 1) / 2, oy: (h - 1) / 2 + 0.5 };
        arrastre.oy = (h - 1) / 2;
        arrastre.dy = m.s * 1.6 + ((h - 1) / 2) * m.s;
        arrastre.y = y - arrastre.dy;
        L.cv.setPointerCapture(e.pointerId);
        A.sonido("toque");
        dibujar();
        return;
      }
    }
  }
  function mueve(e) {
    if (!arrastre) return;
    const [x, y] = pos(e);
    arrastre.x = x;
    arrastre.y = y - arrastre.dy;
    dibujar();
  }
  function arriba() {
    if (!arrastre) return;
    const m = medidas();
    const ca = celdaArrastre(m);
    const i = arrastre.i;
    arrastre = null;
    if (ca && cabe(ca.p.forma, ca.f, ca.c)) {
      ca.p.forma.forEach(([a, b]) => (tablero[ca.f + a][ca.c + b] = ca.p.color));
      puntos += ca.p.forma.length;
      bandeja[i] = null;
      A.sonido("caer");
      borrarLineas();
      if (bandeja.every((p) => !p)) nuevaBandeja();
      revisarFin();
    }
    dibujar();
  }

  function borrarLineas() {
    const filas = [], cols = [];
    for (let f = 0; f < N; f++) if (tablero[f].every(Boolean)) filas.push(f);
    for (let c = 0; c < N; c++) if (tablero.every((r) => r[c])) cols.push(c);
    const n = filas.length + cols.length;
    if (!n) return;
    const t = performance.now();
    filas.forEach((f) => { for (let c = 0; c < N; c++) { brillos.push({ f, c, color: tablero[f][c], t: t + c * 25 }); } });
    cols.forEach((c) => { for (let f = 0; f < N; f++) { brillos.push({ f, c, color: tablero[f][c], t: t + f * 25 }); } });
    filas.forEach((f) => { for (let c = 0; c < N; c++) tablero[f][c] = null; });
    cols.forEach((c) => { for (let f = 0; f < N; f++) tablero[f][c] = null; });
    puntos += 10 * n * n;
    A.sonido("limpiar");
    if (n >= 2) A.aviso(n >= 3 ? "¡¡COMBO x" + n + "!!" : "COMBO x" + n);
    raf = requestAnimationFrame(dibujar);
  }

  function revisarFin() {
    if (bandeja.some((p) => p && entraEnAlgunLado(p.forma))) return;
    terminado = true;
    const nuevo = puntos > record;
    if (nuevo) { record = puntos; A.guardar("record", record); }
    A.sonido(nuevo ? "gana" : "pierde");
    setTimeout(() => A.ventana({
      titulo: nuevo ? A.t("nuevo_record") : A.t("sin_lugar"),
      texto: A.t("puntos") + ": " + puntos + "  ·  " + A.t("record") + ": " + record,
      botones: [{ texto: A.t("otra_vez"), accion: empezar }],
    }), 500);
  }

  function empezar() {
    tablero = Array.from({ length: N }, () => Array(N).fill(null));
    puntos = 0;
    brillos = [];
    arrastre = null;
    terminado = false;
    record = A.leer("record", 0);
    A.sub(A.t("record") + ": " + record);
    nuevaBandeja();
    dibujar();
  }

  App.registrar({
    id: "bloques",
    nombre: { es: "Bloques de colores", en: "Color Blocks", pt: "Blocos coloridos" },
    colores: ["#b17bff", "#7a3ff0", "#4a1fa8"],
    dibujo: `<svg viewBox="0 0 100 80"><g stroke="#00000055" stroke-width="2">
      <rect x="14" y="10" width="16" height="16" rx="4" fill="#ff8a2b"/><rect x="30" y="10" width="16" height="16" rx="4" fill="#ff8a2b"/><rect x="14" y="26" width="16" height="16" rx="4" fill="#38c75a"/>
      <rect x="54" y="10" width="16" height="16" rx="4" fill="#3d8bff"/><rect x="70" y="10" width="16" height="16" rx="4" fill="#3d8bff"/><rect x="70" y="26" width="16" height="16" rx="4" fill="#ff4d5e"/>
      <rect x="14" y="48" width="16" height="16" rx="4" fill="#ffc531"/><rect x="30" y="48" width="16" height="16" rx="4" fill="#ffc531"/><rect x="46" y="48" width="16" height="16" rx="4" fill="#ffc531"/><rect x="62" y="48" width="16" height="16" rx="4" fill="#ffc531"/>
      <rect x="46" y="32" width="16" height="16" rx="4" fill="#a45bff"/></g></svg>`,
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      empezar();
    },
    reiniciar() { cancelAnimationFrame(raf); empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    dato: (api) => api.t("record") + " " + api.leer("record", 0),
  });
})();
