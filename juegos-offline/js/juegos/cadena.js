// ── BOLITAS EN CADENA (tipo Zuma) ──
// Una fila de bolitas avanza por el camino hacia el agujero. Tocá para tirar desde el centro:
// la bolita se mete en la fila y si quedan 3 o más iguales juntas, explotan.
// Si se vuelven a juntar iguales, sigue la cadena (combo). Si llegan al agujero, perdés.

(() => {
  const PAL = ["#ff4d5e", "#3d8bff", "#38c75a", "#ffc531", "#a45bff", "#29d4d0"];
  let A, L, tam, camino, largo, bolas, R, nivel, colores, porSalir, actual, sig, tiro, apunta, terminado, raf, tAnt, vel, efectos, puntos, combo;

  // camino en espiral rectangular con curvas suaves
  function armarCamino(n) {
    // zona de juego con forma de celular, centrada (en pantallas anchas no se estira)
    const h = L.h - 10, w = Math.min(L.w, h * 0.62), ox = (L.w - w) / 2, m = 26;
    tam = L.w + "x" + L.h;
    R = Math.max(9, Math.min(15, w / 30));
    const v0 = n % 2 ? [[-40 - ox, m], [w - m, m], [w - m, h - m], [m, h - m], [m, m + 2.2 * m], [w - 2.6 * m, m + 2.2 * m], [w - 2.6 * m, h - 3.2 * m], [w * 0.38, h - 3.2 * m]]
                     : [[w + 40 + ox, m], [m, m], [m, h - m], [w - m, h - m], [w - m, m + 2.2 * m], [2.6 * m, m + 2.2 * m], [2.6 * m, h - 3.2 * m], [w * 0.62, h - 3.2 * m]];
    const vueltas = v0.map(([x, y]) => [x + ox, y]);
    // redondear esquinas
    const pts = [];
    for (let i = 0; i < vueltas.length - 1; i++) {
      const [x0, y0] = vueltas[i], [x1, y1] = vueltas[i + 1];
      const d = Math.hypot(x1 - x0, y1 - y0), pasos = Math.ceil(d / 4);
      for (let k = 0; k < pasos; k++) pts.push([x0 + ((x1 - x0) * k) / pasos, y0 + ((y1 - y0) * k) / pasos]);
    }
    pts.push(vueltas[vueltas.length - 1]);
    // suavizar
    for (let it = 0; it < 6; it++) for (let i = 1; i < pts.length - 1; i++) pts[i] = [(pts[i - 1][0] + pts[i][0] * 2 + pts[i + 1][0]) / 4, (pts[i - 1][1] + pts[i][1] * 2 + pts[i + 1][1]) / 4];
    camino = [{ x: pts[0][0], y: pts[0][1], s: 0 }];
    for (let i = 1; i < pts.length; i++) {
      const p = camino[camino.length - 1];
      camino.push({ x: pts[i][0], y: pts[i][1], s: p.s + Math.hypot(pts[i][0] - p.x, pts[i][1] - p.y) });
    }
    largo = camino[camino.length - 1].s;
  }
  function enCamino(s) {
    if (s <= 0) return [camino[0].x, camino[0].y];
    let a = 0, b = camino.length - 1;
    while (b - a > 1) { const mid = (a + b) >> 1; if (camino[mid].s < s) a = mid; else b = mid; }
    const p = camino[a], q = camino[b], k = (s - p.s) / (q.s - p.s || 1);
    return [p.x + (q.x - p.x) * k, p.y + (q.y - p.y) * k];
  }

  const centro = () => [L.w / 2, L.h * 0.5];
  const enJuego = () => [...new Set(bolas.map((b) => b.c))];
  function nuevoColor() {
    const c = enJuego();
    return c.length ? c[Math.floor(Math.random() * c.length)] : Math.floor(Math.random() * colores);
  }

  // la fila: bolas[0] es la de adelante (la más cerca del agujero)
  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.04, (t - (tAnt || t)) / 1000);
    tAnt = t;
    // si cambió el tamaño de la pantalla (girar, barra del navegador), rehacer el camino
    if (L.w > 0 && L.h > 0 && tam !== L.w + "x" + L.h) {
      const viejo = largo;
      armarCamino(nivel);
      const k = largo / (viejo || largo);
      bolas.forEach((b) => (b.s *= k));
      if (tiro) tiro.x = tiro.y = -999;
    }
    if (!terminado) {
      // entran bolitas nuevas por atrás
      const ultima = bolas[bolas.length - 1];
      if (porSalir > 0 && (!ultima || ultima.s >= 2 * R)) {
        bolas.push({ s: ultima ? ultima.s - 2 * R : 0, c: nuevaDeFila(), ap: 0 });
        porSalir--;
      }
      // al principio entra rápido; después despacio
      const v = bolas.length && bolas[0].s < largo * 0.22 ? vel * 6 : vel;
      // el grupo de atrás empuja; los de adelante separados quedan quietos (o vuelven si el color coincide)
      if (bolas.length) bolas[bolas.length - 1].s += v * dt;
      for (let i = bolas.length - 2; i >= 0; i--) {
        const atras = bolas[i + 1], esta = bolas[i];
        const hueco = esta.s - atras.s;
        if (hueco < 2 * R) esta.s = atras.s + 2 * R;
        else if (esta.atraer) {
          esta.s -= vel * 10 * dt;
          if (esta.s - atras.s <= 2 * R) { esta.s = atras.s + 2 * R; esta.atraer = false; revisar(i, true); break; }
        }
      }
      // si el frente de un hueco y la cola tienen el mismo color, se atraen
      for (let i = 0; i < bolas.length - 1; i++) {
        if (bolas[i].s - bolas[i + 1].s > 2 * R + 1 && bolas[i].c === bolas[i + 1].c) bolas[i].atraer = true;
      }
      bolas.forEach((b) => { if (b.ap < 1) b.ap = Math.min(1, b.ap + dt * 6); });
      if (bolas.length && bolas[0].s >= largo - R) perder();
      if (!bolas.length && porSalir <= 0) ganar();
      // la que vuela
      if (tiro) {
        const paso = R * 1.5;
        for (let k = 0; k < 8 && tiro; k++) {
          tiro.x += tiro.dx * paso; tiro.y += tiro.dy * paso;
          if (tiro.x < -R || tiro.x > L.w + R || tiro.y < -R || tiro.y > L.h + R) { tiro = null; break; }
          for (let i = 0; i < bolas.length; i++) {
            const [bx, by] = enCamino(bolas[i].s);
            if (Math.hypot(bx - tiro.x, by - tiro.y) < 2 * R * 0.9) { meter(i, tiro); tiro = null; break; }
          }
        }
      }
    }
    dibujar();
    raf = requestAnimationFrame(bucle);
  }

  // los colores de la fila vienen en grupitos
  let ultimoColor = 0, cuenta = 0;
  function nuevaDeFila() {
    if (cuenta <= 0 || Math.random() < 0.2) { ultimoColor = Math.floor(Math.random() * colores); cuenta = 1 + Math.floor(Math.random() * 3); }
    cuenta--;
    return ultimoColor;
  }

  function meter(i, t) {
    // ¿va adelante o atrás de la que tocó?
    const [bx, by] = enCamino(bolas[i].s);
    const [fx, fy] = enCamino(bolas[i].s + 1);
    const adelante = (t.x - bx) * (fx - bx) + (t.y - by) * (fy - by) > 0;
    const j = adelante ? i : i + 1;
    const s = adelante ? bolas[i].s + 2 * R : bolas[i].s;
    // las de adelante del punto se corren para hacer lugar
    bolas.splice(j, 0, { s, c: t.c, ap: 0.3 });
    for (let k = j - 1; k >= 0; k--) if (bolas[k].s - bolas[k + 1].s < 2 * R) bolas[k].s = bolas[k + 1].s + 2 * R;
    A.sonido("toque");
    combo = 0;
    revisar(j, false);
  }

  function revisar(i, cadena) {
    if (i < 0 || i >= bolas.length) return;
    const c = bolas[i].c;
    let a = i, b = i;
    while (a > 0 && bolas[a - 1].c === c && bolas[a - 1].s - bolas[a].s <= 2 * R + 1) a--;
    while (b < bolas.length - 1 && bolas[b + 1].c === c && bolas[b].s - bolas[b + 1].s <= 2 * R + 1) b++;
    if (b - a + 1 < 3) return;
    const sacadas = bolas.splice(a, b - a + 1);
    sacadas.forEach((q) => { const [x, y] = enCamino(q.s); efectos.push({ x, y, c: q.c, t: performance.now() }); });
    if (cadena) combo++;
    puntos += sacadas.length * 10 * (combo + 1);
    A.sonido(combo ? "limpiar" : "pop");
    if (combo) A.aviso("COMBO x" + (combo + 1));
    sub();
    // si los dos lados del hueco son del mismo color, se van a atraer (y puede seguir la cadena)
    if (a > 0 && a < bolas.length && bolas[a - 1].c === bolas[a].c) bolas[a - 1].atraer = true;
    if (!enJuego().includes(actual)) actual = nuevoColor();
    if (!enJuego().includes(sig)) sig = nuevoColor();
  }

  function dibujar() {
    const ctx = L.ctx;
    ctx.clearRect(0, 0, L.w, L.h);
    // camino
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(20,6,46,.55)"; ctx.lineWidth = R * 2.6;
    ctx.beginPath(); camino.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y))); ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = R * 2.2; ctx.stroke();
    // agujero
    const fin = camino[camino.length - 1];
    ctx.beginPath(); ctx.arc(fin.x, fin.y, R * 1.6, 0, 7); ctx.fillStyle = "#0a0218"; ctx.fill();
    ctx.lineWidth = 4; ctx.strokeStyle = "#ffd84a"; ctx.stroke();
    // fila
    for (const b of bolas) { const [x, y] = enCamino(b.s); Util.bola(ctx, x, y, R * (0.6 + 0.4 * b.ap), PAL[b.c]); }
    const ahora = performance.now();
    efectos = efectos.filter((e) => ahora - e.t < 260);
    for (const e of efectos) { const k = (ahora - e.t) / 260; ctx.globalAlpha = 1 - k; Util.bola(ctx, e.x, e.y, R * (1 + k), PAL[e.c]); ctx.globalAlpha = 1; }
    if (tiro) Util.bola(ctx, tiro.x, tiro.y, R, PAL[tiro.c]);
    // lanzador (una rana-piedra que gira)
    const [cx, cy] = centro();
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(apunta + Math.PI / 2);
    ctx.beginPath(); ctx.arc(0, 0, R * 2.2, 0, 7); ctx.fillStyle = "#38c75a"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = "#1d7a30"; ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(-R * 0.9, -R * 1.2, R * 0.6, 0, 7); ctx.arc(R * 0.9, -R * 1.2, R * 0.6, 0, 7); ctx.fill();
    ctx.fillStyle = "#1a1030";
    ctx.beginPath(); ctx.arc(-R * 0.9, -R * 1.35, R * 0.28, 0, 7); ctx.arc(R * 0.9, -R * 1.35, R * 0.28, 0, 7); ctx.fill();
    if (!tiro) Util.bola(ctx, 0, -R * 2.3, R, PAL[actual]);
    Util.bola(ctx, 0, R * 0.9, R * 0.6, PAL[sig]);
    ctx.restore();
  }

  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + puntos); }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function tocar(e) {
    if (terminado) return;
    const [x, y] = pos(e), [cx, cy] = centro();
    if (Math.hypot(x - cx, y - cy) < R * 2.2) { [actual, sig] = [sig, actual]; A.sonido("toque"); return; }
    apunta = Math.atan2(y - cy, x - cx);
    if (tiro) return;
    tiro = { x: cx + Math.cos(apunta) * R * 2.3, y: cy + Math.sin(apunta) * R * 2.3, dx: Math.cos(apunta), dy: Math.sin(apunta), c: actual };
    actual = sig;
    sig = nuevoColor();
  }

  function ganar() {
    terminado = true;
    A.sonido("gana");
    A.guardar("nivel", nivel + 1);
    A.ventana({ titulo: A.t("ganaste"), texto: A.t("puntos") + ": " + puntos, estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] });
  }
  function perder() {
    terminado = true;
    A.sonido("pierde");
    A.ventana({ titulo: A.t("perdiste"), texto: ({ es: "Las bolitas llegaron al agujero", en: "The balls reached the hole", pt: "As bolinhas chegaram ao buraco" })[A.idioma],
      botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] });
  }

  function empezar(n) {
    nivel = n;
    armarCamino(n);
    colores = Math.min(3 + Math.floor((n + 1) / 3), PAL.length);
    porSalir = 30 + n * 6;
    vel = 14 + n * 1.5;
    bolas = []; efectos = []; tiro = null; terminado = false; puntos = 0; combo = 0; apunta = -Math.PI / 2;
    actual = Math.floor(Math.random() * colores); sig = Math.floor(Math.random() * colores);
    sub();
  }

  App.registrar({
    id: "cadena",
    nombre: { es: "Bolitas en cadena", en: "Marble Chain", pt: "Bolinhas em cadeia" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
      empezar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
