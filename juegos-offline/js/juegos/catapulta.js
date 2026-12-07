// ── CATAPULTA (estilo Angry Birds) ──
// Tirá para atrás desde la gomera y soltá para lanzar el pájaro. Derribá las construcciones y eliminá a todos los bichos verdes.
// La madera aguanta poco, la piedra mucho y el vidrio se rompe enseguida.

(() => {
  const MAT = { madera: { hp: 3, col: "#c27a3a", borde: "#7a4a1e", dens: 1 }, piedra: { hp: 9, col: "#8a8f9e", borde: "#4b4f5c", dens: 2.2 }, vidrio: { hp: 1.2, col: "rgba(160,220,255,.75)", borde: "#5ab0e0", dens: 0.7 } };
  let ANCHO = 24; const GOMERA = { x: 3.2, y: 2.4 };
  let A, L, raf, tAnt, nivel, cuerpos, pajaro, quedan, estado, apunta, espera, puntos, chispas, textos;

  function caja(x, y, w, h, mat) { return { x, y, w, h, vx: 0, vy: 0, mat, hp: MAT[mat].hp * w * h, masa: w * h * MAT[mat].dens, tipo: "caja" }; }
  function bicho(x, y) { return { x, y, w: 0.9, h: 0.9, vx: 0, vy: 0, mat: "bicho", hp: 1.4, masa: 0.8, tipo: "bicho" }; }

  function armar(n) {
    nivel = n; cuerpos = []; chispas = []; textos = [];
    const rnd = Util.semilla(n * 173 + 9), mats = ["madera", "madera", "vidrio", "piedra"];
    const estructuras = Math.min(1 + Math.floor((n + 1) / 3), 3);
    let x = 12;
    for (let e = 0; e < estructuras; e++) {
      const m = mats[Math.floor(rnd() * Math.min(mats.length, 2 + n))], alto = 1 + Math.floor(rnd() * Math.min(3, 1 + n / 2));
      let y = 0;
      for (let p = 0; p < alto; p++) {
        cuerpos.push(caja(x, y + 1, 0.45, 2, m), caja(x + 3, y + 1, 0.45, 2, m));
        if (p === 0 || rnd() < 0.6) cuerpos.push(bicho(x + 1.5, y + 0.45));
        cuerpos.push(caja(x + 1.5, y + 2.25, 3.5, 0.45, m === "vidrio" ? "madera" : m));
        y += 2.5;
      }
      cuerpos.push(bicho(x + 1.5, y + 0.45));
      if (rnd() < 0.5) cuerpos.push(caja(x + 1.5, y + 1.4, 0.9, 0.9, "piedra"));
      x += 4 + rnd() * 1.5;
    }
    // las coordenadas son el centro de cada cuerpo
    for (const c of cuerpos) if (c.tipo === "caja" && c.h === 2) c.y = c.y; // pilares ya centrados
    ANCHO = Math.max(16, Math.max(...cuerpos.map((c) => c.x + c.w / 2)) + 1.5);
    quedan = 3 + (estructuras > 2 ? 1 : 0); puntos = 0; estado = "apunta"; espera = 0;
    nuevoPajaro();
    sub();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + "🐦".repeat(Math.max(0, quedan))); }
  function nuevoPajaro() { pajaro = quedan > 0 ? { x: GOMERA.x, y: GOMERA.y, vx: 0, vy: 0, r: 0.42, vuela: false, vida: 0 } : null; }

  // ── física simple de cajas sin rotación ──
  function paso(dt) {
    for (const c of cuerpos) { c.vy -= 18 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.vx *= 0.999; }
    if (pajaro && pajaro.vuela) { pajaro.vy -= 18 * dt; pajaro.x += pajaro.vx * dt; pajaro.y += pajaro.vy * dt; pajaro.vida += dt; }
    for (let it = 0; it < 4; it++) {
      for (const c of cuerpos) {
        // piso
        if (c.y - c.h / 2 < 0) { c.y = c.h / 2; if (c.vy < -6) dañar(c, -c.vy * 0.15 * c.masa); c.vy = 0; c.vx *= 0.85; }
      }
      for (let i = 0; i < cuerpos.length; i++) for (let j = i + 1; j < cuerpos.length; j++) choque(cuerpos[i], cuerpos[j]);
      if (pajaro && pajaro.vuela) for (const c of cuerpos) chocaPajaro(c);
    }
    if (pajaro && pajaro.vuela && pajaro.y - pajaro.r < 0) { pajaro.y = pajaro.r; pajaro.vy *= -0.3; pajaro.vx *= 0.7; }
    cuerpos = cuerpos.filter((c) => { if (c.hp <= 0 || c.x < -5 || c.x > ANCHO + 8) { morir(c); return false; } return true; });
  }
  function choque(a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, ox = (a.w + b.w) / 2 - Math.abs(dx), oy = (a.h + b.h) / 2 - Math.abs(dy);
    if (ox <= 0 || oy <= 0) return;
    const ma = a.masa, mb = b.masa, tot = ma + mb;
    if (ox < oy) {
      const s = Math.sign(dx) || 1, k = ox * 0.8; a.x -= s * k * (mb / tot); b.x += s * k * (ma / tot);
      const rv = (b.vx - a.vx) * s; if (rv < 0) { const j = -rv * 1.1 / (1 / ma + 1 / mb); a.vx -= (s * j) / ma; b.vx += (s * j) / mb; if (j > 3) { dañar(a, j * 0.25); dañar(b, j * 0.25); } }
      const fr = (b.vy - a.vy) * 0.1; a.vy += fr * (mb / tot); b.vy -= fr * (ma / tot);
    } else {
      const s = Math.sign(dy) || 1, k = oy * 0.8; a.y -= s * k * (mb / tot); b.y += s * k * (ma / tot);
      const rv = (b.vy - a.vy) * s; if (rv < 0) { const j = -rv * 1.05 / (1 / ma + 1 / mb); a.vy -= (s * j) / ma; b.vy += (s * j) / mb; if (j > 4) { dañar(a, j * 0.2); dañar(b, j * 0.2); } }
      const fr = (b.vx - a.vx) * 0.25; a.vx += fr * (mb / tot); b.vx -= fr * (ma / tot);
    }
  }
  function chocaPajaro(c) {
    const p = pajaro, cx = Math.max(c.x - c.w / 2, Math.min(p.x, c.x + c.w / 2)), cy = Math.max(c.y - c.h / 2, Math.min(p.y, c.y + c.h / 2));
    const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx, dy);
    if (d >= p.r) return;
    const nx = d ? dx / d : -1, ny = d ? dy / d : 0, mp = 1.6;
    p.x = cx + nx * p.r; p.y = cy + ny * p.r;
    const rv = (p.vx - c.vx) * nx + (p.vy - c.vy) * ny;
    if (rv < 0) {
      const j = -rv * 1.3 / (1 / mp + 1 / c.masa);
      p.vx += (j * nx) / mp; p.vy += (j * ny) / mp; c.vx -= (j * nx) / c.masa; c.vy -= (j * ny) / c.masa;
      dañar(c, j * 0.35);
      if (j > 2) A.sonido(c.mat === "piedra" ? "metal" : c.mat === "vidrio" ? "pop" : "caer");
    }
  }
  function dañar(c, d) { if (c.mat === "piedra") d *= 0.8; c.hp -= d; }
  function morir(c) {
    for (let i = 0; i < 8; i++) chispas.push({ x: c.x, y: c.y, vx: (Math.random() - 0.5) * 8, vy: Math.random() * 6, t: performance.now(), col: c.tipo === "bicho" ? "#5ec94a" : MAT[c.mat].col });
    if (c.tipo === "bicho") { puntos += 5000; textos.push({ x: c.x, y: c.y, s: "5000", t: performance.now() }); A.sonido("pop"); }
    else puntos += 500;
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (dt > 0 && estado !== "fin") {
      const sub = 3; for (let i = 0; i < sub; i++) paso(dt / sub);
      if (estado === "vuela") {
        const quieto = cuerpos.every((c) => Math.hypot(c.vx, c.vy) < 0.4) && (!pajaro || Math.hypot(pajaro.vx, pajaro.vy) < 0.6 || pajaro.x > ANCHO + 3 || pajaro.vida > 6);
        espera += dt;
        if ((quieto && espera > 1.5) || espera > 7) {
          if (!cuerpos.some((c) => c.tipo === "bicho")) return ganar(), (raf = requestAnimationFrame(bucle));
          if (quedan <= 0) return perder(), (raf = requestAnimationFrame(bucle));
          nuevoPajaro(); estado = "apunta"; espera = 0;
        }
        if (!cuerpos.some((c) => c.tipo === "bicho") && espera > 1) return ganar(), (raf = requestAnimationFrame(bucle));
      }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }
  function ganar() { estado = "fin"; puntos += quedan * 10000; A.sonido("gana"); A.guardar("nivel", nivel + 1); A.ventana({ titulo: A.t("ganaste"), texto: A.t("puntos") + ": " + puntos, estrellas: quedan >= 2 ? 3 : quedan === 1 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }
  function perder() { estado = "fin"; A.sonido("pierde"); A.ventana({ titulo: A.t("perdiste"), texto: "🐦💨", botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }); }

  function medidas() { const s = Math.min(L.w / ANCHO, L.h / 11), piso = Math.min(L.h - Math.max(40, L.h * 0.12), Math.max(L.h * 0.62, s * 11)); return { s, X: (x) => x * s, Y: (y) => piso - y * s, piso }; }

  function dibujar(t) {
    const { ctx } = L, { s, X, Y, piso } = medidas(), W = L.w, H = L.h, ahora = performance.now();
    const g = ctx.createLinearGradient(0, 0, 0, piso); g.addColorStop(0, "#7ad0ff"); g.addColorStop(1, "#d8f4ff"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, piso);
    ctx.fillStyle = "rgba(255,255,255,.9)"; for (let i = 0; i < 3; i++) { const x = ((i * 0.37 + t / 90000) % 1.2) * W - 40, y = 60 + i * 50; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.arc(x + 22, y - 8, 22, 0, 7); ctx.arc(x + 44, y, 18, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#9be36a"; ctx.beginPath(); ctx.moveTo(0, piso); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, piso - 30 - Math.sin(x / 60) * 14); ctx.lineTo(W, piso); ctx.fill();
    ctx.fillStyle = "#6ac04a"; ctx.fillRect(0, piso, W, H - piso); ctx.fillStyle = "#5aa83a"; ctx.fillRect(0, piso, W, 5);
    // gomera
    const gx = X(GOMERA.x), gy = Y(GOMERA.y);
    ctx.strokeStyle = "#6b3e14"; ctx.lineWidth = s * 0.3; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(gx, piso); ctx.lineTo(gx, gy + s * 0.6); ctx.lineTo(gx - s * 0.5, gy - s * 0.2); ctx.moveTo(gx, gy + s * 0.6); ctx.lineTo(gx + s * 0.5, gy - s * 0.2); ctx.stroke();
    if (pajaro && !pajaro.vuela) { ctx.strokeStyle = "#3a2410"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(gx - s * 0.5, gy - s * 0.2); ctx.lineTo(X(pajaro.x), Y(pajaro.y)); ctx.lineTo(gx + s * 0.5, gy - s * 0.2); ctx.stroke(); }
    // trayectoria
    if (apunta && pajaro && !pajaro.vuela) { const v = velDe(); ctx.fillStyle = "rgba(255,255,255,.85)"; for (let k = 1; k < 18; k++) { const tt = k * 0.07, x = pajaro.x + v.vx * tt, y = pajaro.y + v.vy * tt - 9 * tt * tt; if (y < 0) break; ctx.beginPath(); ctx.arc(X(x), Y(y), Math.max(1.5, 4 - k * 0.15), 0, 7); ctx.fill(); } }
    for (const c of cuerpos) {
      const x = X(c.x - c.w / 2), y = Y(c.y + c.h / 2), w = c.w * s, h = c.h * s;
      if (c.tipo === "bicho") {
        const cx = X(c.x), cy = Y(c.y), r = c.w * s * 0.5;
        Util.bola(ctx, cx, cy, r, "#5ec94a");
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(cx - r * 0.35, cy - r * 0.15, r * 0.25, 0, 7); ctx.arc(cx + r * 0.35, cy - r * 0.15, r * 0.25, 0, 7); ctx.fill();
        ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(cx - r * 0.3, cy - r * 0.15, r * 0.12, 0, 7); ctx.arc(cx + r * 0.3, cy - r * 0.15, r * 0.12, 0, 7); ctx.fill();
        ctx.fillStyle = "#3a8a2a"; ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.35, r * 0.3, r * 0.18, 0, 0, 7); ctx.fill();
        continue;
      }
      const m = MAT[c.mat];
      ctx.fillStyle = m.col; ctx.fillRect(x, y, w, h); ctx.strokeStyle = m.borde; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
      const dañado = 1 - c.hp / (m.hp * c.w * c.h);
      if (dañado > 0.4) { ctx.strokeStyle = "rgba(0,0,0,.4)"; ctx.beginPath(); ctx.moveTo(x + w * 0.2, y); ctx.lineTo(x + w * 0.5, y + h * 0.5); ctx.lineTo(x + w * 0.3, y + h); ctx.stroke(); }
    }
    if (pajaro) {
      const px = X(pajaro.x), py = Y(pajaro.y), r = pajaro.r * s;
      Util.bola(ctx, px, py, r, "#ff3b4e");
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(px + r * 0.3, py - r * 0.2, r * 0.28, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(px + r * 0.38, py - r * 0.2, r * 0.13, 0, 7); ctx.fill();
      ctx.fillStyle = "#ffc531"; ctx.beginPath(); ctx.moveTo(px + r * 0.7, py); ctx.lineTo(px + r * 1.2, py + r * 0.15); ctx.lineTo(px + r * 0.7, py + r * 0.35); ctx.fill();
      ctx.strokeStyle = "#1a1030"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(px + r * 0.05, py - r * 0.55); ctx.lineTo(px + r * 0.55, py - r * 0.4); ctx.stroke();
    }
    // pájaros que quedan
    for (let i = 0; i < quedan - (pajaro ? 1 : 0); i++) Util.bola(ctx, X(GOMERA.x - 1.2 - i * 0.9), Y(0.35), s * 0.3, "#ff3b4e");
    chispas = chispas.filter((c) => ahora - c.t < 600);
    for (const c of chispas) { const q = (ahora - c.t) / 1000; ctx.fillStyle = c.col; ctx.fillRect(X(c.x + c.vx * q), Y(c.y + c.vy * q - 9 * q * q), 5, 5); }
    textos = textos.filter((e) => ahora - e.t < 900);
    for (const e of textos) { const q = (ahora - e.t) / 900; ctx.globalAlpha = 1 - q; ctx.fillStyle = "#3a8a2a"; ctx.font = "800 18px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText(e.s, X(e.x), Y(e.y) - q * 30); ctx.globalAlpha = 1; }
    ctx.fillStyle = "#1a3a6a"; ctx.font = "800 20px Fredoka, sans-serif"; ctx.textAlign = "right"; ctx.textBaseline = "top"; ctx.fillText(puntos, W - 12, 10);
    if (estado === "apunta" && !apunta && nivel === 1 && quedan === 3) { ctx.textAlign = "center"; ctx.fillStyle = "#1a3a6a"; ctx.font = "700 16px Fredoka, sans-serif"; ctx.fillText(({ es: "Tirá el pájaro hacia atrás y soltá", en: "Pull the bird back and release", pt: "Puxe o pássaro para trás e solte" })[A.idioma], W / 2, 40); }
  }

  function velDe() { const dx = GOMERA.x - pajaro.x, dy = GOMERA.y - pajaro.y; return { vx: dx * 8.5, vy: dy * 8.5 }; }
  function aMundo(e) { const r = L.cv.getBoundingClientRect(), { s, piso } = medidas(); return [(e.clientX - r.left) / s, (piso - (e.clientY - r.top)) / s]; }
  function abajo(e) { if (estado !== "apunta" || !pajaro) return; apunta = true; L.cv.setPointerCapture(e.pointerId); mueve(e); }
  function mueve(e) {
    if (!apunta || !pajaro) return;
    let [x, y] = aMundo(e); let dx = x - GOMERA.x, dy = y - GOMERA.y; const d = Math.hypot(dx, dy), max = 2.2;
    if (d > max) { dx *= max / d; dy *= max / d; }
    pajaro.x = GOMERA.x + dx; pajaro.y = Math.max(pajaro.r, GOMERA.y + dy);
  }
  function arriba() {
    if (!apunta || !pajaro) return;
    apunta = false;
    if (Math.hypot(pajaro.x - GOMERA.x, pajaro.y - GOMERA.y) < 0.4) { pajaro.x = GOMERA.x; pajaro.y = GOMERA.y; return; }
    const v = velDe(); pajaro.vx = v.vx; pajaro.vy = v.vy; pajaro.vuela = true;
    quedan--; sub(); estado = "vuela"; espera = 0; A.sonido("aire");
  }

  App.registrar({
    id: "catapulta",
    nombre: { es: "Catapulta", en: "Slingshot", pt: "Estilingue" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      armar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { return api.leer("nivel", 1); },
  });
})();
