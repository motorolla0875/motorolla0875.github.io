// ── PARKOUR (estilo Vex) ──
// Corré con ◀ ▶ y saltá con ⬆. Si estás pegado a una pared en el aire, volvé a saltar para rebotar en ella.
// Esquivá pinches y sierras y llegá a la bandera. Cada vez que caés volvés a empezar el nivel.

(() => {
  const NIV = [
    [
      "........................................",
      "........................................",
      "........................................",
      "........................................",
      "........................................",
      "........................................",
      "...........................S............",
      "......................###...............",
      "..................................E.....",
      "............###...###...........#####...",
      "P....^^.....................^^..........",
      "##########...########.....######.#######",
    ],
    [
      "........................................",
      "...............................E........",
      ".............................#####......",
      "........................#..#............",
      "........................#..#............",
      "........................#..#............",
      "........................#..#............",
      "..............M.........#..#............",
      "........................#..#............",
      "........##.................#............",
      "P....^...........^^........#............",
      "###########....######################...",
    ],
    [
      "........................................",
      "........................................",
      "........................................",
      "........................................",
      "........................................",
      "........................................",
      "..........S.........S..........S........",
      "........................................",
      "...................................E....",
      "....###.....###.....###.....###.#######.",
      "P.^.....^^.....^^......^^......#........",
      "######.######.#####.######.####.########",
    ],
  ];
  const VEL = 6.2, SALTO = 15.5, G = 38, AN = 0.62, AL = 0.9;
  let A, L, raf, tAnt, nivel, mapa, pj, inicio, meta, sierras, estado, muertes, dedos, botonesP, teclas, cam, saltoPrevio, empuje, tiempo, polvo;

  function armar(n) {
    nivel = n;
    mapa = NIV[(n - 1) % NIV.length].map((f) => f.split(""));
    sierras = [];
    mapa.forEach((f, y) => f.forEach((ch, x) => {
      if (ch === "P") { inicio = { x: x + 0.5, y: y + 1 }; f[x] = "."; }
      if (ch === "E") { meta = { x: x + 0.5, y: y + 1 }; f[x] = "."; }
      if (ch === "S" || ch === "M") { sierras.push({ x0: x + 0.5, y: y + 0.5, x: x + 0.5, mueve: ch === "M", r: 0.62, fase: 0 }); f[x] = "."; }
    }));
    muertes = 0; tiempo = 0; dedos = {}; polvo = [];
    reset();
    sub();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  💀 " + muertes); }
  function reset() { pj = { x: inicio.x, y: inicio.y, vx: 0, vy: 0, piso: false, pared: 0, dir: 1 }; estado = "juega"; cam = pj.x; saltoPrevio = false; empuje = 0; }

  const celda = (x, y) => (x < 0 ? "#" : y < 0 || x >= mapa[0].length || y >= mapa.length ? "." : mapa[y][x]);
  const solida = (x, y) => celda(x, y) === "#";

  function morir() {
    if (estado !== "juega") return;
    estado = "muere"; muertes++; sub(); A.sonido("error"); navigator.vibrate && navigator.vibrate(60);
    for (let i = 0; i < 12; i++) polvo.push({ x: pj.x, y: pj.y - 0.4, vx: (Math.random() - 0.5) * 8, vy: -Math.random() * 8, t: performance.now() });
    setTimeout(() => { if (L) reset(); }, 450);
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.025, (t - (tAnt || t)) / 1000);
    tAnt = t;
    for (const s of sierras) { s.fase += dt; if (s.mueve) s.x = s.x0 + Math.sin(s.fase * (1.4 + nivel * 0.1)) * 3; }
    if (estado === "juega" && dt > 0) {
      tiempo += dt;
      const c = controles();
      const quiere = (c.der ? 1 : 0) - (c.izq ? 1 : 0);
      if (empuje > 0) empuje -= dt; else pj.vx = quiere * VEL;
      if (quiere) pj.dir = quiere;
      const nuevoSalto = c.salta && !saltoPrevio;
      saltoPrevio = c.salta;
      if (nuevoSalto) {
        if (pj.piso) { pj.vy = -SALTO; A.sonido("toque"); }
        else if (pj.pared) { pj.vy = -SALTO * 0.92; pj.vx = -pj.pared * VEL * 1.05; empuje = 0.2; pj.dir = -pj.pared; A.sonido("toque"); }
      }
      if (!c.salta && pj.vy < -4) pj.vy += G * 0.8 * dt;
      // horizontal
      pj.x += pj.vx * dt; pj.pared = 0;
      const y0 = Math.floor(pj.y - AL + 0.05), y1 = Math.floor(pj.y - 0.05);
      for (let ty = y0; ty <= y1; ty++) {
        if (solida(Math.floor(pj.x + AN / 2), ty)) { pj.x = Math.floor(pj.x + AN / 2) - AN / 2 - 0.001; pj.pared = 1; }
        if (solida(Math.floor(pj.x - AN / 2), ty)) { pj.x = Math.floor(pj.x - AN / 2) + 1 + AN / 2 + 0.001; pj.pared = -1; }
      }
      // pegado a la pared con el dedo hacia ella: también cuenta aunque no se mueva
      if (!pj.pared) { if (solida(Math.floor(pj.x + AN / 2 + 0.05), y1) && quiere > 0) pj.pared = 1; if (solida(Math.floor(pj.x - AN / 2 - 0.05), y1) && quiere < 0) pj.pared = -1; }
      // vertical
      pj.vy += G * dt;
      if (pj.pared && pj.vy > 3 && quiere === pj.pared) pj.vy = 3; // se desliza lento por la pared
      pj.vy = Math.min(20, pj.vy); pj.y += pj.vy * dt;
      const x0 = Math.floor(pj.x - AN / 2 + 0.03), x1 = Math.floor(pj.x + AN / 2 - 0.03);
      pj.piso = false;
      if (pj.vy >= 0) { const ty = Math.floor(pj.y); for (let tx = x0; tx <= x1; tx++) if (solida(tx, ty)) { pj.y = ty; pj.vy = 0; pj.piso = true; } }
      else { const ty = Math.floor(pj.y - AL); for (let tx = x0; tx <= x1; tx++) if (solida(tx, ty)) { pj.y = ty + 1 + AL; pj.vy = 0; } }
      if (pj.piso) pj.pared = 0;
      // peligros
      for (let tx = x0; tx <= x1; tx++) for (let ty = y0; ty <= Math.floor(pj.y - 0.01); ty++) if (celda(tx, ty) === "^" && pj.y > ty + 0.5) morir();
      for (const s of sierras) if (Math.hypot(pj.x - s.x, pj.y - AL / 2 - s.y) < s.r + 0.3) morir();
      if (pj.y > mapa.length + 2) morir();
      if (Math.abs(pj.x - meta.x) < 0.6 && Math.abs(pj.y - meta.y) < 1.2 && estado === "juega") ganar();
    }
    cam += (pj.x - cam) * Math.min(1, dt * 8);
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function ganar() {
    estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1);
    A.ventana({ titulo: A.t("ganaste"), texto: "💀 " + muertes + "  ·  ⏱ " + tiempo.toFixed(1) + " s", estrellas: muertes === 0 ? 3 : muertes <= 3 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] });
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, c = Math.min((H - 110) / mapa.length, W / 9), y0 = (H - 100 - c * mapa.length) / 2;
    const X = (x) => W * 0.4 + (x - cam) * c, Y = (y) => y0 + y * c, ahora = performance.now();
    ctx.fillStyle = "#e8eef8"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(0,0,0,.05)"; ctx.lineWidth = 1;
    for (let x = Math.floor(cam - 10); x < cam + 12; x++) { ctx.beginPath(); ctx.moveTo(X(x), 0); ctx.lineTo(X(x), H); ctx.stroke(); }
    for (let y = 0; y <= mapa.length; y++) for (let x = Math.max(0, Math.floor(cam - W * 0.4 / c) - 1); x < Math.min(mapa[0].length, cam + W * 0.6 / c + 1); x++) {
      const ch = mapa[y] && mapa[y][x];
      if (ch === "#") { ctx.fillStyle = "#2a2a3a"; ctx.fillRect(X(x), Y(y), c + 0.5, c + 0.5); ctx.fillStyle = "#3a3a50"; ctx.fillRect(X(x) + 2, Y(y) + 2, c - 4, c * 0.2); }
      if (ch === "^") { ctx.fillStyle = "#2a2a3a"; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(X(x) + (k * c) / 3, Y(y) + c); ctx.lineTo(X(x) + ((k + 0.5) * c) / 3, Y(y) + c * 0.45); ctx.lineTo(X(x) + ((k + 1) * c) / 3, Y(y) + c); ctx.fill(); } }
    }
    for (const s of sierras) {
      ctx.save(); ctx.translate(X(s.x), Y(s.y)); ctx.rotate(t / 80);
      ctx.fillStyle = "#c0c8d8"; ctx.beginPath();
      for (let i = 0; i < 16; i++) { const a = (i * Math.PI) / 8, r = i % 2 ? s.r * c * 0.8 : s.r * c; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      ctx.fill(); ctx.fillStyle = "#6a7388"; ctx.beginPath(); ctx.arc(0, 0, s.r * c * 0.3, 0, 7); ctx.fill();
      ctx.restore();
      if (s.mueve) { ctx.strokeStyle = "rgba(0,0,0,.15)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(s.x0 - 3), Y(s.y)); ctx.lineTo(X(s.x0 + 3), Y(s.y)); ctx.stroke(); }
    }
    // bandera
    ctx.strokeStyle = "#2a2a3a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(X(meta.x), Y(meta.y)); ctx.lineTo(X(meta.x), Y(meta.y - 1.8)); ctx.stroke();
    ctx.fillStyle = "#3ccf4e"; ctx.beginPath(); ctx.moveTo(X(meta.x), Y(meta.y - 1.8)); ctx.lineTo(X(meta.x + 0.9), Y(meta.y - 1.55) + Math.sin(t / 150) * 2); ctx.lineTo(X(meta.x), Y(meta.y - 1.3)); ctx.fill();
    // muñeco de palitos
    if (estado !== "muere") {
      const x = X(pj.x), y = Y(pj.y), h = c * AL, cor = pj.piso && pj.vx ? Math.sin(t / 60) : 0;
      ctx.strokeStyle = "#1a1030"; ctx.lineWidth = Math.max(3, c * 0.09); ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(x, y - h * 0.85, h * 0.15, 0, 7); ctx.fillStyle = "#1a1030"; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x, y - h * 0.7); ctx.lineTo(x + pj.dir * h * 0.05, y - h * 0.35);
      ctx.moveTo(x + pj.dir * h * 0.05, y - h * 0.35); ctx.lineTo(x - h * 0.18 * cor, y);
      ctx.moveTo(x + pj.dir * h * 0.05, y - h * 0.35); ctx.lineTo(x + h * 0.18 * cor + pj.dir * (pj.piso ? 0 : h * 0.15), y - (pj.piso ? 0 : h * 0.1));
      const brazo = pj.pared ? -0.5 : cor;
      ctx.moveTo(x, y - h * 0.62); ctx.lineTo(x + pj.dir * h * 0.25, y - h * 0.45 + brazo * h * 0.1);
      ctx.moveTo(x, y - h * 0.62); ctx.lineTo(x - pj.dir * h * 0.22, y - h * 0.48 - brazo * h * 0.1);
      ctx.stroke();
    }
    polvo = polvo.filter((p) => ahora - p.t < 500);
    for (const p of polvo) { const q = (ahora - p.t) / 1000; ctx.fillStyle = "#1a1030"; ctx.fillRect(X(p.x + p.vx * q), Y(p.y + p.vy * q + 20 * q * q), 4, 4); }
    // botones
    botonesP = armarBotones();
    for (const b of botonesP) {
      const act = Object.values(dedos).includes(b.k) || teclas[b.k];
      ctx.fillStyle = act ? "rgba(42,42,58,.6)" : "rgba(42,42,58,.3)"; Util.redondeado(ctx, b.x, b.y, b.w, b.h, 18); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(b.h * 0.42)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 2);
    }
  }

  function armarBotones() { const h = 72, y = L.h - h - 12, w = Math.min(86, (L.w - 50) / 3.2); return [{ x: 10, y, w, h, t: "◀", k: "izq" }, { x: 18 + w, y, w, h, t: "▶", k: "der" }, { x: L.w - 10 - w * 1.3, y, w: w * 1.3, h, t: "⬆", k: "salta" }]; }
  function controles() { const v = Object.values(dedos); return { izq: v.includes("izq") || !!teclas.izq, der: v.includes("der") || !!teclas.der, salta: v.includes("salta") || !!teclas.salta }; }
  function buscar(e) { const r = L.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const b = (botonesP || []).find((b) => x >= b.x - 8 && x <= b.x + b.w + 8 && y >= b.y - 20 && y <= b.y + b.h + 10); return b ? b.k : null; }
  function abajo(e) { dedos[e.pointerId] = buscar(e); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }
  function mueve(e) { if (e.pointerId in dedos) dedos[e.pointerId] = buscar(e); }
  function arriba(e) { delete dedos[e.pointerId]; }
  function tecla(e) { if (!L) return; const k = { ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "salta", Space: "salta" }[e.code]; if (!k) return; e.preventDefault(); teclas[k] = e.type === "keydown"; }

  App.registrar({
    id: "parkour",
    nombre: { es: "Parkour", en: "Parkour Run", pt: "Parkour" },
    iniciar(api) {
      A = api; teclas = {};
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      window.addEventListener("keydown", tecla); window.addEventListener("keyup", tecla);
      armar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("keydown", tecla); window.removeEventListener("keyup", tecla); },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
