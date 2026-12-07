// ── JETPACK ──
// Mantené apretada la pantalla para que la mochila te eleve; soltá para bajar.
// Esquivá los rayos eléctricos y los misiles, y juntá monedas. ¿Cuántos metros llegás?

(() => {
  let A, L, raf, tAnt, pj, obst, monedas, misiles, dist, vel, monTot, record, estado, apretado, humo, fondo;

  function empezar() {
    pj = { y: 0.8, vy: 0 }; obst = []; monedas = []; misiles = []; humo = [];
    dist = 0; vel = 0.45; monTot = 0; estado = "juega"; apretado = false; prox = 1.2;
    sub();
  }
  let prox = 1.2, tec;
  function sub() { A.sub("🪙 " + monTot + "  ·  " + A.t("record") + ": " + record + " m"); }
  function generar() {
    const r = Math.random(), x = 1.15, dif = Math.min(1, dist / 1500);
    if (r < 0.5) {
      // rayo: horizontal, vertical o diagonal
      const largo = 0.18 + Math.random() * 0.14, ang = [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4][Math.floor(Math.random() * 4)], y = 0.15 + Math.random() * 0.7;
      obst.push({ x, y, largo, ang, gira: dif > 0.3 && Math.random() < 0.3 ? (Math.random() < 0.5 ? 1 : -1) * 1.2 : 0 });
    } else if (r < 0.85) {
      // monedas en forma de onda o bloque
      const y = 0.2 + Math.random() * 0.6, forma = Math.random() < 0.5;
      for (let i = 0; i < 8; i++) for (let k = 0; k < (forma ? 1 : 3); k++) monedas.push({ x: x + i * 0.045, y: forma ? y + Math.sin(i * 0.8) * 0.06 : y + k * 0.045 });
    } else {
      misiles.push({ x: 1.6, y: pj.y, aviso: 1.3, sigue: true });
    }
    prox = Math.max(0.55, 1.1 - dif * 0.5) * (0.7 + Math.random() * 0.6);
  }
  function distSeg(px, py, ax, ay, bx, by) { const dx = bx - ax, dy = by - ay, q = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))); return Math.hypot(px - ax - dx * q, py - ay - dy * q); }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const asp = L.w / L.h;
    if (estado === "juega" && dt > 0) {
      vel = Math.min(1.1, 0.45 + dist / 3000);
      dist += vel * dt * 60;
      pj.vy += (apretado ? -3.2 : 2.4) * dt; pj.vy = Math.max(-1.3, Math.min(1.5, pj.vy));
      pj.y += pj.vy * dt;
      if (pj.y > 0.88) { pj.y = 0.88; pj.vy = 0; } if (pj.y < 0.08) { pj.y = 0.08; pj.vy = 0; }
      if (apretado && Math.random() < 0.7) humo.push({ x: 0.22, y: pj.y + 0.04, t: 0 });
      prox -= dt; if (prox <= 0) generar();
      const mx = vel * dt;
      for (const o of obst) { o.x -= mx; o.ang += o.gira * dt; }
      for (const m of monedas) m.x -= mx;
      for (const s of misiles) { if (s.aviso > 0) { s.aviso -= dt; if (s.sigue) s.y += (pj.y - s.y) * Math.min(1, dt * 3); if (s.aviso < 0.4) s.sigue = false; if (s.aviso <= 0) s.x = 1.1; } else s.x -= (vel + 1.1) * dt; }
      for (const h of humo) { h.t += dt; h.x -= mx; h.y += 0.15 * dt; }
      humo = humo.filter((h) => h.t < 0.5);
      // colisiones (en unidades de alto)
      const px = 0.25 * asp, py = pj.y;
      for (const o of obst) {
        const cx = o.x * asp, dx = Math.cos(o.ang) * o.largo / 2, dy = Math.sin(o.ang) * o.largo / 2;
        if (distSeg(px, py, cx - dx, o.y - dy, cx + dx, o.y + dy) < 0.04) return morir(), (raf = requestAnimationFrame(bucle));
      }
      for (const s of misiles) if (s.aviso <= 0 && Math.hypot(s.x * asp - px, s.y - py) < 0.045) return morir(), (raf = requestAnimationFrame(bucle));
      for (const m of monedas) if (!m.ok && Math.hypot(m.x * asp - px, m.y - py) < 0.05) { m.ok = true; monTot++; if (monTot % 3 === 0) A.sonido("ficha"); }
      obst = obst.filter((o) => o.x > -0.3); monedas = monedas.filter((m) => m.x > -0.1 && !m.ok); misiles = misiles.filter((s) => s.x > -0.2);
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }
  function morir() {
    estado = "fin"; A.sonido("explosion");
    const m = Math.floor(dist); A.guardar("monedas", A.leer("monedas", 0) + monTot);
    let txt = m + " m  ·  🪙 " + monTot;
    if (m > record) { record = m; A.guardar("record", m); txt = A.t("nuevo_record") + "  " + txt; }
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 600);
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, X = (x) => x * W, Y = (y) => y * H, u = H;
    ctx.fillStyle = "#2a2f4a"; ctx.fillRect(0, 0, W, H);
    // pared del laboratorio que se mueve
    const off = (dist * 3) % 160;
    ctx.fillStyle = "#323858"; for (let x = -off; x < W; x += 160) { ctx.fillRect(x, H * 0.1, 150, H * 0.8); }
    ctx.fillStyle = "#3e4570"; for (let x = -off + 40; x < W; x += 160) { Util.redondeado(ctx, x, H * 0.3, 70, 90, 10); ctx.fill(); }
    ctx.fillStyle = "#1a1d30"; ctx.fillRect(0, 0, W, H * 0.06); ctx.fillRect(0, H * 0.92, W, H * 0.08);
    ctx.fillStyle = "#ffc531"; for (let x = -off * 2 % 40; x < W; x += 40) { ctx.fillRect(x, H * 0.92, 20, 5); ctx.fillRect(x, H * 0.06 - 5, 20, 5); }
    for (const m of monedas) { const x = X(m.x), y = Y(m.y), r = u * 0.016, e = Math.abs(Math.cos(t / 200 + m.x * 20)); ctx.fillStyle = "#ffc531"; ctx.beginPath(); ctx.ellipse(x, y, r * Math.max(0.2, e), r, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#ffe98a"; ctx.beginPath(); ctx.ellipse(x, y, r * 0.5 * Math.max(0.2, e), r * 0.5, 0, 0, 7); ctx.fill(); }
    for (const o of obst) {
      const cx = X(o.x), cy = Y(o.y), dx = Math.cos(o.ang) * o.largo / 2 * u, dy = Math.sin(o.ang) * o.largo / 2 * u;
      ctx.strokeStyle = "rgba(120,200,255,.35)"; ctx.lineWidth = 16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy); ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
      ctx.strokeStyle = "#e8f6ff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx - dx, cy - dy);
      for (let k = 1; k < 10; k++) { const q = k / 10; ctx.lineTo(cx - dx + dx * 2 * q + (Math.random() - 0.5) * 8, cy - dy + dy * 2 * q + (Math.random() - 0.5) * 8); }
      ctx.lineTo(cx + dx, cy + dy); ctx.stroke();
      for (const s of [-1, 1]) { ctx.fillStyle = "#8a8f9e"; ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, u * 0.02, 0, 7); ctx.fill(); ctx.fillStyle = "#ffc531"; ctx.beginPath(); ctx.arc(cx + dx * s, cy + dy * s, u * 0.009, 0, 7); ctx.fill(); }
    }
    for (const s of misiles) {
      if (s.aviso > 0) { if (Math.floor(t / 120) % 2) { ctx.fillStyle = "#ff3b4e"; ctx.font = `800 ${u * 0.045}px Fredoka, sans-serif`; ctx.textAlign = "right"; ctx.textBaseline = "middle"; ctx.fillText("⚠", W - 10, Y(s.y)); } continue; }
      const x = X(s.x), y = Y(s.y), r = u * 0.022;
      ctx.fillStyle = "#ffa531"; ctx.beginPath(); ctx.moveTo(x + r * 2, y - r * 0.5); ctx.lineTo(x + r * 3.5, y); ctx.lineTo(x + r * 2, y + r * 0.5); ctx.fill();
      ctx.fillStyle = "#d8dce8"; Util.redondeado(ctx, x - r, y - r * 0.6, r * 3, r * 1.2, r * 0.6); ctx.fill();
      ctx.fillStyle = "#ff3b4e"; ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r * 1.8, y - r); ctx.lineTo(x - r * 0.4, y); ctx.lineTo(x - r * 1.8, y + r); ctx.fill();
    }
    for (const h of humo) { ctx.fillStyle = `rgba(255,${180 - h.t * 200},60,${0.8 - h.t * 1.6})`; ctx.beginPath(); ctx.arc(X(h.x), Y(h.y), u * (0.01 + h.t * 0.03), 0, 7); ctx.fill(); }
    // personaje: robotito con mochila
    if (estado !== "fin" || Math.floor(t / 100) % 2) {
      const x = X(0.25), y = Y(pj.y), r = u * 0.032;
      ctx.save(); ctx.translate(x, y); ctx.rotate(pj.vy * 0.15);
      ctx.fillStyle = "#8a8f9e"; Util.redondeado(ctx, -r * 1.5, -r * 0.6, r * 0.7, r * 1.4, 4); ctx.fill();
      ctx.fillStyle = "#3d8bff"; Util.redondeado(ctx, -r * 0.9, -r * 0.8, r * 1.8, r * 1.6, r * 0.5); ctx.fill();
      ctx.fillStyle = "#7ab0ff"; Util.redondeado(ctx, -r * 0.8, -r * 1.9, r * 1.6, r * 1.2, r * 0.5); ctx.fill();
      ctx.fillStyle = "#1a2a3a"; Util.redondeado(ctx, -r * 0.4, -r * 1.7, r * 1.1, r * 0.7, r * 0.3); ctx.fill();
      ctx.fillStyle = "#6af0ff"; ctx.fillRect(-r * 0.2, -r * 1.55, r * 0.2, r * 0.35); ctx.fillRect(r * 0.25, -r * 1.55, r * 0.2, r * 0.35);
      const pie = estado === "juega" && pj.y >= 0.88 ? Math.sin(t / 60) * r * 0.4 : 0;
      ctx.fillStyle = "#1a5ac8"; ctx.fillRect(-r * 0.6 + pie, r * 0.8, r * 0.45, r * 0.6); ctx.fillRect(r * 0.15 - pie, r * 0.8, r * 0.45, r * 0.6);
      ctx.restore();
    }
    ctx.fillStyle = "#fff"; ctx.font = "800 24px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(Math.floor(dist) + " m", 12, H * 0.07 + 4);
    ctx.fillStyle = "#ffc531"; ctx.textAlign = "right"; ctx.fillText("🪙 " + monTot, W - 12, H * 0.07 + 4);
  }

  App.registrar({
    id: "jetpack",
    nombre: { es: "Mochila cohete", en: "Jetpack Run", pt: "Mochila foguete" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      const on = (e) => { apretado = true; try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }, off = () => (apretado = false);
      L.cv.addEventListener("pointerdown", on); L.cv.addEventListener("pointerup", off); L.cv.addEventListener("pointercancel", off);
      tec = (e) => { if (e.code === "Space") { e.preventDefault(); apretado = e.type === "keydown"; } };
      window.addEventListener("keydown", tec); window.addEventListener("keyup", tec);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("keydown", tec); window.removeEventListener("keyup", tec); },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r + "m" : ""; },
  });
})();
