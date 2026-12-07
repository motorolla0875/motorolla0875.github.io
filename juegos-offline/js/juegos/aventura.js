// ── AVENTURA (plataformas estilo Wonder Boy) ──
// Corré con ◀ ▶, saltá con ⬆ y tirá el hacha con 🪓. Comé fruta para no quedarte sin energía.
// Saltale encima a los bichos o pegales con el hacha. Cuidado con los pozos y el fuego. Llegá a la bandera.

(() => {
  const VEL = 6.2, SALTO = 14.2, G = 36, W_ = 0.7, H_ = 0.95;
  let A, L, raf, tAnt, nivel, suelo, plataformas, bichos, frutas, fuegos, hachas, heroe, vidas, energia, puntos, estado, cam, largo, dedos, botonesP, tema, efectos, inicioX;
  const FR = ["🍎", "🍌", "🍇", "🍓", "🍉", "🍒", "🍍"];
  const TEMAS = [
    { cielo: ["#5ec8ff", "#d8f4ff"], cerro: "#8fd06a", pasto: "#5ec94a", tierra: "#b97a3e", borde: "#7a4a1e" },
    { cielo: ["#ffb36b", "#ffe8c0"], cerro: "#e0a060", pasto: "#e8c05a", tierra: "#c28a4a", borde: "#8a5a2a" },
    { cielo: ["#2a1a6a", "#6a3cc4"], cerro: "#4a2a8a", pasto: "#3ca8a8", tierra: "#3a2a5a", borde: "#1a1030" },
    { cielo: ["#a8e8ff", "#ffffff"], cerro: "#d8f0ff", pasto: "#f4fbff", tierra: "#8ab0d8", borde: "#5a7aa8" },
  ];

  function armar(n) {
    nivel = n; tema = TEMAS[(n - 1) % TEMAS.length];
    const rnd = Util.semilla(n * 577 + 21);
    largo = 110 + n * 20;
    suelo = new Array(largo + 20).fill(2);
    plataformas = []; bichos = []; frutas = []; fuegos = []; hachas = []; efectos = [];
    let x = 12, h = 2;
    while (x < largo - 8) {
      const r = rnd();
      if (r < 0.22 && x > 16) { // pozo
        const w = 2 + Math.floor(rnd() * Math.min(3, 1 + n / 3));
        for (let i = 0; i < w; i++) suelo[x + i] = 0;
        if (w >= 3 && rnd() < 0.5) plataformas.push({ x: x + 1, y: h, w: Math.max(1, w - 2) });
        x += w;
      } else if (r < 0.4) { // escalón
        h = Math.max(1, Math.min(5, h + (rnd() < 0.5 ? 1 : -1) * (1 + Math.floor(rnd() * 1.5))));
        const w = 4 + Math.floor(rnd() * 5);
        for (let i = 0; i < w; i++) suelo[x + i] = h;
        x += w;
      } else if (r < 0.55) { // plataformas flotantes con fruta
        const w = 6 + Math.floor(rnd() * 4);
        for (let i = 0; i < w; i++) suelo[x + i] = h;
        const py = h + 1;
        plataformas.push({ x: x + 1, y: py, w: 3 });
        frutas.push({ x: x + 2.5, y: py + 1.6, t: Math.floor(rnd() * FR.length) });
        x += w;
      } else { // llano con bichos
        const w = 6 + Math.floor(rnd() * 6);
        for (let i = 0; i < w; i++) suelo[x + i] = h;
        const tipo = rnd();
        if (tipo < 0.35) bichos.push({ t: "caracol", x: x + w - 2, y: h, vx: -1.2, vivo: true });
        else if (tipo < 0.6 && n >= 2) bichos.push({ t: "abeja", x: x + w - 2, y: h + 1.5, y0: h + 1.5, vx: -2.2, vivo: true, f: rnd() * 6 });
        else if (tipo < 0.8 && n >= 3) bichos.push({ t: "rana", x: x + w - 2, y: h, vx: 0, vy: 0, vivo: true, salta: 1 + rnd() });
        else if (n >= 2) fuegos.push({ x: x + Math.floor(w / 2), y: h });
        frutas.push({ x: x + 1.5, y: h + 1.2, t: Math.floor(rnd() * FR.length) });
        x += w;
      }
    }
    for (let i = x; i < suelo.length; i++) suelo[i] = h;
    inicioX = 2;
    vidas = 3; puntos = 0;
    reset();
  }
  function reset() {
    heroe = { x: inicioX, y: suelo[Math.floor(inicioX)] + 0.01, vx: 0, vy: 0, dir: 1, piso: true, paso: 0, golpe: 0 };
    energia = 100; estado = "juega"; cam = heroe.x; dedos = {}; hachas = [];
    sub();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + "❤️".repeat(Math.max(0, vidas)) + "  ·  " + puntos); }

  function solido(tx, ty) {
    if (ty < 0) return tx >= 0 && tx < suelo.length && suelo[tx] > 0 ? false : false;
    if (tx < 0) return true;
    if (tx < suelo.length && ty < suelo[tx]) return true;
    for (const p of plataformas) if (ty === p.y && tx >= p.x && tx < p.x + p.w) return true;
    return false;
  }

  function moverCuerpo(c, w, h, dt) {
    c.x += c.vx * dt;
    // horizontal
    const y0 = Math.floor(c.y + 0.02), y1 = Math.floor(c.y + h - 0.02);
    if (c.vx > 0) { const tx = Math.floor(c.x + w / 2); for (let ty = y0; ty <= y1; ty++) if (solido(tx, ty)) { c.x = tx - w / 2 - 0.001; c.vx = 0; c.choco = true; break; } }
    if (c.vx < 0) { const tx = Math.floor(c.x - w / 2); for (let ty = y0; ty <= y1; ty++) if (solido(tx, ty)) { c.x = tx + 1 + w / 2 + 0.001; c.vx = 0; c.choco = true; break; } }
    c.vy -= G * dt; c.y += c.vy * dt;
    const x0 = Math.floor(c.x - w / 2 + 0.02), x1 = Math.floor(c.x + w / 2 - 0.02);
    c.piso = false;
    if (c.vy <= 0) { const ty = Math.floor(c.y); for (let tx = x0; tx <= x1; tx++) if (solido(tx, ty)) { c.y = ty + 1; c.vy = 0; c.piso = true; break; } }
    else { const ty = Math.floor(c.y + h); for (let tx = x0; tx <= x1; tx++) if (solido(tx, ty)) { c.y = ty - h; c.vy = 0; break; } }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      const ctl = controles();
      heroe.vx = (ctl.der ? VEL : 0) - (ctl.izq ? VEL : 0);
      if (heroe.vx) heroe.dir = Math.sign(heroe.vx);
      if (ctl.salta && heroe.piso) { heroe.vy = SALTO; A.sonido("toque"); }
      if (!ctl.salta && heroe.vy > 4) heroe.vy -= G * 0.9 * dt; // salto corto si suelta
      if (ctl.tira && !heroe.tiro && hachas.length < 2) { hachas.push({ x: heroe.x + heroe.dir * 0.4, y: heroe.y + 0.7, vx: heroe.dir * 11 + heroe.vx * 0.3, vy: 6, r: 0 }); A.sonido("caer"); }
      heroe.tiro = ctl.tira;
      moverCuerpo(heroe, W_, H_, dt);
      heroe.x = Math.max(0.5, heroe.x);
      if (heroe.piso && heroe.vx) heroe.paso += dt * 12;
      energia -= dt * (2.2 + nivel * 0.15);
      // hachas
      for (const a of hachas) { a.vy -= G * 0.8 * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.r += dt * 18; if (solido(Math.floor(a.x), Math.floor(a.y)) || a.y < -2 || Math.abs(a.x - heroe.x) > 14) a.fin = true; }
      // bichos
      for (const b of bichos) {
        if (!b.vivo) { b.cae = (b.cae || 0) + dt; continue; }
        if (Math.abs(b.x - heroe.x) > 16) continue;
        if (b.t === "caracol") { const antes = b.x; b.vy = b.vy || 0; moverCuerpo(b, 0.9, 0.7, dt); if (b.choco || !solido(Math.floor(b.x + Math.sign(b.vx) * 0.6), Math.floor(b.y) - 1)) { b.vx = -b.vx; b.choco = false; if (!solido(Math.floor(b.x), Math.floor(b.y) - 1)) b.x = antes; } }
        else if (b.t === "abeja") { b.f += dt * 3; b.x += b.vx * dt * 0.5; b.y = b.y0 + Math.sin(b.f) * 1.2; if (Math.abs(b.x - heroe.x) > 6 && b.x < heroe.x - 6) b.vx = Math.abs(b.vx); }
        else if (b.t === "rana") { b.salta -= dt; if (b.salta <= 0 && b.piso) { b.vy = 12; b.vx = heroe.x < b.x ? -2.5 : 2.5; b.salta = 1.4; } moverCuerpo(b, 0.8, 0.7, dt); if (b.piso) b.vx = 0; }
        for (const a of hachas) if (!a.fin && Math.abs(a.x - b.x) < 0.7 && Math.abs(a.y - (b.y + 0.4)) < 0.7) { a.fin = true; matar(b); }
        if (!b.vivo) continue;
        const dx = Math.abs(heroe.x - b.x), dy = heroe.y - (b.y + 0.4);
        if (dx < 0.75 && dy > -0.9 && dy < 0.7) {
          if (heroe.vy < -1 && dy > 0.1) { matar(b); heroe.vy = 9; }
          else if (heroe.golpe <= 0) return morir(), (raf = requestAnimationFrame(bucle));
        }
      }
      hachas = hachas.filter((a) => !a.fin);
      for (const f of fuegos) if (Math.abs(heroe.x - (f.x + 0.5)) < 0.6 && heroe.y < f.y + 0.8) return morir(), (raf = requestAnimationFrame(bucle));
      for (const f of frutas) if (!f.comida && Math.abs(heroe.x - f.x) < 0.7 && Math.abs(heroe.y + 0.5 - f.y) < 0.9) { f.comida = true; energia = Math.min(100, energia + 18); puntos += 50; A.sonido("moneda"); efectos.push({ x: f.x, y: f.y, s: "+50", t: performance.now() }); sub(); }
      if (heroe.y < -3 || energia <= 0) return morir(), (raf = requestAnimationFrame(bucle));
      if (heroe.x > largo + 2) { ganar(); }
      // punto de control a mitad de camino
      if (heroe.x > largo / 2 && inicioX < largo / 2 && heroe.piso && suelo[Math.floor(heroe.x)] > 0 && Math.abs(heroe.y - suelo[Math.floor(heroe.x)]) < 0.05) { inicioX = Math.floor(heroe.x); efectos.push({ x: heroe.x, y: heroe.y + 2, s: "✔", t: performance.now() }); A.sonido("estrella"); }
    }
    cam += (heroe.x + 2 - cam) * Math.min(1, dt * 6);
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function matar(b) { b.vivo = false; puntos += 100; A.sonido("pop"); efectos.push({ x: b.x, y: b.y + 1, s: "+100", t: performance.now() }); sub(); }
  function morir() {
    if (estado !== "juega") return;
    estado = "muere"; vidas--; A.sonido("error"); heroe.vy = 10; sub();
    const fin = vidas <= 0;
    setTimeout(() => {
      if (!L) return;
      if (fin) { estado = "fin"; A.sonido("pierde"); A.ventana({ titulo: A.t("perdiste"), texto: A.t("puntos") + ": " + puntos, botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }); }
      else reset();
    }, 1200);
  }
  function ganar() {
    estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1);
    A.ventana({ titulo: A.t("ganaste"), texto: A.t("puntos") + ": " + puntos, estrellas: vidas, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] });
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, u = Math.min(W / 10, (H - 110) / 9), ahora = performance.now();
    const baseY = H - 110 - u * 0.5;
    const X = (x) => W * 0.35 + (x - cam) * u, Y = (y) => baseY - y * u;
    if (estado === "muere") { heroe.vy -= G * 0.016; heroe.y += heroe.vy * 0.016; }
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, tema.cielo[0]); g.addColorStop(1, tema.cielo[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // cerros
    ctx.fillStyle = tema.cerro;
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let px = 0; px <= W; px += 8) { const wx = cam * 0.3 + px / u; ctx.lineTo(px, baseY - u * 2 - Math.sin(wx * 0.4) * u * 1.2 - Math.sin(wx * 0.13) * u * 1.5); }
    ctx.lineTo(W, H); ctx.fill();
    // nubes
    ctx.fillStyle = "rgba(255,255,255,.85)";
    for (let i = 0; i < 5; i++) { const x = ((i * 220 - cam * u * 0.15) % (W + 200) + W + 200) % (W + 200) - 100, y = 40 + (i % 3) * 40; ctx.beginPath(); ctx.arc(x, y, 18, 0, 7); ctx.arc(x + 20, y - 8, 22, 0, 7); ctx.arc(x + 42, y, 18, 0, 7); ctx.fill(); }
    // suelo
    const x0 = Math.max(0, Math.floor(cam - W * 0.35 / u) - 1), x1 = Math.min(suelo.length - 1, Math.ceil(cam + W * 0.65 / u) + 1);
    for (let x = x0; x <= x1; x++) {
      const h = suelo[x]; if (!h) continue;
      ctx.fillStyle = tema.tierra; ctx.fillRect(X(x), Y(h), u + 1, H - Y(h));
      ctx.fillStyle = tema.pasto; ctx.fillRect(X(x), Y(h), u + 1, u * 0.3);
      ctx.fillStyle = "rgba(0,0,0,.08)"; for (let y = 0; y < h; y++) if ((x + y) % 2) ctx.fillRect(X(x), Y(y + 1), u, u);
    }
    for (const p of plataformas) {
      if (p.x > x1 || p.x + p.w < x0) continue;
      ctx.fillStyle = tema.borde; Util.redondeado(ctx, X(p.x), Y(p.y + 1), p.w * u, u * 0.55, 6); ctx.fill();
      ctx.fillStyle = tema.pasto; Util.redondeado(ctx, X(p.x), Y(p.y + 1), p.w * u, u * 0.22, 6); ctx.fill();
    }
    // bandera
    const fh = suelo[largo + 1] || 2;
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(X(largo + 2), Y(fh)); ctx.lineTo(X(largo + 2), Y(fh + 4)); ctx.stroke();
    ctx.fillStyle = "#ff4d5e"; ctx.beginPath(); ctx.moveTo(X(largo + 2), Y(fh + 4)); ctx.lineTo(X(largo + 3.4), Y(fh + 3.5) + Math.sin(t / 200) * 3); ctx.lineTo(X(largo + 2), Y(fh + 3)); ctx.fill();
    // fuego
    for (const f of fuegos) {
      const x = X(f.x + 0.5), y = Y(f.y);
      ctx.fillStyle = "#6b3e14"; ctx.fillRect(x - u * 0.35, y - u * 0.15, u * 0.7, u * 0.15);
      for (const [c, k] of [["#ff4d1a", 1], ["#ffc531", 0.6]]) { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(x - u * 0.3 * k, y - u * 0.1); ctx.quadraticCurveTo(x, y - u * (0.9 + Math.sin(t / 90) * 0.15) * k, x + u * 0.3 * k, y - u * 0.1); ctx.fill(); }
    }
    // frutas
    ctx.font = `${Math.round(u * 0.7)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const f of frutas) if (!f.comida && f.x > x0 && f.x < x1 + 1) ctx.fillText(FR[f.t], X(f.x), Y(f.y) + Math.sin(t / 250 + f.x) * 3);
    // bichos
    for (const b of bichos) {
      if (b.x < x0 - 1 || b.x > x1 + 1) continue;
      if (!b.vivo && b.cae > 0.6) continue;
      const x = X(b.x), y = Y(b.y) + (b.vivo ? 0 : b.cae * b.cae * u * 6);
      ctx.save(); ctx.translate(x, y); if (!b.vivo) ctx.rotate(Math.PI);
      if (b.t === "caracol") {
        ctx.fillStyle = "#ffc58a"; Util.redondeado(ctx, -u * 0.45, -u * 0.25, u * 0.9, u * 0.25, 6); ctx.fill();
        ctx.fillStyle = "#a45bff"; ctx.beginPath(); ctx.arc(u * 0.05, -u * 0.45, u * 0.32, 0, 7); ctx.fill();
        ctx.strokeStyle = "#5a24a8"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(u * 0.05, -u * 0.45, u * 0.16, 0, 5); ctx.stroke();
        ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(-u * 0.38 * Math.sign(-b.vx || 1), -u * 0.32, 3, 0, 7); ctx.fill();
      } else if (b.t === "abeja") {
        ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.ellipse(0, -u * 0.4, u * 0.38, u * 0.28, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#1a1030"; ctx.fillRect(-u * 0.1, -u * 0.66, u * 0.1, u * 0.52); ctx.fillRect(u * 0.12, -u * 0.64, u * 0.08, u * 0.48);
        ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.beginPath(); ctx.ellipse(0, -u * 0.75 - Math.abs(Math.sin(t / 40)) * 4, u * 0.2, u * 0.12, 0, 0, 7); ctx.fill();
      } else {
        ctx.fillStyle = "#3ccf4e"; ctx.beginPath(); ctx.ellipse(0, -u * 0.32, u * 0.42, u * 0.32, 0, 0, 7); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-u * 0.18, -u * 0.62, u * 0.12, 0, 7); ctx.arc(u * 0.18, -u * 0.62, u * 0.12, 0, 7); ctx.fill();
        ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(-u * 0.18, -u * 0.62, u * 0.06, 0, 7); ctx.arc(u * 0.18, -u * 0.62, u * 0.06, 0, 7); ctx.fill();
      }
      ctx.restore();
    }
    // hachas
    for (const a of hachas) { ctx.save(); ctx.translate(X(a.x), Y(a.y)); ctx.rotate(a.r); ctx.fillStyle = "#8a5a2a"; ctx.fillRect(-2, -u * 0.25, 4, u * 0.5); ctx.fillStyle = "#c0c8d8"; ctx.beginPath(); ctx.moveTo(2, -u * 0.25); ctx.lineTo(u * 0.25, -u * 0.3); ctx.lineTo(u * 0.25, 0); ctx.lineTo(2, -u * 0.05); ctx.fill(); ctx.restore(); }
    // héroe
    dibujarHeroe(ctx, X(heroe.x), Y(heroe.y), u, t);
    efectos = efectos.filter((e) => ahora - e.t < 800);
    for (const e of efectos) { const q = (ahora - e.t) / 800; ctx.globalAlpha = 1 - q; ctx.fillStyle = "#fff"; ctx.font = "800 16px Fredoka, sans-serif"; ctx.fillText(e.s, X(e.x), Y(e.y) - q * 30); ctx.globalAlpha = 1; }
    // energía
    const bw = Math.min(220, W - 40), bx = (W - bw) / 2;
    ctx.fillStyle = "rgba(0,0,0,.3)"; Util.redondeado(ctx, bx, 10, bw, 14, 7); ctx.fill();
    ctx.fillStyle = energia > 40 ? "#3ccf4e" : energia > 20 ? "#ffc531" : "#ff4d5e"; Util.redondeado(ctx, bx, 10, Math.max(14, (bw * Math.max(0, energia)) / 100), 14, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "13px sans-serif"; ctx.fillText("🍎", bx - 14, 17);
    // botones
    botonesP = armarBotones();
    for (const b of botonesP) {
      const act = Object.values(dedos).includes(b.k);
      ctx.fillStyle = act ? "rgba(255,255,255,.6)" : "rgba(255,255,255,.3)"; Util.redondeado(ctx, b.x, b.y, b.w, b.h, 18); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.font = `800 ${Math.round(b.h * 0.42)}px Fredoka, sans-serif`; ctx.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 2);
    }
  }

  function dibujarHeroe(ctx, x, y, u, t) {
    const d = heroe.dir, p = Math.sin(heroe.paso) * (heroe.piso ? 1 : 0);
    ctx.save(); ctx.translate(x, y); ctx.scale(d, 1);
    if (estado === "muere") ctx.rotate(Math.PI);
    // piernas
    ctx.strokeStyle = "#3d5aa8"; ctx.lineWidth = u * 0.14; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-u * 0.08, -u * 0.35); ctx.lineTo(-u * 0.12 + p * u * 0.15, -u * 0.05); ctx.moveTo(u * 0.08, -u * 0.35); ctx.lineTo(u * 0.12 - p * u * 0.15, -u * 0.05); ctx.stroke();
    // cuerpo
    ctx.fillStyle = "#ff4d5e"; Util.redondeado(ctx, -u * 0.24, -u * 0.72, u * 0.48, u * 0.42, 8); ctx.fill();
    // brazo
    ctx.strokeStyle = "#ffd0a8"; ctx.lineWidth = u * 0.11; ctx.beginPath(); ctx.moveTo(0, -u * 0.6); ctx.lineTo(u * 0.25, -u * 0.45 - (heroe.tiro ? u * 0.25 : 0)); ctx.stroke();
    // cabeza
    ctx.fillStyle = "#ffd0a8"; ctx.beginPath(); ctx.arc(0, -u * 0.98, u * 0.3, 0, 7); ctx.fill();
    ctx.fillStyle = "#ffc531"; ctx.beginPath(); ctx.arc(-u * 0.02, -u * 1.08, u * 0.3, Math.PI, 0); ctx.fill();
    ctx.fillRect(0, -u * 1.1, u * 0.42, u * 0.08);
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(u * 0.13, -u * 0.98, u * 0.05, 0, 7); ctx.fill();
    ctx.strokeStyle = "#a8402a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(u * 0.1, -u * 0.88, u * 0.08, 0.2, 2.6); ctx.stroke();
    ctx.restore();
  }

  function armarBotones() {
    const h = 70, y = L.h - h - 14, w = Math.min(84, (L.w - 50) / 4), lista = [];
    lista.push({ x: 10, y, w, h, t: "◀", k: "izq" }, { x: 18 + w, y, w, h, t: "▶", k: "der" });
    lista.push({ x: L.w - 10 - w, y, w, h, t: "⬆", k: "salta" }, { x: L.w - 18 - 2 * w, y, w, h, t: "🪓", k: "tira" });
    return lista;
  }
  let teclas = {};
  function controles() {
    const v = Object.values(dedos);
    return { izq: v.includes("izq") || teclas.izq, der: v.includes("der") || teclas.der, salta: v.includes("salta") || teclas.salta, tira: v.includes("tira") || teclas.tira };
  }
  function buscar(e) { const r = L.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; const b = (botonesP || []).find((b) => x >= b.x - 6 && x <= b.x + b.w + 6 && y >= b.y - 14 && y <= b.y + b.h + 10); return b ? b.k : null; }
  function abajo(e) { dedos[e.pointerId] = buscar(e); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }
  function mueve(e) { if (e.pointerId in dedos) dedos[e.pointerId] = buscar(e); }
  function arriba(e) { delete dedos[e.pointerId]; }
  function tecla(e) {
    if (!L) return;
    const k = { ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "salta", Space: "salta", KeyX: "tira", KeyZ: "tira", KeyA: "izq", KeyD: "der", KeyW: "salta" }[e.code];
    if (!k) return; e.preventDefault(); teclas[k] = e.type === "keydown";
  }

  App.registrar({
    id: "aventura",
    nombre: { es: "Aventura en la isla", en: "Island Adventure", pt: "Aventura na ilha" },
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
