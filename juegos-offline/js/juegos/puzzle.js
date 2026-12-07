// ── ROMPECABEZAS ──
// Arrastrá cada pieza a su lugar en el tablero. Cuando está cerca, se acomoda sola.

(() => {
  let A, L, raf, nivel, img, piezas, cols, filas, arrastra, fin, verGuia;

  // dibuja un paisaje distinto en cada nivel
  function pintar(n, w, h) {
    const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
    const c = cv.getContext("2d"), rnd = Util.semilla(n * 313 + 7);
    const hora = n % 3; // 0 día, 1 atardecer, 2 noche
    const cielo = c.createLinearGradient(0, 0, 0, h * 0.6);
    const cc = [["#4ec0ff", "#c8f0ff"], ["#ff7a59", "#ffd28a"], ["#1a1446", "#5a3a9a"]][hora];
    cielo.addColorStop(0, cc[0]); cielo.addColorStop(1, cc[1]); c.fillStyle = cielo; c.fillRect(0, 0, w, h);
    if (hora === 2) { c.fillStyle = "#fff"; for (let i = 0; i < 60; i++) { c.globalAlpha = 0.4 + rnd() * 0.6; c.fillRect(rnd() * w, rnd() * h * 0.5, 2, 2); } c.globalAlpha = 1; }
    c.fillStyle = hora === 2 ? "#fff6d0" : hora === 1 ? "#ffde59" : "#ffe066";
    const sx = w * (0.2 + rnd() * 0.6), sy = h * (0.12 + rnd() * 0.15);
    c.beginPath(); c.arc(sx, sy, w * 0.08, 0, 7); c.fill();
    // nubes
    c.fillStyle = hora === 2 ? "rgba(255,255,255,.15)" : "rgba(255,255,255,.9)";
    for (let i = 0; i < 4; i++) { const x = rnd() * w, y = h * (0.08 + rnd() * 0.25), r = w * (0.04 + rnd() * 0.03); c.beginPath(); c.arc(x, y, r, 0, 7); c.arc(x + r, y - r * 0.5, r * 1.2, 0, 7); c.arc(x + r * 2.2, y, r, 0, 7); c.fill(); }
    // montañas
    const mont = [["#7a8ac8", "#5a6aa8", "#3a3a6a"], ["#a86a8a", "#8a4a6a", "#4a2a4a"], ["#3a3a7a", "#2a2a5a", "#1a1a3a"]][hora];
    for (let k = 0; k < 2; k++) {
      c.fillStyle = mont[k]; c.beginPath(); c.moveTo(0, h);
      let x = 0; while (x <= w) { c.lineTo(x, h * (0.42 + k * 0.08) - rnd() * h * 0.16); x += w * (0.12 + rnd() * 0.1); }
      c.lineTo(w, h); c.fill();
    }
    // pasto y lago
    const pasto = [["#5ec94a", "#3ca83a"], ["#8aa83a", "#5a7a2a"], ["#2a5a3a", "#1a3a2a"]][hora];
    const gp = c.createLinearGradient(0, h * 0.6, 0, h); gp.addColorStop(0, pasto[0]); gp.addColorStop(1, pasto[1]);
    c.fillStyle = gp; c.beginPath(); c.moveTo(0, h * 0.62); c.quadraticCurveTo(w * 0.5, h * 0.55, w, h * 0.64); c.lineTo(w, h); c.lineTo(0, h); c.fill();
    if (rnd() < 0.6) { c.fillStyle = hora === 2 ? "#2a3a7a" : "#5ab8f0"; c.beginPath(); c.ellipse(w * (0.25 + rnd() * 0.5), h * 0.8, w * 0.22, h * 0.07, 0, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.4)"; c.fillRect(w * 0.4, h * 0.79, w * 0.1, 2); }
    // casita
    const hx = w * (0.1 + rnd() * 0.6), hy = h * 0.66, hw = w * 0.18;
    c.fillStyle = ["#ff4d5e", "#ffc531", "#3d8bff", "#f4ecdc"][Math.floor(rnd() * 4)]; c.fillRect(hx, hy, hw, hw * 0.7);
    c.fillStyle = "#8a3a2a"; c.beginPath(); c.moveTo(hx - hw * 0.1, hy); c.lineTo(hx + hw / 2, hy - hw * 0.5); c.lineTo(hx + hw * 1.1, hy); c.fill();
    c.fillStyle = "#6b3e14"; c.fillRect(hx + hw * 0.4, hy + hw * 0.3, hw * 0.22, hw * 0.4);
    c.fillStyle = hora === 2 ? "#ffe066" : "#bfe8ff"; c.fillRect(hx + hw * 0.1, hy + hw * 0.15, hw * 0.2, hw * 0.18); c.fillRect(hx + hw * 0.7, hy + hw * 0.15, hw * 0.2, hw * 0.18);
    // árboles y flores
    for (let i = 0; i < 5; i++) {
      const x = rnd() * w, y = h * (0.68 + rnd() * 0.25), s = w * (0.04 + rnd() * 0.04);
      c.fillStyle = "#6b3e14"; c.fillRect(x - s * 0.15, y - s, s * 0.3, s);
      c.fillStyle = hora === 2 ? "#1f5a2a" : ["#2f9e44", "#3ccf4e", "#1d7a30"][i % 3]; c.beginPath(); c.arc(x, y - s * 1.3, s * 0.8, 0, 7); c.fill();
    }
    for (let i = 0; i < 25; i++) { c.fillStyle = ["#ff6fc1", "#fff", "#ffd43b", "#ff4d5e", "#a45bff"][i % 5]; c.beginPath(); c.arc(rnd() * w, h * (0.75 + rnd() * 0.24), w * 0.008, 0, 7); c.fill(); }
    return cv;
  }

  function armar(n) {
    nivel = n;
    cols = Math.min(3 + Math.floor((n - 1) / 2), 6); filas = Math.min(cols + 1, 8);
    img = pintar(n, 600, Math.round((600 * filas) / cols));
    const rnd = Util.semilla(n * 51 + 3);
    // lengüetas: h[f][c] borde derecho de la pieza (f,c), v[f][c] borde de abajo
    const h = Array.from({ length: filas }, () => Array.from({ length: cols }, () => (rnd() < 0.5 ? 1 : -1)));
    const v = Array.from({ length: filas }, () => Array.from({ length: cols }, () => (rnd() < 0.5 ? 1 : -1)));
    piezas = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) {
      piezas.push({ f, c, bordes: [f === 0 ? 0 : -v[f - 1][c], c === cols - 1 ? 0 : h[f][c], f === filas - 1 ? 0 : v[f][c], c === 0 ? 0 : -h[f][c - 1]], x: 0, y: 0, puesta: false });
    }
    Util.mezclar(piezas);
    fin = false; arrastra = null; verGuia = true;
    acomodarBandeja();
    A.sub(A.t("nivel") + " " + nivel + "  ·  " + cols * filas);
    A.acciones([{ texto: ({ es: "VER IMAGEN", en: "SHOW PICTURE", pt: "VER IMAGEM" })[A.idioma], clase: "azul", accion: () => { verGuia = !verGuia; } }]);
  }

  function medidas() {
    const bandejaH = Math.max(110, L.h * 0.26);
    const pw = Math.floor(Math.min((L.w - 30) / cols, (L.h - bandejaH - 30) / filas));
    return { pw, ph: pw, x0: Math.floor((L.w - pw * cols) / 2), y0: 12, by: 12 + pw * filas + 18, bh: bandejaH };
  }
  function acomodarBandeja() {
    const M = medidas(), sueltas = piezas.filter((p) => !p.puesta);
    const esc = 0.62, por = Math.max(1, Math.floor((L.w - 10) / (M.pw * esc + 4)));
    sueltas.forEach((p, i) => { p.esc = esc; p.x = 8 + (i % por) * (M.pw * esc + 4) + (Math.random() - 0.5) * 6; p.y = M.by + Math.floor(i / por) * (M.ph * esc * 0.75) + (Math.random() - 0.5) * 6; });
  }

  function camino(ctx, x, y, s, b) {
    const t = s * 0.2;
    const lado = (x1, y1, dx, dy, tipo) => {
      // borde de (x1,y1) en dirección (dx,dy) de largo s, lengüeta hacia afuera = tipo
      const nx = dy, ny = -dx; // normal hacia afuera
      if (!tipo) { ctx.lineTo(x1 + dx * s, y1 + dy * s); return; }
      const p = (a, o) => [x1 + dx * s * a + nx * t * o * tipo, y1 + dy * s * a + ny * t * o * tipo];
      ctx.lineTo(...p(0.36, 0));
      ctx.bezierCurveTo(...p(0.4, 0.6), ...p(0.28, 1.25), ...p(0.5, 1.25));
      ctx.bezierCurveTo(...p(0.72, 1.25), ...p(0.6, 0.6), ...p(0.64, 0));
      ctx.lineTo(x1 + dx * s, y1 + dy * s);
    };
    ctx.beginPath(); ctx.moveTo(x, y);
    lado(x, y, 1, 0, b[0]); lado(x + s, y, 0, 1, b[1]); lado(x + s, y + s, -1, 0, b[2]); lado(x, y + s, 0, -1, b[3]);
    ctx.closePath();
  }

  function dibujarPieza(ctx, p, M, x, y, esc) {
    const s = M.pw * esc;
    ctx.save();
    camino(ctx, x, y, s, p.bordes);
    ctx.fillStyle = "rgba(0,0,0,.001)"; ctx.fill();
    ctx.save(); ctx.clip();
    const iw = img.width / cols, ih = img.height / filas;
    ctx.drawImage(img, p.c * iw - iw * 0.3, p.f * ih - ih * 0.3, iw * 1.6, ih * 1.6, x - s * 0.3, y - s * 0.3, s * 1.6, s * 1.6);
    ctx.restore();
    ctx.lineWidth = p.puesta ? 0.6 : 1.5; ctx.strokeStyle = p.puesta ? "rgba(0,0,0,.15)" : "rgba(255,255,255,.85)"; ctx.stroke();
    ctx.restore();
  }

  function dibujar() {
    if (!L) return;
    const { ctx } = L, M = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "rgba(20,5,50,.4)"; Util.redondeado(ctx, M.x0 - 6, M.y0 - 6, M.pw * cols + 12, M.ph * filas + 12, 12); ctx.fill();
    if (verGuia) { ctx.globalAlpha = 0.22; ctx.drawImage(img, M.x0, M.y0, M.pw * cols, M.ph * filas); ctx.globalAlpha = 1; }
    ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 1;
    for (let f = 0; f <= filas; f++) { ctx.beginPath(); ctx.moveTo(M.x0, M.y0 + f * M.ph); ctx.lineTo(M.x0 + cols * M.pw, M.y0 + f * M.ph); ctx.stroke(); }
    for (let c = 0; c <= cols; c++) { ctx.beginPath(); ctx.moveTo(M.x0 + c * M.pw, M.y0); ctx.lineTo(M.x0 + c * M.pw, M.y0 + filas * M.ph); ctx.stroke(); }
    for (const p of piezas) if (p.puesta) dibujarPieza(ctx, p, M, M.x0 + p.c * M.pw, M.y0 + p.f * M.ph, 1);
    for (const p of piezas) if (!p.puesta && p !== arrastra) dibujarPieza(ctx, p, M, p.x, p.y, p.esc);
    if (arrastra) { ctx.shadowColor = "rgba(0,0,0,.4)"; ctx.shadowBlur = 12; dibujarPieza(ctx, arrastra, M, arrastra.x, arrastra.y, 1); ctx.shadowBlur = 0; }
    raf = requestAnimationFrame(dibujar);
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) {
    if (fin) return;
    const [x, y] = pos(e), M = medidas();
    for (let i = piezas.length - 1; i >= 0; i--) {
      const p = piezas[i]; if (p.puesta) continue;
      const s = M.pw * p.esc;
      if (x > p.x - s * 0.15 && x < p.x + s * 1.15 && y > p.y - s * 0.15 && y < p.y + s * 1.15) {
        arrastra = p; piezas.splice(i, 1); piezas.push(p);
        const k = 1 / p.esc;
        p.ox = (x - p.x) * k; p.oy = (y - p.y) * k; p.esc = 1; p.x = x - p.ox; p.y = y - p.oy - 30;
        A.sonido("toque"); L.cv.setPointerCapture(e.pointerId);
        return;
      }
    }
  }
  function mueve(e) { if (!arrastra) return; const [x, y] = pos(e); arrastra.x = x - arrastra.ox; arrastra.y = y - arrastra.oy - 30; }
  function arriba() {
    if (!arrastra) return;
    const p = arrastra, M = medidas(); arrastra = null;
    const tx = M.x0 + p.c * M.pw, ty = M.y0 + p.f * M.ph;
    if (Math.hypot(p.x - tx, p.y - ty) < M.pw * 0.35) {
      p.puesta = true; A.sonido("pop");
      if (piezas.every((q) => q.puesta)) { fin = true; A.sonido("gana"); A.guardar("nivel", nivel + 1); verGuia = false; setTimeout(() => A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }), 700); }
    } else { p.esc = 0.62; if (p.y < M.by - 10) { p.y = M.by + Math.random() * 30; } A.sonido("caer"); }
  }

  App.registrar({
    id: "puzzle",
    nombre: { es: "Rompecabezas", en: "Jigsaw Puzzle", pt: "Quebra-cabeça" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => { if (piezas) acomodarBandeja(); });
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      armar(A.leer("nivel", 1));
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; piezas = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
