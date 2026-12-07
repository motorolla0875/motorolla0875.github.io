// ── PÁJARO SALTARÍN (estilo Flappy Bird) ──
// Tocá para aletear. Pasá entre los caños sin chocar. Cada caño es un punto.

(() => {
  let A, L, raf, tAnt, estado, pj, canos, puntos, record, scroll, sigCano, finT, destello;

  function m() {
    const H = L.h, piso = H - Math.max(70, H * 0.12);
    const u = Math.min(L.w / 9, H / 16);
    return { W: L.w, H, piso, u, hueco: Math.max(u * 3.6, Math.min(H * 0.26, 210)), ancho: u * 1.6, vel: u * 4.2 };
  }

  function empezar() {
    const M = m();
    estado = "listo"; puntos = 0; scroll = 0; canos = []; sigCano = M.W * 0.9; destello = 0;
    pj = { x: M.W * 0.28, y: M.H * 0.42, vy: 0, ang: 0, ala: 0 };
    A.sub(A.t("record") + ": " + record);
  }

  function aletear() {
    if (estado === "fin") return;
    const M = m();
    if (estado === "listo") estado = "juega";
    pj.vy = -M.u * 8.2;
    A.sonido("toque");
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const M = m();
    pj.ala += dt * (estado === "fin" ? 0 : 14);
    if (estado === "listo") { pj.y = M.H * 0.42 + Math.sin(t / 250) * 8; scroll += M.vel * dt; }
    if (estado === "juega" || estado === "cae") {
      pj.vy += M.u * 26 * dt;
      pj.y += pj.vy * dt;
      pj.ang = Math.max(-0.45, Math.min(1.4, pj.vy / (M.u * 14)));
    }
    if (estado === "juega") {
      scroll += M.vel * dt;
      for (const c of canos) c.x -= M.vel * dt;
      canos = canos.filter((c) => c.x > -M.ancho - 10);
      sigCano -= M.vel * dt;
      if (sigCano <= 0) {
        const min = M.H * 0.12 + M.hueco / 2, max = M.piso - M.H * 0.08 - M.hueco / 2;
        canos.push({ x: M.W + 10, cy: min + Math.random() * (max - min), paso: false });
        sigCano = M.W * 0.58 + M.ancho;
      }
      for (const c of canos) {
        if (!c.paso && c.x + M.ancho < pj.x) { c.paso = true; puntos++; A.sonido("moneda"); }
        const r = M.u * 0.42;
        if (pj.x + r > c.x && pj.x - r < c.x + M.ancho && (pj.y - r < c.cy - M.hueco / 2 || pj.y + r > c.cy + M.hueco / 2)) chocar();
      }
      if (pj.y < -40) pj.y = -40;
    }
    if (pj.y + M.u * 0.42 >= M.piso && estado !== "listo") {
      pj.y = M.piso - M.u * 0.42;
      if (estado === "juega") chocar();
      if (estado === "cae") { estado = "fin"; terminar(); }
    }
    destello = Math.max(0, destello - dt * 4);
    dibujar(M, t);
    raf = requestAnimationFrame(bucle);
  }

  function chocar() {
    if (estado !== "juega") return;
    estado = "cae"; destello = 1; pj.vy = Math.min(pj.vy, 0);
    A.sonido("error");
  }
  function terminar() {
    A.sonido("pierde");
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    A.sub(A.t("record") + ": " + record);
    const est = puntos >= 40 ? 3 : puntos >= 20 ? 2 : puntos >= 10 ? 1 : 0;
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, estrellas: est, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 500);
  }

  function cano(ctx, x, y0, y1, M, arriba) {
    const g = ctx.createLinearGradient(x, 0, x + M.ancho, 0);
    g.addColorStop(0, "#5fd14a"); g.addColorStop(0.35, "#a8f07a"); g.addColorStop(1, "#2f8a2a");
    ctx.fillStyle = g; ctx.fillRect(x + 4, y0, M.ancho - 8, y1 - y0);
    ctx.strokeStyle = "#1d5a1a"; ctx.lineWidth = 3; ctx.strokeRect(x + 4, y0, M.ancho - 8, y1 - y0);
    const ly = arriba ? y1 - M.u * 0.6 : y0;
    ctx.fillStyle = g; ctx.fillRect(x, ly, M.ancho, M.u * 0.6); ctx.strokeRect(x, ly, M.ancho, M.u * 0.6);
  }

  function dibujar(M, t) {
    const { ctx } = L, { W, H, piso, u } = M;
    const cielo = ctx.createLinearGradient(0, 0, 0, piso);
    cielo.addColorStop(0, "#4ec0e9"); cielo.addColorStop(1, "#c8f0ff");
    ctx.fillStyle = cielo; ctx.fillRect(0, 0, W, piso);
    // nubes y ciudad (más lentas que el piso)
    const o1 = (scroll * 0.15) % (W * 1.2);
    ctx.fillStyle = "rgba(255,255,255,.95)";
    for (let i = 0; i < 4; i++) { const x = ((i * W * 0.4 - o1) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1, y = piso - H * 0.22 - (i % 2) * 20; ctx.beginPath(); ctx.arc(x, y, u * 0.9, 0, 7); ctx.arc(x + u, y - u * 0.4, u * 1.1, 0, 7); ctx.arc(x + u * 2, y, u * 0.9, 0, 7); ctx.fill(); }
    const o2 = (scroll * 0.35) % (u * 12);
    ctx.fillStyle = "#9fd8e8";
    for (let x = -o2; x < W + u * 12; x += u * 1.5) { const h = u * (1.5 + ((Math.floor((x + o2 + scroll * 0.35) / (u * 1.5)) * 37) % 5) * 0.5); ctx.fillRect(x, piso - h, u * 1.3, h); }
    ctx.fillStyle = "#8fd06a"; ctx.fillRect(0, piso - u * 0.5, W, u * 0.5);
    // caños
    for (const c of canos) { cano(ctx, c.x, -10, c.cy - M.hueco / 2, M, true); cano(ctx, c.x, c.cy + M.hueco / 2, piso, M, false); }
    // piso
    ctx.fillStyle = "#dec27a"; ctx.fillRect(0, piso, W, H - piso);
    ctx.fillStyle = "#73bf2e"; ctx.fillRect(0, piso, W, u * 0.35);
    const o3 = scroll % (u * 0.8);
    ctx.fillStyle = "#5ea024";
    for (let x = -o3; x < W; x += u * 0.8) { ctx.beginPath(); ctx.moveTo(x, piso + u * 0.35); ctx.lineTo(x + u * 0.4, piso); ctx.lineTo(x + u * 0.65, piso); ctx.lineTo(x + u * 0.25, piso + u * 0.35); ctx.fill(); }
    ctx.fillStyle = "#cfa95a"; ctx.fillRect(0, piso + u * 0.35, W, 3);
    // pájaro
    ctx.save(); ctx.translate(pj.x, pj.y); ctx.rotate(pj.ang);
    const r = u * 0.45;
    ctx.fillStyle = "#ffd43b"; ctx.strokeStyle = "#8a5a00"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r, 0, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff3b0"; ctx.beginPath(); ctx.ellipse(-r * 0.1, r * 0.35, r * 0.7, r * 0.45, 0, 0, 7); ctx.fill();
    const ala = Math.sin(pj.ala) * r * 0.45;
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(-r * 0.5, ala * 0.4, r * 0.55, r * 0.32 + Math.abs(ala) * 0.2, -0.2, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.35, r * 0.38, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(r * 0.58, -r * 0.33, r * 0.15, 0, 7); ctx.fill();
    ctx.fillStyle = "#ff7a2b"; ctx.strokeStyle = "#a8400a";
    ctx.beginPath(); ctx.moveTo(r * 0.75, r * 0.05); ctx.lineTo(r * 1.55, r * 0.15); ctx.lineTo(r * 0.75, r * 0.45); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
    // puntos
    ctx.font = `800 ${Math.round(u * 1.3)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = 6; ctx.strokeStyle = "#3a2a6a"; ctx.fillStyle = "#fff";
    if (estado !== "listo") { ctx.strokeText(puntos, W / 2, H * 0.12); ctx.fillText(puntos, W / 2, H * 0.12); }
    else {
      ctx.font = `800 ${Math.round(u * 0.7)}px Fredoka, sans-serif`;
      const s = ({ es: "Tocá para volar", en: "Tap to fly", pt: "Toque para voar" })[A.idioma];
      ctx.strokeText(s, W / 2, H * 0.25); ctx.fillText(s, W / 2, H * 0.25);
    }
    if (destello > 0) { ctx.fillStyle = `rgba(255,255,255,${destello * 0.8})`; ctx.fillRect(0, 0, W, H); }
  }

  function tecla(e) { if (L && (e.code === "Space" || e.code === "ArrowUp")) { e.preventDefault(); if (!e.repeat) aletear(); } }

  App.registrar({
    id: "pajaro",
    nombre: { es: "Pájaro saltarín", en: "Tap Bird", pt: "Pássaro saltitante" },
    iniciar(api) {
      A = api;
      record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", aletear);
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
