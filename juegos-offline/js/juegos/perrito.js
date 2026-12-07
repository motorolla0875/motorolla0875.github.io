// ── SALVAR AL PERRITO ──
// Dibujá una línea con el dedo para proteger al perrito de las abejas. Aguantá 8 segundos.
// La línea cae con la gravedad si no está apoyada. Tenés tinta limitada.

(() => {
  const TIEMPO = 8;
  let A, L, raf, tAnt, nivel, perro, colmena, abejas, linea, dibujando, estado, reloj, tinta, piso, rocas, cuerpo;

  const NIV = [
    { perro: [0.5, 0.78], colmena: [0.2, 0.15], rocas: [] },
    { perro: [0.5, 0.78], colmena: [0.8, 0.12], rocas: [[0.15, 0.62, 0.35, 0.66]] },
    { perro: [0.3, 0.78], colmena: [0.5, 0.12], rocas: [[0.6, 0.55, 0.9, 0.59]] },
    { perro: [0.7, 0.55], colmena: [0.25, 0.12], rocas: [[0.5, 0.6, 0.9, 0.64]] },
    { perro: [0.5, 0.78], colmena: [0.5, 0.1], rocas: [[0.1, 0.45, 0.3, 0.49], [0.7, 0.45, 0.9, 0.49]] },
    { perro: [0.25, 0.5], colmena: [0.8, 0.15], rocas: [[0.08, 0.55, 0.42, 0.59]] },
  ];

  function armar(n) {
    nivel = n;
    const d = NIV[(n - 1) % NIV.length], esp = Math.floor((n - 1) / NIV.length) % 2 === 1;
    const fx = (x) => (esp ? 1 - x : x);
    perro = { x: fx(d.perro[0]), y: d.perro[1] * 1.6, r: 0.06 };
    colmena = { x: fx(d.colmena[0]), y: d.colmena[1] * 1.6 };
    rocas = d.rocas.map((r) => (esp ? [1 - r[2], r[1] * 1.6, 1 - r[0], r[3] * 1.6] : [r[0], r[1] * 1.6, r[2], r[3] * 1.6]));
    piso = 0.84 * 1.6;
    abejas = []; linea = []; cuerpo = null; dibujando = false; estado = "dibuja"; reloj = TIEMPO; tinta = 1;
    A.sub(A.t("nivel") + " " + nivel);
  }

  // la línea se vuelve un cuerpo rígido que cae y rota un poco
  function crearCuerpo() {
    if (linea.length < 2) return null;
    let cx = 0, cy = 0; for (const p of linea) { cx += p[0]; cy += p[1]; } cx /= linea.length; cy /= linea.length;
    return { pts: linea.map(([x, y]) => [x - cx, y - cy]), x: cx, y: cy, vx: 0, vy: 0, a: 0, w: 0, quieto: 0 };
  }
  function puntosCuerpo() { const c = Math.cos(cuerpo.a), s = Math.sin(cuerpo.a); return cuerpo.pts.map(([x, y]) => [cuerpo.x + x * c - y * s, cuerpo.y + x * s + y * c]); }

  function apoyos(pts) {
    // puntos que tocan el piso, rocas o el perro
    const toc = [];
    for (const p of pts) {
      if (p[1] >= piso) toc.push([p, piso]);
      for (const r of rocas) if (p[0] >= r[0] && p[0] <= r[2] && p[1] >= r[1] && p[1] <= r[3] + 0.02) toc.push([p, r[1]]);
      if (Math.hypot(p[0] - perro.x, p[1] - perro.y) < perro.r) toc.push([p, null]);
    }
    return toc;
  }

  function fisicaCuerpo(dt) {
    if (!cuerpo || cuerpo.quieto > 0.5) return;
    cuerpo.vy += 2.2 * dt;
    cuerpo.y += cuerpo.vy * dt; cuerpo.a += cuerpo.w * dt;
    const pts = puntosCuerpo(), t = apoyos(pts);
    if (t.length) {
      let sube = 0, mx = 0;
      for (const [p, y] of t) { if (y != null) sube = Math.max(sube, p[1] - y); mx += p[0] - cuerpo.x; }
      cuerpo.y -= sube; cuerpo.vy = 0;
      mx /= t.length;
      cuerpo.w += -mx * 40 * dt; cuerpo.w *= 0.85;
      if (Math.abs(cuerpo.w) < 0.05) cuerpo.quieto += dt;
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "aguanta" && dt > 0) {
      reloj -= dt;
      fisicaCuerpo(dt);
      if (abejas.length < 14 && Math.random() < dt * 9) abejas.push({ x: colmena.x, y: colmena.y + 0.03, vx: (Math.random() - 0.5) * 0.3, vy: 0.2 });
      const pts = cuerpo ? puntosCuerpo() : [];
      for (const b of abejas) {
        const dx = perro.x - b.x, dy = perro.y - b.y, d = Math.hypot(dx, dy) || 1;
        b.vx += (dx / d) * 1.4 * dt + (Math.random() - 0.5) * 0.9 * dt;
        b.vy += (dy / d) * 1.4 * dt + (Math.random() - 0.5) * 0.9 * dt;
        const v = Math.hypot(b.vx, b.vy), mx = 0.42; if (v > mx) { b.vx *= mx / v; b.vy *= mx / v; }
        b.x += b.vx * dt; b.y += b.vy * dt;
        // rebota en la línea
        for (let i = 0; i < pts.length - 1; i++) {
          const [x1, y1] = pts[i], [x2, y2] = pts[i + 1], ex = x2 - x1, ey = y2 - y1, l2 = ex * ex + ey * ey || 1e-6;
          let k = ((b.x - x1) * ex + (b.y - y1) * ey) / l2; k = Math.max(0, Math.min(1, k));
          const px = x1 + ex * k, py = y1 + ey * k, ddx = b.x - px, ddy = b.y - py, dd = Math.hypot(ddx, ddy);
          if (dd < 0.018 && dd > 0) { const nx = ddx / dd, ny = ddy / dd; b.x = px + nx * 0.018; b.y = py + ny * 0.018; const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= 1.8 * vn * nx; b.vy -= 1.8 * vn * ny; } }
        }
        for (const r of rocas) if (b.x > r[0] && b.x < r[2] && b.y > r[1] - 0.012 && b.y < r[3] + 0.012) { b.vy = b.y < (r[1] + r[3]) / 2 ? -Math.abs(b.vy) : Math.abs(b.vy); }
        if (b.y > piso - 0.01) { b.y = piso - 0.01; b.vy = -Math.abs(b.vy); }
        b.x = Math.max(0.01, Math.min(0.99, b.x)); b.y = Math.max(0.01, b.y);
        if (Math.hypot(b.x - perro.x, b.y - perro.y) < perro.r + 0.01) return perder(), (raf = requestAnimationFrame(bucle));
      }
      if (cuerpo) for (const p of puntosCuerpo()) if (Math.hypot(p[0] - perro.x, p[1] - perro.y) < perro.r * 0.6 && cuerpo.vy > 0.6) { /* golpe leve, no pasa nada */ }
      if (reloj <= 0) ganar();
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function ganar() { estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1); A.ventana({ titulo: A.t("ganaste"), texto: "🐶❤️", estrellas: tinta > 0.5 ? 3 : tinta > 0.2 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }
  function perder() { estado = "fin"; A.sonido("pierde"); A.ventana({ titulo: A.t("perdiste"), texto: "🐝😵", botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }); }

  function medidas() { const s = Math.min(L.w, L.h * 0.62); return { s, x0: (L.w - s) / 2, y0: (L.h - s * 1.6) / 2 + 10, h: s * 1.6 }; }

  function dibujar(t) {
    const { ctx } = L, M = medidas(), X = (x) => M.x0 + x * M.s, Y = (y) => M.y0 + y * M.s;
    ctx.clearRect(0, 0, L.w, L.h);
    const g = ctx.createLinearGradient(0, M.y0, 0, M.y0 + M.h); g.addColorStop(0, "#bfe8ff"); g.addColorStop(1, "#eaf8ff");
    ctx.fillStyle = g; Util.redondeado(ctx, M.x0, M.y0, M.s, M.h, 18); ctx.fill();
    ctx.fillStyle = "#7ad06a"; ctx.fillRect(M.x0, Y(piso), M.s, M.y0 + M.h - Y(piso)); ctx.fillStyle = "#5ab84a"; ctx.fillRect(M.x0, Y(piso), M.s, 6);
    for (const r of rocas) { ctx.fillStyle = "#8a8f9e"; Util.redondeado(ctx, X(r[0]), Y(r[1]), (r[2] - r[0]) * M.s, (r[3] - r[1]) * M.s, 8); ctx.fill(); ctx.fillStyle = "#b8bcc8"; Util.redondeado(ctx, X(r[0]) + 3, Y(r[1]) + 2, (r[2] - r[0]) * M.s - 6, 5, 3); ctx.fill(); }
    // colmena
    const cx = X(colmena.x), cy = Y(colmena.y), cr = M.s * 0.07;
    ctx.strokeStyle = "#6b3e14"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(cx, cy - cr * 1.6); ctx.lineTo(cx, cy - cr); ctx.stroke();
    for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? "#e0a020" : "#ffc531"; ctx.beginPath(); ctx.ellipse(cx, cy - cr * 0.6 + i * cr * 0.45, cr * (0.7 + Math.sin(((i + 0.5) / 4) * Math.PI) * 0.4), cr * 0.3, 0, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#3a2410"; ctx.beginPath(); ctx.arc(cx, cy + cr * 0.4, cr * 0.22, 0, 7); ctx.fill();
    // perrito (shiba)
    const px = X(perro.x), py = Y(perro.y), pr = perro.r * M.s;
    const triste = estado === "fin" && abejas.length && reloj > 0;
    ctx.fillStyle = "#e8a050"; ctx.beginPath(); ctx.arc(px, py, pr, 0, 7); ctx.fill();
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(px + s * pr * 0.85, py - pr * 0.3); ctx.lineTo(px + s * pr * 0.7, py - pr * 1.25); ctx.lineTo(px + s * pr * 0.2, py - pr * 0.85); ctx.fill(); }
    ctx.fillStyle = "#fff4e0"; ctx.beginPath(); ctx.ellipse(px, py + pr * 0.35, pr * 0.62, pr * 0.5, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#1a1030";
    if (triste) { ctx.font = `${pr}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("😵", px, py); }
    else { ctx.beginPath(); ctx.arc(px - pr * 0.35, py - pr * 0.1, pr * 0.1, 0, 7); ctx.arc(px + pr * 0.35, py - pr * 0.1, pr * 0.1, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(px, py + pr * 0.18, pr * 0.14, pr * 0.1, 0, 0, 7); ctx.fill(); }
    // línea
    const pts = cuerpo ? puntosCuerpo() : linea;
    if (pts.length > 1) {
      ctx.strokeStyle = "#2a1a5a"; ctx.lineWidth = Math.max(5, M.s * 0.018); ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); pts.forEach((p, i) => (i ? ctx.lineTo(X(p[0]), Y(p[1])) : ctx.moveTo(X(p[0]), Y(p[1])))); ctx.stroke();
    }
    // abejas
    for (const b of abejas) {
      const bx = X(b.x), by = Y(b.y), r = M.s * 0.014;
      ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.ellipse(bx, by, r * 1.3, r, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.fillRect(bx - r * 0.2, by - r, r * 0.4, r * 2);
      ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.ellipse(bx, by - r * 1.1 - Math.abs(Math.sin(t / 30)) * 2, r * 0.8, r * 0.5, 0, 0, 7); ctx.fill();
    }
    // tinta y reloj
    const bw = Math.min(200, M.s - 40), bx = (L.w - bw) / 2;
    ctx.fillStyle = "rgba(20,5,50,.25)"; Util.redondeado(ctx, bx, M.y0 + 12, bw, 12, 6); ctx.fill();
    ctx.fillStyle = "#2a1a5a"; Util.redondeado(ctx, bx, M.y0 + 12, Math.max(12, bw * tinta), 12, 6); ctx.fill();
    ctx.fillStyle = "#2a1a5a"; ctx.font = "800 26px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (estado === "aguanta") ctx.fillText(Math.ceil(Math.max(0, reloj)), L.w / 2, M.y0 + 50);
    if (estado === "dibuja") { ctx.font = "700 16px Fredoka, sans-serif"; ctx.fillText(({ es: "Dibujá para proteger al perrito", en: "Draw to protect the dog", pt: "Desenhe para proteger o cachorro" })[A.idioma], L.w / 2, M.y0 + 46); }
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(), M = medidas(); return [(e.clientX - r.left - M.x0) / M.s, (e.clientY - r.top - M.y0) / M.s]; }
  function abajo(e) { if (estado !== "dibuja") return; dibujando = true; linea = [pos(e)]; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) {
    if (!dibujando) return;
    const p = pos(e), u = linea[linea.length - 1], M = medidas();
    const d = Math.hypot(p[0] - u[0], p[1] - u[1]);
    if (d < 0.01) return;
    if (tinta - d * 0.45 <= 0) return arriba();
    // no se puede dibujar encima del perrito
    if (Math.hypot(p[0] - perro.x, p[1] - perro.y) < perro.r * 1.3) return;
    tinta -= d * 0.45; linea.push(p);
  }
  function arriba() {
    if (!dibujando) return;
    dibujando = false;
    if (linea.length < 3) { linea = []; return; }
    cuerpo = crearCuerpo(); estado = "aguanta"; reloj = TIEMPO; A.sonido("ok");
  }

  App.registrar({
    id: "perrito",
    nombre: { es: "Salvar al perrito", en: "Save the Puppy", pt: "Salve o cachorrinho" },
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
    insignia: (api) => api.leer("nivel", 1),
  });
})();
