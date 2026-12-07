// ── TORRE (apilar bloques) ──
// Un bloque se mueve de un lado al otro. Tocá para soltarlo sobre la torre.
// Lo que sobresale se corta y se cae. Si lo dejás perfecto, el bloque no se achica (y con 3 seguidos crece).

(() => {
  const ALTO = 18, BASE = 100;
  let A, L, raf, tAnt, pila, movil, caidos, puntos, record, estado, cam, perfectos, tono0, destellos, textos;

  function hsl(h, s, l) { return `hsl(${((h % 360) + 360) % 360},${s}%,${l}%)`; }
  const colorDe = (i) => tono0 + i * 7;

  function empezar() {
    tono0 = Math.floor(Math.random() * 360);
    pila = [{ x: 0, z: 0, w: BASE, d: BASE, y: 0, i: 0 }];
    caidos = []; destellos = []; textos = [];
    puntos = 0; perfectos = 0; estado = "listo"; cam = 0;
    nuevoMovil();
    sub();
  }
  function sub() { A.sub(A.t("record") + ": " + record); }

  function nuevoMovil() {
    const top = pila[pila.length - 1], i = pila.length, eje = i % 2 ? "x" : "z";
    movil = { ...top, y: top.y + ALTO, i, eje, t: 0, vel: Math.min(2.6, 1.15 + i * 0.03) };
    movil[eje] = -150;
  }

  function soltar() {
    if (estado === "listo") { estado = "juega"; return; }
    if (estado !== "juega") return;
    const top = pila[pila.length - 1], e = movil.eje, tam = e === "x" ? "w" : "d";
    const delta = movil[e] - top[e];
    const sobra = Math.abs(delta);
    if (sobra < 3.5) {
      // perfecto
      movil[e] = top[e];
      perfectos++;
      if (perfectos >= 3) { movil.w = Math.min(BASE, movil.w + 6); movil.d = Math.min(BASE, movil.d + 6); }
      destellos.push({ b: { ...movil }, t: performance.now() });
      A.sonido(perfectos >= 3 ? "estrella" : "ok");
      if (perfectos >= 2) textos.push({ s: "×" + perfectos, t: performance.now() });
    } else if (sobra >= movil[tam]) {
      // se cayó entero
      caidos.push({ ...movil, vy: 0, rot: 0 });
      estado = "fin";
      A.sonido("pierde");
      return perder();
    } else {
      perfectos = 0;
      const queda = movil[tam] - sobra;
      const pedazo = { ...movil, vy: 0 };
      pedazo[tam] = sobra;
      pedazo[e] = delta > 0 ? top[e] + queda / 2 + sobra / 2 + (top[tam] - queda) / 2 * 0 : top[e] - queda / 2 - sobra / 2;
      // recalcular centro del que queda
      movil[tam] = queda;
      movil[e] = top[e] + delta / 2;
      pedazo[e] = movil[e] + Math.sign(delta) * (queda / 2 + sobra / 2);
      caidos.push(pedazo);
      A.sonido("toque");
    }
    delete movil.t;
    pila.push({ x: movil.x, z: movil.z, w: movil.w, d: movil.d, y: movil.y, i: movil.i });
    puntos++;
    nuevoMovil();
  }

  function perder() {
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    sub();
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 900);
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.04, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega") {
      movil.t += dt * movil.vel;
      movil[movil.eje] = -150 * Math.cos(movil.t * 1.6);
    }
    for (const c of caidos) { c.vy += 900 * dt; c.y -= c.vy * dt; }
    caidos = caidos.filter((c) => c.y > cam - 900);
    const objetivo = Math.max(0, pila[pila.length - 1].y - 90);
    cam += (objetivo - cam) * Math.min(1, dt * 4);
    dibujar();
    raf = requestAnimationFrame(bucle);
  }

  function proy(x, y, z, P) { return [P.cx + (x - z) * P.k * 0.866, P.by + (x + z) * P.k * 0.5 - (y - cam) * P.k]; }

  function caja(ctx, b, P, alfa = 1) {
    const x0 = b.x - b.w / 2, x1 = b.x + b.w / 2, z0 = b.z - b.d / 2, z1 = b.z + b.d / 2, y0 = b.y, y1 = b.y + ALTO;
    const h = colorDe(b.i);
    const poly = (pts, col) => { ctx.beginPath(); pts.forEach((p, i) => { const s = proy(p[0], p[1], p[2], P); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    ctx.globalAlpha = alfa;
    poly([[x1, y0, z0], [x1, y0, z1], [x1, y1, z1], [x1, y1, z0]], hsl(h, 55, 45));
    poly([[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]], hsl(h, 60, 55));
    poly([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], hsl(h, 70, 70));
    ctx.globalAlpha = 1;
  }

  function dibujar() {
    const { ctx } = L, W = L.w, H = L.h, ahora = performance.now();
    const h = colorDe(pila.length);
    const fondo = ctx.createLinearGradient(0, 0, 0, H);
    fondo.addColorStop(0, hsl(h + 40, 55, 72)); fondo.addColorStop(1, hsl(h + 10, 50, 45));
    ctx.fillStyle = fondo; ctx.fillRect(0, 0, W, H);
    const k = Math.min(W * 0.62, H * 0.42) / (BASE * 1.732);
    const P = { cx: W / 2, by: H * 0.62, k };
    // pedestal
    const ped = { x: 0, z: 0, w: BASE, d: BASE, y: -ALTO * 30, i: 0 };
    const x0 = -BASE / 2, x1 = BASE / 2, s1 = proy(x1, 0, -BASE / 2, P), s2 = proy(x1, 0, BASE / 2, P), s3 = proy(-BASE / 2, 0, BASE / 2, P);
    ctx.fillStyle = hsl(tono0, 30, 30); ctx.beginPath(); ctx.moveTo(s1[0], s1[1]); ctx.lineTo(s2[0], s2[1]); ctx.lineTo(s2[0], H + 10); ctx.lineTo(s1[0], H + 10); ctx.fill();
    ctx.fillStyle = hsl(tono0, 30, 40); ctx.beginPath(); ctx.moveTo(s3[0], s3[1]); ctx.lineTo(s2[0], s2[1]); ctx.lineTo(s2[0], H + 10); ctx.lineTo(s3[0], H + 10); ctx.fill();
    for (const c of caidos) if (c.x + c.z < 0) caja(ctx, c, P, 0.9);
    for (const b of pila) { const sy = proy(0, b.y, 0, P)[1]; if (sy > -100 && sy < H + 200) caja(ctx, b, P); }
    if (estado !== "fin") caja(ctx, movil, P);
    for (const c of caidos) if (c.x + c.z >= 0) caja(ctx, c, P, 0.9);
    // destello de perfecto
    destellos = destellos.filter((d) => ahora - d.t < 450);
    for (const d of destellos) {
      const q = (ahora - d.t) / 450, b = d.b, g = 8 + q * 18;
      const pts = [[b.x - b.w / 2 - g, b.z - b.d / 2 - g], [b.x + b.w / 2 + g, b.z - b.d / 2 - g], [b.x + b.w / 2 + g, b.z + b.d / 2 + g], [b.x - b.w / 2 - g, b.z + b.d / 2 + g]];
      ctx.globalAlpha = 1 - q; ctx.strokeStyle = "#fff"; ctx.lineWidth = 3;
      ctx.beginPath(); pts.forEach((p, i) => { const s = proy(p[0], b.y, p[1], P); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); }); ctx.closePath(); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // puntos grandes
    ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `800 ${Math.round(Math.min(W, H) * 0.14)}px Fredoka, sans-serif`;
    ctx.fillText(puntos, W / 2, H * 0.13);
    textos = textos.filter((e) => ahora - e.t < 800);
    for (const e of textos) { const q = (ahora - e.t) / 800; ctx.globalAlpha = 1 - q; ctx.font = "800 28px Fredoka, sans-serif"; ctx.fillText(e.s, W / 2, H * 0.24 - q * 20); ctx.globalAlpha = 1; }
    if (estado === "listo") {
      ctx.font = "700 20px Fredoka, sans-serif";
      ctx.fillText(({ es: "Tocá para empezar", en: "Tap to start", pt: "Toque para começar" })[A.idioma], W / 2, H * 0.24);
    }
  }

  function tecla(e) { if (L && e.code === "Space") { e.preventDefault(); if (!e.repeat) soltar(); } }

  App.registrar({
    id: "torre",
    nombre: { es: "Torre", en: "Stack Tower", pt: "Torre" },
    iniciar(api) {
      A = api;
      record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", soltar);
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
