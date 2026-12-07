// ── SUDOKU ──
// Completá el tablero de 9×9 para que cada fila, columna y cuadrado de 3×3 tenga del 1 al 9.
// Tocás una casilla y después el número. Con 3 errores se pierde.
// Cada tablero se arma al azar y se comprueba que tenga una sola solución.

(() => {
  let A, L, sol, fijo, val, sel, errores, nivel, mal, pistas, terminado, t0;

  // ── resolver con bits (rápido) ──
  function contar(g, limite) {
    const fil = Array(9).fill(0), col = Array(9).fill(0), caj = Array(9).fill(0);
    const vac = [];
    for (let i = 0; i < 81; i++) {
      const v = g[i], r = (i / 9) | 0, c = i % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
      if (v) { const m = 1 << v; fil[r] |= m; col[c] |= m; caj[b] |= m; } else vac.push(i);
    }
    let n = 0;
    (function rec(k) {
      if (n >= limite) return;
      if (k === vac.length) { n++; return; }
      // la casilla con menos opciones primero
      let mejor = k, menos = 10;
      for (let j = k; j < vac.length; j++) {
        const i = vac[j], r = (i / 9) | 0, c = i % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
        const usados = fil[r] | col[c] | caj[b];
        let cnt = 0;
        for (let v = 1; v <= 9; v++) if (!(usados & (1 << v))) cnt++;
        if (cnt < menos) { menos = cnt; mejor = j; if (cnt <= 1) break; }
      }
      [vac[k], vac[mejor]] = [vac[mejor], vac[k]];
      const i = vac[k], r = (i / 9) | 0, c = i % 9, b = ((r / 3) | 0) * 3 + ((c / 3) | 0);
      const usados = fil[r] | col[c] | caj[b];
      for (let v = 1; v <= 9 && n < limite; v++) {
        if (usados & (1 << v)) continue;
        const m = 1 << v;
        fil[r] |= m; col[c] |= m; caj[b] |= m;
        rec(k + 1);
        fil[r] &= ~m; col[c] &= ~m; caj[b] &= ~m;
      }
      [vac[k], vac[mejor]] = [vac[mejor], vac[k]];
    })(0);
    return n;
  }

  function lleno(rnd) {
    const g = Array(81).fill(0);
    const ok = (i, v) => {
      const r = (i / 9) | 0, c = i % 9;
      for (let k = 0; k < 9; k++) if (g[r * 9 + k] === v || g[k * 9 + c] === v) return false;
      const br = r - (r % 3), bc = c - (c % 3);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if (g[(br + a) * 9 + bc + b] === v) return false;
      return true;
    };
    (function rec(i) {
      if (i === 81) return true;
      for (const v of Util.mezclar([1, 2, 3, 4, 5, 6, 7, 8, 9], rnd)) {
        if (!ok(i, v)) continue;
        g[i] = v;
        if (rec(i + 1)) return true;
      }
      g[i] = 0;
      return false;
    })(0);
    return g;
  }

  function armar(n) {
    const rnd = Util.semilla(n * 733 + 17);
    sol = lleno(rnd);
    const g = sol.slice();
    const meta = Math.max(24, 44 - Math.floor(n * 0.8));
    let quedan = 81;
    for (const i of Util.mezclar([...Array(81).keys()], rnd)) {
      if (quedan <= meta) break;
      const v = g[i];
      g[i] = 0;
      if (contar(g, 2) !== 1) g[i] = v; else quedan--;
    }
    fijo = g.map((v) => v > 0);
    val = g.slice();
  }

  function medidas() {
    const s = Math.floor(Math.min((L.w - 20) / 9, (L.h - 110) / 9));
    const x0 = (L.w - s * 9) / 2, y0 = 6;
    const bw = Math.min((L.w - 20) / 9, 52);
    return { s, x0, y0, bw, bx: (L.w - bw * 9) / 2, by: y0 + s * 9 + 18, bh: Math.min(64, L.h - (y0 + s * 9 + 24)) };
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx, m = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    Util.redondeado(ctx, m.x0 - 5, m.y0 - 5, m.s * 9 + 10, m.s * 9 + 10, 12);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    const sr = sel >= 0 ? (sel / 9) | 0 : -1, sc = sel >= 0 ? sel % 9 : -1;
    const sv = sel >= 0 ? val[sel] : 0;
    for (let i = 0; i < 81; i++) {
      const r = (i / 9) | 0, c = i % 9, x = m.x0 + c * m.s, y = m.y0 + r * m.s;
      let fondo = null;
      if (sel >= 0 && (r === sr || c === sc || (((r / 3) | 0) === ((sr / 3) | 0) && ((c / 3) | 0) === ((sc / 3) | 0)))) fondo = "#efe6ff";
      if (sv && val[i] === sv) fondo = "#d6c2ff";
      if (i === sel) fondo = "#b996ff";
      if (mal && mal.i === i) fondo = "#ffc2c8";
      if (fondo) { ctx.fillStyle = fondo; ctx.fillRect(x, y, m.s, m.s); }
      const v = mal && mal.i === i ? mal.v : val[i];
      if (v) {
        ctx.fillStyle = mal && mal.i === i ? "#e0283c" : fijo[i] ? "#1a1f3d" : "#6a2fd8";
        ctx.font = `${fijo[i] ? 700 : 600} ${m.s * 0.6}px Fredoka, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(v, x + m.s / 2, y + m.s / 2 + 2);
      }
    }
    for (let k = 0; k <= 9; k++) {
      ctx.strokeStyle = k % 3 ? "#c9c2e0" : "#2a1a55";
      ctx.lineWidth = k % 3 ? 1 : 2.5;
      ctx.beginPath(); ctx.moveTo(m.x0 + k * m.s, m.y0); ctx.lineTo(m.x0 + k * m.s, m.y0 + 9 * m.s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(m.x0, m.y0 + k * m.s); ctx.lineTo(m.x0 + 9 * m.s, m.y0 + k * m.s); ctx.stroke();
    }
    // números para elegir
    for (let v = 1; v <= 9; v++) {
      const usados = val.filter((q) => q === v).length;
      const x = m.bx + (v - 1) * m.bw;
      ctx.globalAlpha = usados >= 9 ? 0.25 : 1;
      Util.redondeado(ctx, x + 3, m.by, m.bw - 6, m.bh, 12);
      ctx.fillStyle = "#ffffff";
      ctx.fill();
      ctx.fillStyle = "#6a2fd8";
      ctx.font = `700 ${Math.min(m.bw, m.bh) * 0.62}px Fredoka, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(v, x + m.bw / 2, m.by + m.bh / 2 + 2);
      ctx.globalAlpha = 1;
    }
  }

  function sub() {
    A.sub(A.t("nivel") + " " + nivel + "  ·  " + (({ es: "Errores", en: "Mistakes", pt: "Erros" })[A.idioma]) + ": " + errores + "/3");
  }

  function poner(v) {
    if (sel < 0 || fijo[sel] || terminado || mal) return;
    if (val[sel] === v) return;
    if (sol[sel] === v) {
      val[sel] = v;
      A.sonido("toque");
      // fila, columna o cuadrado completos
      const r = (sel / 9) | 0, c = sel % 9;
      const fila = [...Array(9).keys()].every((k) => val[r * 9 + k]);
      const colu = [...Array(9).keys()].every((k) => val[k * 9 + c]);
      const br = r - (r % 3), bc = c - (c % 3);
      const caja = [0, 1, 2].every((a) => [0, 1, 2].every((b) => val[(br + a) * 9 + bc + b]));
      if (fila || colu || caja) A.sonido("ok");
      if (val.every((q, i) => q === sol[i])) ganar();
    } else {
      errores++;
      mal = { i: sel, v };
      A.sonido("error");
      if (navigator.vibrate) navigator.vibrate(80);
      sub();
      setTimeout(() => { mal = null; dibujar(); if (errores >= 3) perder(); }, 650);
    }
    dibujar();
  }

  function tocar(e) {
    const r = L.cv.getBoundingClientRect(), m = medidas();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    if (y >= m.by && y <= m.by + m.bh) {
      const v = Math.floor((x - m.bx) / m.bw) + 1;
      if (v >= 1 && v <= 9) poner(v);
      return;
    }
    const c = Math.floor((x - m.x0) / m.s), f = Math.floor((y - m.y0) / m.s);
    if (c >= 0 && f >= 0 && c < 9 && f < 9) { sel = f * 9 + c; dibujar(); }
  }

  function borrar() {
    if (sel < 0 || fijo[sel] || terminado) return;
    val[sel] = 0;
    dibujar();
  }
  function pista() {
    if (terminado) return;
    if (pistas <= 0) { A.aviso(({ es: "No quedan pistas", en: "No hints left", pt: "Sem dicas" })[A.idioma]); return; }
    let i = sel >= 0 && !val[sel] ? sel : val.findIndex((q, k) => !q);
    if (i < 0) return;
    val[i] = sol[i];
    fijo[i] = true;
    sel = i;
    pistas--;
    botones();
    A.sonido("ok");
    if (val.every((q, k) => q === sol[k])) ganar();
    dibujar();
  }
  function botones() {
    A.acciones([
      { texto: ({ es: "BORRAR", en: "ERASE", pt: "APAGAR" })[A.idioma], clase: "azul", accion: borrar },
      { texto: (({ es: "PISTA", en: "HINT", pt: "DICA" })[A.idioma]) + " (" + pistas + ")", clase: "naranja", accion: pista },
    ]);
  }

  function ganar() {
    terminado = true;
    A.sonido("gana");
    A.guardar("nivel", nivel + 1);
    A.guardar("partida", null);
    setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: A.t("nivel") + " " + nivel, estrellas: 3 - errores,
      botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] }), 300);
  }
  function perder() {
    terminado = true;
    A.sonido("pierde");
    A.ventana({ titulo: A.t("perdiste"), texto: ({ es: "Tuviste 3 errores", en: "You made 3 mistakes", pt: "Você cometeu 3 erros" })[A.idioma],
      botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] });
  }

  function empezar(n) {
    nivel = n;
    armar(n);
    sel = -1; errores = 0; mal = null; pistas = 3; terminado = false; t0 = performance.now();
    botones();
    sub();
    dibujar();
  }

  App.registrar({
    id: "sudoku",
    nombre: { es: "Sudoku", en: "Sudoku", pt: "Sudoku" },
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.addEventListener("pointerdown", tocar);
      empezar(A.leer("nivel", 1));
    },
    reiniciar() { empezar(nivel); },
    salir() { L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
