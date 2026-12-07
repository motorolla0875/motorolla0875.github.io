// ── HELIX (pelota que baja por la torre, estilo Helix Jump) ──
// Deslizá el dedo de costado para girar la torre. La pelota rebota sola: hacela caer por los huecos.
// No toques las partes rojas. Si caés 3 pisos seguidos sin rebotar, la pelota se prende fuego y rompe lo que toque.

(() => {
  const SEG = 12, PASO = (Math.PI * 2) / SEG;
  const TEMAS = [
    { bg: ["#7fd3ff", "#d9f2ff"], aro: "#ffffff", bola: "#ff4d5e", poste: "#e8eef8" },
    { bg: ["#ffb3d1", "#fff0f6"], aro: "#7a4cff", bola: "#ffc531", poste: "#efe6ff" },
    { bg: ["#b8f5c4", "#f0fff3"], aro: "#ff9f1a", bola: "#3d8bff", poste: "#fff4e0" },
    { bg: ["#2a1a6a", "#6a3cc4"], aro: "#29d4d0", bola: "#ff6fc1", poste: "#d8fbfa" },
    { bg: ["#ffd9a0", "#fff6e6"], aro: "#38c75a", bola: "#a45bff", poste: "#e6fbe9" },
  ];
  let A, L, raf, tAnt, nivel, aros, rot, bola, cam, racha, estado, tema, chispas, volando, manchas, puntos, toqueX, sigAro;

  function m() {
    const W = Math.min(L.w, 460);
    return { W, cx: L.w / 2, R: W * 0.4, r: W * 0.085, D: W * 0.5, th: W * 0.06, br: W * 0.045, k: 0.38, top: L.h * 0.3 };
  }

  function armar(n) {
    const M = m(), rnd = Util.semilla(n * 131 + 7);
    tema = TEMAS[(n - 1) % TEMAS.length];
    const cant = Math.min(10 + n * 2, 34);
    aros = [];
    for (let i = 0; i < cant; i++) {
      const tipo = new Array(SEG).fill(0); // 0 sólido, 1 hueco, 2 rojo
      if (i < cant - 1) {
        const largo = n < 4 ? 3 : n < 9 ? 2 : 1 + Math.floor(rnd() * 2);
        const ini = Math.floor(rnd() * SEG);
        for (let j = 0; j < largo; j++) tipo[(ini + j) % SEG] = 1;
        if (i > 0) {
          const rojos = Math.min(Math.floor(rnd() * (1 + n / 2)), 5);
          for (let j = 0; j < rojos; j++) { const s = Math.floor(rnd() * SEG); if (tipo[s] === 0) tipo[s] = 2; }
        }
      }
      aros.push({ y: i * M.D, tipo, meta: i === cant - 1, giro: rnd() * Math.PI * 2 });
    }
    // el primer aro tiene el hueco lejos de la pelota para no caer sin hacer nada
  }

  function empezar(n) {
    nivel = n;
    armar(n);
    const M = m();
    rot = 0; racha = 0; estado = "listo"; chispas = []; volando = []; manchas = []; puntos = 0; sigAro = 0;
    bola = { y: -M.D * 0.55, vy: 0 };
    cam = bola.y;
    sub();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel); }

  // índice del segmento que queda debajo de la pelota (adelante de la torre)
  function segAbajo(aro) {
    let rel = (Math.PI / 2 - rot - aro.giro) % (Math.PI * 2);
    if (rel < 0) rel += Math.PI * 2;
    return Math.floor(rel / PASO);
  }

  function romper(aro, M, fuerte) {
    volando.push({ ...aro, t: performance.now(), rot });
    aros.splice(aros.indexOf(aro), 1);
    puntos += fuerte ? 2 : 1;
    if (fuerte) for (let i = 0; i < 14; i++) chispas.push({ x: (Math.random() - 0.5) * M.R * 2, y: aro.y, vx: (Math.random() - 0.5) * 500, vy: -Math.random() * 400, t: performance.now() });
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const M = m();
    if (estado === "juega" || estado === "listo") {
      const g = M.D * 6.2;
      const antes = bola.y;
      bola.vy += g * dt;
      bola.y += bola.vy * dt;
      for (const aro of aros) {
        if (antes < aro.y && bola.y >= aro.y) {
          const s = segAbajo(aro), tipo = aro.tipo[s];
          if (aro.meta) { bola.y = aro.y; bola.vy = -M.D * 2.2; ganar(); break; }
          if (tipo === 1) { racha++; romper(aro, M, false); A.sonido(racha >= 3 ? "estrella" : "toque"); sub(); continue; }
          if (racha >= 3) { racha = 0; romper(aro, M, true); A.sonido("limpiar"); bola.vy = -M.D * 2.6; break; }
          if (tipo === 2) { bola.y = aro.y; perder(); break; }
          // rebote normal, deja una mancha de pintura
          bola.y = aro.y; bola.vy = -Math.sqrt(2 * g * M.D * 0.42); racha = 0;
          manchas.push({ aro, a: Math.PI / 2 - rot - aro.giro, t: performance.now(), s: 0.7 + Math.random() * 0.5 });
          if (manchas.length > 40) manchas.shift();
          A.sonido("caer");
          break;
        }
      }
    }
    cam += (bola.y - cam) * Math.min(1, dt * 8);
    dibujar(M);
    raf = requestAnimationFrame(bucle);
  }

  function pt(a, rad, sy, M) { return [M.cx + Math.cos(a) * rad, sy + Math.sin(a) * rad * M.k]; }

  function sector(ctx, a0, a1, sy, M, colTop, colLado) {
    const n = 6;
    // lado (solo se ve la parte de adelante)
    if (Math.sin((a0 + a1) / 2) > -0.2) {
      ctx.beginPath();
      for (let i = 0; i <= n; i++) { const p = pt(a0 + ((a1 - a0) * i) / n, M.R, sy, M); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
      for (let i = n; i >= 0; i--) { const p = pt(a0 + ((a1 - a0) * i) / n, M.R, sy + M.th, M); ctx.lineTo(p[0], p[1]); }
      ctx.closePath(); ctx.fillStyle = colLado; ctx.fill();
    }
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const p = pt(a0 + ((a1 - a0) * i) / n, M.R, sy, M); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    for (let i = n; i >= 0; i--) { const p = pt(a0 + ((a1 - a0) * i) / n, M.r, sy, M); ctx.lineTo(p[0], p[1]); }
    ctx.closePath(); ctx.fillStyle = colTop; ctx.fill();
  }

  function dibujarAro(ctx, aro, sy, M, rr, mitad) {
    for (let i = 0; i < SEG; i++) {
      const tipo = aro.tipo[i];
      if (tipo === 1) continue;
      const a0 = rr + aro.giro + i * PASO, a1 = a0 + PASO;
      const s = Math.sin(a0 + PASO / 2);
      if ((mitad === "atras" && s >= 0) || (mitad === "frente" && s < 0)) continue;
      const col = aro.meta ? "#ffd43b" : tipo === 2 ? "#ff2d3c" : tema.aro;
      sector(ctx, a0 + 0.01, a1 - 0.01, sy, M, col, Util.tono(col, -0.3));
      if (tipo === 2) { ctx.fillStyle = "rgba(255,255,255,.25)"; const p = pt(a0 + PASO / 2, (M.R + M.r) / 2, sy, M); ctx.beginPath(); ctx.arc(p[0], p[1] - 1, 3, 0, 7); ctx.fill(); }
    }
    // manchas de pintura sobre este aro
    if (mitad === "frente") for (const mm of manchas) if (mm.aro === aro) {
      const p = pt(mm.a + rr + aro.giro, (M.R + M.r) / 2 + M.R * 0.08, sy, M);
      if (Math.sin(mm.a + rr + aro.giro) < 0) continue;
      ctx.fillStyle = tema.bola; ctx.globalAlpha = 0.85;
      ctx.beginPath(); ctx.ellipse(p[0], p[1], M.br * 1.3 * mm.s, M.br * 0.5 * mm.s, 0, 0, 7); ctx.fill();
      for (let j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(p[0] + Math.cos(j * 1.7) * M.br * 1.6 * mm.s, p[1] + Math.sin(j * 1.7) * M.br * 0.6, M.br * 0.2, 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
  }

  function dibujar(M) {
    const { ctx } = L, ahora = performance.now();
    const g = ctx.createLinearGradient(0, 0, 0, L.h);
    g.addColorStop(0, tema.bg[0]); g.addColorStop(1, tema.bg[1]);
    ctx.fillStyle = g; ctx.fillRect(0, 0, L.w, L.h);
    const syDe = (y) => M.top + (y - cam) + M.D * 0.55;
    // poste de fondo
    const pg = ctx.createLinearGradient(M.cx - M.r, 0, M.cx + M.r, 0);
    pg.addColorStop(0, Util.tono(tema.poste, -0.15)); pg.addColorStop(0.4, tema.poste); pg.addColorStop(1, Util.tono(tema.poste, -0.25));
    const visibles = aros.filter((a) => { const sy = syDe(a.y); return sy > -M.D && sy < L.h + M.D; });
    // de abajo hacia arriba
    const lista = [...visibles].sort((a, b) => b.y - a.y);
    ctx.fillStyle = pg;
    ctx.fillRect(M.cx - M.r, 0, M.r * 2, L.h);
    for (const aro of lista) {
      const sy = syDe(aro.y);
      dibujarAro(ctx, aro, sy, M, rot, "atras");
      ctx.fillStyle = pg; ctx.fillRect(M.cx - M.r, sy - M.D, M.r * 2, M.D + M.th + 2);
      dibujarAro(ctx, aro, sy, M, rot, "frente");
    }
    // aros que salen volando
    volando = volando.filter((v) => ahora - v.t < 500);
    for (const v of volando) {
      const q = (ahora - v.t) / 500;
      ctx.save(); ctx.globalAlpha = 1 - q;
      ctx.translate(M.cx, syDe(v.y)); ctx.scale(1 + q * 0.8, 1 + q * 0.8); ctx.translate(-M.cx, -syDe(v.y));
      dibujarAro(ctx, v, syDe(v.y) + q * 40, M, v.rot, "atras"); dibujarAro(ctx, v, syDe(v.y) + q * 40, M, v.rot, "frente");
      ctx.restore();
    }
    // pelota
    const bx = M.cx, by = syDe(bola.y) + ((M.R + M.r) / 2 + M.R * 0.08) * M.k - M.br;
    if (racha >= 3) { ctx.fillStyle = "rgba(255,140,0,.45)"; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.arc(bx + (Math.random() - 0.5) * 6, by - i * M.br * 0.7, M.br * (1 - i * 0.15), 0, 7); ctx.fill(); } }
    const aplasta = bola.vy < 0 && bola.vy < -M.D * 2.4 ? 0.85 : 1;
    ctx.save(); ctx.translate(bx, by); ctx.scale(1 / aplasta, aplasta);
    Util.bola(ctx, 0, 0, M.br, racha >= 3 ? "#ff8a00" : tema.bola);
    ctx.restore();
    // chispas
    chispas = chispas.filter((c) => ahora - c.t < 600);
    for (const c of chispas) { const q = (ahora - c.t) / 1000; ctx.fillStyle = tema.aro; ctx.globalAlpha = 1 - q * 1.6; ctx.fillRect(M.cx + c.x + c.vx * q, syDe(c.y) + c.vy * q + 900 * q * q, 6, 6); ctx.globalAlpha = 1; }
    // barra de progreso
    const total = aros.length + puntos, hecho = puntos / Math.max(1, total + 0.0001);
    const bw = Math.min(260, L.w - 120), bxx = (L.w - bw) / 2;
    ctx.fillStyle = "rgba(0,0,0,.18)"; Util.redondeado(ctx, bxx, 16, bw, 14, 7); ctx.fill();
    ctx.fillStyle = tema.bola; Util.redondeado(ctx, bxx, 16, Math.max(14, bw * hecho), 14, 7); ctx.fill();
    for (const [x, n] of [[bxx - 20, nivel], [bxx + bw + 20, nivel + 1]]) {
      ctx.fillStyle = tema.bola; ctx.beginPath(); ctx.arc(x, 23, 15, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "700 14px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(n, x, 24);
    }
    if (estado === "listo") {
      ctx.fillStyle = "rgba(20,5,50,.6)"; ctx.font = "700 18px Fredoka, sans-serif";
      ctx.fillText(({ es: "Deslizá para girar la torre", en: "Swipe to spin the tower", pt: "Deslize para girar a torre" })[A.idioma], L.w / 2, L.h - 40);
    }
  }

  function ganar() {
    estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1);
    setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: A.t("nivel") + " " + nivel, estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] }), 500);
  }
  function perder() {
    estado = "fin"; bola.vy = 0; A.sonido("pierde");
    const pct = Math.round((puntos / (aros.length + puntos)) * 100);
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: pct + "%", botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] }), 500);
  }

  function abajo(e) { toqueX = e.clientX; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) {
    if (toqueX == null || estado === "fin") return;
    const M = m();
    rot += ((e.clientX - toqueX) / M.W) * 4.2;
    toqueX = e.clientX;
    if (estado === "listo") estado = "juega";
  }
  function arriba() { toqueX = null; }

  App.registrar({
    id: "helix",
    nombre: { es: "Torre helix", en: "Helix Ball", pt: "Torre hélice" },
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
