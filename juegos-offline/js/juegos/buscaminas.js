// ── BUSCAMINAS ──
// Tocá para destapar; el número dice cuántas minas hay alrededor. Mantené apretado
// (o usá el botón BANDERA) para marcar una mina. El primer toque nunca es mina.

(() => {
  const NUM = ["", "#2f7bff", "#21a83f", "#ff3b3b", "#7a3ff0", "#c2410c", "#0e9fa8", "#333", "#888"];
  let A, L, C, F, minas, celdas, nivel, empezado, terminado, modoBandera, t0, reloj, presion, raf, explota;

  function medidas() {
    const s = Math.min((L.w - 20) / C, (L.h - 20) / F);
    return { s, x0: (L.w - s * C) / 2, y0: (L.h - s * F) / 2 };
  }

  function config(n) {
    C = Math.min(8 + Math.floor((n - 1) / 3), 10);
    F = Math.min(10 + Math.floor((n - 1) / 2), 14);
    minas = Math.round(C * F * Math.min(0.11 + n * 0.006, 0.2));
  }

  const vecinos = (r, c) => {
    const v = [];
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (!a && !b) continue;
      const x = r + a, y = c + b;
      if (x >= 0 && y >= 0 && x < F && y < C) v.push([x, y]);
    }
    return v;
  };

  function sembrar(r0, c0) {
    const prohibidas = new Set([r0 * 100 + c0, ...vecinos(r0, c0).map(([a, b]) => a * 100 + b)]);
    const libres = [];
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) if (!prohibidas.has(r * 100 + c)) libres.push([r, c]);
    Util.mezclar(libres).slice(0, minas).forEach(([r, c]) => (celdas[r][c].mina = true));
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) celdas[r][c].n = vecinos(r, c).filter(([a, b]) => celdas[a][b].mina).length;
  }

  function destapar(r, c) {
    const pila = [[r, c]];
    let cuantas = 0;
    while (pila.length) {
      const [x, y] = pila.pop();
      const k = celdas[x][y];
      if (k.abierta || k.bandera) continue;
      k.abierta = true;
      cuantas++;
      if (k.mina) return -1;
      if (k.n === 0) vecinos(x, y).forEach((v) => pila.push(v));
    }
    return cuantas;
  }

  function dibujarMina(ctx, x, y, s) {
    const cx = x + s / 2, cy = y + s / 2, r = s * 0.24;
    ctx.strokeStyle = "#1a1030";
    ctx.lineWidth = s * 0.07;
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath(); ctx.moveTo(cx - Math.cos(a) * r * 1.5, cy - Math.sin(a) * r * 1.5); ctx.lineTo(cx + Math.cos(a) * r * 1.5, cy + Math.sin(a) * r * 1.5); ctx.stroke();
    }
    ctx.fillStyle = "#1a1030";
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.6)";
    ctx.beginPath(); ctx.arc(cx - r * 0.35, cy - r * 0.35, r * 0.25, 0, 7); ctx.fill();
  }
  function dibujarBandera(ctx, x, y, s) {
    ctx.fillStyle = "#3a2a1a";
    ctx.fillRect(x + s * 0.44, y + s * 0.2, s * 0.08, s * 0.6);
    ctx.fillRect(x + s * 0.28, y + s * 0.76, s * 0.4, s * 0.08);
    ctx.fillStyle = "#ff3b3b";
    ctx.beginPath(); ctx.moveTo(x + s * 0.52, y + s * 0.2); ctx.lineTo(x + s * 0.8, y + s * 0.34); ctx.lineTo(x + s * 0.52, y + s * 0.48); ctx.fill();
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx, m = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    Util.redondeado(ctx, m.x0 - 6, m.y0 - 6, m.s * C + 12, m.s * F + 12, 12);
    ctx.fillStyle = "#2a0a55";
    ctx.fill();
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) {
      const k = celdas[r][c], x = m.x0 + c * m.s, y = m.y0 + r * m.s;
      if (!k.abierta) {
        Util.bloque(ctx, x + 1, y + 1, m.s - 2, m.s - 2, (r + c) % 2 ? "#9b6cf0" : "#a77bf5");
        if (k.bandera) dibujarBandera(ctx, x, y, m.s);
        if (terminado && k.mina && !k.bandera) dibujarMina(ctx, x, y, m.s);
        continue;
      }
      ctx.fillStyle = explota && explota[0] === r && explota[1] === c ? "#ff4d5e" : (r + c) % 2 ? "#efe6ff" : "#e6dbff";
      ctx.fillRect(x + 1, y + 1, m.s - 2, m.s - 2);
      if (k.mina) dibujarMina(ctx, x, y, m.s);
      else if (k.n) {
        ctx.fillStyle = NUM[k.n];
        ctx.font = `700 ${m.s * 0.62}px Fredoka, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(k.n, x + m.s / 2, y + m.s / 2 + 2);
      }
    }
  }

  function sub() {
    const banderas = celdas.flat().filter((k) => k.bandera).length;
    const seg = empezado && t0 ? Math.floor(((terminado || performance.now()) - t0) / 1000) : 0;
    A.sub(A.t("nivel") + " " + nivel + "  ·  " + (({ es: "Minas", en: "Mines", pt: "Minas" })[A.idioma]) + ": " + (minas - banderas) + "  ·  " + Math.floor(seg / 60) + ":" + String(seg % 60).padStart(2, "0"));
  }

  function celda(e) {
    const r = L.cv.getBoundingClientRect(), m = medidas();
    const c = Math.floor((e.clientX - r.left - m.x0) / m.s), f = Math.floor((e.clientY - r.top - m.y0) / m.s);
    return f >= 0 && c >= 0 && f < F && c < C ? [f, c] : null;
  }

  function marcar(r, c) {
    const k = celdas[r][c];
    if (k.abierta) return;
    k.bandera = !k.bandera;
    A.sonido("toque");
    if (navigator.vibrate) navigator.vibrate(25);
    sub();
    dibujar();
  }

  function abrir(r, c) {
    const k = celdas[r][c];
    if (k.bandera) return;
    if (!empezado) { sembrar(r, c); empezado = true; t0 = performance.now(); }
    let res;
    if (k.abierta) {
      // tocar un número con todas sus banderas puestas destapa el resto de alrededor
      const v = vecinos(r, c);
      if (!k.n || v.filter(([a, b]) => celdas[a][b].bandera).length !== k.n) return;
      res = 0;
      for (const [a, b] of v) {
        if (celdas[a][b].abierta || celdas[a][b].bandera) continue;
        const q = destapar(a, b);
        if (q < 0) { res = -1; explota = [a, b]; break; }
        res += q;
      }
    } else {
      res = destapar(r, c);
      if (res < 0) explota = [r, c];
    }
    if (res < 0) return perder();
    A.sonido(res > 5 ? "pop" : "toque");
    const faltan = celdas.flat().filter((q) => !q.abierta && !q.mina).length;
    if (!faltan) ganar();
    dibujar();
  }

  function abajo(e) {
    if (terminado) return;
    const q = celda(e);
    if (!q) return;
    presion = { q, t: setTimeout(() => { marcar(q[0], q[1]); presion = null; }, 380) };
  }
  function arriba(e) {
    if (!presion) return;
    clearTimeout(presion.t);
    const [r, c] = presion.q;
    presion = null;
    if (modoBandera) marcar(r, c); else abrir(r, c);
  }

  function perder() {
    terminado = performance.now();
    clearInterval(reloj);
    A.sonido("pierde");
    if (navigator.vibrate) navigator.vibrate(200);
    celdas.flat().forEach((k) => { if (k.mina) k.abierta = true; });
    dibujar();
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: ({ es: "Tocaste una mina", en: "You hit a mine", pt: "Você tocou numa mina" })[A.idioma],
      botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] }), 700);
  }
  function ganar() {
    terminado = performance.now();
    clearInterval(reloj);
    sub();
    A.sonido("gana");
    A.guardar("nivel", nivel + 1);
    const seg = Math.floor((terminado - t0) / 1000);
    A.ventana({ titulo: A.t("ganaste"), texto: Math.floor(seg / 60) + ":" + String(seg % 60).padStart(2, "0"), estrellas: seg < minas * 6 ? 3 : seg < minas * 12 ? 2 : 1,
      botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] });
  }

  function botones() {
    A.acciones([{ texto: (modoBandera ? "✔ " : "") + (({ es: "BANDERA", en: "FLAG", pt: "BANDEIRA" })[A.idioma]), clase: modoBandera ? "naranja" : "azul", accion: () => { modoBandera = !modoBandera; botones(); } }]);
  }

  function empezar(n) {
    nivel = n;
    config(n);
    celdas = Array.from({ length: F }, () => Array.from({ length: C }, () => ({ mina: false, n: 0, abierta: false, bandera: false })));
    empezado = false; terminado = false; modoBandera = false; t0 = 0; explota = null;
    clearInterval(reloj);
    reloj = setInterval(() => { if (empezado && !terminado) sub(); }, 500);
    botones();
    sub();
    dibujar();
  }

  App.registrar({
    id: "buscaminas",
    nombre: { es: "Buscaminas", en: "Minesweeper", pt: "Campo minado" },
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", () => { if (presion) clearTimeout(presion.t); presion = null; });
      L.cv.addEventListener("contextmenu", (e) => e.preventDefault());
      empezar(A.leer("nivel", 1));
    },
    reiniciar() { empezar(nivel); },
    salir() { clearInterval(reloj); cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
