// ── BURBUJAS (tipo Bubble Shooter) ──
// Apuntás con el dedo (se ve la línea, que rebota en las paredes) y soltás para tirar.
// Tres o más del mismo color juntas explotan, y las que quedan colgando se caen.
// Cada 7 tiros sin explotar nada, el techo baja. Si llegan abajo, perdés.

(() => {
  const COLS = 10;
  const PAL = ["#ff4d5e", "#3d8bff", "#38c75a", "#ffc531", "#a45bff", "#29d4d0"];
  let A, L, g, nivel, colores, actual, sig, vuela, apunta, techo, fallos, puntos, terminado, raf, caen, tAnt;

  function medidas() {
    const W = Math.min(L.w - 16, 460);
    const R = W / (COLS * 2);
    const x0 = (L.w - W) / 2;
    const dy = R * Math.sqrt(3);
    return { R, x0, W, dy, top: 8 + techo * dy, sx: L.w / 2, sy: L.h - R * 2.4, linea: L.h - R * 4.6 };
  }
  const nCols = (r) => (r % 2 ? COLS - 1 : COLS);
  function centro(r, c, m) { return [m.x0 + m.R + c * 2 * m.R + (r % 2 ? m.R : 0), m.top + m.R + r * m.dy]; }
  function vecinos(r, c) {
    const v = r % 2 ? [[r, c - 1], [r, c + 1], [r - 1, c], [r - 1, c + 1], [r + 1, c], [r + 1, c + 1]]
                    : [[r, c - 1], [r, c + 1], [r - 1, c - 1], [r - 1, c], [r + 1, c - 1], [r + 1, c]];
    return v.filter(([a, b]) => a >= 0 && a < 24 && b >= 0 && b < nCols(a));
  }
  const get = (r, c) => (g[r] ? g[r][c] : undefined);

  function armar(n) {
    const rnd = Util.semilla(n * 911 + 3);
    colores = Math.min(3 + Math.floor((n + 1) / 3), PAL.length);
    const filas = Math.min(4 + Math.floor(n / 2), 9);
    g = [];
    for (let r = 0; r < 24; r++) {
      g.push(Array(nCols(r)).fill(-1));
      if (r < filas) for (let c = 0; c < nCols(r); c++) {
        // grupos: a veces repite el color del vecino de arriba o de al lado
        const v = vecinos(r, c).filter(([a, b]) => a < r || (a === r && b < c)).map(([a, b]) => g[a][b]).filter((x) => x >= 0);
        g[r][c] = v.length && rnd() < 0.45 ? v[Math.floor(rnd() * v.length)] : Math.floor(rnd() * colores);
      }
    }
  }

  function enJuego() {
    const s = new Set();
    g.forEach((f) => f.forEach((v) => v >= 0 && s.add(v)));
    return [...s];
  }
  function nuevoColor() {
    const c = enJuego();
    return c.length ? c[Math.floor(Math.random() * c.length)] : 0;
  }

  // dónde termina el tiro: recorrido con rebotes en las paredes
  function trayecto(ang, m) {
    const pts = [[m.sx, m.sy]];
    let x = m.sx, y = m.sy, dx = Math.cos(ang), dy = Math.sin(ang);
    for (let paso = 0; paso < 600; paso++) {
      x += dx * m.R * 0.25; y += dy * m.R * 0.25;
      if (x < m.x0 + m.R) { x = m.x0 + m.R; dx = -dx; pts.push([x, y]); }
      if (x > m.x0 + m.W - m.R) { x = m.x0 + m.W - m.R; dx = -dx; pts.push([x, y]); }
      if (y < m.top + m.R) break;
      let choca = false;
      for (let r = 0; r < g.length && !choca; r++) for (let c = 0; c < nCols(r); c++) {
        if (g[r][c] < 0) continue;
        const [cx, cy] = centro(r, c, m);
        if ((cx - x) ** 2 + (cy - y) ** 2 < (m.R * 1.75) ** 2) { choca = true; break; }
      }
      if (choca) break;
    }
    pts.push([x, y]);
    return pts;
  }

  function encajar(x, y, m) {
    let mejor = null, md = Infinity;
    for (let r = 0; r < g.length; r++) for (let c = 0; c < nCols(r); c++) {
      if (g[r][c] >= 0) continue;
      const [cx, cy] = centro(r, c, m);
      const d = (cx - x) ** 2 + (cy - y) ** 2;
      if (d < md && (r === 0 || vecinos(r, c).some(([a, b]) => g[a][b] >= 0))) { md = d; mejor = [r, c]; }
    }
    return mejor;
  }

  function grupo(r, c, igualColor) {
    const col = g[r][c], vis = new Set([r * 100 + c]), pila = [[r, c]], out = [];
    while (pila.length) {
      const [a, b] = pila.pop();
      out.push([a, b]);
      for (const [x, y] of vecinos(a, b)) {
        const k = x * 100 + y;
        if (vis.has(k) || g[x][y] < 0 || (igualColor && g[x][y] !== col)) continue;
        vis.add(k);
        pila.push([x, y]);
      }
    }
    return out;
  }

  function aterrizar(r, c, color) {
    g[r][c] = color;
    const m = medidas();
    const iguales = grupo(r, c, true);
    if (iguales.length >= 3) {
      iguales.forEach(([a, b]) => { const [x, y] = centro(a, b, m); caen.push({ x, y, vx: 0, vy: 0, c: g[a][b], pop: performance.now() }); g[a][b] = -1; });
      // las que quedan colgando
      const sujetas = new Set();
      for (let c2 = 0; c2 < nCols(0); c2++) if (g[0][c2] >= 0) grupo(0, c2, false).forEach(([a, b]) => sujetas.add(a * 100 + b));
      let sueltas = 0;
      for (let a = 0; a < g.length; a++) for (let b = 0; b < nCols(a); b++) {
        if (g[a][b] >= 0 && !sujetas.has(a * 100 + b)) {
          const [x, y] = centro(a, b, m);
          caen.push({ x, y, vx: (Math.random() - 0.5) * 120, vy: -60 - Math.random() * 80, c: g[a][b] });
          g[a][b] = -1;
          sueltas++;
        }
      }
      puntos += iguales.length * 10 + sueltas * 20;
      A.sonido(sueltas ? "limpiar" : "pop");
      if (sueltas >= 3) A.aviso("+" + sueltas * 20);
    } else {
      fallos++;
      A.sonido("toque");
      if (fallos >= 7) { fallos = 0; techo++; A.sonido("error"); }
    }
    sub();
    // ¿ganó o perdió?
    if (!enJuego().length) return ganar();
    const m2 = medidas();
    for (let a = 0; a < g.length; a++) for (let b = 0; b < nCols(a); b++) if (g[a][b] >= 0 && centro(a, b, m2)[1] + m2.R > m2.linea) return perder();
    if (!enJuego().includes(actual)) actual = nuevoColor();
    if (!enJuego().includes(sig)) sig = nuevoColor();
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.04, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const m = medidas();
    if (vuela) {
      const vel = m.R * 38;
      for (let k = 0; k < 6 && vuela; k++) {
        vuela.x += vuela.dx * vel * dt / 6;
        vuela.y += vuela.dy * vel * dt / 6;
        if (vuela.x < m.x0 + m.R) { vuela.x = m.x0 + m.R; vuela.dx = -vuela.dx; }
        if (vuela.x > m.x0 + m.W - m.R) { vuela.x = m.x0 + m.W - m.R; vuela.dx = -vuela.dx; }
        let choca = vuela.y < m.top + m.R;
        for (let r = 0; r < g.length && !choca; r++) for (let c = 0; c < nCols(r); c++) {
          if (g[r][c] < 0) continue;
          const [cx, cy] = centro(r, c, m);
          if ((cx - vuela.x) ** 2 + (cy - vuela.y) ** 2 < (m.R * 1.75) ** 2) { choca = true; break; }
        }
        if (choca) {
          const lugar = encajar(vuela.x, vuela.y, m);
          const col = vuela.c;
          vuela = null;
          if (lugar) aterrizar(lugar[0], lugar[1], col);
        }
      }
    }
    caen = caen.filter((b) => {
      if (b.pop) return performance.now() - b.pop < 220;
      b.vy += 1400 * dt; b.x += b.vx * dt; b.y += b.vy * dt;
      return b.y < L.h + 40;
    });
    dibujar(m);
    raf = requestAnimationFrame(bucle);
  }

  function dibujar(m) {
    const ctx = L.ctx;
    ctx.clearRect(0, 0, L.w, L.h);
    // marco
    Util.redondeado(ctx, m.x0 - 6, 2, m.W + 12, m.linea + m.R * 0.5, 14);
    ctx.fillStyle = "rgba(20,6,46,.45)";
    ctx.fill();
    if (techo) { ctx.fillStyle = "#5a2aa8"; ctx.fillRect(m.x0 - 6, 2, m.W + 12, m.top - 4); }
    // línea de peligro
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = "rgba(255,90,110,.6)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(m.x0, m.linea); ctx.lineTo(m.x0 + m.W, m.linea); ctx.stroke();
    ctx.setLineDash([]);
    for (let r = 0; r < g.length; r++) for (let c = 0; c < nCols(r); c++) {
      if (g[r][c] < 0) continue;
      const [x, y] = centro(r, c, m);
      Util.bola(ctx, x, y, m.R * 0.96, PAL[g[r][c]]);
    }
    for (const b of caen) {
      if (b.pop) {
        const k = (performance.now() - b.pop) / 220;
        ctx.globalAlpha = 1 - k;
        Util.bola(ctx, b.x, b.y, m.R * (1 + k * 0.5), PAL[b.c]);
        ctx.globalAlpha = 1;
      } else Util.bola(ctx, b.x, b.y, m.R * 0.96, PAL[b.c]);
    }
    // guía
    if (apunta !== null && !vuela && !terminado) {
      const pts = trayecto(apunta, m);
      ctx.fillStyle = "rgba(255,255,255,.7)";
      let acum = 0;
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1], [x1, y1] = pts[i];
        const d = Math.hypot(x1 - x0, y1 - y0);
        for (let t = (m.R - acum % m.R); t < d; t += m.R) {
          ctx.beginPath(); ctx.arc(x0 + ((x1 - x0) * t) / d, y0 + ((y1 - y0) * t) / d, 3, 0, 7); ctx.fill();
        }
        acum += d;
      }
    }
    if (vuela) Util.bola(ctx, vuela.x, vuela.y, m.R * 0.96, PAL[vuela.c]);
    // lanzador
    if (!terminado) {
      ctx.beginPath(); ctx.arc(m.sx, m.sy, m.R * 1.5, 0, 7);
      ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.fill();
      if (!vuela) Util.bola(ctx, m.sx, m.sy, m.R, PAL[actual]);
      Util.bola(ctx, m.sx + m.R * 3, m.sy + m.R * 0.6, m.R * 0.65, PAL[sig]);
      ctx.fillStyle = "#fff";
      ctx.font = "700 13px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("⇄", m.sx + m.R * 3, m.sy - m.R * 0.6);
    }
  }

  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + puntos); }

  function angulo(e) {
    const r = L.cv.getBoundingClientRect(), m = medidas();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    let a = Math.atan2(y - m.sy, x - m.sx);
    if (a > -0.12) a = a > Math.PI / 2 ? Math.PI + 0.12 : -0.12;
    return Math.max(-Math.PI + 0.12, Math.min(-0.12, a));
  }
  function abajo(e) {
    if (terminado || vuela) return;
    const r = L.cv.getBoundingClientRect(), m = medidas();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    // tocar la bolita de al lado cambia el orden
    if (Math.hypot(x - (m.sx + m.R * 3), y - (m.sy + m.R * 0.6)) < m.R * 1.4) { [actual, sig] = [sig, actual]; A.sonido("toque"); return; }
    apunta = angulo(e);
    L.cv.setPointerCapture(e.pointerId);
  }
  function mueve(e) { if (apunta !== null) apunta = angulo(e); }
  function arriba(e) {
    if (apunta === null) return;
    const a = angulo(e);
    apunta = null;
    if (terminado || vuela) return;
    const m = medidas();
    vuela = { x: m.sx, y: m.sy, dx: Math.cos(a), dy: Math.sin(a), c: actual };
    actual = sig;
    sig = nuevoColor();
    A.sonido("toque");
  }

  function ganar() {
    terminado = true;
    A.sonido("gana");
    A.guardar("nivel", nivel + 1);
    setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: A.t("puntos") + ": " + puntos, estrellas: techo === 0 ? 3 : techo <= 2 ? 2 : 1,
      botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] }), 500);
  }
  function perder() {
    terminado = true;
    A.sonido("pierde");
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: ({ es: "Las burbujas llegaron abajo", en: "The bubbles reached the bottom", pt: "As bolhas chegaram embaixo" })[A.idioma],
      botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] }), 400);
  }

  function empezar(n) {
    nivel = n;
    armar(n);
    techo = 0; fallos = 0; puntos = 0; terminado = false; vuela = null; apunta = null; caen = [];
    actual = nuevoColor(); sig = nuevoColor();
    sub();
  }

  App.registrar({
    id: "burbujas",
    nombre: { es: "Burbujas", en: "Bubble Shooter", pt: "Bolhas" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      empezar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
