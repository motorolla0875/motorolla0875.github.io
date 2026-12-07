// ── AIR HOCKEY ──
// Mové tu paleta con el dedo (abajo) y metele el disco en el arco de arriba. Gana el primero que llega a 7.
// En modo 2 jugadores, cada uno usa su mitad de la pantalla al mismo tiempo.

(() => {
  const META = 7;
  let A, L, raf, tAnt, disco, yo, rival, goles, modo, nivel, estado, dedos, pausaHasta, flash, saca;
  const TX = {
    uno: { es: "1 JUGADOR", en: "1 PLAYER", pt: "1 JOGADOR" },
    dos: { es: "2 JUGADORES", en: "2 PLAYERS", pt: "2 JOGADORES" },
    gol: { es: "¡GOL!", en: "GOAL!", pt: "GOL!" },
    ganaRojo: { es: "¡Ganó el rojo!", en: "Red wins!", pt: "O vermelho ganhou!" },
    ganaAzul: { es: "¡Ganó el azul!", en: "Blue wins!", pt: "O azul ganhou!" },
  };

  function m() {
    const W = Math.min(L.w - 16, (L.h - 16) * 0.6), H = Math.min(L.h - 16, W / 0.56);
    const x0 = (L.w - W) / 2, y0 = (L.h - H) / 2;
    return { W, H, x0, y0, rp: W * 0.09, rd: W * 0.055, arco: W * 0.38 };
  }

  function centrar(quien) {
    const M = m();
    disco = { x: M.x0 + M.W / 2, y: M.y0 + M.H / 2 + (quien === "yo" ? M.H * 0.12 : quien === "rival" ? -M.H * 0.12 : 0), vx: 0, vy: 0 };
    yo = { x: M.x0 + M.W / 2, y: M.y0 + M.H * 0.85, vx: 0, vy: 0, ox: 0, oy: 0 };
    rival = { x: M.x0 + M.W / 2, y: M.y0 + M.H * 0.15, vx: 0, vy: 0 };
    yo.ox = yo.x; yo.oy = yo.y; rival.ox = rival.x; rival.oy = rival.y;
  }

  function empezar() {
    goles = { yo: 0, rival: 0 }; estado = "juega"; dedos = {}; flash = null;
    centrar("yo"); pausaHasta = performance.now() + 600;
    sub();
  }
  function sub() { A.sub(modo === 1 ? A.t("nivel") + " " + nivel : ""); }

  function golpe(p, M) {
    const dx = disco.x - p.x, dy = disco.y - p.y, d = Math.hypot(dx, dy), min = M.rp + M.rd;
    if (d < min && d > 0) {
      const nx = dx / d, ny = dy / d;
      disco.x = p.x + nx * min; disco.y = p.y + ny * min;
      const rv = (disco.vx - p.vx) * nx + (disco.vy - p.vy) * ny;
      if (rv < 0) { disco.vx -= 1.9 * rv * nx; disco.vy -= 1.9 * rv * ny; }
      disco.vx += p.vx * 0.25; disco.vy += p.vy * 0.25;
      const v = Math.hypot(disco.vx, disco.vy), max = M.W * 3.4;
      if (v > max) { disco.vx *= max / v; disco.vy *= max / v; }
      A.sonido("toque");
    }
  }

  function limitar(p, M, abajo) {
    p.x = Math.max(M.x0 + M.rp, Math.min(M.x0 + M.W - M.rp, p.x));
    if (abajo) p.y = Math.max(M.y0 + M.H / 2 + M.rp, Math.min(M.y0 + M.H - M.rp, p.y));
    else p.y = Math.max(M.y0 + M.rp, Math.min(M.y0 + M.H / 2 - M.rp, p.y));
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.025, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const M = m();
    if (estado === "juega" && t > pausaHasta && dt > 0) {
      // compu
      if (modo === 1) {
        const vel = M.W * (1.4 + nivel * 0.25);
        let tx = M.x0 + M.W / 2, ty = M.y0 + M.H * 0.12;
        if (disco.y < M.y0 + M.H / 2 + M.rd) { tx = disco.x; ty = disco.y - M.rp * (disco.vy > 0 ? -0.2 : 0.8); if (disco.y < rival.y) { tx = disco.x + (disco.x < M.x0 + M.W / 2 ? M.rp * 2 : -M.rp * 2); ty = M.y0 + M.rp; } }
        else { tx = M.x0 + M.W / 2 + (disco.x - (M.x0 + M.W / 2)) * 0.5; }
        const dx = tx - rival.x, dy = ty - rival.y, d = Math.hypot(dx, dy), paso = Math.min(d, vel * dt);
        rival.x += d ? (dx / d) * paso : 0; rival.y += d ? (dy / d) * paso : 0;
        limitar(rival, M, false);
      }
      // velocidades de las paletas
      for (const p of [yo, rival]) { p.vx = (p.x - p.ox) / dt; p.vy = (p.y - p.oy) / dt; p.ox = p.x; p.oy = p.y; }
      // disco en pasitos
      const pasos = 4;
      for (let s = 0; s < pasos; s++) {
        disco.x += (disco.vx * dt) / pasos; disco.y += (disco.vy * dt) / pasos;
        if (disco.x < M.x0 + M.rd) { disco.x = M.x0 + M.rd; disco.vx = Math.abs(disco.vx) * 0.9; A.sonido("caer"); }
        if (disco.x > M.x0 + M.W - M.rd) { disco.x = M.x0 + M.W - M.rd; disco.vx = -Math.abs(disco.vx) * 0.9; A.sonido("caer"); }
        const enArco = Math.abs(disco.x - (M.x0 + M.W / 2)) < M.arco / 2;
        if (disco.y < M.y0 + M.rd && !enArco) { disco.y = M.y0 + M.rd; disco.vy = Math.abs(disco.vy) * 0.9; A.sonido("caer"); }
        if (disco.y > M.y0 + M.H - M.rd && !enArco) { disco.y = M.y0 + M.H - M.rd; disco.vy = -Math.abs(disco.vy) * 0.9; A.sonido("caer"); }
        golpe(yo, M); golpe(rival, M);
        if (disco.y < M.y0 - M.rd) return gol("yo"), (raf = requestAnimationFrame(bucle));
        if (disco.y > M.y0 + M.H + M.rd) return gol("rival"), (raf = requestAnimationFrame(bucle));
      }
      disco.vx *= Math.pow(0.6, dt); disco.vy *= Math.pow(0.6, dt);
    }
    dibujar(M, t);
    raf = requestAnimationFrame(bucle);
  }

  function gol(quien) {
    goles[quien]++;
    flash = { quien, t: performance.now() };
    A.sonido(quien === "yo" || modo === 2 ? "gana" : "error");
    if (goles[quien] >= META) {
      estado = "fin";
      const gane = quien === "yo";
      if (modo === 1 && gane) { nivel++; A.guardar("nivel", nivel); }
      const titulo = modo === 1 ? (gane ? A.t("ganaste") : A.t("perdiste")) : (gane ? A.tx(TX.ganaAzul) : A.tx(TX.ganaRojo));
      setTimeout(() => A.ventana({ titulo, texto: goles.yo + " - " + goles.rival, estrellas: modo === 1 && gane ? (goles.rival <= 2 ? 3 : goles.rival <= 4 ? 2 : 1) : -1, botones: [{ texto: modo === 1 && gane ? A.t("siguiente") : A.t("otra_vez"), accion: () => { sub(); empezar(); } }] }), 600);
      centrar(null);
      return;
    }
    centrar(quien === "yo" ? "rival" : "yo");
    pausaHasta = performance.now() + 900;
  }

  function paleta(ctx, p, M, col) {
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.arc(p.x + 3, p.y + 5, M.rp, 0, 7); ctx.fill();
    Util.bola(ctx, p.x, p.y, M.rp, col);
    ctx.fillStyle = Util.tono(col, -0.25); ctx.beginPath(); ctx.arc(p.x, p.y, M.rp * 0.45, 0, 7); ctx.fill();
    Util.bola(ctx, p.x, p.y - 2, M.rp * 0.38, Util.tono(col, 0.1));
  }

  function dibujar(M, t) {
    const { ctx } = L, { x0, y0, W, H } = M;
    ctx.clearRect(0, 0, L.w, L.h);
    // mesa
    ctx.fillStyle = "#0d3b66"; Util.redondeado(ctx, x0 - 8, y0 - 8, W + 16, H + 16, 26); ctx.fill();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + H); g.addColorStop(0, "#e8f6ff"); g.addColorStop(0.5, "#ffffff"); g.addColorStop(1, "#e8f6ff");
    ctx.fillStyle = g; Util.redondeado(ctx, x0, y0, W, H, 20); ctx.fill();
    ctx.fillStyle = "rgba(61,139,255,.12)"; for (let y = y0 + 14; y < y0 + H; y += 22) for (let x = x0 + 14 + ((y / 22) % 2) * 11; x < x0 + W; x += 22) ctx.fillRect(x, y, 2, 2);
    ctx.strokeStyle = "rgba(255,77,94,.55)"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x0, y0 + H / 2); ctx.lineTo(x0 + W, y0 + H / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(x0 + W / 2, y0 + H / 2, W * 0.15, 0, 7); ctx.stroke();
    ctx.strokeStyle = "rgba(61,139,255,.5)";
    ctx.beginPath(); ctx.arc(x0 + W / 2, y0, M.arco * 0.6, 0, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(x0 + W / 2, y0 + H, M.arco * 0.6, Math.PI, 0); ctx.stroke();
    // arcos
    ctx.fillStyle = "#1a1030";
    Util.redondeado(ctx, x0 + W / 2 - M.arco / 2, y0 - 9, M.arco, 12, 6); ctx.fill();
    Util.redondeado(ctx, x0 + W / 2 - M.arco / 2, y0 + H - 3, M.arco, 12, 6); ctx.fill();
    // marcador
    ctx.font = `800 ${Math.round(W * 0.14)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(255,77,94,.25)"; ctx.save(); ctx.translate(x0 + W - W * 0.12, y0 + H / 2 - W * 0.12); if (modo === 2) ctx.rotate(Math.PI); ctx.fillText(goles.rival, 0, 0); ctx.restore();
    ctx.fillStyle = "rgba(61,139,255,.25)"; ctx.fillText(goles.yo, x0 + W - W * 0.12, y0 + H / 2 + W * 0.12);
    // disco
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.arc(disco.x + 2, disco.y + 4, M.rd, 0, 7); ctx.fill();
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(disco.x, disco.y, M.rd, 0, 7); ctx.fill();
    ctx.strokeStyle = "#ffd43b"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(disco.x, disco.y, M.rd * 0.65, 0, 7); ctx.stroke();
    paleta(ctx, rival, M, "#ff4d5e");
    paleta(ctx, yo, M, "#3d8bff");
    if (flash && t - flash.t < 900) {
      const q = (t - flash.t) / 900;
      ctx.globalAlpha = 1 - q; ctx.font = `800 ${Math.round(W * 0.16)}px Fredoka, sans-serif`;
      ctx.lineWidth = 8; ctx.strokeStyle = "#6a1fb0"; ctx.fillStyle = "#ffd43b";
      ctx.strokeText(A.tx(TX.gol), x0 + W / 2, y0 + H / 2); ctx.fillText(A.tx(TX.gol), x0 + W / 2, y0 + H / 2);
      ctx.globalAlpha = 1;
    }
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) {
    const [x, y] = pos(e), M = m();
    const mitad = y > M.y0 + M.H / 2 ? "yo" : "rival";
    if (mitad === "rival" && modo === 1) dedos[e.pointerId] = "yo";
    else dedos[e.pointerId] = mitad;
    try { L.cv.setPointerCapture(e.pointerId); } catch (er) {}
    mueve(e);
  }
  function mueve(e) {
    const quien = dedos[e.pointerId]; if (!quien || estado !== "juega") return;
    const [x, y] = pos(e), M = m(), p = quien === "yo" ? yo : rival;
    // la paleta queda un poco arriba del dedo para que se vea
    p.x = x; p.y = y + (quien === "yo" ? -M.rp * 0.9 : M.rp * 0.9);
    limitar(p, M, quien === "yo");
  }
  function arriba(e) { delete dedos[e.pointerId]; }

  function botones() {
    A.acciones([{ texto: modo === 1 ? A.tx(TX.dos) : A.tx(TX.uno), clase: "naranja", accion: () => { modo = modo === 1 ? 2 : 1; A.guardar("modo", modo); botones(); sub(); empezar(); } }]);
  }

  App.registrar({
    id: "hockey",
    nombre: { es: "Air hockey", en: "Air Hockey", pt: "Air hockey" },
    iniciar(api) {
      A = api;
      modo = A.leer("modo", 1); nivel = A.leer("nivel", 1);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      botones(); empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
