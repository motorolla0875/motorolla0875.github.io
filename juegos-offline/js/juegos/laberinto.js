// ── LABERINTO ──
// Llevá la bolita hasta el agujero. Apoyá el dedo y movelo hacia donde querés que ruede
// (como si inclinaras la mesa). Si tu celular lo permite, también podés inclinarlo de verdad.

(() => {
  let A, L, raf, tAnt, nivel, cols, filas, paredes, bola, meta, estado, tiempo, toque, incl, usarSensor, rastro;

  function generar(n) {
    cols = Math.min(5 + Math.floor(n / 2), 11);
    filas = Math.min(Math.round(cols * 1.5), 17);
    const rnd = Util.semilla(n * 4241 + 1);
    // paredes[y][x] = {d: pared derecha, a: pared abajo}
    paredes = Array.from({ length: filas }, () => Array.from({ length: cols }, () => ({ d: true, a: true })));
    const visto = Array.from({ length: filas }, () => new Array(cols).fill(false));
    const pila = [[0, filas - 1]];
    visto[filas - 1][0] = true;
    while (pila.length) {
      const [x, y] = pila[pila.length - 1];
      const op = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => { const nx = x + dx, ny = y + dy; return nx >= 0 && ny >= 0 && nx < cols && ny < filas && !visto[ny][nx]; });
      if (!op.length) { pila.pop(); continue; }
      const [dx, dy] = op[Math.floor(rnd() * op.length)], nx = x + dx, ny = y + dy;
      if (dx === 1) paredes[y][x].d = false; if (dx === -1) paredes[ny][nx].d = false;
      if (dy === 1) paredes[y][x].a = false; if (dy === -1) paredes[ny][nx].a = false;
      visto[ny][nx] = true; pila.push([nx, ny]);
    }
    // algunos atajos extra para que no sea tan lineal
    for (let i = 0; i < cols * filas * 0.06; i++) { const x = Math.floor(rnd() * (cols - 1)), y = Math.floor(rnd() * filas); paredes[y][x].d = false; }
    meta = { x: cols - 0.5, y: 0.5 };
    bola = { x: 0.5, y: filas - 0.5, vx: 0, vy: 0 };
  }

  const pared = (x, y, lado) => {
    if (lado === "d") return x >= cols - 1 || y < 0 || y >= filas || paredes[y][x].d;
    if (lado === "a") return y >= filas - 1 || x < 0 || x >= cols || paredes[y][x].a;
    return true;
  };
  const hayDer = (x, y) => (x < 0 || x >= cols - 1 ? true : paredes[y] && paredes[y][x].d);
  const hayAbajo = (x, y) => (y < 0 || y >= filas - 1 ? true : paredes[y] && paredes[y][x].a);

  function empezar(n) {
    nivel = n; generar(n); estado = "juega"; tiempo = 0; incl = { x: 0, y: 0 }; rastro = [];
    sub();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel); }

  const R = 0.28;
  function chocar() {
    // contra las paredes de la celda actual y vecinas
    const cx = Math.floor(bola.x), cy = Math.floor(bola.y);
    for (let yy = cy - 1; yy <= cy + 1; yy++) for (let xx = cx - 1; xx <= cx + 1; xx++) {
      if (yy < 0 || yy >= filas || xx < -1 || xx >= cols) continue;
      // pared vertical a la derecha de (xx,yy): segmento x=xx+1, y de yy a yy+1
      if (xx >= -1 && (xx === -1 || xx === cols - 1 || (xx >= 0 && paredes[yy][xx].d))) segmento(xx + 1, yy, xx + 1, yy + 1);
      if (yy === 0 && xx >= 0) segmento(xx, 0, xx + 1, 0);
      if (xx >= 0 && (yy === filas - 1 || paredes[yy][xx].a)) segmento(xx, yy + 1, xx + 1, yy + 1);
    }
  }
  function segmento(x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    let k = ((bola.x - x1) * dx + (bola.y - y1) * dy) / l2; k = Math.max(0, Math.min(1, k));
    const px = x1 + dx * k, py = y1 + dy * k, ex = bola.x - px, ey = bola.y - py, d = Math.hypot(ex, ey), r = R + 0.06;
    if (d < r && d > 1e-6) {
      const nx = ex / d, ny = ey / d;
      bola.x = px + nx * r; bola.y = py + ny * r;
      const vn = bola.vx * nx + bola.vy * ny;
      if (vn < 0) { bola.vx -= 1.4 * vn * nx; bola.vy -= 1.4 * vn * ny; if (vn < -2.5) A.sonido("caer"); }
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      tiempo += dt;
      const fuerza = 26;
      bola.vx += incl.x * fuerza * dt; bola.vy += incl.y * fuerza * dt;
      bola.vx *= Math.pow(0.35, dt); bola.vy *= Math.pow(0.35, dt);
      const v = Math.hypot(bola.vx, bola.vy), max = 9;
      if (v > max) { bola.vx *= max / v; bola.vy *= max / v; }
      const pasos = 4;
      for (let i = 0; i < pasos; i++) { bola.x += (bola.vx * dt) / pasos; bola.y += (bola.vy * dt) / pasos; chocar(); }
      bola.x = Math.max(R, Math.min(cols - R, bola.x)); bola.y = Math.max(R, Math.min(filas - R, bola.y));
      if (Math.floor(t / 60) % 2 === 0) { rastro.push([bola.x, bola.y]); if (rastro.length > 14) rastro.shift(); }
      if (Math.hypot(bola.x - meta.x, bola.y - meta.y) < 0.32) ganar();
      else if (Math.hypot(bola.x - meta.x, bola.y - meta.y) < 0.6) { bola.vx += (meta.x - bola.x) * 20 * dt; bola.vy += (meta.y - bola.y) * 20 * dt; }
    }
    dibujar();
    raf = requestAnimationFrame(bucle);
  }

  function ganar() {
    estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1);
    const seg = Math.round(tiempo), ref = cols * filas * 0.35;
    A.ventana({ titulo: A.t("ganaste"), texto: seg + " s", estrellas: seg < ref ? 3 : seg < ref * 2 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] });
  }

  function medidas() { const c = Math.floor(Math.min((L.w - 20) / cols, (L.h - 20) / filas)); return { c, x0: Math.floor((L.w - c * cols) / 2), y0: Math.floor((L.h - c * filas) / 2) }; }

  function dibujar() {
    const { ctx } = L, M = medidas(), { c, x0, y0 } = M;
    ctx.clearRect(0, 0, L.w, L.h);
    // mesa de madera
    ctx.fillStyle = "#6b3e14"; Util.redondeado(ctx, x0 - 10, y0 - 10, c * cols + 20, c * filas + 20, 16); ctx.fill();
    const g = ctx.createLinearGradient(0, y0, 0, y0 + c * filas); g.addColorStop(0, "#f7d9a0"); g.addColorStop(1, "#e8b870");
    ctx.fillStyle = g; ctx.fillRect(x0, y0, c * cols, c * filas);
    ctx.strokeStyle = "rgba(150,90,30,.12)"; ctx.lineWidth = 2;
    for (let i = 0; i < filas * 2; i++) { ctx.beginPath(); ctx.moveTo(x0, y0 + i * c * 0.5 + 3); ctx.bezierCurveTo(x0 + c * cols * 0.3, y0 + i * c * 0.5 - 4, x0 + c * cols * 0.6, y0 + i * c * 0.5 + 8, x0 + c * cols, y0 + i * c * 0.5); ctx.stroke(); }
    // salida y agujero
    ctx.fillStyle = "rgba(61,139,255,.18)"; ctx.fillRect(x0, y0 + (filas - 1) * c, c, c);
    const mx = x0 + meta.x * c, my = y0 + meta.y * c;
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(mx, my, c * 0.36, 0, 7); ctx.fill();
    ctx.strokeStyle = "#ffd43b"; ctx.lineWidth = 3; ctx.stroke();
    // paredes (con sombra)
    const linea = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x0 + x1 * c, y0 + y1 * c); ctx.lineTo(x0 + x2 * c, y0 + y2 * c); ctx.stroke(); };
    ctx.lineCap = "round";
    for (const [col, off, w] of [["rgba(0,0,0,.25)", 3, 0.16], ["#8a4a1e", 0, 0.16], ["#c27a3a", -1.5, 0.08]]) {
      ctx.strokeStyle = col; ctx.lineWidth = Math.max(3, c * w);
      ctx.save(); ctx.translate(off, off);
      linea(0, 0, cols, 0); linea(0, 0, 0, filas); linea(cols, 0, cols, filas); linea(0, filas, cols, filas);
      for (let y = 0; y < filas; y++) for (let x = 0; x < cols; x++) { if (paredes[y][x].d && x < cols - 1) linea(x + 1, y, x + 1, y + 1); if (paredes[y][x].a && y < filas - 1) linea(x, y + 1, x + 1, y + 1); }
      ctx.restore();
    }
    // bolita
    rastro.forEach(([x, y], i) => { ctx.fillStyle = `rgba(255,255,255,${(i / rastro.length) * 0.25})`; ctx.beginPath(); ctx.arc(x0 + x * c, y0 + y * c, c * R * (i / rastro.length), 0, 7); ctx.fill(); });
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.arc(x0 + bola.x * c + 3, y0 + bola.y * c + 4, c * R, 0, 7); ctx.fill();
    Util.bola(ctx, x0 + bola.x * c, y0 + bola.y * c, c * R, "#c0c8d8");
    // indicador del dedo
    if (toque && !usarSensor) {
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(toque.x0, toque.y0, 40, 0, 7); ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.beginPath(); ctx.arc(toque.x0 + incl.x * 40, toque.y0 + incl.y * 40, 16, 0, 7); ctx.fill();
    }
    ctx.fillStyle = "#fff"; ctx.font = "700 15px Fredoka, sans-serif"; ctx.textAlign = "right"; ctx.textBaseline = "top";
    ctx.fillText(Math.floor(tiempo) + " s", L.w - 14, 4);
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { if (usarSensor) return; const [x, y] = pos(e); toque = { x0: x, y0: y }; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) {
    if (!toque || usarSensor) return;
    const [x, y] = pos(e); let dx = (x - toque.x0) / 40, dy = (y - toque.y0) / 40;
    const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; }
    incl = { x: dx, y: dy };
  }
  function arriba() { if (usarSensor) return; toque = null; incl = { x: 0, y: 0 }; }

  function sensor(e) {
    if (!usarSensor || e.gamma == null) return;
    const gx = Math.max(-30, Math.min(30, e.gamma)) / 30, gy = Math.max(-30, Math.min(30, e.beta - 20)) / 30;
    incl = { x: gx, y: gy };
  }
  async function activarSensor() {
    try {
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") {
        const r = await DeviceOrientationEvent.requestPermission();
        if (r !== "granted") { A.aviso(({ es: "Sin permiso: usá el dedo", en: "No permission: use your finger", pt: "Sem permissão: use o dedo" })[A.idioma]); return; }
      } else if (!window.DeviceOrientationEvent) return;
      usarSensor = !usarSensor; incl = { x: 0, y: 0 }; toque = null;
      A.aviso(usarSensor ? ({ es: "Inclinando el celular", en: "Tilt your phone", pt: "Incline o celular" })[A.idioma] : ({ es: "Con el dedo", en: "Using finger", pt: "Com o dedo" })[A.idioma]);
      botones();
    } catch (er) {}
  }
  function botones() {
    A.acciones([{ texto: usarSensor ? ({ es: "USAR EL DEDO", en: "USE FINGER", pt: "USAR O DEDO" })[A.idioma] : ({ es: "INCLINAR CELULAR", en: "TILT PHONE", pt: "INCLINAR CELULAR" })[A.idioma], clase: "azul", accion: activarSensor }]);
  }

  App.registrar({
    id: "laberinto",
    nombre: { es: "Laberinto", en: "Maze Ball", pt: "Labirinto" },
    iniciar(api) {
      A = api; usarSensor = false;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      window.addEventListener("deviceorientation", sensor);
      botones();
      empezar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("deviceorientation", sensor); },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
