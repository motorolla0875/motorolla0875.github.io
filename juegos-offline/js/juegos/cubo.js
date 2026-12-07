// ── CUBO SALTARÍN (estilo Geometry Dash) ──
// El cubo corre solo. Tocá para saltar (mantené apretado para saltar seguido).
// Esquivá los pinches y subite a los bloques. Llegá al 100%.

(() => {
  const VEL = 8.4, G = 62, SALTO = 17.5;
  let A, L, raf, tAnt, nivel, obst, largo, cubo, estado, intentos, apretado, mejor, partes, camX, finT;

  // trozos de nivel que siempre se pueden pasar
  const TROZOS = [
    (x) => [["p", x]],
    (x) => [["p", x], ["p", x + 1]],
    (x) => [["p", x], ["p", x + 1], ["p", x + 2]],
    (x) => [["b", x, 0], ["b", x + 1, 0], ["b", x + 2, 0], ["p", x + 3]],
    (x) => [["b", x, 0], ["b", x + 3, 1], ["b", x + 4, 1], ["b", x + 7, 0]],
    (x) => [["b", x, 0], ["b", x + 1, 0], ["b", x + 1, 1], ["b", x + 2, 1], ["p", x + 3], ["p", x + 4]],
    (x) => [["p", x], ["p", x + 4], ["p", x + 5]],
    (x) => [["b", x, 0], ["p", x + 1], ["b", x + 2, 0], ["p", x + 3], ["b", x + 4, 0]],
    (x) => [["b", x, 0], ["b", x + 1, 0], ["b", x + 2, 0], ["b", x + 3, 0], ["b", x + 4, 0], ["p", x + 2, 1]],
    (x) => [["b", x, 0], ["b", x + 3, 1], ["b", x + 6, 2], ["b", x + 7, 2], ["p", x + 8], ["p", x + 9], ["p", x + 10]],
  ];

  function armar(n) {
    nivel = n;
    const rnd = Util.semilla(n * 97 + 11);
    obst = []; let x = 14;
    largo = 140 + n * 30;
    const max = Math.min(TROZOS.length, 3 + n * 2);
    while (x < largo - 10) {
      const t = TROZOS[Math.floor(rnd() * max)](x);
      for (const o of t) obst.push(o[0] === "p" ? { t: "p", x: o[1], y: o[2] || 0 } : { t: "b", x: o[1], y: o[2] });
      x = Math.max(...t.map((o) => o[1])) + 4 + Math.floor(rnd() * Math.max(2, 6 - n * 0.4));
    }
    mejor = A.leer("mejor" + n, 0); intentos = 0;
    reset();
  }
  function reset() {
    cubo = { x: 0, y: 0, vy: 0, rot: 0, suelo: true };
    estado = "listo"; partes = []; camX = 0; intentos++;
    A.sub(A.t("nivel") + " " + nivel + "  ·  " + ({ es: "Intento", en: "Attempt", pt: "Tentativa" })[A.idioma] + " " + intentos);
  }

  function pisoEn(x0, x1, yPie) {
    // altura del piso debajo del cubo (bloques)
    let h = 0;
    for (const o of obst) if (o.t === "b" && o.x < x1 && o.x + 1 > x0 && o.y + 1 <= yPie + 0.25) h = Math.max(h, o.y + 1);
    return h;
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.025, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      const pasos = 3, h = dt / pasos;
      for (let s = 0; s < pasos && estado === "juega"; s++) {
        cubo.x += VEL * h;
        if (apretado && cubo.suelo) { cubo.vy = SALTO; cubo.suelo = false; }
        cubo.vy -= G * h; cubo.y += cubo.vy * h;
        const piso = pisoEn(cubo.x + 0.05, cubo.x + 0.95, cubo.y);
        if (cubo.y <= piso) { cubo.y = piso; cubo.vy = 0; if (!cubo.suelo) { cubo.rot = Math.round(cubo.rot / (Math.PI / 2)) * (Math.PI / 2); } cubo.suelo = true; }
        else { cubo.suelo = false; cubo.rot += 7.2 * h; }
        // choques
        for (const o of obst) {
          if (o.x > cubo.x + 2 || o.x + 1 < cubo.x - 1) continue;
          if (o.t === "p") { if (cubo.x + 0.8 > o.x + 0.25 && cubo.x + 0.2 < o.x + 0.75 && cubo.y < o.y + 0.6 && cubo.y + 1 > o.y) return morir(), (raf = requestAnimationFrame(bucle)); }
          else if (cubo.x + 0.95 > o.x && cubo.x + 0.05 < o.x + 1 && cubo.y + 0.95 > o.y && cubo.y < o.y + 1 - 0.2) return morir(), (raf = requestAnimationFrame(bucle));
        }
        if (cubo.x >= largo) return ganar(), (raf = requestAnimationFrame(bucle));
      }
    }
    camX += (cubo.x - 3 - camX) * Math.min(1, dt * 10);
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function morir() {
    estado = "muerto"; A.sonido("error"); navigator.vibrate && navigator.vibrate(80);
    for (let i = 0; i < 14; i++) partes.push({ x: cubo.x + 0.5, y: cubo.y + 0.5, vx: (Math.random() - 0.3) * 8, vy: Math.random() * 9, t: performance.now() });
    const pct = Math.floor((cubo.x / largo) * 100);
    if (pct > mejor) { mejor = pct; A.guardar("mejor" + nivel, mejor); }
    setTimeout(() => { if (L && estado === "muerto") { reset(); estado = "juega"; } }, 800);
  }
  function ganar() {
    estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1); A.guardar("mejor" + nivel, 100);
    A.ventana({ titulo: A.t("ganaste"), texto: intentos + " " + ({ es: "intentos", en: "attempts", pt: "tentativas" })[A.idioma], estrellas: intentos <= 3 ? 3 : intentos <= 10 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] });
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, u = Math.min(W / 11, H / 12);
    const suelo = H * 0.68, X = (x) => (x - camX) * u + W * 0.12, Y = (y) => suelo - y * u;
    const hue = (nivel * 47 + cubo.x * 0.6) % 360;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, `hsl(${hue},70%,45%)`); g.addColorStop(1, `hsl(${(hue + 40) % 360},70%,25%)`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // cuadrados de fondo
    ctx.strokeStyle = "rgba(255,255,255,.07)"; ctx.lineWidth = 2;
    const off = (camX * u * 0.3) % (u * 3);
    for (let x = -off; x < W; x += u * 3) for (let y = 0; y < suelo; y += u * 3) ctx.strokeRect(x, y, u * 3, u * 3);
    // piso
    ctx.fillStyle = `hsl(${(hue + 20) % 360},60%,20%)`; ctx.fillRect(0, suelo, W, H - suelo);
    ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillRect(0, suelo, W, 3);
    // meta
    if (X(largo) < W + 40) { ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(X(largo), 0, 12, suelo); }
    for (const o of obst) {
      const x = X(o.x); if (x < -u || x > W + u) continue;
      if (o.t === "b") {
        ctx.fillStyle = "#14082e"; ctx.fillRect(x, Y(o.y + 1), u, u);
        ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.strokeRect(x + 1, Y(o.y + 1) + 1, u - 2, u - 2);
        ctx.strokeStyle = "rgba(255,255,255,.3)"; ctx.strokeRect(x + u * 0.25, Y(o.y + 1) + u * 0.25, u * 0.5, u * 0.5);
      } else {
        ctx.fillStyle = "#14082e"; ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(x + u * 0.1, Y(o.y)); ctx.lineTo(x + u * 0.5, Y(o.y + 0.9)); ctx.lineTo(x + u * 0.9, Y(o.y)); ctx.closePath(); ctx.fill(); ctx.stroke();
      }
    }
    // cubo
    if (estado !== "muerto") {
      ctx.save(); ctx.translate(X(cubo.x + 0.5), Y(cubo.y + 0.5)); ctx.rotate(cubo.rot);
      ctx.fillStyle = "#ffd43b"; ctx.fillRect(-u / 2, -u / 2, u, u);
      ctx.strokeStyle = "#1a1030"; ctx.lineWidth = 3; ctx.strokeRect(-u / 2, -u / 2, u, u);
      ctx.fillStyle = "#3ccf4e"; ctx.fillRect(-u * 0.3, -u * 0.3, u * 0.6, u * 0.6);
      ctx.fillStyle = "#fff"; ctx.fillRect(-u * 0.22, -u * 0.18, u * 0.16, u * 0.16); ctx.fillRect(u * 0.06, -u * 0.18, u * 0.16, u * 0.16);
      ctx.fillStyle = "#1a1030"; ctx.fillRect(-u * 0.16, -u * 0.14, u * 0.08, u * 0.08); ctx.fillRect(u * 0.12, -u * 0.14, u * 0.08, u * 0.08);
      ctx.fillRect(-u * 0.18, u * 0.08, u * 0.36, u * 0.06);
      ctx.restore();
      if (cubo.suelo && estado === "juega") { ctx.fillStyle = "rgba(255,255,255,.4)"; for (let i = 0; i < 3; i++) ctx.fillRect(X(cubo.x) - i * 8 - Math.random() * 6, Y(cubo.y) - 4 - Math.random() * 4, 4, 4); }
    }
    const ahora = performance.now();
    for (const p of partes) { const q = (ahora - p.t) / 1000; if (q > 0.7) continue; ctx.fillStyle = "#ffd43b"; ctx.globalAlpha = 1 - q / 0.7; ctx.fillRect(X(p.x + p.vx * q), Y(p.y + p.vy * q - 10 * q * q), u * 0.2, u * 0.2); ctx.globalAlpha = 1; }
    // progreso
    const pct = Math.min(100, Math.floor((cubo.x / largo) * 100));
    const bw = Math.min(260, W - 60), bx = (W - bw) / 2;
    ctx.fillStyle = "rgba(0,0,0,.3)"; Util.redondeado(ctx, bx, 12, bw, 12, 6); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.35)"; if (mejor) { Util.redondeado(ctx, bx, 12, Math.max(12, (bw * mejor) / 100), 12, 6); ctx.fill(); }
    ctx.fillStyle = "#3ccf4e"; Util.redondeado(ctx, bx, 12, Math.max(12, (bw * pct) / 100), 12, 6); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 14px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(pct + "%", W / 2, 30);
    if (estado === "listo") { ctx.font = "800 22px Fredoka, sans-serif"; ctx.fillText(({ es: "Tocá para empezar", en: "Tap to start", pt: "Toque para começar" })[A.idioma], W / 2, H * 0.3); }
  }

  function abajo() { apretado = true; if (estado === "listo") estado = "juega"; }
  function arriba() { apretado = false; }
  function tecla(e) { if (!L || (e.code !== "Space" && e.code !== "ArrowUp")) return; e.preventDefault(); if (e.type === "keydown") abajo(); else arriba(); }

  App.registrar({
    id: "cubo",
    nombre: { es: "Cubo saltarín", en: "Jumping Cube", pt: "Cubo saltitante" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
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
