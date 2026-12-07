// ── NAVES ──
// Arrastrá tu nave por la pantalla; dispara sola. Destruí las oleadas de naves enemigas y esquivá sus disparos.
// Juntá las mejoras: ⚡ más disparos, 🛡 escudo y ❤ vida extra.

(() => {
  let A, L, raf, tAnt, nave, balas, enemigos, eBalas, mejoras, chispas, estrellas, puntos, record, vidas, oleada, estado, cad, escudo, poder, espera, golpe;

  function empezar() {
    nave = { x: 0.5, y: 0.85 }; balas = []; enemigos = []; eBalas = []; mejoras = []; chispas = [];
    puntos = 0; vidas = 3; oleada = 0; estado = "juega"; cad = 0; escudo = 0; poder = 1; espera = 1; golpe = 0;
    sub();
  }
  function sub() { A.sub(A.t("puntos") + ": " + puntos + "  ·  " + "❤️".repeat(Math.max(0, vidas))); }
  function nuevaOleada() {
    oleada++;
    const tipo = oleada % 4, n = Math.min(4 + oleada, 14), rnd = Math.random;
    for (let i = 0; i < n; i++) {
      const fila = Math.floor(i / 7), col = i % 7;
      const e = { x: 0.1 + col * 0.133, y: -0.1 - fila * 0.12 - (tipo === 2 ? i * 0.08 : 0), vida: 1 + Math.floor(oleada / 4), max: 1 + Math.floor(oleada / 4), tipo, fase: rnd() * 6, t: 0, objY: 0.12 + fila * 0.1, col: ["#ff3b4e", "#a45bff", "#ffa531", "#3dd6ff"][tipo] };
      if (tipo === 2) e.x = rnd() * 0.8 + 0.1;
      enemigos.push(e);
    }
    if (oleada % 5 === 0) enemigos.push({ x: 0.5, y: -0.2, vida: 25 + oleada * 3, max: 25 + oleada * 3, tipo: 9, fase: 0, t: 0, objY: 0.18, col: "#ff3b4e", jefe: true });
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const asp = L.h / L.w;
    for (const s of estrellas) { s.y += s.v * dt; if (s.y > 1) { s.y = 0; s.x = Math.random(); } }
    if (estado === "juega" && dt > 0) {
      escudo = Math.max(0, escudo - dt); golpe = Math.max(0, golpe - dt);
      cad -= dt;
      if (cad <= 0) {
        cad = 0.16;
        const n = Math.min(poder, 5);
        for (let k = 0; k < n; k++) { const off = (k - (n - 1) / 2); balas.push({ x: nave.x + off * 0.025, y: nave.y - 0.04, vx: off * 0.12 }); }
        if (Math.random() < 0.3) A.sonido("toque");
      }
      for (const b of balas) { b.y -= 1.6 * dt; b.x += b.vx * dt; }
      balas = balas.filter((b) => b.y > -0.05);
      if (!enemigos.length) { espera -= dt; if (espera <= 0) { nuevaOleada(); espera = 1.2; } }
      for (const e of enemigos) {
        e.t += dt; e.fase += dt;
        if (e.y < e.objY) e.y += 0.35 * dt;
        if (e.tipo === 0) e.x += Math.sin(e.fase * 1.5) * 0.12 * dt;
        else if (e.tipo === 1) { e.x += Math.cos(e.fase * 2) * 0.25 * dt; e.y += Math.sin(e.fase * 2) * 0.05 * dt; }
        else if (e.tipo === 2 && e.t > 1.5) { e.y += 0.22 * dt; e.x += (nave.x - e.x) * 0.4 * dt; }
        else if (e.tipo === 3) e.x = 0.5 + Math.sin(e.fase * 0.8 + e.objY * 10) * 0.4;
        else if (e.jefe) e.x = 0.5 + Math.sin(e.fase * 0.7) * 0.3;
        const prob = e.jefe ? 2.5 : 0.18 + oleada * 0.02;
        if (e.y > 0 && Math.random() < prob * dt) {
          if (e.jefe) for (let k = -2; k <= 2; k++) eBalas.push({ x: e.x, y: e.y + 0.05, vx: k * 0.12, vy: 0.45 });
          else { const dx = nave.x - e.x, dy = (nave.y - e.y) * asp, d = Math.hypot(dx, dy) || 1; eBalas.push({ x: e.x, y: e.y, vx: (dx / d) * 0.35, vy: (dy / d) * 0.35 / asp + 0.05 }); }
        }
        for (const b of balas) {
          if (b.y < 0) continue;
          const r = e.jefe ? 0.12 : 0.045;
          if (Math.abs(b.x - e.x) < r && Math.abs(b.y - e.y) * asp < r) { b.y = -1; e.vida--; e.flash = 0.06; if (e.vida <= 0) { e.muerto = true; break; } }
        }
        if (e.y > 1.1) e.fuera = true;
        if (!e.muerto && Math.abs(e.x - nave.x) < 0.06 && Math.abs(e.y - nave.y) * asp < 0.06) { e.muerto = true; herir(); }
        if (e.flash) e.flash = Math.max(0, e.flash - dt);
      }
      for (const e of enemigos) if (e.muerto) {
        puntos += e.jefe ? 1000 : 50 * e.max; A.sonido(e.jefe ? "explosion" : "pop");
        for (let k = 0; k < (e.jefe ? 40 : 12); k++) chispas.push({ x: e.x, y: e.y, vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.8, t: 0, col: e.col });
        const r = Math.random();
        if (e.jefe || r < 0.08) mejoras.push({ x: e.x, y: e.y, tipo: e.jefe ? "⚡" : r < 0.045 ? "⚡" : r < 0.07 ? "🛡" : "❤" });
        sub();
      }
      enemigos = enemigos.filter((e) => !e.muerto && !e.fuera);
      for (const b of eBalas) { b.x += b.vx * dt; b.y += b.vy * dt; if (Math.abs(b.x - nave.x) < 0.03 && Math.abs(b.y - nave.y) * asp < 0.035) { b.y = 2; herir(); } }
      eBalas = eBalas.filter((b) => b.y < 1.05 && b.y > -0.1 && b.x > -0.1 && b.x < 1.1);
      for (const m of mejoras) { m.y += 0.2 * dt; if (Math.abs(m.x - nave.x) < 0.07 && Math.abs(m.y - nave.y) * asp < 0.07) { m.y = 2; A.sonido("estrella"); if (m.tipo === "⚡") poder++; else if (m.tipo === "🛡") escudo = 8; else { vidas = Math.min(5, vidas + 1); sub(); } } }
      mejoras = mejoras.filter((m) => m.y < 1.05);
    }
    for (const c of chispas) { c.t += dt; c.x += c.vx * dt; c.y += c.vy * dt; }
    chispas = chispas.filter((c) => c.t < 0.6);
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }
  function herir() {
    if (escudo > 0 || golpe > 0) return;
    vidas--; golpe = 1.5; poder = Math.max(1, poder - 1); A.sonido("explosion"); sub();
    for (let k = 0; k < 20; k++) chispas.push({ x: nave.x, y: nave.y, vx: (Math.random() - 0.5) * 0.6, vy: (Math.random() - 0.5) * 0.6, t: 0, col: "#3dd6ff" });
    if (vidas <= 0) {
      estado = "fin";
      let txt = A.t("puntos") + ": " + puntos;
      if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
      setTimeout(() => { A.sonido("pierde"); A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }); }, 700);
    }
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, u = Math.min(W, H * 0.6);
    ctx.fillStyle = "#070a20"; ctx.fillRect(0, 0, W, H);
    for (const s of estrellas) { ctx.fillStyle = `rgba(255,255,255,${s.v * 1.5})`; ctx.fillRect(s.x * W, s.y * H, s.v > 0.3 ? 2 : 1, s.v > 0.3 ? 2 : 1); }
    for (const b of balas) { ctx.fillStyle = "#6af0ff"; ctx.fillRect(b.x * W - 2, b.y * H - 8, 4, 14); }
    for (const b of eBalas) { ctx.fillStyle = "#ff6a3d"; ctx.beginPath(); ctx.arc(b.x * W, b.y * H, 5, 0, 7); ctx.fill(); }
    for (const e of enemigos) {
      const x = e.x * W, y = e.y * H, r = (e.jefe ? 0.13 : 0.045) * u;
      ctx.save(); ctx.translate(x, y);
      ctx.fillStyle = e.flash ? "#fff" : e.col;
      ctx.beginPath(); ctx.moveTo(0, r); ctx.lineTo(r, -r * 0.2); ctx.lineTo(r * 0.6, -r); ctx.lineTo(0, -r * 0.5); ctx.lineTo(-r * 0.6, -r); ctx.lineTo(-r, -r * 0.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffe23d"; ctx.beginPath(); ctx.arc(0, -r * 0.1, r * 0.13, 0, 7); ctx.fill();
      ctx.restore();
      if (e.jefe) { ctx.fillStyle = "#333"; ctx.fillRect(W * 0.2, 10, W * 0.6, 8); ctx.fillStyle = "#ff3b4e"; ctx.fillRect(W * 0.2, 10, W * 0.6 * (e.vida / e.max), 8); }
    }
    ctx.font = "26px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const m of mejoras) { ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.beginPath(); ctx.arc(m.x * W, m.y * H, 20, 0, 7); ctx.fill(); ctx.fillText(m.tipo, m.x * W, m.y * H); }
    for (const c of chispas) { ctx.globalAlpha = 1 - c.t / 0.6; ctx.fillStyle = c.col; ctx.fillRect(c.x * W - 2, c.y * H - 2, 4, 4); }
    ctx.globalAlpha = 1;
    if (estado !== "fin" && !(golpe > 0 && Math.floor(t / 100) % 2)) {
      const x = nave.x * W, y = nave.y * H, r = 0.05 * u;
      ctx.fillStyle = "rgba(255,160,40,.9)"; ctx.beginPath(); ctx.moveTo(x - r * 0.3, y + r * 0.7); ctx.lineTo(x, y + r * (1.2 + Math.random() * 0.5)); ctx.lineTo(x + r * 0.3, y + r * 0.7); ctx.fill();
      ctx.fillStyle = "#e8ecf8"; ctx.beginPath(); ctx.moveTo(x, y - r * 1.2); ctx.lineTo(x + r * 0.35, y); ctx.lineTo(x + r, y + r * 0.6); ctx.lineTo(x + r * 0.3, y + r * 0.7); ctx.lineTo(x - r * 0.3, y + r * 0.7); ctx.lineTo(x - r, y + r * 0.6); ctx.lineTo(x - r * 0.35, y); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#3d8bff"; ctx.beginPath(); ctx.ellipse(x, y - r * 0.2, r * 0.18, r * 0.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#ff3b4e"; ctx.fillRect(x - r, y + r * 0.3, r * 0.15, r * 0.3); ctx.fillRect(x + r * 0.85, y + r * 0.3, r * 0.15, r * 0.3);
      if (escudo > 0) { ctx.strokeStyle = `rgba(106,240,255,${0.5 + Math.sin(t / 100) * 0.3})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, 7); ctx.stroke(); }
    }
    if (!enemigos.length && estado === "juega") { ctx.fillStyle = "#fff"; ctx.font = "800 26px Fredoka, sans-serif"; ctx.fillText(({ es: "Oleada ", en: "Wave ", pt: "Onda " })[A.idioma] + (oleada + 1), W / 2, H * 0.4); }
  }

  let arr = null;
  function abajo(e) { const r = L.cv.getBoundingClientRect(); arr = { x: e.clientX, y: e.clientY, nx: nave.x, ny: nave.y }; try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }
  function mueve(e) {
    if (!arr || estado !== "juega") return;
    nave.x = Math.max(0.04, Math.min(0.96, arr.nx + (e.clientX - arr.x) / L.w * 1.3));
    nave.y = Math.max(0.3, Math.min(0.94, arr.ny + (e.clientY - arr.y) / L.h * 1.3));
  }

  App.registrar({
    id: "naves",
    nombre: { es: "Naves", en: "Space Ships", pt: "Naves" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      estrellas = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: 0.05 + Math.random() * 0.4 }));
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", () => (arr = null));
      L.cv.addEventListener("pointercancel", () => (arr = null));
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
