// ── CRUZAR LA CALLE (estilo Crossy Road) ──
// Tocá para saltar hacia adelante. Deslizá a los costados o para atrás para moverte.
// Esquivá autos y trenes, saltá sobre los troncos del río. ¡No te quedes quieto mucho tiempo!

(() => {
  const C = 9;
  let A, L, raf, tAnt, filas, pj, cam, puntos, record, estado, monedas, toque, salto, muerte, ultimoAvance;

  function nuevaFila(i) {
    if (i < 4) return { tipo: "pasto", arboles: i === 0 ? [] : [0, C - 1] };
    const prev = filas[i - 1], r = Math.random(), dif = Math.min(1, i / 120);
    let tipo;
    if (r < 0.32 - dif * 0.1) tipo = "pasto";
    else if (r < 0.7) tipo = "calle";
    else if (r < 0.88) tipo = "rio";
    else tipo = "tren";
    if (prev && prev.tipo === "rio" && tipo === "rio" && Math.random() < 0.5) tipo = "pasto";
    const dir = Math.random() < 0.5 ? 1 : -1;
    if (tipo === "pasto") { const arb = []; for (let x = 0; x < C; x++) if (Math.random() < 0.18 + dif * 0.1) arb.push(x); return { tipo, arboles: arb.filter((x) => x !== 4 || Math.random() < 0.3), moneda: Math.random() < 0.2 ? Math.floor(Math.random() * C) : -1 }; }
    if (tipo === "calle") { const vel = (1.4 + Math.random() * 1.8 + dif * 2) * dir, largo = Math.random() < 0.2 ? 2.4 : 1.3; const autos = []; let x = Math.random() * 4; while (x < C + 4) { autos.push({ x, l: largo, col: ["#ff4d5e", "#3d8bff", "#ffc531", "#3ccf4e", "#a45bff", "#ff8a1a"][Math.floor(Math.random() * 6)] }); x += largo + 2.2 + Math.random() * 3.5; } return { tipo, vel, cosas: autos, ancho: C + 6 }; }
    if (tipo === "rio") { const vel = (0.9 + Math.random() * 1.2 + dif) * dir, troncos = []; let x = Math.random() * 2; while (x < C + 4) { const l = 2 + Math.floor(Math.random() * 2); troncos.push({ x, l }); x += l + 1 + Math.random() * 1.6; } return { tipo, vel, cosas: troncos, ancho: C + 6 }; }
    return { tipo, vel: 18 * dir, cosas: [], ancho: C + 30, espera: 2 + Math.random() * 4, aviso: 0 };
  }

  function empezar() {
    filas = []; for (let i = 0; i < 30; i++) filas.push(nuevaFila(i));
    pj = { x: 4, y: 0, dx: 4, dy: 0, sobre: null }; salto = null; muerte = null;
    cam = -2; puntos = 0; monedas = 0; estado = "juega"; ultimoAvance = performance.now();
    sub();
  }
  function sub() { A.sub(A.t("puntos") + ": " + puntos + "  ·  " + A.t("record") + ": " + record); }

  function mover(dx, dy) {
    if (estado !== "juega" || salto) return;
    const nx = Math.round(pj.x) + dx, ny = pj.y + dy;
    if (nx < 0 || nx >= C || ny < 0) return;
    const f = filas[ny];
    if (f && f.tipo === "pasto" && f.arboles.includes(nx)) return;
    salto = { x0: pj.x, y0: pj.y, x1: nx, y1: ny, t: 0 };
    A.sonido("toque");
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      while (filas.length < pj.y + 25) filas.push(nuevaFila(filas.length));
      for (const f of filas.slice(Math.max(0, Math.floor(cam) - 2), Math.floor(cam) + 22)) {
        if (!f.cosas) continue;
        if (f.tipo === "tren") {
          if (!f.cosas.length) { f.espera -= dt; if (f.espera < 1.2) f.aviso = 1; if (f.espera <= 0) { f.cosas.push({ x: f.vel > 0 ? -12 : C + 1, l: 11 }); f.aviso = 0; } }
          for (const c of f.cosas) c.x += f.vel * dt;
          if (f.cosas.length && (f.cosas[0].x > C + 12 || f.cosas[0].x < -24)) { f.cosas = []; f.espera = 3 + Math.random() * 5; }
          continue;
        }
        for (const c of f.cosas) { c.x += f.vel * dt; if (f.vel > 0 && c.x > C + 2) c.x -= f.ancho + 2; if (f.vel < 0 && c.x + c.l < -2) c.x += f.ancho + 2; }
      }
      if (salto) {
        salto.t += dt / 0.12;
        if (salto.t >= 1) { pj.x = salto.x1; pj.y = salto.y1; salto = null; if (pj.y > puntos) { puntos = pj.y; ultimoAvance = performance.now(); sub(); } revisarCasilla(); }
        else { pj.x = salto.x0 + (salto.x1 - salto.x0) * salto.t; }
      } else {
        const f = filas[pj.y];
        if (f.tipo === "rio") { pj.x += f.vel * dt; if (pj.x < -0.4 || pj.x > C - 0.6) morir("agua"); }
        revisarChoque();
        if (f.tipo === "pasto" && f.moneda >= 0 && Math.round(pj.x) === f.moneda) { f.moneda = -1; monedas++; A.sonido("moneda"); }
      }
      // la cámara avanza sola
      const objetivo = pj.y - 3;
      cam += Math.max(dt * (0.35 + Math.min(1.2, puntos / 120)), (objetivo - cam) * dt * 3);
      if (pj.y < cam - 0.5) morir("aguila");
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function revisarCasilla() {
    const f = filas[pj.y];
    if (f.tipo === "rio") { const tronco = f.cosas.find((c) => pj.x + 0.5 > c.x && pj.x + 0.5 < c.x + c.l); if (!tronco) return morir("agua"); }
    else pj.x = Math.round(pj.x);
    revisarChoque();
  }
  function revisarChoque() {
    const f = filas[pj.y];
    if (f.tipo === "calle" || f.tipo === "tren") for (const c of f.cosas) if (pj.x + 0.75 > c.x && pj.x + 0.25 < c.x + c.l) return morir("auto");
  }
  function morir(como) {
    if (estado !== "juega") return;
    estado = "fin"; muerte = { como, t: performance.now() }; A.sonido(como === "agua" ? "agua" : "error");
    let txt = A.t("puntos") + ": " + puntos + "  ·  🪙 " + monedas;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    sub();
    setTimeout(() => { A.sonido("pierde"); A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }); }, 700);
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, u = W / C, ahora = performance.now();
    const Y = (fila) => H - (fila - cam) * u - u * 1.5;
    ctx.fillStyle = "#6ad04a"; ctx.fillRect(0, 0, W, H);
    const i0 = Math.max(0, Math.floor(cam) - 2), i1 = Math.min(filas.length - 1, Math.floor(cam + H / u) + 2);
    for (let i = i1; i >= i0; i--) {
      const f = filas[i], y = Y(i);
      if (f.tipo === "pasto") { ctx.fillStyle = i % 2 ? "#7ad85a" : "#86e066"; ctx.fillRect(0, y, W, u); }
      else if (f.tipo === "calle") { ctx.fillStyle = "#4a4a5a"; ctx.fillRect(0, y, W, u); ctx.fillStyle = "rgba(255,255,255,.5)"; for (let x = 0; x < W; x += u) ctx.fillRect(x + u * 0.2, y + u * 0.47, u * 0.5, u * 0.06); }
      else if (f.tipo === "rio") { ctx.fillStyle = "#3aa8e8"; ctx.fillRect(0, y, W, u); ctx.fillStyle = "rgba(255,255,255,.25)"; for (let x = ((t / 30) * Math.sign(f.vel)) % u - u; x < W; x += u) ctx.fillRect(x, y + u * 0.3, u * 0.3, 2); }
      else { ctx.fillStyle = "#7a6a5a"; ctx.fillRect(0, y, W, u); ctx.fillStyle = "#3a2a1a"; for (let x = 0; x < W; x += u * 0.4) ctx.fillRect(x, y + u * 0.15, u * 0.15, u * 0.7); ctx.fillStyle = "#b8bcc8"; ctx.fillRect(0, y + u * 0.25, W, 4); ctx.fillRect(0, y + u * 0.7, W, 4); if (f.aviso && Math.floor(ahora / 150) % 2) { ctx.fillStyle = "#ff2d3c"; ctx.beginPath(); ctx.arc(W - u * 0.4, y + u * 0.3, u * 0.18, 0, 7); ctx.fill(); } }
    }
    // cosas de cada fila (de atrás hacia adelante)
    for (let i = i1; i >= i0; i--) {
      const f = filas[i], y = Y(i);
      if (f.tipo === "pasto") {
        for (const x of f.arboles) { ctx.fillStyle = "#6b3e14"; ctx.fillRect(x * u + u * 0.4, y + u * 0.5, u * 0.2, u * 0.4); ctx.fillStyle = "#2f9e44"; Util.redondeado(ctx, x * u + u * 0.12, y - u * 0.25, u * 0.76, u * 0.8, u * 0.2); ctx.fill(); ctx.fillStyle = "#3ccf4e"; Util.redondeado(ctx, x * u + u * 0.12, y - u * 0.25, u * 0.76, u * 0.3, u * 0.15); ctx.fill(); }
        if (f.moneda >= 0) { ctx.fillStyle = "#ffc531"; ctx.beginPath(); ctx.ellipse(f.moneda * u + u / 2, y + u / 2, u * 0.2 * Math.abs(Math.cos(t / 300)) + 2, u * 0.2, 0, 0, 7); ctx.fill(); }
      } else if (f.tipo === "rio") {
        for (const c of f.cosas) { ctx.fillStyle = "#8a5a2a"; Util.redondeado(ctx, c.x * u, y + u * 0.15, c.l * u, u * 0.7, u * 0.3); ctx.fill(); ctx.fillStyle = "#a8743a"; Util.redondeado(ctx, c.x * u + 4, y + u * 0.2, c.l * u - 8, u * 0.2, u * 0.1); ctx.fill(); }
      } else {
        for (const c of f.cosas) {
          if (f.tipo === "tren") { ctx.fillStyle = "#d8384f"; Util.redondeado(ctx, c.x * u, y + u * 0.05, c.l * u, u * 0.9, 8); ctx.fill(); ctx.fillStyle = "#bfe8ff"; for (let k = 0.5; k < c.l - 0.5; k += 1.2) ctx.fillRect((c.x + k) * u, y + u * 0.2, u * 0.7, u * 0.3); continue; }
          ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, c.x * u + 3, y + u * 0.2, c.l * u, u * 0.75, 8); ctx.fill();
          ctx.fillStyle = c.col; Util.redondeado(ctx, c.x * u, y + u * 0.1, c.l * u, u * 0.75, 8); ctx.fill();
          ctx.fillStyle = "#bfe8ff"; const vx = f.vel > 0 ? c.x * u + c.l * u * 0.55 : c.x * u + c.l * u * 0.15; ctx.fillRect(vx, y + u * 0.18, c.l * u * 0.3, u * 0.25);
          ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(c.x * u + u * 0.3, y + u * 0.85, u * 0.12, 0, 7); ctx.arc(c.x * u + c.l * u - u * 0.3, y + u * 0.85, u * 0.12, 0, 7); ctx.fill();
        }
      }
      // personaje
      if (i === Math.round(salto ? salto.y0 + (salto.y1 - salto.y0) * Math.min(1, salto.t) : pj.y)) dibujarPollo(ctx, u, Y, t);
    }
    ctx.fillStyle = "#fff"; ctx.font = "800 34px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.lineWidth = 5; ctx.strokeStyle = "#1a1030";
    ctx.strokeText(puntos, 14, 10); ctx.fillText(puntos, 14, 10);
    ctx.font = "700 16px Fredoka, sans-serif"; ctx.textAlign = "right"; ctx.strokeText("🪙 " + monedas, W - 12, 14); ctx.fillText("🪙 " + monedas, W - 12, 14);
  }
  function dibujarPollo(ctx, u, Y, t) {
    let fy = pj.y, alto = 0;
    if (salto) { fy = salto.y0 + (salto.y1 - salto.y0) * salto.t; alto = Math.sin(salto.t * Math.PI) * u * 0.35; }
    let x = pj.x * u + u / 2, y = Y(fy) + u / 2 - alto;
    if (muerte && muerte.como === "auto") { ctx.fillStyle = "#fff"; ctx.fillRect(x - u * 0.4, y, u * 0.8, u * 0.15); return; }
    if (muerte && muerte.como === "agua") { const q = Math.min(1, (performance.now() - muerte.t) / 400); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, u * 0.2 + q * u * 0.3, 0, 7); ctx.stroke(); return; }
    ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(x, Y(fy) + u * 0.8, u * 0.3, u * 0.1, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; Util.redondeado(ctx, x - u * 0.3, y - u * 0.25, u * 0.6, u * 0.65, u * 0.15); ctx.fill();
    ctx.strokeStyle = "#d8d8e8"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ff3b4e"; ctx.fillRect(x - u * 0.06, y - u * 0.38, u * 0.12, u * 0.14);
    ctx.fillStyle = "#ff9f1a"; ctx.beginPath(); ctx.moveTo(x - u * 0.08, y - u * 0.02); ctx.lineTo(x + u * 0.08, y - u * 0.02); ctx.lineTo(x, y + u * 0.1); ctx.fill();
    ctx.fillStyle = "#1a1030"; ctx.fillRect(x - u * 0.18, y - u * 0.14, u * 0.07, u * 0.07); ctx.fillRect(x + u * 0.11, y - u * 0.14, u * 0.07, u * 0.07);
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { const [x, y] = pos(e); toque = { x, y }; }
  function arriba(e) {
    if (!toque) return;
    const [x, y] = pos(e), dx = x - toque.x, dy = y - toque.y; toque = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return mover(0, 1);
    if (Math.abs(dx) > Math.abs(dy)) mover(Math.sign(dx), 0); else mover(0, dy < 0 ? 1 : -1);
  }
  function tecla(e) { const m = { ArrowUp: [0, 1], ArrowDown: [0, -1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.code]; if (m && L) { e.preventDefault(); mover(...m); } }

  App.registrar({
    id: "calle",
    nombre: { es: "Cruzar la calle", en: "Road Hopper", pt: "Atravessar a rua" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointerup", arriba);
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
