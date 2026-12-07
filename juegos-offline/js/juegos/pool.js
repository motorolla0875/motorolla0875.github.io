// ── POOL (bola 8) ──
// Apoyá el dedo y tirá para atrás para apuntar y elegir la fuerza (como una gomera). Soltá para tirar.
// Metés primero tus bolas (lisas o rayadas) y al final la negra. Si metés la blanca, el rival la ubica.

(() => {
  const AN = 1, AL = 1.9, BR = 0.03, BOLS = 0.062;
  const COL = ["#fff", "#ffc531", "#3d8bff", "#ff3b3b", "#7a3cc4", "#ff8a1a", "#1f9a4a", "#8a1f1f", "#1a1a1a", "#ffc531", "#3d8bff", "#ff3b3b", "#7a3cc4", "#ff8a1a", "#1f9a4a", "#8a1f1f"];
  const TRONERAS = [[0, 0], [AN, 0], [0, AL / 2], [AN, AL / 2], [0, AL], [AN, AL]];
  let A, L, raf, tAnt, bolas, turno, grupos, estado, apunta, tiro, nivel, modo, metidas, primeraTocada, mensaje;
  const TX = {
    uno: { es: "1 JUGADOR", en: "1 PLAYER", pt: "1 JOGADOR" },
    dos: { es: "2 JUGADORES", en: "2 PLAYERS", pt: "2 JOGADORES" },
    lisas: { es: "lisas", en: "solids", pt: "lisas" },
    rayadas: { es: "rayadas", en: "stripes", pt: "listradas" },
    falta: { es: "Falta", en: "Foul", pt: "Falta" },
  };

  function armar() {
    bolas = [{ n: 0, x: AN / 2, y: AL * 0.75, vx: 0, vy: 0, dentro: false }];
    const orden = [1, 9, 2, 10, 8, 3, 11, 4, 12, 5, 13, 6, 14, 7, 15], d = BR * 2.02;
    let i = 0;
    for (let f = 0; f < 5; f++) for (let k = 0; k <= f; k++) bolas.push({ n: orden[i++], x: AN / 2 + (k - f / 2) * d, y: AL * 0.27 - f * d * 0.866, vx: 0, vy: 0, dentro: false });
    turno = 0; grupos = [null, null]; estado = "apunta"; apunta = null; mensaje = null;
    sub();
  }
  const tipo = (n) => (n === 8 ? "8" : n < 8 ? "lisas" : "rayadas");
  const nombreJ = (j) => (modo === 1 ? (j === 0 ? ({ es: "Vos", en: "You", pt: "Você" })[A.idioma] : "CPU") : "J" + (j + 1));
  function sub() {
    const g = grupos[turno] ? " (" + A.tx(TX[grupos[turno]]) + ")" : "";
    A.sub(nombreJ(turno) + g + (estado === "mano" ? "  ·  ✋" : ""));
  }

  function moverse() { return bolas.some((b) => !b.dentro && (Math.abs(b.vx) > 1e-4 || Math.abs(b.vy) > 1e-4)); }

  function fisica(dt) {
    const pasos = 8, h = dt / pasos;
    for (let s = 0; s < pasos; s++) {
      for (const b of bolas) {
        if (b.dentro) continue;
        b.x += b.vx * h; b.y += b.vy * h;
        const v = Math.hypot(b.vx, b.vy);
        if (v > 0) { const nv = Math.max(0, v - 0.6 * h); b.vx *= nv / v; b.vy *= nv / v; }
        // troneras
        for (const [px, py] of TRONERAS) if (Math.hypot(b.x - px, b.y - py) < BOLS) { b.dentro = true; b.vx = b.vy = 0; metidas.push(b.n); A.sonido(b.n === 0 ? "error" : "pop"); break; }
        if (b.dentro) continue;
        // bandas (con espacio para las troneras)
        const cerca = (y) => TRONERAS.some(([, py]) => Math.abs(y - py) < BOLS * 1.1);
        if (b.x < BR && !cerca(b.y)) { b.x = BR; b.vx = Math.abs(b.vx) * 0.8; }
        if (b.x > AN - BR && !cerca(b.y)) { b.x = AN - BR; b.vx = -Math.abs(b.vx) * 0.8; }
        if (b.y < BR && !(b.x < BOLS * 1.1 || b.x > AN - BOLS * 1.1)) { b.y = BR; b.vy = Math.abs(b.vy) * 0.8; }
        if (b.y > AL - BR && !(b.x < BOLS * 1.1 || b.x > AN - BOLS * 1.1)) { b.y = AL - BR; b.vy = -Math.abs(b.vy) * 0.8; }
        b.x = Math.max(-0.02, Math.min(AN + 0.02, b.x)); b.y = Math.max(-0.02, Math.min(AL + 0.02, b.y));
      }
      for (let i = 0; i < bolas.length; i++) for (let j = i + 1; j < bolas.length; j++) {
        const a = bolas[i], b = bolas[j]; if (a.dentro || b.dentro) continue;
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
        if (d < BR * 2 && d > 0) {
          const nx = dx / d, ny = dy / d, sup = BR * 2 - d;
          a.x -= nx * sup / 2; a.y -= ny * sup / 2; b.x += nx * sup / 2; b.y += ny * sup / 2;
          const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
          if (vn > 0) { a.vx -= vn * nx * 0.96; a.vy -= vn * ny * 0.96; b.vx += vn * nx * 0.96; b.vy += vn * ny * 0.96; if (vn > 0.15) A.sonido("caer"); }
          if (primeraTocada == null && (a.n === 0 || b.n === 0)) primeraTocada = a.n === 0 ? b.n : a.n;
        }
      }
    }
  }

  function tirar(dx, dy, f) {
    const b = bolas[0];
    b.vx = dx * f * 2.6; b.vy = dy * f * 2.6;
    metidas = []; primeraTocada = null; estado = "rueda"; A.sonido("toque");
  }

  function finTiro() {
    const blanca = metidas.includes(0), ocho = metidas.includes(8);
    const mias = metidas.filter((n) => n !== 0 && n !== 8);
    let falta = blanca || primeraTocada == null;
    if (grupos[turno] && primeraTocada != null && tipo(primeraTocada) !== grupos[turno] && !(tipo(primeraTocada) === "8" && quedan(turno) === 0)) falta = true;
    if (!grupos[turno] && mias.length && !falta) {
      const g = tipo(mias[0]); grupos[turno] = g; grupos[1 - turno] = g === "lisas" ? "rayadas" : "lisas";
      mensaje = { s: nombreJ(turno) + ": " + A.tx(TX[g]), t: performance.now() };
    }
    if (ocho) {
      const gano = !falta && grupos[turno] && quedan(turno) === 0;
      return terminar(gano ? turno : 1 - turno);
    }
    const metioPropia = grupos[turno] && mias.some((n) => tipo(n) === grupos[turno]);
    if (falta) { mensaje = { s: A.tx(TX.falta), t: performance.now() }; turno = 1 - turno; if (blanca) { const b = bolas[0]; b.dentro = false; b.x = AN / 2; b.y = AL * 0.75; b.vx = b.vy = 0; estado = "mano"; } else estado = "apunta"; }
    else { if (!metioPropia) turno = 1 - turno; estado = "apunta"; }
    if (estado === "mano" && esCpu()) { colocarLibre(); estado = "apunta"; }
    sub();
    if (esCpu()) setTimeout(jugarCpu, 700);
  }
  const quedan = (j) => bolas.filter((b) => !b.dentro && grupos[j] && tipo(b.n) === grupos[j]).length;
  const esCpu = () => modo === 1 && turno === 1;
  function colocarLibre() { const b = bolas[0]; for (let i = 0; i < 50; i++) { b.x = 0.15 + Math.random() * 0.7; b.y = AL * 0.6 + Math.random() * AL * 0.3; if (bolas.every((o) => o === b || o.dentro || Math.hypot(o.x - b.x, o.y - b.y) > BR * 2.5)) break; } }

  function terminar(gana) {
    estado = "fin";
    const yo = modo === 2 || gana === 0;
    A.sonido(yo ? "gana" : "pierde");
    if (modo === 1 && gana === 0) { nivel++; A.guardar("nivel", nivel); }
    const titulo = modo === 1 ? (gana === 0 ? A.t("ganaste") : A.t("perdiste")) : "🏆 " + nombreJ(gana);
    setTimeout(() => A.ventana({ titulo, botones: [{ texto: A.t("otra_vez"), accion: armar }] }), 600);
  }

  // la compu busca el mejor tiro directo a una tronera
  function libreCamino(x1, y1, x2, y2, ignora) {
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy);
    for (const b of bolas) {
      if (b.dentro || ignora.includes(b)) continue;
      const k = ((b.x - x1) * dx + (b.y - y1) * dy) / (l * l); if (k < 0 || k > 1) continue;
      if (Math.hypot(b.x - (x1 + dx * k), b.y - (y1 + dy * k)) < BR * 2) return false;
    }
    return true;
  }
  function jugarCpu() {
    if (!L || estado !== "apunta" || !esCpu()) return;
    const cb = bolas[0];
    const objetivos = bolas.filter((b) => !b.dentro && b.n !== 0 && (grupos[1] ? (quedan(1) === 0 ? b.n === 8 : tipo(b.n) === grupos[1]) : b.n !== 8));
    let mejor = null;
    for (const o of objetivos) for (const [px, py] of TRONERAS) {
      const dx = px - o.x, dy = py - o.y, d = Math.hypot(dx, dy);
      const gx = o.x - (dx / d) * BR * 2, gy = o.y - (dy / d) * BR * 2;
      const ax = gx - cb.x, ay = gy - cb.y, ad = Math.hypot(ax, ay);
      const corte = (ax * dx + ay * dy) / (ad * d);
      if (corte < 0.25) continue;
      if (!libreCamino(cb.x, cb.y, gx, gy, [cb, o]) || !libreCamino(o.x, o.y, px, py, [o])) continue;
      const p = corte * 2 - (ad + d) * 0.6;
      if (!mejor || p > mejor.p) mejor = { p, ax: ax / ad, ay: ay / ad, f: Math.min(1, 0.35 + (ad + d) * 0.35 / corte) };
    }
    if (!mejor) { const o = objetivos[0] || bolas.find((b) => !b.dentro && b.n !== 0); const ax = o.x - cb.x, ay = o.y - cb.y, d = Math.hypot(ax, ay); mejor = { ax: ax / d, ay: ay / d, f: 0.7 }; }
    const err = Math.max(0.004, 0.05 - nivel * 0.006) * (Math.random() - 0.5) * 2;
    const ang = Math.atan2(mejor.ay, mejor.ax) + err;
    apunta = { cpu: true, dx: Math.cos(ang), dy: Math.sin(ang), f: mejor.f, t: performance.now() };
    setTimeout(() => { if (!L) return; const a = apunta; apunta = null; tirar(a.dx, a.dy, a.f); }, 700);
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "rueda" && dt > 0) { fisica(dt); if (!moverse()) finTiro(); }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function medidas() { const s = Math.min((L.w - 40) / AN, (L.h - 40) / AL); return { s, x0: (L.w - s * AN) / 2, y0: (L.h - s * AL) / 2 }; }

  function bola(ctx, b, X, Y, s) {
    const x = X(b.x), y = Y(b.y), r = BR * s;
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.arc(x + 2, y + 3, r, 0, 7); ctx.fill();
    if (b.n > 8) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.save(); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.clip(); ctx.fillStyle = COL[b.n]; ctx.fillRect(x - r, y - r * 0.55, r * 2, r * 1.1); ctx.restore(); }
    else Util.bola(ctx, x, y, r, COL[b.n]);
    if (b.n > 0) { ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, 7); ctx.fill(); ctx.fillStyle = "#1a1030"; ctx.font = `700 ${Math.round(r * 0.75)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(b.n, x, y + 1); }
    ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.22, 0, 7); ctx.fill();
  }

  function dibujar(t) {
    const { ctx } = L, { s, x0, y0 } = medidas(), X = (x) => x0 + x * s, Y = (y) => y0 + y * s;
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#6b3e14"; Util.redondeado(ctx, X(0) - 18, Y(0) - 18, s * AN + 36, s * AL + 36, 22); ctx.fill();
    ctx.fillStyle = "#1a6a3a"; ctx.fillRect(X(0) - 6, Y(0) - 6, s * AN + 12, s * AL + 12);
    const g = ctx.createRadialGradient(X(AN / 2), Y(AL / 2), 10, X(AN / 2), Y(AL / 2), s * AL * 0.6); g.addColorStop(0, "#2fae5a"); g.addColorStop(1, "#1f8a46");
    ctx.fillStyle = g; ctx.fillRect(X(0), Y(0), s * AN, s * AL);
    ctx.strokeStyle = "rgba(255,255,255,.15)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(0), Y(AL * 0.75)); ctx.lineTo(X(AN), Y(AL * 0.75)); ctx.stroke();
    for (const [px, py] of TRONERAS) { ctx.fillStyle = "#0a0a12"; ctx.beginPath(); ctx.arc(X(px), Y(py), BOLS * s * 0.95, 0, 7); ctx.fill(); }
    // línea de apuntar
    const cb = bolas[0];
    let ap = null;
    if (apunta && apunta.cpu) ap = apunta;
    else if (apunta && estado === "apunta") { const dx = apunta.x0 - apunta.x, dy = apunta.y0 - apunta.y, d = Math.hypot(dx, dy); if (d > 6) ap = { dx: dx / d, dy: dy / d, f: Math.min(1, d / (Math.min(L.w, L.h) * 0.4)) }; }
    if (ap && !cb.dentro) {
      // primera bola en el camino
      let hit = null, hk = 9;
      for (const b of bolas) { if (b === cb || b.dentro) continue; const k = (b.x - cb.x) * ap.dx + (b.y - cb.y) * ap.dy; if (k <= 0) continue; const p = Math.hypot(b.x - (cb.x + ap.dx * k), b.y - (cb.y + ap.dy * k)); if (p < BR * 2) { const kk = k - Math.sqrt(4 * BR * BR - p * p); if (kk < hk) { hk = kk; hit = b; } } }
      const len = hit ? hk : 1.2;
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(X(cb.x), Y(cb.y)); ctx.lineTo(X(cb.x + ap.dx * len), Y(cb.y + ap.dy * len)); ctx.stroke(); ctx.setLineDash([]);
      if (hit) {
        const gx = cb.x + ap.dx * hk, gy = cb.y + ap.dy * hk;
        ctx.strokeStyle = "#fff"; ctx.beginPath(); ctx.arc(X(gx), Y(gy), BR * s, 0, 7); ctx.stroke();
        const nx = hit.x - gx, ny = hit.y - gy, nd = Math.hypot(nx, ny);
        ctx.strokeStyle = "rgba(255,212,59,.9)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(hit.x), Y(hit.y)); ctx.lineTo(X(hit.x + (nx / nd) * 0.25), Y(hit.y + (ny / nd) * 0.25)); ctx.stroke();
      }
      // taco
      const tl = 0.7, off = BR * 2 + ap.f * 0.12;
      ctx.strokeStyle = "#d9a060"; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(X(cb.x - ap.dx * off), Y(cb.y - ap.dy * off)); ctx.lineTo(X(cb.x - ap.dx * (off + tl)), Y(cb.y - ap.dy * (off + tl))); ctx.stroke();
      ctx.strokeStyle = "#f4ecdc"; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(X(cb.x - ap.dx * off), Y(cb.y - ap.dy * off)); ctx.lineTo(X(cb.x - ap.dx * (off + 0.02)), Y(cb.y - ap.dy * (off + 0.02))); ctx.stroke();
      // barra de fuerza
      ctx.fillStyle = "rgba(0,0,0,.4)"; ctx.fillRect(8, L.h * 0.3, 12, L.h * 0.4);
      ctx.fillStyle = ap.f < 0.5 ? "#3ccf4e" : ap.f < 0.8 ? "#ffd43b" : "#ff4d5e"; ctx.fillRect(8, L.h * 0.7 - L.h * 0.4 * ap.f, 12, L.h * 0.4 * ap.f);
    }
    for (const b of bolas) if (!b.dentro) bola(ctx, b, X, Y, s);
    // bolas metidas de cada grupo
    if (mensaje && t - mensaje.t < 1600) { ctx.fillStyle = "rgba(20,5,50,.75)"; Util.redondeado(ctx, L.w / 2 - 100, Y(AL / 2) - 20, 200, 40, 14); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 16px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(mensaje.s, L.w / 2, Y(AL / 2)); }
    if (estado === "mano" && !esCpu()) { ctx.fillStyle = "#fff"; ctx.font = "700 14px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText(({ es: "Arrastrá la blanca adonde quieras", en: "Drag the cue ball anywhere", pt: "Arraste a branca para onde quiser" })[A.idioma], L.w / 2, Y(AL) + 10); }
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) {
    if (esCpu() || (estado !== "apunta" && estado !== "mano")) return;
    const [x, y] = pos(e);
    apunta = { x0: x, y0: y, x, y, mano: estado === "mano" };
    L.cv.setPointerCapture(e.pointerId);
  }
  function mueve(e) {
    if (!apunta || apunta.cpu) return;
    const [x, y] = pos(e); apunta.x = x; apunta.y = y;
    if (apunta.mano) { const { s, x0, y0 } = medidas(), b = bolas[0]; b.x = Math.max(BR, Math.min(AN - BR, (x - x0) / s)); b.y = Math.max(BR, Math.min(AL - BR, (y - y0) / s)); }
  }
  function arriba() {
    if (!apunta || apunta.cpu) return;
    const a = apunta; apunta = null;
    if (a.mano) { const b = bolas[0]; if (bolas.some((o) => o !== b && !o.dentro && Math.hypot(o.x - b.x, o.y - b.y) < BR * 2)) colocarLibre(); estado = "apunta"; sub(); return; }
    const dx = a.x0 - a.x, dy = a.y0 - a.y, d = Math.hypot(dx, dy);
    if (d < 12) return;
    tirar(dx / d, dy / d, Math.min(1, d / (Math.min(L.w, L.h) * 0.4)));
  }

  function botones() {
    A.acciones([{ texto: modo === 1 ? A.tx(TX.dos) : A.tx(TX.uno), clase: "naranja", accion: () => { modo = modo === 1 ? 2 : 1; A.guardar("modo", modo); botones(); armar(); } }]);
  }

  App.registrar({
    id: "pool",
    nombre: { es: "Pool", en: "Pool Billiards", pt: "Sinuca" },
    iniciar(api) {
      A = api; modo = A.leer("modo", 1); nivel = A.leer("nivel", 1);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      botones(); armar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { armar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
