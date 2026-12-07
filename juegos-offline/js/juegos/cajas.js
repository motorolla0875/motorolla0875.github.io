// ── EMPUJAR CAJAS ──
// Empujá todas las cajas hasta las marcas. Solo podés empujar (no tirar) y de a una caja.
// Deslizá el dedo o tocá al lado del personaje para moverte. Si te trabás, usá Deshacer.

(() => {
  const D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let A, L, nivel, W, H, muro, meta, cajas, pj, hist, movs, rnd;

  // genera niveles "al revés": arranca con las cajas en las marcas y el personaje las va tirando
  function generar(n) {
    rnd = Util.semilla(n * 7477 + 3);
    const ancho = Math.min(9, 6 + Math.floor(n / 4)), alto = Math.min(10, 6 + Math.floor(n / 3)), nc = Math.min(5, 2 + Math.floor(n / 3));
    for (let intento = 0; intento < 60; intento++) {
      W = ancho; H = alto; muro = [];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) muro.push(x === 0 || y === 0 || x === W - 1 || y === H - 1 || rnd() < 0.14);
      const libres = []; for (let i = 0; i < W * H; i++) if (!muro[i]) libres.push(i);
      if (libres.length < nc + 6 || !conexo(libres)) continue;
      Util.mezclar(libres, rnd);
      meta = libres.slice(0, nc); cajas = meta.slice(); pj = libres[nc];
      const pasos = 60 + n * 12;
      for (let k = 0; k < pasos * 3; k++) {
        const [dx, dy] = D[Math.floor(rnd() * 4)], px = pj % W, py = Math.floor(pj / W), dest = pj + dx + dy * W;
        if (muro[dest] || cajas.includes(dest)) continue;
        const atras = pj - dx - dy * W, ci = cajas.indexOf(atras);
        if (ci >= 0 && rnd() < 0.7) cajas[ci] = pj;
        pj = dest;
        void px; void py;
      }
      const fuera = cajas.filter((c) => !meta.includes(c)).length;
      if (fuera >= Math.min(nc, 2)) return;
    }
  }
  function conexo(libres) { const vis = new Set([libres[0]]), pila = [libres[0]]; while (pila.length) { const c = pila.pop(); for (const [dx, dy] of D) { const v = c + dx + dy * W; if (!muro[v] && !vis.has(v)) { vis.add(v); pila.push(v); } } } return vis.size === libres.length; }

  function armar(n) { nivel = n; generar(n); hist = []; movs = 0; sub(); botones(); dibujar(); }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + ({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma] + ": " + movs); }
  function botones() { A.acciones([{ texto: "↶ " + ({ es: "Deshacer", en: "Undo", pt: "Desfazer" })[A.idioma], clase: "azul", accion: deshacer }]); }
  function deshacer() { const h = hist.pop(); if (!h) return; pj = h.pj; cajas = h.cajas; movs--; sub(); dibujar(); A.sonido("toque"); }
  function mover(dx, dy) {
    const dest = pj + dx + dy * W; if (muro[dest]) return;
    const ci = cajas.indexOf(dest);
    if (ci >= 0) { const tras = dest + dx + dy * W; if (muro[tras] || cajas.includes(tras)) return; hist.push({ pj, cajas: cajas.slice() }); cajas[ci] = tras; A.sonido(meta.includes(tras) ? "estrella" : "madera"); }
    else hist.push({ pj, cajas: cajas.slice() });
    pj = dest; movs++; sub(); dibujar();
    if (cajas.every((c) => meta.includes(c))) {
      A.guardar("nivel", nivel + 1);
      setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), texto: ({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma] + ": " + movs, estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 350);
    }
  }
  function geo() { const s = Math.floor(Math.min((L.w - 16) / W, (L.h - 16) / H)); return { s, x0: (L.w - s * W) / 2, y0: (L.h - s * H) / 2 }; }
  function dibujar() {
    if (!L || !muro) return;
    const { ctx } = L, { s, x0, y0 } = geo();
    ctx.clearRect(0, 0, L.w, L.h);
    for (let i = 0; i < W * H; i++) {
      const x = x0 + (i % W) * s, y = y0 + Math.floor(i / W) * s;
      if (muro[i]) {
        // solo dibujar muros que tocan el piso
        if (!D.some(([dx, dy]) => { const nx = (i % W) + dx, ny = Math.floor(i / W) + dy; return nx >= 0 && ny >= 0 && nx < W && ny < H && !muro[ny * W + nx]; }) && !D.concat([[1, 1], [-1, -1], [1, -1], [-1, 1]]).some(([dx, dy]) => { const nx = (i % W) + dx, ny = Math.floor(i / W) + dy; return nx >= 0 && ny >= 0 && nx < W && ny < H && !muro[ny * W + nx]; })) continue;
        ctx.fillStyle = "#7a4a2a"; ctx.fillRect(x, y, s, s); ctx.fillStyle = "#9a6a42";
        ctx.fillRect(x + 1, y + 1, s * 0.48, s * 0.46); ctx.fillRect(x + s * 0.52, y + 1, s * 0.47, s * 0.46); ctx.fillRect(x + 1, y + s * 0.52, s * 0.23, s * 0.46); ctx.fillRect(x + s * 0.27, y + s * 0.52, s * 0.48, s * 0.46); ctx.fillRect(x + s * 0.78, y + s * 0.52, s * 0.21, s * 0.46);
      } else { ctx.fillStyle = (i + Math.floor(i / W)) % 2 ? "#e8dcc0" : "#f0e6cc"; ctx.fillRect(x, y, s, s); }
    }
    for (const m of meta) { const x = x0 + (m % W + 0.5) * s, y = y0 + (Math.floor(m / W) + 0.5) * s; ctx.strokeStyle = "#ff3b4e"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, s * 0.2, 0, 7); ctx.stroke(); ctx.fillStyle = "#ff3b4e"; ctx.beginPath(); ctx.arc(x, y, s * 0.07, 0, 7); ctx.fill(); }
    for (const c of cajas) {
      const x = x0 + (c % W) * s, y = y0 + Math.floor(c / W) * s, ok = meta.includes(c), m = s * 0.08;
      ctx.fillStyle = ok ? "#3fae5a" : "#d8963a"; ctx.fillRect(x + m, y + m, s - 2 * m, s - 2 * m);
      ctx.strokeStyle = ok ? "#1a6a2a" : "#8a5a1a"; ctx.lineWidth = Math.max(2, s * 0.07); ctx.strokeRect(x + m, y + m, s - 2 * m, s - 2 * m);
      ctx.beginPath(); ctx.moveTo(x + m, y + m); ctx.lineTo(x + s - m, y + s - m); ctx.moveTo(x + s - m, y + m); ctx.lineTo(x + m, y + s - m); ctx.stroke();
    }
    const px = x0 + (pj % W + 0.5) * s, py = y0 + (Math.floor(pj / W) + 0.5) * s, r = s * 0.36;
    ctx.fillStyle = "#3d8bff"; Util.redondeado(ctx, px - r * 0.8, py - r * 0.2, r * 1.6, r * 1.2, r * 0.4); ctx.fill();
    ctx.fillStyle = "#ffd9b0"; ctx.beginPath(); ctx.arc(px, py - r * 0.45, r * 0.55, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffc531"; ctx.beginPath(); ctx.arc(px, py - r * 0.6, r * 0.58, Math.PI, 0); ctx.fill(); ctx.fillRect(px - r * 0.75, py - r * 0.65, r * 1.5, r * 0.12);
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(px - r * 0.2, py - r * 0.4, r * 0.08, 0, 7); ctx.arc(px + r * 0.2, py - r * 0.4, r * 0.08, 0, 7); ctx.fill();
  }
  let ini = null;
  function abajo(e) { ini = [e.clientX, e.clientY]; }
  function arriba(e) {
    if (!ini) return; const dx = e.clientX - ini[0], dy = e.clientY - ini[1]; ini = null;
    if (Math.hypot(dx, dy) > 20) { if (Math.abs(dx) > Math.abs(dy)) mover(Math.sign(dx), 0); else mover(0, Math.sign(dy)); return; }
    // toque: moverse hacia donde tocó
    const rc = L.cv.getBoundingClientRect(), { s, x0, y0 } = geo(), tx = (e.clientX - rc.left - x0) / s - (pj % W + 0.5), ty = (e.clientY - rc.top - y0) / s - (Math.floor(pj / W) + 0.5);
    if (Math.abs(tx) < 0.5 && Math.abs(ty) < 0.5) return;
    if (Math.abs(tx) > Math.abs(ty)) mover(Math.sign(tx), 0); else mover(0, Math.sign(ty));
  }
  function tecla(e) { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.code]; if (d && L) { e.preventDefault(); mover(...d); } if (e.code === "KeyZ" && L) deshacer(); }

  App.registrar({
    id: "cajas",
    nombre: { es: "Empujar cajas", en: "Box Pusher", pt: "Empurrar caixas" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => dibujar());
      L.cv.addEventListener("pointerdown", abajo); L.cv.addEventListener("pointerup", arriba);
      window.addEventListener("keydown", tecla);
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { L = null; window.removeEventListener("keydown", tecla); },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
