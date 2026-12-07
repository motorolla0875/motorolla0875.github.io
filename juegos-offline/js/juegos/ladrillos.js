// ── LADRILLOS (romper ladrillos) ──
// Mové la paleta con el dedo. La pelotita rebota y rompe los ladrillos.
// Algunos sueltan premios: paleta ancha, 3 pelotas o pelota lenta. Rompé todos para pasar de nivel.

(() => {
  const COL = ["#ff4d5e", "#ff9f1a", "#ffd43b", "#3ccf4e", "#29d4d0", "#3d8bff", "#a45bff", "#ff6fc1"];
  const PREMIOS = { ancha: { c: "#3ccf4e", s: "↔" }, multi: { c: "#3d8bff", s: "●●" }, lenta: { c: "#ffd43b", s: "◷" } };
  let A, L, raf, tAnt, nivel, vidas, puntos, ladrillos, pelotas, paleta, premios, terminado, chispas, lista, objetivoX;

  function m() {
    const W = Math.min(L.w, 520), x0 = (L.w - W) / 2;
    const cols = 8, bw = (W - 16) / cols, bh = Math.max(16, Math.min(24, bw * 0.42));
    return { W, x0, cols, bw, bh, top: 50, py: L.h - 70, r: Math.max(6, W / 55), vel: W * 1.05 };
  }

  function armar(n) {
    const M = m(), rnd = Util.semilla(n * 7919 + 13);
    const filas = Math.min(5 + Math.floor(n / 2), 10);
    const forma = n % 5;
    ladrillos = [];
    for (let f = 0; f < filas; f++) for (let c = 0; c < M.cols / 2; c++) {
      let hay = true;
      if (forma === 1) hay = (f + c) % 2 === 0 || f < 2;
      else if (forma === 2) hay = c >= f / 2 - 1 || f < 2;
      else if (forma === 3) hay = rnd() < 0.78;
      else if (forma === 4) hay = !(c === 1 && f > 1 && f < filas - 1);
      if (!hay) continue;
      let vida = 1;
      if (n > 1 && f < Math.min(3, Math.floor(n / 2))) vida = 2;
      if (n > 5 && f === 0) vida = 3;
      const color = COL[(f + Math.floor(n / 3)) % COL.length];
      const premio = rnd() < 0.13 ? ["ancha", "multi", "lenta"][Math.floor(rnd() * 3)] : null;
      for (const cc of [c, M.cols - 1 - c]) ladrillos.push({ f, c: cc, vida, max: vida, color, premio: cc === c ? premio : (premio && rnd() < 0.5 ? premio : null), golpe: 0 });
    }
  }

  function rect(b, M) { return { x: M.x0 + 8 + b.c * M.bw + 2, y: M.top + b.f * M.bh + 2, w: M.bw - 4, h: M.bh - 4 }; }

  function nuevaVida() {
    const M = m();
    paleta = { x: L.w / 2, w: M.W * 0.24, ancha: 0, lenta: 0 };
    objetivoX = paleta.x;
    pelotas = [{ x: paleta.x, y: M.py - M.r - 2, dx: 0, dy: 0, pegada: true }];
    premios = [];
  }

  function lanzar() {
    for (const p of pelotas) if (p.pegada) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 0.6;
      p.dx = Math.cos(a); p.dy = Math.sin(a); p.pegada = false;
      A.sonido("toque");
    }
  }

  function pegar(b, M) {
    b.vida--; b.golpe = performance.now();
    if (b.vida <= 0) {
      const R = rect(b, M);
      for (let i = 0; i < 8; i++) chispas.push({ x: R.x + R.w / 2, y: R.y + R.h / 2, vx: (Math.random() - 0.5) * 260, vy: (Math.random() - 0.7) * 260, t: performance.now(), c: b.color });
      if (b.premio) premios.push({ x: R.x + R.w / 2, y: R.y + R.h / 2, tipo: b.premio });
      ladrillos.splice(ladrillos.indexOf(b), 1);
      puntos += 10 * b.max;
      A.sonido("pop");
    } else { puntos += 5; A.sonido("toque"); }
    sub();
  }

  function mover(p, dist, M) {
    // avanzar en pasitos para no atravesar ladrillos
    const pasos = Math.ceil(dist / (M.r * 0.5));
    for (let s = 0; s < pasos; s++) {
      p.x += (p.dx * dist) / pasos; p.y += (p.dy * dist) / pasos;
      if (p.x < M.x0 + M.r) { p.x = M.x0 + M.r; p.dx = Math.abs(p.dx); A.sonido("caer"); }
      if (p.x > M.x0 + M.W - M.r) { p.x = M.x0 + M.W - M.r; p.dx = -Math.abs(p.dx); A.sonido("caer"); }
      if (p.y < M.r + 4) { p.y = M.r + 4; p.dy = Math.abs(p.dy); A.sonido("caer"); }
      // paleta
      const pw = paleta.w * (paleta.ancha > 0 ? 1.6 : 1);
      if (p.dy > 0 && p.y + M.r >= M.py && p.y + M.r <= M.py + 16 && p.x > paleta.x - pw / 2 - M.r && p.x < paleta.x + pw / 2 + M.r) {
        const k = Math.max(-1, Math.min(1, (p.x - paleta.x) / (pw / 2)));
        const a = -Math.PI / 2 + k * 1.05;
        p.dx = Math.cos(a); p.dy = Math.sin(a); p.y = M.py - M.r;
        A.sonido("toque");
      }
      // ladrillos
      for (const b of ladrillos) {
        const R = rect(b, M);
        const cx = Math.max(R.x, Math.min(p.x, R.x + R.w)), cy = Math.max(R.y, Math.min(p.y, R.y + R.h));
        const dx = p.x - cx, dy = p.y - cy;
        if (dx * dx + dy * dy <= M.r * M.r) {
          const sx = Math.min(Math.abs(p.x - R.x), Math.abs(p.x - R.x - R.w)), sy = Math.min(Math.abs(p.y - R.y), Math.abs(p.y - R.y - R.h));
          if (p.x > R.x && p.x < R.x + R.w) p.dy = -p.dy;
          else if (p.y > R.y && p.y < R.y + R.h) p.dx = -p.dx;
          else if (sx < sy) p.dx = -p.dx; else p.dy = -p.dy;
          p.x += p.dx * 2; p.y += p.dy * 2;
          pegar(b, M);
          break;
        }
      }
      // que nunca quede casi horizontal
      if (Math.abs(p.dy) < 0.25) { p.dy = 0.25 * Math.sign(p.dy || -1); const n = Math.hypot(p.dx, p.dy); p.dx /= n; p.dy /= n; }
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const M = m();
    if (!terminado) {
      paleta.x += (objetivoX - paleta.x) * Math.min(1, dt * 25);
      const pw = paleta.w * (paleta.ancha > 0 ? 1.6 : 1);
      paleta.x = Math.max(M.x0 + pw / 2, Math.min(M.x0 + M.W - pw / 2, paleta.x));
      paleta.ancha = Math.max(0, paleta.ancha - dt); paleta.lenta = Math.max(0, paleta.lenta - dt);
      const v = M.vel * (paleta.lenta > 0 ? 0.6 : 1) * (1 + Math.min(0.5, nivel * 0.04));
      for (const p of pelotas) {
        if (p.pegada) { p.x = paleta.x; p.y = M.py - M.r - 2; continue; }
        mover(p, v * dt, M);
      }
      pelotas = pelotas.filter((p) => p.y < L.h + M.r);
      for (const q of premios) {
        q.y += 160 * dt;
        if (q.y > M.py - 8 && q.y < M.py + 20 && Math.abs(q.x - paleta.x) < pw / 2 + 12) {
          q.y = 1e9; A.sonido("estrella");
          if (q.tipo === "ancha") paleta.ancha = 12;
          if (q.tipo === "lenta") paleta.lenta = 10;
          if (q.tipo === "multi") { const base = pelotas.find((p) => !p.pegada) || pelotas[0]; if (base) for (const a of [-0.5, 0.5]) { const ang = Math.atan2(base.dy, base.dx) + a; pelotas.push({ x: base.x, y: base.y, dx: Math.cos(ang), dy: Math.sin(ang), pegada: base.pegada }); } }
        }
      }
      premios = premios.filter((q) => q.y < L.h);
      if (!pelotas.length) {
        vidas--; A.sonido("error"); sub();
        if (vidas <= 0) perder(); else nuevaVida();
      }
      if (!ladrillos.length) ganar();
    }
    dibujar(M);
    raf = requestAnimationFrame(bucle);
  }

  function dibujar(M) {
    const { ctx } = L, ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "rgba(20,5,50,.35)"; ctx.fillRect(M.x0, 0, M.W, L.h);
    for (const b of ladrillos) {
      const R = rect(b, M);
      const col = b.vida === b.max ? b.color : Util.tono(b.color, -0.25 * (b.max - b.vida));
      const sac = ahora - b.golpe < 120 ? 2 : 0;
      Util.caramelo(ctx, R.x - sac, R.y, R.w, R.h, 5, col);
      if (b.max > 1) { ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = `700 ${Math.round(R.h * 0.6)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(b.vida, R.x + R.w / 2, R.y + R.h / 2 + 1); }
      if (b.premio) { ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.beginPath(); ctx.arc(R.x + R.w - 7, R.y + 7, 2.5, 0, 7); ctx.fill(); }
    }
    // premios cayendo
    for (const q of premios) {
      const P = PREMIOS[q.tipo];
      Util.caramelo(ctx, q.x - 18, q.y - 10, 36, 20, 10, P.c);
      ctx.fillStyle = "#fff"; ctx.font = "700 12px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(P.s, q.x, q.y + 1);
    }
    // paleta
    const pw = paleta.w * (paleta.ancha > 0 ? 1.6 : 1);
    Util.caramelo(ctx, paleta.x - pw / 2, M.py, pw, 14, 7, paleta.ancha > 0 ? "#3ccf4e" : "#ff9f1a");
    // pelotas
    for (const p of pelotas) {
      ctx.fillStyle = "rgba(255,255,255,.15)"; ctx.beginPath(); ctx.arc(p.x - p.dx * M.r, p.y - p.dy * M.r, M.r * 0.8, 0, 7); ctx.fill();
      Util.bola(ctx, p.x, p.y, M.r, paleta.lenta > 0 ? "#ffd43b" : "#f5f5f5");
    }
    // chispas
    chispas = chispas.filter((c) => ahora - c.t < 500);
    for (const c of chispas) {
      const q = (ahora - c.t) / 1000;
      ctx.globalAlpha = 1 - q * 2; ctx.fillStyle = c.c;
      ctx.fillRect(c.x + c.vx * q, c.y + c.vy * q + 400 * q * q, 5, 5);
      ctx.globalAlpha = 1;
    }
    // vidas
    ctx.font = "16px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.fillText("❤️".repeat(Math.max(0, vidas)), M.x0 + 8, 12);
    ctx.fillStyle = "#fff"; ctx.font = "700 16px Fredoka, sans-serif"; ctx.textAlign = "right"; ctx.fillText(puntos, M.x0 + M.W - 8, 14);
    if (pelotas.some((p) => p.pegada) && !terminado) {
      ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.font = "700 16px Fredoka, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(({ es: "Tocá para lanzar", en: "Tap to launch", pt: "Toque para lançar" })[A.idioma], L.w / 2, M.py - 60);
    }
  }

  function sub() { A.sub(A.t("nivel") + " " + nivel); }

  function ganar() {
    terminado = true; A.sonido("gana"); A.guardar("nivel", nivel + 1);
    A.ventana({ titulo: A.t("ganaste"), texto: A.t("puntos") + ": " + puntos, estrellas: vidas >= 3 ? 3 : vidas, botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] });
  }
  function perder() {
    terminado = true; A.sonido("pierde");
    A.ventana({ titulo: A.t("perdiste"), texto: A.t("puntos") + ": " + puntos, botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] });
  }

  function empezar(n) {
    nivel = n; vidas = 3; puntos = 0; terminado = false; chispas = [];
    armar(n); nuevaVida(); sub();
  }

  let inicioX = 0, paletaIni = 0, movio = false;
  function abajo(e) { if (terminado) return; inicioX = e.clientX; paletaIni = paleta.x; movio = false; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) {
    if (terminado || !e.buttons && e.pointerType === "mouse") return;
    if (e.pointerType !== "mouse" && !L.cv.hasPointerCapture(e.pointerId)) return;
    const d = e.clientX - inicioX;
    if (Math.abs(d) > 4) movio = true;
    const M = m(), pw = paleta.w * (paleta.ancha > 0 ? 1.6 : 1);
    objetivoX = Math.max(M.x0 + pw / 2, Math.min(M.x0 + M.W - pw / 2, paletaIni + d * 1.25));
  }
  function arriba() { if (!terminado) lanzar(); }

  App.registrar({
    id: "ladrillos",
    nombre: { es: "Ladrillos", en: "Brick Breaker", pt: "Tijolos" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      empezar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
