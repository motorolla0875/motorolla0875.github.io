// ── VÍBORA .IO ──
// Arrastrá el dedo para dirigir tu víbora. Comé puntitos para crecer.
// Si tu cabeza toca el cuerpo de otra víbora, perdés. Si otra choca contra vos, ¡la comés!

(() => {
  const MUNDO = 2400, SEG = 9;
  let A, L, raf, tAnt, vivoras, comida, yo, estado, record, toque, cam, zoom, mejores;
  const NOMBRES = ["Lola", "Tito", "Pepa", "Coco", "Mora", "Rulo", "Nina", "Toto", "Bubu", "Kiko", "Luna", "Fito"];
  const COLS = ["#ff4d6d", "#ffc531", "#3ccf4e", "#a45bff", "#29d4d0", "#ff8a1a", "#ff6fc1", "#9be15d"];

  function nueva(x, y, col, nombre, bot) {
    const a = Math.random() * Math.PI * 2, cuerpo = [];
    for (let i = 0; i < 12; i++) cuerpo.push([x - Math.cos(a) * i * SEG * 0.6, y - Math.sin(a) * i * SEG * 0.6]);
    return { cuerpo, a, obj: a, col, nombre, bot, largo: 12, vivo: true, giro: 0, t: Math.random() * 5, nace: performance.now() };
  }
  function empezar() {
    vivoras = []; comida = [];
    for (let i = 0; i < 350; i++) comida.push(puntito());
    yo = nueva(MUNDO / 2, MUNDO / 2, "#3d8bff", ({ es: "Vos", en: "You", pt: "Você" })[A.idioma], false);
    vivoras.push(yo);
    for (let i = 0; i < 10; i++) { const [x, y] = lejos(); vivoras.push(nueva(x, y, COLS[i % COLS.length], NOMBRES[i], true)); }
    estado = "juega"; cam = { x: yo.cuerpo[0][0], y: yo.cuerpo[0][1] }; zoom = 1;
  }
  function lejos() {
    for (let k = 0; k < 50; k++) { const x = 200 + Math.random() * (MUNDO - 400), y = 200 + Math.random() * (MUNDO - 400); if (!yo || !yo.vivo || Math.hypot(x - yo.cuerpo[0][0], y - yo.cuerpo[0][1]) > 500) return [x, y]; }
    return [200, 200];
  }
  const puntito = (x, y, v) => ({ x: x ?? 30 + Math.random() * (MUNDO - 60), y: y ?? 30 + Math.random() * (MUNDO - 60), v: v || 1, col: COLS[Math.floor(Math.random() * COLS.length)] });
  const radio = (v) => 7 + Math.min(14, v.largo * 0.06);

  function mover(v, dt) {
    // girar suave hacia el objetivo
    let d = v.obj - v.a; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2;
    v.a += Math.max(-4.5 * dt, Math.min(4.5 * dt, d));
    const vel = v.bot ? 125 : 140;
    const c = v.cuerpo[0], nx = c[0] + Math.cos(v.a) * vel * dt, ny = c[1] + Math.sin(v.a) * vel * dt;
    v.cuerpo.unshift([nx, ny]);
    // mantener la distancia entre segmentos
    const pts = [v.cuerpo[0]]; let acum = 0;
    for (let i = 1; i < v.cuerpo.length && pts.length < v.largo; i++) {
      const p = v.cuerpo[i], q = pts[pts.length - 1], dd = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (dd >= SEG * 0.6) pts.push(p); else acum += dd;
    }
    v.cuerpo = v.cuerpo.slice(0, Math.min(v.cuerpo.length, v.largo * 3 + 10));
    v.puntos = pts;
  }

  function pensar(v, dt) {
    v.t -= dt;
    const [hx, hy] = v.cuerpo[0];
    // esquivar bordes
    if (hx < 120 || hy < 120 || hx > MUNDO - 120 || hy > MUNDO - 120) { v.obj = Math.atan2(MUNDO / 2 - hy, MUNDO / 2 - hx); return; }
    // esquivar cuerpos cercanos
    for (const o of vivoras) {
      if (!o.vivo || !o.puntos) continue;
      for (let i = o === v ? 8 : 0; i < o.puntos.length; i += 2) {
        const p = o.puntos[i], fx = hx + Math.cos(v.a) * 50, fy = hy + Math.sin(v.a) * 50;
        if (Math.hypot(p[0] - fx, p[1] - fy) < 40) { v.obj = v.a + (Math.random() < 0.5 ? 1.6 : -1.6); v.t = 0.4; return; }
      }
    }
    if (v.t > 0) return;
    // buscar comida cerca
    let mejor = null, md = 300;
    for (const f of comida) { const d = Math.hypot(f.x - hx, f.y - hy); if (d < md) { md = d; mejor = f; } }
    v.obj = mejor ? Math.atan2(mejor.y - hy, mejor.x - hx) : v.a + (Math.random() - 0.5);
    v.t = 0.25 + Math.random() * 0.4;
  }

  function morir(v) {
    v.vivo = false;
    for (let i = 0; i < (v.puntos || []).length; i += 2) comida.push(puntito(v.puntos[i][0] + (Math.random() - 0.5) * 10, v.puntos[i][1] + (Math.random() - 0.5) * 10, 2));
    if (v === yo) {
      estado = "fin"; A.sonido("pierde");
      const p = yo.largo;
      let txt = A.t("puntos") + ": " + p;
      if (p > record) { record = p; A.guardar("record", p); txt = A.t("nuevo_record") + "  " + p; }
      setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 700);
    } else {
      if (yo.vivo) A.sonido("premio");
      // reaparece otra
      setTimeout(() => { if (!L) return; const i = vivoras.indexOf(v); const [x, y] = lejos(); if (i >= 0) vivoras[i] = nueva(x, y, v.col, v.nombre, true); }, 2500);
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (dt > 0 && (estado === "juega" || estado === "fin")) {
      for (const v of vivoras) { if (!v.vivo) continue; if (v.bot) pensar(v, dt); mover(v, dt); }
      // comer
      for (const v of vivoras) {
        if (!v.vivo) continue;
        const [hx, hy] = v.cuerpo[0], r = radio(v) + 6;
        for (let i = comida.length - 1; i >= 0; i--) { const f = comida[i]; if (Math.abs(f.x - hx) < r && Math.abs(f.y - hy) < r) { v.largo += f.v; comida.splice(i, 1); if (v === yo) A.sonido("caer"); } }
      }
      while (comida.length < 300) comida.push(puntito());
      // choques
      for (const v of vivoras) {
        if (!v.vivo) continue;
        const [hx, hy] = v.cuerpo[0];
        if (hx < 0 || hy < 0 || hx > MUNDO || hy > MUNDO) { morir(v); continue; }
        if (performance.now() - v.nace < 1500) continue;
        for (const o of vivoras) {
          if (o === v || !o.vivo || !o.puntos) continue;
          const ro = radio(o);
          for (let i = 1; i < o.puntos.length; i++) { const p = o.puntos[i]; if (Math.abs(p[0] - hx) < ro && Math.abs(p[1] - hy) < ro && Math.hypot(p[0] - hx, p[1] - hy) < ro + radio(v) * 0.5) { morir(v); break; } }
          if (!v.vivo) break;
        }
      }
      if (yo.vivo) { cam.x += (yo.cuerpo[0][0] - cam.x) * Math.min(1, dt * 8); cam.y += (yo.cuerpo[0][1] - cam.y) * Math.min(1, dt * 8); }
      zoom += (Math.max(0.55, 1 - yo.largo * 0.002) - zoom) * dt;
      mejores = vivoras.filter((v) => v.vivo).sort((a, b) => b.largo - a.largo).slice(0, 5);
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, z = zoom * Math.min(1.2, W / 390);
    const X = (x) => W / 2 + (x - cam.x) * z, Y = (y) => H / 2 + (y - cam.y) * z;
    ctx.fillStyle = "#1a1446"; ctx.fillRect(0, 0, W, H);
    // hexágonos de fondo
    ctx.strokeStyle = "rgba(255,255,255,.05)"; ctx.lineWidth = 2;
    const g = 60 * z, ox = ((-cam.x * z) % g) + W / 2 % g, oy = ((-cam.y * z) % g) + H / 2 % g;
    for (let x = ox - g; x < W + g; x += g) for (let y = oy - g; y < H + g; y += g) { ctx.beginPath(); ctx.arc(x, y, g * 0.45, 0, 7); ctx.stroke(); }
    // borde del mundo
    ctx.strokeStyle = "#ff4d6d"; ctx.lineWidth = 6; ctx.strokeRect(X(0), Y(0), MUNDO * z, MUNDO * z);
    // comida
    for (const f of comida) { const x = X(f.x), y = Y(f.y); if (x < -10 || y < -10 || x > W + 10 || y > H + 10) continue; ctx.fillStyle = f.col; ctx.globalAlpha = 0.75 + Math.sin(t / 300 + f.x) * 0.25; ctx.beginPath(); ctx.arc(x, y, (f.v > 1 ? 5 : 3.5) * z, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // víboras
    for (const v of vivoras) {
      if (!v.vivo || !v.puntos) continue;
      const r = radio(v) * z;
      for (let i = v.puntos.length - 1; i >= 0; i--) {
        const p = v.puntos[i], x = X(p[0]), y = Y(p[1]);
        if (x < -40 || y < -40 || x > W + 40 || y > H + 40) continue;
        ctx.fillStyle = i % 4 < 2 ? v.col : Util.tono(v.col, -0.18);
        ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      }
      const [hx, hy] = [X(v.cuerpo[0][0]), Y(v.cuerpo[0][1])];
      for (const s of [-1, 1]) {
        const ex = hx + Math.cos(v.a + s * 0.6) * r * 0.6, ey = hy + Math.sin(v.a + s * 0.6) * r * 0.6;
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, ey, r * 0.38, 0, 7); ctx.fill();
        ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(ex + Math.cos(v.a) * r * 0.15, ey + Math.sin(v.a) * r * 0.15, r * 0.2, 0, 7); ctx.fill();
      }
      ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.font = "700 12px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText(v.nombre, hx, hy - r - 10);
    }
    // ranking
    if (mejores) {
      ctx.fillStyle = "rgba(0,0,0,.35)"; Util.redondeado(ctx, W - 128, 8, 120, 18 + mejores.length * 17, 10); ctx.fill();
      ctx.font = "700 12px Fredoka, sans-serif"; ctx.textAlign = "left";
      mejores.forEach((v, i) => { ctx.fillStyle = v === yo ? "#ffd43b" : "#fff"; ctx.fillText(i + 1 + ". " + v.nombre, W - 120, 24 + i * 17); ctx.textAlign = "right"; ctx.fillText(v.largo, W - 14, 24 + i * 17); ctx.textAlign = "left"; });
    }
    ctx.fillStyle = "#fff"; ctx.font = "800 18px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.fillText("🐍 " + yo.largo, 12, 26);
    // joystick
    if (toque) { ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(toque.x0, toque.y0, 44, 0, 7); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.4)"; ctx.beginPath(); ctx.arc(toque.x0 + Math.cos(yo.obj) * 30, toque.y0 + Math.sin(yo.obj) * 30, 16, 0, 7); ctx.fill(); }
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { const [x, y] = pos(e); toque = { x0: x, y0: y }; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) { if (!toque || !yo.vivo) return; const [x, y] = pos(e); if (Math.hypot(x - toque.x0, y - toque.y0) > 8) yo.obj = Math.atan2(y - toque.y0, x - toque.x0); }
  function arriba() { toque = null; }

  App.registrar({
    id: "viboraio",
    nombre: { es: "Víbora .io", en: "Snake .io", pt: "Cobra .io" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
