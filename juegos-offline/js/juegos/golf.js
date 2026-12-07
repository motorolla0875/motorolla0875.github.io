// ── MINIGOLF ──
// Apoyá el dedo en cualquier lado y tirá hacia atrás (como una gomera). Cuanto más tirás, más fuerte sale.
// Metela en el hoyo con la menor cantidad de golpes. La arena frena la pelota.

(() => {
  // cancha de 10 x 16. paredes: [x1,y1,x2,y2]; arena: [x1,y1,x2,y2]
  const HOYOS = [
    { par: 2, bola: [5, 13.5], hoyo: [5, 3], paredes: [], arena: [] },
    { par: 2, bola: [5, 13.5], hoyo: [5, 2.5], paredes: [[2.5, 7.5, 7.5, 8.5]], arena: [] },
    { par: 3, bola: [2, 13.5], hoyo: [8.2, 2.2], paredes: [[0, 0, 6, 10]], arena: [[6, 5, 10, 6.5]] },
    { par: 3, bola: [8, 14], hoyo: [2, 2.2], paredes: [[0, 5, 7, 6], [3, 10, 10, 11]], arena: [] },
    { par: 2, bola: [5, 14], hoyo: [5, 2.2], paredes: [[4, 7.5, 6, 9.5]], arena: [[0, 4, 10, 5.4]] },
    { par: 3, bola: [5, 14.2], hoyo: [5, 2], paredes: [[0, 6, 4, 7], [6, 6, 10, 7], [3, 10, 7, 11]], arena: [[0, 12.5, 2.5, 16], [7.5, 12.5, 10, 16]] },
    { par: 4, bola: [1, 15], hoyo: [2, 2], paredes: [[0, 4, 8, 5], [2, 8, 10, 9], [0, 12, 8, 13]], arena: [] },
    { par: 2, bola: [5, 14.2], hoyo: [5, 2], paredes: [[2, 4, 3, 5], [7, 4, 8, 5], [4.5, 7, 5.5, 8], [2, 10, 3, 11], [7, 10, 8, 11]], arena: [[3.5, 2.8, 6.5, 3.6]] },
    { par: 2, bola: [5, 14.5], hoyo: [5, 1.6], paredes: [[0, 3, 4.2, 13], [5.8, 3, 10, 13]], arena: [] },
  ];
  let A, L, raf, tAnt, nivel, hoyo, bola, golpes, total, estado, apunta, entra, salpica;

  function cargar(n) {
    const base = HOYOS[(n - 1) % HOYOS.length], espejo = Math.floor((n - 1) / HOYOS.length) % 2 === 1;
    const fx = (x) => (espejo ? 10 - x : x);
    const rect = (r) => (espejo ? [10 - r[2], r[1], 10 - r[0], r[3]] : r.slice());
    hoyo = { par: base.par, bola: [fx(base.bola[0]), base.bola[1]], hoyo: [fx(base.hoyo[0]), base.hoyo[1]], paredes: base.paredes.map(rect), arena: base.arena.map(rect) };
  }

  function empezar(n) {
    nivel = n; cargar(n);
    bola = { x: hoyo.bola[0], y: hoyo.bola[1], vx: 0, vy: 0 };
    golpes = 0; estado = "quieta"; apunta = null; entra = null;
    sub();
  }
  function sub() { A.sub(({ es: "Hoyo", en: "Hole", pt: "Buraco" })[A.idioma] + " " + nivel + "  ·  Par " + hoyo.par + "  ·  " + ({ es: "Golpes", en: "Strokes", pt: "Tacadas" })[A.idioma] + " " + golpes); }

  const BR = 0.26;
  function chocarRect(r) {
    const cx = Math.max(r[0], Math.min(bola.x, r[2])), cy = Math.max(r[1], Math.min(bola.y, r[3]));
    let dx = bola.x - cx, dy = bola.y - cy, d = Math.hypot(dx, dy);
    if (d >= BR) return;
    if (d < 1e-6) { // adentro: empujar por el lado más cercano
      const op = [[bola.x - r[0], -1, 0], [r[2] - bola.x, 1, 0], [bola.y - r[1], 0, -1], [r[3] - bola.y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
      dx = op[1]; dy = op[2]; d = 1;
      bola.x = op[1] ? (op[1] < 0 ? r[0] - BR : r[2] + BR) : bola.x; bola.y = op[2] ? (op[2] < 0 ? r[1] - BR : r[3] + BR) : bola.y;
    } else { bola.x = cx + (dx / d) * BR; bola.y = cy + (dy / d) * BR; }
    const nx = dx / d, ny = dy / d, vn = bola.vx * nx + bola.vy * ny;
    if (vn < 0) { bola.vx -= 1.75 * vn * nx; bola.vy -= 1.75 * vn * ny; if (vn < -1.5) A.sonido("caer"); }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "rueda" && dt > 0) {
      const pasos = 6;
      for (let i = 0; i < pasos; i++) {
        bola.x += (bola.vx * dt) / pasos; bola.y += (bola.vy * dt) / pasos;
        // bordes de la cancha
        if (bola.x < BR) { bola.x = BR; bola.vx = Math.abs(bola.vx) * 0.75; A.sonido("caer"); }
        if (bola.x > 10 - BR) { bola.x = 10 - BR; bola.vx = -Math.abs(bola.vx) * 0.75; A.sonido("caer"); }
        if (bola.y < BR) { bola.y = BR; bola.vy = Math.abs(bola.vy) * 0.75; A.sonido("caer"); }
        if (bola.y > 16 - BR) { bola.y = 16 - BR; bola.vy = -Math.abs(bola.vy) * 0.75; A.sonido("caer"); }
        for (const r of hoyo.paredes) chocarRect(r);
      }
      const enArena = hoyo.arena.some((r) => bola.x > r[0] && bola.x < r[2] && bola.y > r[1] && bola.y < r[3]);
      const roce = enArena ? 0.04 : 0.42;
      bola.vx *= Math.pow(roce, dt); bola.vy *= Math.pow(roce, dt);
      const v = Math.hypot(bola.vx, bola.vy);
      const dh = Math.hypot(bola.x - hoyo.hoyo[0], bola.y - hoyo.hoyo[1]);
      if (dh < 0.42 && v < 11) { estado = "entra"; entra = { t: performance.now() }; A.sonido("ok"); setTimeout(terminar, 600); }
      else if (dh < 0.7 && v < 6) { bola.vx += (hoyo.hoyo[0] - bola.x) * 8 * dt; bola.vy += (hoyo.hoyo[1] - bola.y) * 8 * dt; }
      if (v < 0.25 && estado === "rueda") { bola.vx = bola.vy = 0; estado = "quieta"; }
    }
    dibujar();
    raf = requestAnimationFrame(bucle);
  }

  function terminar() {
    if (!L) return;
    estado = "fin";
    const d = golpes - hoyo.par;
    const nombres = { "-2": "Eagle", "-1": "Birdie", "0": "Par", "1": "Bogey" };
    const txt = golpes === 1 ? ({ es: "¡Hoyo en uno!", en: "Hole in one!", pt: "Buraco em um!" })[A.idioma] : (nombres[d] || "+" + d) + "  ·  " + golpes + " " + ({ es: "golpes", en: "strokes", pt: "tacadas" })[A.idioma];
    A.sonido(d <= 0 ? "gana" : "estrella");
    A.guardar("nivel", nivel + 1);
    A.ventana({ titulo: A.t("ganaste"), texto: txt, estrellas: d <= -1 ? 3 : d === 0 ? 3 : d === 1 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] });
  }

  function medidas() { const u = Math.min((L.w - 20) / 10, (L.h - 20) / 16); return { u, x0: (L.w - u * 10) / 2, y0: (L.h - u * 16) / 2 }; }

  function dibujar() {
    const { ctx } = L, { u, x0, y0 } = medidas(), ahora = performance.now();
    const X = (x) => x0 + x * u, Y = (y) => y0 + y * u;
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#6b3e14"; Util.redondeado(ctx, x0 - 10, y0 - 10, u * 10 + 20, u * 16 + 20, 16); ctx.fill();
    for (let i = 0; i < 16; i++) { ctx.fillStyle = i % 2 ? "#5ec94a" : "#68d454"; ctx.fillRect(X(0), Y(i), u * 10, u + 1); }
    for (const r of hoyo.arena) {
      ctx.fillStyle = "#f2d48a"; Util.redondeado(ctx, X(r[0]), Y(r[1]), (r[2] - r[0]) * u, (r[3] - r[1]) * u, u * 0.4); ctx.fill();
      ctx.fillStyle = "rgba(180,130,40,.35)"; for (let i = 0; i < 12; i++) ctx.fillRect(X(r[0] + ((i * 0.73) % (r[2] - r[0]))), Y(r[1] + ((i * 0.41) % (r[3] - r[1]))), 2, 2);
    }
    // hoyo con bandera
    const hx = X(hoyo.hoyo[0]), hy = Y(hoyo.hoyo[1]);
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.ellipse(hx, hy, u * 0.42, u * 0.36, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();
    if (!entra) {
      ctx.strokeStyle = "#eee"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx, hy - u * 1.6); ctx.stroke();
      const fl = Math.sin(ahora / 300) * 3;
      ctx.fillStyle = "#ff4d5e"; ctx.beginPath(); ctx.moveTo(hx, hy - u * 1.6); ctx.lineTo(hx + u * 0.8, hy - u * 1.38 + fl); ctx.lineTo(hx, hy - u * 1.15); ctx.fill();
    }
    // paredes
    for (const r of hoyo.paredes) {
      ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, X(r[0]) + 4, Y(r[1]) + 5, (r[2] - r[0]) * u, (r[3] - r[1]) * u, 6); ctx.fill();
      ctx.fillStyle = "#c27a3a"; Util.redondeado(ctx, X(r[0]), Y(r[1]), (r[2] - r[0]) * u, (r[3] - r[1]) * u, 6); ctx.fill();
      ctx.fillStyle = "#e0a868"; Util.redondeado(ctx, X(r[0]) + 3, Y(r[1]) + 3, (r[2] - r[0]) * u - 6, Math.min(8, (r[3] - r[1]) * u * 0.3), 4); ctx.fill();
    }
    // apuntar
    if (apunta && estado === "quieta") {
      const p = poder();
      const ang = Math.atan2(p.y, p.x), len = p.f * u * 5;
      const col = p.f < 0.4 ? "#3ccf4e" : p.f < 0.75 ? "#ffd43b" : "#ff4d5e";
      ctx.strokeStyle = col; ctx.lineWidth = 5; ctx.setLineDash([2, 10]); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(X(bola.x), Y(bola.y)); ctx.lineTo(X(bola.x) + Math.cos(ang) * len, Y(bola.y) + Math.sin(ang) * len); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = col; ctx.save(); ctx.translate(X(bola.x) + Math.cos(ang) * len, Y(bola.y) + Math.sin(ang) * len); ctx.rotate(ang);
      ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -8); ctx.lineTo(-6, 8); ctx.fill(); ctx.restore();
    }
    // pelota
    let esc = 1;
    if (entra) esc = Math.max(0, 1 - (ahora - entra.t) / 400);
    if (esc > 0) {
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.arc(X(bola.x) + 2, Y(bola.y) + 3, BR * u * esc, 0, 7); ctx.fill();
      Util.bola(ctx, X(bola.x), Y(bola.y), BR * u * esc, "#ffffff");
    }
  }

  function poder() {
    let dx = apunta.x0 - apunta.x, dy = apunta.y0 - apunta.y;
    const d = Math.hypot(dx, dy), max = Math.min(L.w, L.h) * 0.4;
    const f = Math.min(1, d / max);
    return { x: d ? dx / d : 0, y: d ? dy / d : 0, f };
  }
  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { if (estado !== "quieta") return; const [x, y] = pos(e); apunta = { x0: x, y0: y, x, y }; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) { if (!apunta) return; const [x, y] = pos(e); apunta.x = x; apunta.y = y; }
  function arriba() {
    if (!apunta || estado !== "quieta") { apunta = null; return; }
    const p = poder(); apunta = null;
    if (p.f < 0.06) return;
    bola.vx = p.x * p.f * 26; bola.vy = p.y * p.f * 26;
    golpes++; estado = "rueda"; A.sonido("toque"); sub();
  }

  App.registrar({
    id: "golf",
    nombre: { es: "Minigolf", en: "Mini Golf", pt: "Minigolfe" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      empezar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
