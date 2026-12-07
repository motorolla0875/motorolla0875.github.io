// ── HELADO MALO (estilo Bad Ice-Cream) ──
// Juntá todas las frutas. Con ❄️ creás una fila de hielo hacia donde mirás (o la rompés si ya hay hielo).
// El hielo frena a los bichos. Si un bicho te toca, perdés.

(() => {
  const C = 11, F = 13;
  const FRUTAS = ["🍌", "🍇", "🍒", "🍉", "🍓", "🍋"];
  let A, L, raf, tAnt, nivel, muro, hielo, frutas, ola, olas, yo, bichos, estado, dedos, botonesP, teclas, efectos;

  function armar(n) {
    nivel = n;
    muro = Array.from({ length: F }, (_, y) => Array.from({ length: C }, (_, x) => x === 0 || y === 0 || x === C - 1 || y === F - 1));
    const forma = (n - 1) % 3;
    for (let y = 2; y < F - 2; y++) for (let x = 2; x < C - 2; x++) {
      if (forma === 0 && x % 4 === 2 && y % 4 === 2) muro[y][x] = true;
      if (forma === 1 && (x === 3 || x === C - 4) && y > 3 && y < F - 4) muro[y][x] = true;
      if (forma === 2 && y === 6 && x > 2 && x < C - 3 && x !== 5) muro[y][x] = true;
    }
    hielo = Array.from({ length: F }, () => new Array(C).fill(false));
    for (let y = 1; y < F - 1; y++) for (let x = 1; x < C - 1; x++) if (!muro[y][x] && (x === 2 || x === C - 3) && y >= 3 && y <= F - 4 && Math.random() < 0.6) hielo[y][x] = true;
    yo = { x: 5, y: F - 2, px: 5, py: F - 2, dir: [0, -1], mov: null, vivo: true };
    hielo[yo.y][yo.x] = false;
    bichos = [];
    const nb = Math.min(2 + Math.floor(n / 2), 5);
    for (let i = 0; i < nb; i++) { const p = libreAzar(4); if (p) bichos.push({ x: p[0], y: p[1], px: p[0], py: p[1], dir: [1, 0], mov: null, vel: 2.2 + Math.min(1.8, n * 0.15) }); }
    olas = 2 + Math.floor(n / 4); ola = 0; nuevaOla();
    estado = "juega"; dedos = {}; efectos = [];
    sub();
  }
  function libreAzar(lejos) {
    for (let k = 0; k < 200; k++) { const x = 1 + Math.floor(Math.random() * (C - 2)), y = 1 + Math.floor(Math.random() * (F - 2)); if (!muro[y][x] && !hielo[y][x] && Math.abs(x - yo.x) + Math.abs(y - yo.y) >= lejos && !(frutas || []).some((f) => f.x === x && f.y === y)) return [x, y]; }
    return null;
  }
  function nuevaOla() { frutas = []; const tipo = FRUTAS[(nivel + ola) % FRUTAS.length]; for (let i = 0; i < 8; i++) { const p = libreAzar(2); if (p) frutas.push({ x: p[0], y: p[1], e: tipo }); } }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + ({ es: "Ronda", en: "Wave", pt: "Rodada" })[A.idioma] + " " + (ola + 1) + "/" + olas); }

  const bloqueado = (x, y) => muro[y][x] || hielo[y][x];

  function hacerHielo() {
    if (estado !== "juega" || yo.mov) return;
    const [dx, dy] = yo.dir;
    let x = yo.x + dx, y = yo.y + dy;
    if (hielo[y] && hielo[y][x]) {
      // romper toda la fila de hielo
      while (hielo[y] && hielo[y][x]) { hielo[y][x] = false; efectos.push({ x, y, t: performance.now(), rompe: true }); x += dx; y += dy; }
      A.sonido("pop");
    } else {
      let k = 0;
      while (!muro[y][x] && !hielo[y][x] && !bichos.some((b) => Math.round(b.px) === x && Math.round(b.py) === y) && !frutas.some((f) => f.x === x && f.y === y)) { hielo[y][x] = true; efectos.push({ x, y, t: performance.now() + k * 30 }); x += dx; y += dy; k++; }
      if (k) A.sonido("toque");
    }
  }

  function avanzar(e, dt, vel) {
    if (!e.mov) return false;
    e.mov.t += dt * vel;
    const k = Math.min(1, e.mov.t);
    e.px = e.x + (e.mov.x - e.x) * k; e.py = e.y + (e.mov.y - e.y) * k;
    if (k >= 1) { e.x = e.mov.x; e.y = e.mov.y; e.mov = null; return true; }
    return false;
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      // jugador
      if (!yo.mov) {
        const c = controles(); let d = c.der ? [1, 0] : c.izq ? [-1, 0] : c.abajo ? [0, 1] : c.arriba ? [0, -1] : null;
        if (d) { yo.dir = d; const nx = yo.x + d[0], ny = yo.y + d[1]; if (!bloqueado(nx, ny)) yo.mov = { x: nx, y: ny, t: 0 }; }
      }
      if (avanzar(yo, dt, 6.2)) {
        const f = frutas.findIndex((f) => f.x === yo.x && f.y === yo.y);
        if (f >= 0) { efectos.push({ x: yo.x, y: yo.y, t: performance.now(), fruta: frutas[f].e }); frutas.splice(f, 1); A.sonido("moneda"); if (!frutas.length) { ola++; if (ola >= olas) return ganar(), (raf = requestAnimationFrame(bucle)); A.sonido("estrella"); nuevaOla(); sub(); } }
      }
      // bichos
      for (const b of bichos) {
        if (!b.mov) {
          const op = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !bloqueado(b.x + dx, b.y + dy));
          if (op.length) {
            let d;
            const persigue = Math.random() < 0.45 + Math.min(0.35, nivel * 0.04);
            if (persigue) { op.sort((p, q) => Math.abs(b.x + p[0] - yo.x) + Math.abs(b.y + p[1] - yo.y) - (Math.abs(b.x + q[0] - yo.x) + Math.abs(b.y + q[1] - yo.y))); d = op[0]; }
            else { const sin = op.filter(([dx, dy]) => !(dx === -b.dir[0] && dy === -b.dir[1])); d = (sin.length ? sin : op)[Math.floor(Math.random() * (sin.length || op.length))]; }
            b.dir = d; b.mov = { x: b.x + d[0], y: b.y + d[1], t: 0 };
          }
        }
        avanzar(b, dt, b.vel);
        if (Math.hypot(b.px - yo.px, b.py - yo.py) < 0.65) { estado = "fin"; yo.vivo = false; A.sonido("pierde"); setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: "🍦💔", botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }), 600); }
      }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }
  function ganar() { estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1); setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: "🍦✨", estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }), 400); }

  function medidas() { const zonaH = L.h - 150, c = Math.floor(Math.min(L.w / C, zonaH / F)); return { c, x0: Math.floor((L.w - c * C) / 2), y0: Math.floor((zonaH - c * F) / 2) + 4 }; }

  function dibujar(t) {
    const { ctx } = L, { c, x0, y0 } = medidas(), X = (x) => x0 + x * c, Y = (y) => y0 + y * c, ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) {
      ctx.fillStyle = (x + y) % 2 ? "#e8f6ff" : "#d8eefc"; ctx.fillRect(X(x), Y(y), c + 0.5, c + 0.5);
      if (muro[y][x]) { ctx.fillStyle = "#6a8ab8"; ctx.fillRect(X(x), Y(y), c + 0.5, c + 0.5); ctx.fillStyle = "#8aaad8"; ctx.fillRect(X(x) + 2, Y(y) + 2, c - 4, c * 0.3); }
    }
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `${Math.round(c * 0.7)}px sans-serif`; ctx.fillStyle = "#c8a020";
    for (const f of frutas) ctx.fillText(f.e, X(f.x) + c / 2, Y(f.y) + c / 2 + Math.sin(t / 250 + f.x) * 2);
    for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) if (hielo[y][x]) {
      const g = ctx.createLinearGradient(X(x), Y(y), X(x) + c, Y(y) + c); g.addColorStop(0, "rgba(190,240,255,.95)"); g.addColorStop(1, "rgba(110,190,240,.95)");
      ctx.fillStyle = g; Util.redondeado(ctx, X(x) + 1, Y(y) + 1, c - 2, c - 2, 5); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(x) + c * 0.2, Y(y) + c * 0.3); ctx.lineTo(X(x) + c * 0.45, Y(y) + c * 0.2); ctx.stroke();
    }
    efectos = efectos.filter((e) => ahora - e.t < 450);
    for (const e of efectos) { const q = Math.max(0, (ahora - e.t) / 450); if (e.fruta) { ctx.globalAlpha = 1 - q; ctx.font = `${Math.round(c * 0.6)}px sans-serif`; ctx.fillText(e.fruta, X(e.x) + c / 2, Y(e.y) + c / 2 - q * 30); ctx.globalAlpha = 1; } else if (e.rompe) { ctx.fillStyle = `rgba(170,225,255,${1 - q})`; for (let i = 0; i < 4; i++) ctx.fillRect(X(e.x) + c / 2 + Math.cos(i * 1.6) * q * c, Y(e.y) + c / 2 + Math.sin(i * 1.6) * q * c, 5, 5); } }
    // bichos
    for (const b of bichos) {
      const bx = X(b.px) + c / 2, by = Y(b.py) + c / 2, r = c * 0.38;
      ctx.fillStyle = "#a45bff"; ctx.beginPath(); ctx.arc(bx, by, r, Math.PI, 0); ctx.lineTo(bx + r, by + r * 0.8);
      for (let i = 0; i < 4; i++) ctx.lineTo(bx + r - (i + 0.5) * r * 0.5, by + r * (i % 2 ? 0.8 : 0.5) + Math.sin(t / 100 + i) * 2);
      ctx.lineTo(bx - r, by + r * 0.8); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx - r * 0.35, by - r * 0.2, r * 0.25, 0, 7); ctx.arc(bx + r * 0.35, by - r * 0.2, r * 0.25, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(bx - r * 0.35 + b.dir[0] * 3, by - r * 0.2 + b.dir[1] * 3, r * 0.12, 0, 7); ctx.arc(bx + r * 0.35 + b.dir[0] * 3, by - r * 0.2 + b.dir[1] * 3, r * 0.12, 0, 7); ctx.fill();
    }
    // helado
    if (yo.vivo) {
      const hx = X(yo.px) + c / 2, hy = Y(yo.py) + c / 2, r = c * 0.32;
      ctx.fillStyle = "#e8a860"; ctx.beginPath(); ctx.moveTo(hx - r * 0.7, hy); ctx.lineTo(hx + r * 0.7, hy); ctx.lineTo(hx, hy + r * 1.4); ctx.fill();
      ctx.strokeStyle = "#b8783a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(hx - r * 0.4, hy + r * 0.2); ctx.lineTo(hx + r * 0.1, hy + r * 0.9); ctx.moveTo(hx + r * 0.4, hy + r * 0.2); ctx.lineTo(hx - r * 0.1, hy + r * 0.9); ctx.stroke();
      ctx.fillStyle = "#ff9ac8"; ctx.beginPath(); ctx.arc(hx, hy - r * 0.35, r * 0.85, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(hx - r * 0.3, hy - r * 0.6, r * 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(hx - r * 0.28 + yo.dir[0] * 2, hy - r * 0.35 + yo.dir[1] * 2, r * 0.11, 0, 7); ctx.arc(hx + r * 0.28 + yo.dir[0] * 2, hy - r * 0.35 + yo.dir[1] * 2, r * 0.11, 0, 7); ctx.fill();
      ctx.fillStyle = "#ff3b5c"; ctx.beginPath(); ctx.arc(hx, hy - r * 1.25, r * 0.22, 0, 7); ctx.fill();
    }
    botonesP = armarBotones();
    for (const b of botonesP) {
      const act = Object.values(dedos).includes(b.k);
      ctx.fillStyle = b.k === "hielo" ? (act ? "rgba(120,200,255,.9)" : "rgba(120,200,255,.6)") : act ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.28)";
      Util.redondeado(ctx, b.x, b.y, b.w, b.h, b.k === "hielo" ? b.w / 2 : 14); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(b.h * 0.42)}px Fredoka, sans-serif`; ctx.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 2);
    }
    ctx.fillStyle = "#fff"; ctx.font = "700 15px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.fillText((frutas[0] ? frutas[0].e : "") + " × " + frutas.length, 12, L.h - 18 - Math.min(54, L.h * 0.07) * 3 - 12);
  }

  function armarBotones() {
    const s = Math.min(54, L.h * 0.07), cx = 18 + s * 1.5, cy = L.h - 18 - s * 1.5;
    return [
      { x: cx - s / 2, y: cy - s * 1.5, w: s, h: s, t: "▲", k: "arriba" }, { x: cx - s / 2, y: cy + s * 0.5, w: s, h: s, t: "▼", k: "abajo" },
      { x: cx - s * 1.5, y: cy - s / 2, w: s, h: s, t: "◀", k: "izq" }, { x: cx + s * 0.5, y: cy - s / 2, w: s, h: s, t: "▶", k: "der" },
      { x: L.w - 20 - s * 1.7, y: cy - s * 0.85, w: s * 1.7, h: s * 1.7, t: "❄️", k: "hielo" },
    ];
  }
  function controles() { const v = Object.values(dedos), c = {}; for (const k of ["arriba", "abajo", "izq", "der"]) c[k] = v.includes(k) || !!teclas[k]; return c; }
  function buscar(e) {
    const r = L.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    const b = (botonesP || []).find((b) => x >= b.x - 6 && x <= b.x + b.w + 6 && y >= b.y - 6 && y <= b.y + b.h + 6);
    if (b) return b.k;
    const s = Math.min(54, L.h * 0.07), cx = 18 + s * 1.5, cy = L.h - 18 - s * 1.5, dx = x - cx, dy = y - cy;
    if (Math.hypot(dx, dy) < s * 2.4 && Math.hypot(dx, dy) > 8) return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "der" : "izq") : dy > 0 ? "abajo" : "arriba";
    return null;
  }
  function abajo(e) { dedos[e.pointerId] = buscar(e); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} if (dedos[e.pointerId] === "hielo") hacerHielo(); else if (dedos[e.pointerId]) { const d = { der: [1, 0], izq: [-1, 0], abajo: [0, 1], arriba: [0, -1] }[dedos[e.pointerId]]; if (d && !yo.mov) yo.dir = d; } }
  function mueve(e) { if (e.pointerId in dedos && dedos[e.pointerId] !== "hielo") dedos[e.pointerId] = buscar(e); }
  function arriba(e) { delete dedos[e.pointerId]; }
  function tecla(e) {
    if (!L) return;
    const k = { ArrowUp: "arriba", ArrowDown: "abajo", ArrowLeft: "izq", ArrowRight: "der", Space: "hielo" }[e.code]; if (!k) return;
    e.preventDefault(); if (k === "hielo") { if (e.type === "keydown" && !e.repeat) hacerHielo(); return; } teclas[k] = e.type === "keydown";
  }

  App.registrar({
    id: "helado",
    nombre: { es: "Helado malo", en: "Ice Cream Maze", pt: "Sorvete mau" },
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
