// ── 4 EN LÍNEA ──
// Tocás una columna y tu ficha (roja) cae. Gana el primero que junta 4 en línea:
// acostadas, paradas o en diagonal. La compu (amarilla) piensa más a medida que le ganás.

(() => {
  const C = 7, F = 6;
  let A, L, g, turno, fin, ganadora, caida, nivel, raf, ultima;

  function medidas() {
    const s = Math.min((L.w - 24) / C, (L.h - 120) / F);
    return { s, x0: (L.w - s * C) / 2, y0: (L.h - s * F) / 2 + 30 };
  }

  const alto = (b, c) => { for (let f = 0; f < F; f++) if (!b[c][f]) return f; return F; };

  function cuatro(b) {
    for (let c = 0; c < C; c++) for (let f = 0; f < F; f++) {
      const v = b[c][f];
      if (!v) continue;
      for (const [dc, df] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
        const linea = [[c, f]];
        for (let k = 1; k < 4; k++) {
          const x = c + dc * k, y = f + df * k;
          if (x < 0 || y < 0 || x >= C || y >= F || b[x][y] !== v) break;
          linea.push([x, y]);
        }
        if (linea.length === 4) return { v, linea };
      }
    }
    return null;
  }

  // valor de una posición para la compu (2) contra vos (1)
  function puntaje(b) {
    let p = 0;
    for (let f = 0; f < F; f++) if (b[3][f] === 2) p += 3; else if (b[3][f] === 1) p -= 3;
    for (let c = 0; c < C; c++) for (let f = 0; f < F; f++) {
      for (const [dc, df] of [[1, 0], [0, 1], [1, 1], [1, -1]]) {
        let mios = 0, tuyos = 0, ok = true;
        for (let k = 0; k < 4; k++) {
          const x = c + dc * k, y = f + df * k;
          if (x < 0 || y < 0 || x >= C || y >= F) { ok = false; break; }
          if (b[x][y] === 2) mios++; else if (b[x][y] === 1) tuyos++;
        }
        if (!ok || (mios && tuyos)) continue;
        if (mios === 3) p += 5; else if (mios === 2) p += 2;
        if (tuyos === 3) p -= 6; else if (tuyos === 2) p -= 2;
      }
    }
    return p;
  }

  function minimax(b, prof, alfa, beta, maxi) {
    const w = cuatro(b);
    if (w) return w.v === 2 ? 100000 + prof : -100000 - prof;
    if (prof === 0) return puntaje(b);
    const orden = [3, 2, 4, 1, 5, 0, 6].filter((c) => alto(b, c) < F);
    if (!orden.length) return 0;
    if (maxi) {
      let mejor = -Infinity;
      for (const c of orden) {
        const f = alto(b, c);
        b[c][f] = 2;
        mejor = Math.max(mejor, minimax(b, prof - 1, alfa, beta, false));
        b[c][f] = 0;
        alfa = Math.max(alfa, mejor);
        if (alfa >= beta) break;
      }
      return mejor;
    }
    let peor = Infinity;
    for (const c of orden) {
      const f = alto(b, c);
      b[c][f] = 1;
      peor = Math.min(peor, minimax(b, prof - 1, alfa, beta, true));
      b[c][f] = 0;
      beta = Math.min(beta, peor);
      if (alfa >= beta) break;
    }
    return peor;
  }

  function jugadaCompu() {
    const prof = Math.min(2 + nivel, 6);
    const b = g.map((c) => c.slice());
    let mejor = -Infinity, col = 3;
    const opciones = Util.mezclar([0, 1, 2, 3, 4, 5, 6]).filter((c) => alto(b, c) < F);
    for (const c of opciones) {
      const f = alto(b, c);
      b[c][f] = 2;
      // en los primeros niveles a veces se equivoca
      let v = minimax(b, prof - 1, -Infinity, Infinity, false) + (nivel <= 2 ? Math.random() * 6 : 0);
      b[c][f] = 0;
      if (v > mejor) { mejor = v; col = c; }
    }
    return col;
  }

  function ficha(ctx, x, y, r, v, brillo) {
    const base = v === 1 ? "#ff3b4f" : "#ffc531";
    const gr = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r);
    gr.addColorStop(0, Util.tono(base, 0.4));
    gr.addColorStop(1, Util.tono(base, -0.15));
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7);
    ctx.fillStyle = gr; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = Util.tono(base, -0.45); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y, r * 0.62, 0, 7);
    ctx.strokeStyle = Util.tono(base, -0.2); ctx.lineWidth = 2; ctx.stroke();
    if (brillo) { ctx.beginPath(); ctx.arc(x, y, r + 4, 0, 7); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.stroke(); }
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx, m = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    // de quién es el turno
    ctx.font = "700 20px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "#fff";
    const txt = fin ? "" : turno === 1 ? ({ es: "Tu turno", en: "Your turn", pt: "Sua vez" })[A.idioma] : ({ es: "Piensa la compu...", en: "CPU is thinking...", pt: "O CPU pensa..." })[A.idioma];
    ctx.fillText(txt, L.w / 2, m.y0 - 40);
    if (!fin && turno === 1) ficha(ctx, L.w / 2 - 70, m.y0 - 46, 12, 1);
    const r = m.s * 0.4;
    const ahora = performance.now();
    // fichas (atrás del tablero)
    for (let c = 0; c < C; c++) for (let f = 0; f < F; f++) {
      if (!g[c][f] || (caida && caida.c === c && caida.f === f)) continue;
      const brilla = ganadora && ganadora.linea.some(([a, b]) => a === c && b === f) && Math.floor(ahora / 250) % 2;
      ficha(ctx, m.x0 + (c + 0.5) * m.s, m.y0 + (F - f - 0.5) * m.s, r, g[c][f], brilla);
    }
    if (caida) {
      const k = Math.min(1, (ahora - caida.t0) / caida.dur);
      const y0 = m.y0 - m.s * 0.5, y1 = m.y0 + (F - caida.f - 0.5) * m.s;
      ficha(ctx, m.x0 + (caida.c + 0.5) * m.s, y0 + (y1 - y0) * k * k, r, caida.v);
      if (k >= 1) { const fn = caida.fin; caida = null; fn(); }
    }
    // tablero azul con agujeros
    ctx.save();
    ctx.beginPath();
    Util.redondeado(ctx, m.x0 - 8, m.y0 - 8, m.s * C + 16, m.s * F + 16, 18);
    for (let c = 0; c < C; c++) for (let f = 0; f < F; f++) {
      const x = m.x0 + (c + 0.5) * m.s, y = m.y0 + (f + 0.5) * m.s;
      ctx.moveTo(x + r + 2, y);
      ctx.arc(x, y, r + 2, 0, Math.PI * 2, true);
    }
    const gr = ctx.createLinearGradient(0, m.y0, 0, m.y0 + m.s * F);
    gr.addColorStop(0, "#3d8bff");
    gr.addColorStop(1, "#1f55c4");
    ctx.fillStyle = gr;
    ctx.fill("evenodd");
    ctx.restore();
    Util.redondeado(ctx, m.x0 - 8, m.y0 - 8, m.s * C + 16, m.s * F + 16, 18);
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#13378a";
    ctx.stroke();
    if (caida || ganadora) raf = requestAnimationFrame(dibujar);
  }

  function soltar(c, v, listo) {
    const f = alto(g, c);
    caida = { c, f, v, t0: performance.now(), dur: 120 + (F - f) * 45, fin: () => { g[c][f] = v; A.sonido("caer"); listo(); dibujar(); } };
    g[c][f] = v;
    raf = requestAnimationFrame(dibujar);
  }

  function despues() {
    const w = cuatro(g);
    const lleno = [...Array(C).keys()].every((c) => alto(g, c) >= F);
    if (w || lleno) {
      fin = true;
      ganadora = w;
      const gane = w && w.v === 1;
      if (gane) { nivel++; A.guardar("nivel", nivel); }
      A.sonido(gane ? "gana" : w ? "pierde" : "ok");
      setTimeout(() => A.ventana({
        titulo: gane ? A.t("ganaste") : w ? A.t("perdiste") : ({ es: "Empate", en: "Draw", pt: "Empate" })[A.idioma],
        texto: gane ? ({ es: "La compu va a pensar más", en: "The CPU will think harder", pt: "O CPU vai pensar mais" })[A.idioma] : "",
        estrellas: gane ? 3 : -1,
        botones: [{ texto: A.t("otra_vez"), accion: nueva }],
      }), 900);
      return true;
    }
    return false;
  }

  function tocar(e) {
    if (fin || turno !== 1 || caida) return;
    const r = L.cv.getBoundingClientRect(), m = medidas();
    const c = Math.floor((e.clientX - r.left - m.x0) / m.s);
    if (c < 0 || c >= C || alto(g, c) >= F) return;
    turno = 2;
    soltar(c, 1, () => {
      if (despues()) return;
      dibujar();
      setTimeout(() => {
        if (!L) return;
        const cc = jugadaCompu();
        soltar(cc, 2, () => { if (!despues()) turno = 1; });
      }, 300);
    });
  }

  function nueva() {
    g = Array.from({ length: C }, () => Array(F).fill(0));
    turno = 1; fin = false; ganadora = null; caida = null;
    nivel = A.leer("nivel", 1);
    A.sub(A.t("nivel") + " " + nivel);
    dibujar();
  }

  App.registrar({
    id: "cuatro",
    nombre: { es: "4 en línea", en: "Connect 4", pt: "4 em linha" },
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.addEventListener("pointerdown", tocar);
      nueva();
    },
    reiniciar() { cancelAnimationFrame(raf); nueva(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
