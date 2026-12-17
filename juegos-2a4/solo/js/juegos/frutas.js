// ── FRUTAS QUE SE JUNTAN (tipo Suika) ──
// Movés el dedo para elegir dónde cae la fruta y soltás. Dos frutas iguales que se tocan
// se juntan en la siguiente más grande. Si las frutas pasan la línea de arriba, se termina.

(() => {
  const RADIO = [0.058, 0.076, 0.095, 0.114, 0.136, 0.16, 0.184, 0.208, 0.232, 0.258, 0.29];
  const PUNTOS = [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66];
  let A, L, frutas, sig, actual, apunta, puntos, record, espera, terminado, raf, tAnterior, arriba, efectos, mejorNivel;

  function caja() {
    const W = Math.min(L.w - 28, (L.h - 150) * 0.8);
    const H = Math.min(W * 1.28, L.h - 150);
    return { x0: (L.w - W) / 2, y0: L.h - H - 14, W, H };
  }
  const radio = (n) => RADIO[n] * caja().W;

  function nuevaFruta() {
    const r = Math.random();
    return r < 0.3 ? 0 : r < 0.55 ? 1 : r < 0.75 ? 2 : r < 0.9 ? 3 : 4;
  }

  function paso(dt) {
    const k = caja();
    const g = k.W * 4.2;
    for (const f of frutas) {
      f.vy += g * dt;
      f.vx *= 0.995;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.ang += (f.vx / Math.max(4, f.r)) * dt * 0.6;
      f.edad += dt;
    }
    for (let it = 0; it < 4; it++) {
      for (let i = 0; i < frutas.length; i++) {
        const a = frutas[i];
        for (let j = i + 1; j < frutas.length; j++) {
          const b = frutas[j];
          const dx = b.x - a.x, dy = b.y - a.y;
          const rr = a.r + b.r;
          if (dx * dx + dy * dy >= rr * rr) continue;
          const d = Math.sqrt(dx * dx + dy * dy) || 0.01;
          const nx = dx / d, ny = dy / d, sobra = rr - d;
          const ma = a.r * a.r, mb = b.r * b.r, mt = ma + mb;
          a.x -= nx * sobra * (mb / mt); a.y -= ny * sobra * (mb / mt);
          b.x += nx * sobra * (ma / mt); b.y += ny * sobra * (ma / mt);
          const vr = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
          if (vr < 0) {
            const jimp = (-(1.15) * vr) / (1 / ma + 1 / mb);
            a.vx -= (jimp / ma) * nx; a.vy -= (jimp / ma) * ny;
            b.vx += (jimp / mb) * nx; b.vy += (jimp / mb) * ny;
            // un poco de roce
            const tx = -ny, ty = nx;
            const vt = (b.vx - a.vx) * tx + (b.vy - a.vy) * ty;
            a.vx += tx * vt * 0.05; a.vy += ty * vt * 0.05;
            b.vx -= tx * vt * 0.05; b.vy -= ty * vt * 0.05;
          }
          if (a.n === b.n && !a.junta && !b.junta && a.edad > 0.05 && b.edad > 0.05) { a.junta = b; b.junta = a; }
        }
      }
      for (const f of frutas) {
        if (f.x - f.r < k.x0) { f.x = k.x0 + f.r; f.vx = Math.abs(f.vx) * 0.2; }
        if (f.x + f.r > k.x0 + k.W) { f.x = k.x0 + k.W - f.r; f.vx = -Math.abs(f.vx) * 0.2; }
        if (f.y + f.r > k.y0 + k.H) { f.y = k.y0 + k.H - f.r; f.vy = -Math.abs(f.vy) * 0.15; f.vx *= 0.97; }
      }
    }
    // juntar las iguales
    const nuevas = [];
    const fuera = new Set();
    for (const a of frutas) {
      const b = a.junta;
      if (!b || fuera.has(a) || fuera.has(b)) continue;
      fuera.add(a); fuera.add(b);
      const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
      efectos.push({ x, y, r: Math.max(a.r, b.r), t: performance.now(), c: FRUTAS[a.n].c });
      if (a.n >= FRUTAS.length - 1) {
        puntos += 100;
        A.sonido("gana");
        continue;
      }
      const n = a.n + 1;
      puntos += PUNTOS[n];
      if (n > mejorNivel) {
        mejorNivel = n;
        if (n >= 6) A.aviso("¡" + A.tx(FRUTAS[n].n) + "!");
      }
      nuevas.push({ n, x, y, r: radio(n) * 0.6, rFinal: radio(n), vx: (a.vx + b.vx) / 2, vy: (a.vy + b.vy) / 2 - 40, ang: 0, edad: 0, junta: null });
      A.sonido("pop");
    }
    if (fuera.size) frutas = frutas.filter((f) => !fuera.has(f)).concat(nuevas);
    for (const f of frutas) { f.junta = null; if (f.rFinal && f.r < f.rFinal) f.r = Math.min(f.rFinal, f.r + f.rFinal * dt * 6); }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.05, (t - (tAnterior || t)) / 1000);
    tAnterior = t;
    if (!terminado) {
      const sub = 4;
      for (let i = 0; i < sub; i++) paso(dt / sub);
      if (espera > 0) espera -= dt;
      // ¿se pasó de la línea?
      const k = caja();
      const pasada = frutas.some((f) => f.edad > 1.2 && f.y - f.r < k.y0 && Math.abs(f.vy) < 60);
      arriba = pasada ? arriba + dt : 0;
      if (arriba > 1.6) fin();
    }
    dibujar();
    raf = requestAnimationFrame(bucle);
  }

  function dibujar() {
    const ctx = L.ctx;
    const k = caja();
    ctx.clearRect(0, 0, L.w, L.h);
    // puntos y la que sigue
    ctx.fillStyle = "#ffd84a";
    ctx.font = "700 30px Fredoka, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(puntos, 18, 26);
    ctx.textAlign = "right";
    ctx.font = "700 14px Fredoka, sans-serif";
    ctx.fillStyle = "#dcc8ff";
    ctx.fillText(({ es: "SIGUE", en: "NEXT", pt: "PRÓXIMA" })[A.idioma], L.w - 64, 26);
    ctx.beginPath();
    ctx.arc(L.w - 36, 26, 22, 0, 7);
    ctx.fillStyle = "rgba(255,255,255,.15)";
    ctx.fill();
    dibujarFruta(ctx, L.w - 36, 28, Math.min(16, radio(sig)), sig, false);
    // frasco
    Util.redondeado(ctx, k.x0 - 6, k.y0 - 6, k.W + 12, k.H + 12, 22);
    ctx.fillStyle = "rgba(255,236,200,.13)";
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(255,255,255,.55)";
    ctx.stroke();
    // línea de peligro
    ctx.setLineDash([10, 8]);
    ctx.strokeStyle = arriba > 0 ? (Math.floor(performance.now() / 150) % 2 ? "#ff4d5e" : "#ffd84a") : "rgba(255,255,255,.35)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(k.x0, k.y0); ctx.lineTo(k.x0 + k.W, k.y0); ctx.stroke();
    ctx.setLineDash([]);
    // la que se va a tirar y su guía
    if (!terminado) {
      const r = radio(actual);
      const x = Math.max(k.x0 + r, Math.min(k.x0 + k.W - r, apunta));
      const y = k.y0 - r - 12;
      if (espera <= 0) {
        ctx.strokeStyle = "rgba(255,255,255,.35)";
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 8]);
        ctx.beginPath(); ctx.moveTo(x, y + r); ctx.lineTo(x, k.y0 + k.H); ctx.stroke();
        ctx.setLineDash([]);
        dibujarFruta(ctx, x, y, r, actual);
      }
    }
    for (const f of frutas) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.ang);
      dibujarFruta(ctx, 0, 0, f.r, f.n);
      ctx.restore();
    }
    // destellos al juntar
    const ahora = performance.now();
    efectos = efectos.filter((e) => ahora - e.t < 400);
    for (const e of efectos) {
      const q = (ahora - e.t) / 400;
      ctx.strokeStyle = e.c;
      ctx.globalAlpha = 1 - q;
      ctx.lineWidth = 4;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(e.x + Math.cos(a) * e.r * (1 + q * 0.3), e.y + Math.sin(a) * e.r * (1 + q * 0.3));
        ctx.lineTo(e.x + Math.cos(a) * e.r * (1.2 + q * 0.6), e.y + Math.sin(a) * e.r * (1.2 + q * 0.6));
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
  }

  function soltar() {
    if (terminado || espera > 0) return;
    const k = caja();
    const r = radio(actual);
    const x = Math.max(k.x0 + r, Math.min(k.x0 + k.W - r, apunta));
    frutas.push({ n: actual, x, y: k.y0 - r - 12, r, vx: 0, vy: 0, ang: 0, edad: 0, junta: null });
    A.sonido("caer");
    actual = sig;
    sig = nuevaFruta();
    espera = 0.55;
  }

  function fin() {
    terminado = true;
    const nuevo = puntos > record;
    if (nuevo) { record = puntos; A.guardar("record", record); }
    A.sonido(nuevo ? "gana" : "pierde");
    A.ventana({
      titulo: nuevo ? A.t("nuevo_record") : A.t("perdiste"),
      texto: A.t("puntos") + ": " + puntos + "  ·  " + A.t("record") + ": " + record,
      botones: [{ texto: A.t("otra_vez"), accion: empezar }],
    });
  }

  function empezar() {
    frutas = []; efectos = [];
    puntos = 0; arriba = 0; espera = 0; terminado = false; mejorNivel = 4;
    actual = nuevaFruta(); sig = nuevaFruta();
    apunta = L.w / 2;
    record = A.leer("record", 0);
    A.sub(A.t("record") + ": " + record);
  }

  const pos = (e) => e.clientX - L.cv.getBoundingClientRect().left;

  App.registrar({
    id: "frutas",
    nombre: { es: "Frutas que se juntan", en: "Fruit Merge", pt: "Frutas que se juntam" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", (e) => { apunta = pos(e); L.cv.setPointerCapture(e.pointerId); });
      L.cv.addEventListener("pointermove", (e) => { if (e.buttons || e.pointerType === "touch") apunta = pos(e); });
      L.cv.addEventListener("pointerup", (e) => { apunta = pos(e); soltar(); });
      empezar();
      tAnterior = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
