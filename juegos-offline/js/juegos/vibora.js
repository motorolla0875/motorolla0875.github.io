// ── VÍBORA (la clásica) ──
// Deslizá el dedo para cambiar de dirección. Comé manzanas para crecer.
// No choques contra los bordes ni contra tu propia cola. La manzana dorada vale 5 y desaparece rápido.

(() => {
  let A, L, raf, tAnt, cuerpo, dir, cola, comida, dorada, puntos, record, estado, acum, paso, crecer, cols, filas, x0, y0, cel, toque, efectos;

  function medidas() {
    cel = Math.floor(Math.min((L.w - 8) / 15, (L.h - 8) / 22));
    cols = Math.floor((L.w - 8) / cel); filas = Math.floor((L.h - 8) / cel);
    x0 = Math.floor((L.w - cols * cel) / 2); y0 = Math.floor((L.h - filas * cel) / 2);
  }

  function libre() {
    for (let i = 0; i < 200; i++) {
      const p = [Math.floor(Math.random() * cols), Math.floor(Math.random() * filas)];
      if (!cuerpo.some((s) => s[0] === p[0] && s[1] === p[1]) && !(comida && comida[0] === p[0] && comida[1] === p[1])) return p;
    }
    return [0, 0];
  }

  function empezar() {
    medidas();
    const cx = Math.floor(cols / 2) - 2, cy = Math.floor(filas / 2);
    cuerpo = [[cx + 3, cy], [cx + 2, cy], [cx + 1, cy], [cx, cy]];
    dir = [1, 0]; cola = []; comida = null; comida = libre(); dorada = null;
    puntos = 0; estado = "listo"; acum = 0; paso = 0.16; crecer = 0; efectos = [];
    sub();
  }
  function sub() { A.sub(A.t("puntos") + ": " + puntos + "  ·  " + A.t("record") + ": " + record); }

  function girar(d) {
    if (estado === "fin") return;
    if (estado === "listo") { if (d[0] === -1) return; estado = "juega"; }
    const ult = cola.length ? cola[cola.length - 1] : dir;
    if (ult[0] === -d[0] && ult[1] === -d[1]) return;
    if (ult[0] === d[0] && ult[1] === d[1]) return;
    if (cola.length < 2) cola.push(d);
  }

  function avanzar() {
    if (cola.length) dir = cola.shift();
    const cab = [cuerpo[0][0] + dir[0], cuerpo[0][1] + dir[1]];
    const choca = cab[0] < 0 || cab[1] < 0 || cab[0] >= cols || cab[1] >= filas ||
      cuerpo.slice(0, cuerpo.length - (crecer ? 0 : 1)).some((s) => s[0] === cab[0] && s[1] === cab[1]);
    if (choca) return perder();
    cuerpo.unshift(cab);
    if (crecer) crecer--; else cuerpo.pop();
    if (cab[0] === comida[0] && cab[1] === comida[1]) {
      puntos++; crecer += 1; A.sonido("pop");
      efectos.push({ x: comida[0], y: comida[1], t: performance.now(), c: "#ff4d5e" });
      comida = libre();
      paso = Math.max(0.065, paso - 0.003);
      if (!dorada && puntos % 5 === 0) dorada = { p: libre(), t: performance.now() };
      sub();
    }
    if (dorada && cab[0] === dorada.p[0] && cab[1] === dorada.p[1]) {
      puntos += 5; crecer += 3; A.sonido("moneda");
      efectos.push({ x: dorada.p[0], y: dorada.p[1], t: performance.now(), c: "#ffc531" });
      dorada = null; sub();
    }
  }

  function perder() {
    estado = "fin"; A.sonido("pierde");
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    sub();
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 500);
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.05, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega") {
      acum += dt;
      while (acum >= paso && estado === "juega") { acum -= paso; avanzar(); }
      if (dorada && performance.now() - dorada.t > 6000) dorada = null;
    }
    dibujar();
    raf = requestAnimationFrame(bucle);
  }

  function manzana(ctx, cx, cy, r, oro) {
    const col = oro ? "#ffc531" : "#ff3b4e";
    Util.bola(ctx, cx, cy + r * 0.08, r * 0.85, col);
    ctx.strokeStyle = "#6b3e14"; ctx.lineWidth = Math.max(2, r * 0.14);
    ctx.beginPath(); ctx.moveTo(cx, cy - r * 0.6); ctx.lineTo(cx + r * 0.1, cy - r * 1.0); ctx.stroke();
    ctx.fillStyle = "#3ccf4e"; ctx.beginPath(); ctx.ellipse(cx + r * 0.35, cy - r * 0.85, r * 0.3, r * 0.15, -0.5, 0, 7); ctx.fill();
  }

  function dibujar() {
    const { ctx } = L, ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    // si cambió el tamaño de pantalla, mantener la grilla y reacomodar
    cel = Math.floor(Math.min((L.w - 8) / cols, (L.h - 8) / filas));
    x0 = Math.floor((L.w - cols * cel) / 2); y0 = Math.floor((L.h - filas * cel) / 2);
    // pasto a cuadros
    Util.redondeado(ctx, x0 - 4, y0 - 4, cols * cel + 8, filas * cel + 8, 12); ctx.fillStyle = "#2d7a3a"; ctx.fill();
    for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) { ctx.fillStyle = (x + y) % 2 ? "#8bd65a" : "#9be36a"; ctx.fillRect(x0 + x * cel, y0 + y * cel, cel, cel); }
    const c = (p) => [x0 + p[0] * cel + cel / 2, y0 + p[1] * cel + cel / 2];
    // comida
    const lat = 1 + Math.sin(ahora / 200) * 0.06;
    manzana(ctx, ...c(comida), cel * 0.45 * lat, false);
    if (dorada) { const q = (ahora - dorada.t) / 6000; if (q < 0.7 || Math.floor(ahora / 120) % 2) manzana(ctx, ...c(dorada.p), cel * 0.5 * lat, true); }
    // cuerpo suave: interpolamos la cabeza y la cola
    const k = estado === "juega" ? Math.min(1, acum / paso) : 0;
    const pts = cuerpo.map(c);
    const proxDir = cola.length ? cola[0] : dir;
    const cab = [pts[0][0] + proxDir[0] * cel * k, pts[0][1] + proxDir[1] * cel * k];
    const ult = pts[pts.length - 1], ant = pts[pts.length - 2];
    const fin = crecer ? ult : [ult[0] + (ant[0] - ult[0]) * k, ult[1] + (ant[1] - ult[1]) * k];
    const linea = [cab, ...pts.slice(0, -1), fin];
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    const trazo = (w, col) => { ctx.lineWidth = w; ctx.strokeStyle = col; ctx.beginPath(); linea.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.stroke(); };
    trazo(cel * 0.86, "#2257b8");
    trazo(cel * 0.72, "#3d8bff");
    trazo(cel * 0.22, "rgba(255,255,255,.35)");
    // cabeza
    const [hx, hy] = cab, d = proxDir;
    ctx.fillStyle = "#3d8bff"; ctx.beginPath(); ctx.arc(hx, hy, cel * 0.48, 0, 7); ctx.fill();
    ctx.lineWidth = 2; ctx.strokeStyle = "#2257b8"; ctx.stroke();
    const px = -d[1], py = d[0];
    for (const s of [-1, 1]) {
      const ex = hx + d[0] * cel * 0.12 + px * s * cel * 0.2, ey = hy + d[1] * cel * 0.12 + py * s * cel * 0.2;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, ey, cel * 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(ex + d[0] * cel * 0.05, ey + d[1] * cel * 0.05, cel * (estado === "fin" ? 0.03 : 0.08), 0, 7); ctx.fill();
    }
    if (Math.floor(ahora / 400) % 3 === 0 && estado === "juega") {
      ctx.strokeStyle = "#ff3b4e"; ctx.lineWidth = 2;
      const lx = hx + d[0] * cel * 0.45, ly = hy + d[1] * cel * 0.45;
      ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(lx + d[0] * cel * 0.25, ly + d[1] * cel * 0.25); ctx.stroke();
    }
    efectos = efectos.filter((e) => ahora - e.t < 400);
    for (const e of efectos) {
      const q = (ahora - e.t) / 400, [ex, ey] = c([e.x, e.y]);
      ctx.globalAlpha = 1 - q; ctx.strokeStyle = e.c; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(ex, ey, cel * (0.4 + q), 0, 7); ctx.stroke(); ctx.globalAlpha = 1;
    }
    if (estado === "listo") {
      ctx.fillStyle = "rgba(20,5,50,.55)"; Util.redondeado(ctx, L.w / 2 - 140, L.h * 0.3 - 28, 280, 56, 18); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "700 18px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(({ es: "Deslizá para moverte", en: "Swipe to move", pt: "Deslize para mover" })[A.idioma], L.w / 2, L.h * 0.3);
    }
  }

  function abajo(e) { toque = { x: e.clientX, y: e.clientY }; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) {
    if (!toque) return;
    const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 18) return;
    girar(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]);
    toque = { x: e.clientX, y: e.clientY };
  }
  function arriba() { toque = null; }
  function tecla(e) {
    const m = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code];
    if (m && L) { e.preventDefault(); girar(m); }
  }

  App.registrar({
    id: "vibora",
    nombre: { es: "Víbora", en: "Snake", pt: "Cobrinha" },
    iniciar(api) {
      A = api;
      record = A.leer("record", 0);
      L = A.lienzo(() => { if (estado === "listo") empezar(); });
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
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
