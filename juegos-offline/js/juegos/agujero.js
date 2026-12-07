// ── AGUJERO ──
// Sos un agujero negro en la ciudad. Arrastrá el dedo para moverte y tragate todo lo que sea más chico que vos.
// Cuanto más comés, más crecés. Cuidado con los otros agujeros: si son más grandes, te comen. Tenés 90 segundos.

(() => {
  const MUNDO = 30, TIPOS = [
    { t: "persona", r: 0.18, col: ["#ff8a3d", "#3d8bff", "#ff3b4e", "#a45bff"], p: 1 },
    { t: "cono", r: 0.16, col: ["#ff7a1a"], p: 1 },
    { t: "banco", r: 0.3, col: ["#a8743a"], p: 2 },
    { t: "arbol", r: 0.45, col: ["#3fae5a", "#2e9a4a"], p: 3 },
    { t: "auto", r: 0.6, col: ["#ff3b4e", "#3d8bff", "#ffd23d", "#fff", "#2a2d3e"], p: 5 },
    { t: "colectivo", r: 1.0, col: ["#ffb92e", "#3fae5a"], p: 10 },
    { t: "casa", r: 1.3, col: ["#ffb3a8", "#a8d8ff", "#fff0b0"], p: 15 },
    { t: "edificio", r: 2.0, col: ["#8a8fb0", "#b0a8c8", "#a8b8c8"], p: 30 },
  ];
  const NOMBRES = { es: ["Vos", "Rojo", "Verde"], en: ["You", "Red", "Green"], pt: ["Você", "Vermelho", "Verde"] };
  let A, L, raf, tAnt, objs, cayendo, hoyos, tiempo, estado, dedo, record;

  function empezar() {
    objs = []; cayendo = [];
    // manzanas de 5x5 con calles de 1 de ancho
    for (let bx = 0; bx < 5; bx++) for (let by = 0; by < 5; by++) {
      const x0 = 1 + bx * 6, y0 = 1 + by * 6, rnd = Math.random();
      if (rnd < 0.25) { // plaza
        for (let k = 0; k < 6; k++) objs.push(obj(3, x0 + 0.6 + Math.random() * 3.8, y0 + 0.6 + Math.random() * 3.8));
        for (let k = 0; k < 4; k++) objs.push(obj(2, x0 + 0.5 + Math.random() * 4, y0 + 0.5 + Math.random() * 4));
        for (let k = 0; k < 8; k++) objs.push(obj(0, x0 + Math.random() * 5, y0 + Math.random() * 5));
      } else if (rnd < 0.6) { // casas
        for (const [dx, dy] of [[1.3, 1.3], [3.7, 1.3], [1.3, 3.7], [3.7, 3.7]]) objs.push(obj(6, x0 + dx, y0 + dy));
        objs.push(obj(3, x0 + 2.5, y0 + 2.5));
      } else { // edificios
        objs.push(obj(7, x0 + 1.8, y0 + 1.8), obj(7, x0 + 3.3, y0 + 3.3));
        objs.push(obj(3, x0 + 4.2, y0 + 0.8), obj(3, x0 + 0.8, y0 + 4.2));
      }
    }
    // calles: autos, conos y gente
    for (let k = 0; k < 40; k++) { const h = Math.random() < 0.5, linea = Math.floor(Math.random() * 6) * 6 + 0.5; objs.push(obj(Math.random() < 0.12 ? 5 : 4, h ? 1 + Math.random() * 28 : linea, h ? linea : 1 + Math.random() * 28, h)); }
    for (let k = 0; k < 60; k++) { const h = Math.random() < 0.5, linea = Math.floor(Math.random() * 6) * 6 + 0.5 + (Math.random() < 0.5 ? -0.35 : 0.35); objs.push(obj(Math.random() < 0.3 ? 1 : 0, h ? Math.random() * 30 : linea, h ? linea : Math.random() * 30)); }
    hoyos = [
      { x: 12.5, y: 12.5, r: 0.45, puntos: 0, col: "#1a1030", aro: "#fff", yo: true, vx: 0, vy: 0 },
      { x: 6.5, y: 6.5, r: 0.45, puntos: 0, col: "#1a1030", aro: "#ff3b4e", vx: 0, vy: 0, obj: null },
      { x: 24.5, y: 24.5, r: 0.45, puntos: 0, col: "#1a1030", aro: "#3fd16a", vx: 0, vy: 0, obj: null },
    ];
    tiempo = 90; estado = "juega"; dedo = null;
  }
  function obj(i, x, y, h) { const T = TIPOS[i]; return { i, x, y, r: T.r, col: T.col[Math.floor(Math.random() * T.col.length)], ang: h === undefined ? Math.random() * 6 : h ? 0 : Math.PI / 2 }; }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      tiempo -= dt;
      const yo = hoyos[0];
      if (yo.vivo !== false) {
        if (dedo && dedo.dx !== undefined) { const d = Math.hypot(dedo.dx, dedo.dy); if (d > 6) { const v = 3.2 + yo.r * 0.6; yo.vx = (dedo.dx / d) * v * Math.min(1, d / 40); yo.vy = (dedo.dy / d) * v * Math.min(1, d / 40); } else { yo.vx *= 0.8; yo.vy *= 0.8; } }
        else { yo.vx *= 0.85; yo.vy *= 0.85; }
      }
      for (const h of hoyos) {
        if (h.vivo === false) continue;
        if (!h.yo) ia(h, dt);
        h.x = Math.max(h.r, Math.min(MUNDO - h.r, h.x + h.vx * dt)); h.y = Math.max(h.r, Math.min(MUNDO - h.r, h.y + h.vy * dt));
        for (const o of objs) {
          if (o.cae || o.r * 1.08 > h.r) continue;
          const d = Math.hypot(o.x - h.x, o.y - h.y);
          if (d < h.r - o.r * 0.35) { o.cae = { h, t: 0 }; cayendo.push(o); }
        }
        for (const g of hoyos) if (g !== h && g.vivo !== false && h.r > g.r * 1.2 && Math.hypot(g.x - h.x, g.y - h.y) < h.r - g.r * 0.3) {
          g.vivo = false; h.puntos += 50; h.r = Math.sqrt(h.r * h.r + g.r * g.r * 0.5); if (g.yo) { A.sonido("pierde"); fin(); } else if (h.yo) A.sonido("estrella");
        }
      }
      objs = objs.filter((o) => !o.cae);
      for (const o of cayendo) {
        o.cae.t += dt; const h = o.cae.h;
        o.x += (h.x - o.x) * Math.min(1, dt * 6); o.y += (h.y - o.y) * Math.min(1, dt * 6);
        if (o.cae.t > 0.45) { o.fin = true; const p = TIPOS[o.i].p; h.puntos += p; h.r = Math.sqrt(h.r * h.r + o.r * o.r * 0.22); if (h.yo) A.sonido(o.r > 0.9 ? "caer" : "pop"); }
      }
      cayendo = cayendo.filter((o) => !o.fin);
      if (tiempo <= 0 && estado === "juega") fin();
      A.sub("⏱ " + Math.max(0, Math.ceil(tiempo)) + "  ·  " + A.t("puntos") + ": " + hoyos[0].puntos);
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }
  function ia(h, dt) {
    if (!h.obj || h.obj.cae || Math.random() < dt * 0.3) {
      // busca el objeto comestible más conveniente cerca
      let mejor = null, mv = -1;
      for (const o of objs) { if (o.r * 1.08 > h.r) continue; const d = Math.hypot(o.x - h.x, o.y - h.y); const v = TIPOS[o.i].p / (d + 1); if (v > mv) { mv = v; mejor = o; } }
      h.obj = mejor;
    }
    let tx = h.obj ? h.obj.x : 15, ty = h.obj ? h.obj.y : 15;
    const yo = hoyos[0];
    if (yo.vivo !== false) { const d = Math.hypot(yo.x - h.x, yo.y - h.y); if (d < 4 && yo.r > h.r * 1.15) { tx = h.x - (yo.x - h.x); ty = h.y - (yo.y - h.y); } else if (d < 4 && h.r > yo.r * 1.25) { tx = yo.x; ty = yo.y; } }
    const dx = tx - h.x, dy = ty - h.y, d = Math.hypot(dx, dy) || 1, v = 2.5 + h.r * 0.5;
    h.vx += ((dx / d) * v - h.vx) * Math.min(1, dt * 3); h.vy += ((dy / d) * v - h.vy) * Math.min(1, dt * 3);
  }
  function fin() {
    estado = "fin";
    const orden = hoyos.slice().sort((a, b) => b.puntos - a.puntos), pos = orden.indexOf(hoyos[0]) + 1, p = hoyos[0].puntos;
    if (p > record) { record = p; A.guardar("record", p); }
    const nom = NOMBRES[A.idioma] || NOMBRES.es;
    const tabla = orden.map((h, i) => (i + 1) + ". " + nom[hoyos.indexOf(h)] + " — " + h.puntos).join("\n");
    A.sonido(pos === 1 ? "gana" : "pierde");
    setTimeout(() => A.ventana({ titulo: pos === 1 ? A.t("ganaste") : "#" + pos, texto: tabla, estrellas: pos === 1 ? 3 : pos === 2 ? 1 : 0, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 500);
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, yo = hoyos[0];
    const zoom = Math.min(W, H) / (7 + yo.r * 4), cx = Math.max(W / 2 / zoom, Math.min(MUNDO - W / 2 / zoom, yo.x)), cy = Math.max(H / 2 / zoom, Math.min(MUNDO - H / 2 / zoom, yo.y));
    const X = (x) => (x - cx) * zoom + W / 2, Y = (y) => (y - cy) * zoom + H / 2;
    ctx.fillStyle = "#5a5f78"; ctx.fillRect(0, 0, W, H);
    // veredas y manzanas
    for (let bx = 0; bx < 5; bx++) for (let by = 0; by < 5; by++) {
      const x = X(1 + bx * 6), y = Y(1 + by * 6), s = 5 * zoom;
      if (x > W || y > H || x + s < 0 || y + s < 0) continue;
      ctx.fillStyle = "#c8ccd8"; ctx.fillRect(x - 0.2 * zoom, y - 0.2 * zoom, s + 0.4 * zoom, s + 0.4 * zoom);
      ctx.fillStyle = "#8ed06a"; ctx.fillRect(x + 0.1 * zoom, y + 0.1 * zoom, s - 0.2 * zoom, s - 0.2 * zoom);
    }
    ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = Math.max(1, zoom * 0.06); ctx.setLineDash([zoom * 0.3, zoom * 0.3]);
    for (let k = 0; k < 6; k++) { const v = k * 6 + 0.5; ctx.beginPath(); ctx.moveTo(X(0), Y(v)); ctx.lineTo(X(MUNDO), Y(v)); ctx.moveTo(X(v), Y(0)); ctx.lineTo(X(v), Y(MUNDO)); ctx.stroke(); }
    ctx.setLineDash([]);
    // agujeros
    for (const h of hoyos) {
      if (h.vivo === false) continue;
      const x = X(h.x), y = Y(h.y), r = h.r * zoom;
      const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r); g.addColorStop(0, "#000"); g.addColorStop(0.8, "#1a1030"); g.addColorStop(1, "#3a2a5a");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      ctx.strokeStyle = h.aro; ctx.lineWidth = Math.max(3, r * 0.08); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.stroke();
    }
    // objetos (los que caen se achican y se ponen oscuros)
    const lista = objs.concat(cayendo).sort((a, b) => a.y - b.y);
    for (const o of lista) {
      const x = X(o.x), y = Y(o.y); let r = o.r * zoom;
      if (x < -r * 3 || y < -r * 3 || x > W + r * 3 || y > H + r * 3) continue;
      let alfa = 1; if (o.cae) { const q = o.cae.t / 0.45; r *= 1 - q * 0.7; alfa = 1 - q; }
      ctx.globalAlpha = alfa; dibObj(ctx, o, x, y, r, t); ctx.globalAlpha = 1;
    }
    // aro por encima, para ver el agujero aunque pase debajo de algo grande
    for (const h of hoyos) { if (h.vivo === false) continue; ctx.globalAlpha = 0.85; ctx.strokeStyle = h.aro; ctx.lineWidth = Math.max(3, h.r * zoom * 0.08); ctx.setLineDash([8, 6]); ctx.beginPath(); ctx.arc(X(h.x), Y(h.y), h.r * zoom, 0, 7); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1; }
    // nombres
    const nom = NOMBRES[A.idioma] || NOMBRES.es;
    ctx.font = "800 14px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "bottom";
    hoyos.forEach((h, i) => { if (h.vivo === false) return; ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillText(nom[i] + " " + h.puntos, X(h.x) + 1, Y(h.y) - h.r * zoom - 5); ctx.fillStyle = h.aro; ctx.fillText(nom[i] + " " + h.puntos, X(h.x), Y(h.y) - h.r * zoom - 6); });
    // joystick
    if (dedo && dedo.dx !== undefined) { ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(dedo.x0, dedo.y0, 40, 0, 7); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.4)"; const d = Math.hypot(dedo.dx, dedo.dy), k = d > 40 ? 40 / d : 1; ctx.beginPath(); ctx.arc(dedo.x0 + dedo.dx * k, dedo.y0 + dedo.dy * k, 18, 0, 7); ctx.fill(); }
    if (estado === "juega" && tiempo > 86) { ctx.fillStyle = "#fff"; ctx.font = "800 18px Fredoka, sans-serif"; ctx.textBaseline = "middle"; ctx.fillText(({ es: "Arrastrá el dedo para moverte", en: "Drag to move", pt: "Arraste para mover" })[A.idioma], W / 2, H * 0.85); }
  }
  function dibObj(ctx, o, x, y, r, t) {
    const T = TIPOS[o.i].t;
    ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.beginPath(); ctx.ellipse(x + r * 0.15, y + r * 0.2, r, r * 0.9, 0, 0, 7); ctx.fill();
    if (T === "persona") { ctx.fillStyle = o.col; ctx.beginPath(); ctx.arc(x, y, r * 0.8, 0, 7); ctx.fill(); ctx.fillStyle = "#f0c8a0"; ctx.beginPath(); ctx.arc(x, y - r * 0.1, r * 0.45, 0, 7); ctx.fill(); }
    else if (T === "cono") { ctx.fillStyle = o.col; ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.8, y + r * 0.7); ctx.lineTo(x - r * 0.8, y + r * 0.7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.fillRect(x - r * 0.4, y, r * 0.8, r * 0.2); }
    else if (T === "banco") { ctx.fillStyle = o.col; ctx.fillRect(x - r, y - r * 0.35, r * 2, r * 0.7); ctx.fillStyle = "#7a4a1e"; ctx.fillRect(x - r, y - r * 0.05, r * 2, r * 0.1); }
    else if (T === "arbol") { ctx.fillStyle = "#7a4a1e"; ctx.fillRect(x - r * 0.12, y, r * 0.24, r * 0.5); ctx.fillStyle = o.col; ctx.beginPath(); ctx.arc(x, y - r * 0.15, r * 0.85, 0, 7); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.2)"; ctx.beginPath(); ctx.arc(x - r * 0.3, y - r * 0.4, r * 0.3, 0, 7); ctx.fill(); }
    else if (T === "auto" || T === "colectivo") {
      ctx.save(); ctx.translate(x, y); ctx.rotate(o.ang);
      const l = r * 1.0, a = r * (T === "auto" ? 0.55 : 0.5);
      ctx.fillStyle = o.col; Util.redondeado(ctx, -l, -a, l * 2, a * 2, a * 0.5); ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.3)"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.fillStyle = "#2a3a5a";
      if (T === "auto") { ctx.fillRect(l * 0.15, -a * 0.75, l * 0.4, a * 1.5); ctx.fillRect(-l * 0.65, -a * 0.75, l * 0.3, a * 1.5); }
      else for (let k = -3; k <= 3; k++) ctx.fillRect(k * l * 0.25 - l * 0.08, -a * 0.75, l * 0.16, a * 1.5);
      ctx.restore();
    } else {
      const s = r * 0.85, alto = T === "edificio" ? r * 0.5 : r * 0.2;
      ctx.fillStyle = Util.tono(o.col, -0.3); ctx.fillRect(x - s, y - s - alto + s * 2, s * 2, alto);
      ctx.fillStyle = o.col; ctx.fillRect(x - s, y - s - alto, s * 2, s * 2);
      if (T === "casa") { ctx.fillStyle = "#c8503a"; ctx.beginPath(); ctx.moveTo(x - s, y - alto); ctx.lineTo(x, y - s - alto); ctx.lineTo(x + s, y - alto); ctx.lineTo(x, y + s - alto); ctx.fill(); }
      else { ctx.fillStyle = "rgba(40,60,100,.55)"; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) ctx.fillRect(x - s + s * 0.2 + i * s * 0.62, y - s - alto + s * 0.2 + j * s * 0.62, s * 0.4, s * 0.4); }
    }
  }

  function abajo(e) { const r = L.cv.getBoundingClientRect(); dedo = { x0: e.clientX - r.left, y0: e.clientY - r.top, dx: 0, dy: 0 }; try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }
  function mueve(e) { if (!dedo) return; const r = L.cv.getBoundingClientRect(); dedo.dx = e.clientX - r.left - dedo.x0; dedo.dy = e.clientY - r.top - dedo.y0; }
  function arriba() { dedo = null; }

  App.registrar({
    id: "agujero",
    nombre: { es: "Agujero negro", en: "Black Hole", pt: "Buraco negro" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo); L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba); L.cv.addEventListener("pointercancel", arriba);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
