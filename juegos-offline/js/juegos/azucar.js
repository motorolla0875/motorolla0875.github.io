// ── AZÚCAR (tipo Sugar Sugar) ──
// Del caño de arriba cae azúcar. Dibujá líneas con el dedo para llevarla hasta las tazas.
// Cuando todas las tazas se llenan (el número llega a 0), pasás de nivel.

(() => {
  const RAD = 2.2;
  let A, L, granos, lineas, trazo, fijas, tazas, fuente, total, salidos, nivel, terminado, raf, tAnt, acumula, finT;

  function armar(n) {
    const rnd = Util.semilla(n * 271 + 13);
    const w = L.w, h = L.h;
    const nt = Math.min(1 + Math.floor((n - 1) / 3), 3);
    fuente = { x: w * (0.25 + rnd() * 0.5), y: 14 };
    tazas = [];
    for (let i = 0; i < nt; i++) {
      for (let intento = 0; intento < 40; intento++) {
        const tw = Math.min(70, w * 0.18), th = tw * 0.9;
        const x = 12 + rnd() * (w - tw - 24), y = h * (0.55 + rnd() * 0.3);
        if (Math.abs(x + tw / 2 - fuente.x) < tw * 1.1 && n > 1 && intento < 30) continue; // que no quede justo abajo del caño
        if (tazas.every((t) => Math.abs(t.x - x) > tw + 20 || Math.abs(t.y - y) > th + 30)) {
          tazas.push({ x, y, w: tw, h: th, falta: 40 + Math.min(n * 8, 80) });
          break;
        }
      }
    }
    // obstáculos fijos
    fijas = [];
    if (n >= 3) {
      const ancho = w * (0.3 + rnd() * 0.2);
      const cx = fuente.x + (rnd() - 0.5) * 60;
      fijas.push([cx - ancho / 2, h * 0.3, cx + ancho / 2, h * (0.3 + (rnd() - 0.5) * 0.08)]);
    }
    if (n >= 6) {
      const x = w * (0.2 + rnd() * 0.6);
      fijas.push([x, h * 0.42, x, h * 0.62]);
    }
    // cada taza tiene sus paredes
    tazas.forEach((t) => {
      t.paredes = [[t.x, t.y, t.x + 4, t.y + t.h], [t.x + 4, t.y + t.h, t.x + t.w - 4, t.y + t.h], [t.x + t.w - 4, t.y + t.h, t.x + t.w, t.y]];
    });
    total = Math.round(tazas.reduce((a, t) => a + t.falta, 0) * 2.2 + 120);
  }

  function segmentos() {
    const s = [...fijas];
    tazas.forEach((t) => s.push(...t.paredes));
    for (const l of lineas.concat(trazo ? [trazo] : [])) for (let i = 1; i < l.length; i++) s.push([l[i - 1][0], l[i - 1][1], l[i][0], l[i][1]]);
    // piso: el azúcar que cae afuera se pierde
    return s;
  }

  function paso(dt, segs) {
    const G = 500;
    // grilla para que los granos se apilen
    const celda = RAD * 2.2, mapa = new Map();
    for (let i = 0; i < granos.length; i++) {
      const p = granos[i];
      const k = Math.floor(p.x / celda) * 10000 + Math.floor(p.y / celda);
      let lst = mapa.get(k);
      if (!lst) mapa.set(k, (lst = []));
      lst.push(i);
    }
    for (const p of granos) {
      p.vy += G * dt;
      p.vx *= 0.995;
      if (p.vy > 420) p.vy = 420;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      for (const s of segs) {
        const [x1, y1, x2, y2] = s;
        if (p.x < Math.min(x1, x2) - 6 || p.x > Math.max(x1, x2) + 6 || p.y < Math.min(y1, y2) - 6 || p.y > Math.max(y1, y2) + 6) continue;
        const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy || 1;
        let t = ((p.x - x1) * dx + (p.y - y1) * dy) / l2;
        t = Math.max(0, Math.min(1, t));
        const cx = x1 + dx * t, cy = y1 + dy * t;
        const ex = p.x - cx, ey = p.y - cy, d = Math.hypot(ex, ey);
        const lim = RAD + 2.5;
        if (d < lim) {
          let nx, ny;
          if (d > 0.001) { nx = ex / d; ny = ey / d; } else { nx = -dy / Math.sqrt(l2); ny = dx / Math.sqrt(l2); if (ny > 0) { nx = -nx; ny = -ny; } }
          p.x = cx + nx * lim; p.y = cy + ny * lim;
          const vn = p.vx * nx + p.vy * ny;
          if (vn < 0) { p.vx -= vn * nx * 1.05; p.vy -= vn * ny * 1.05; }
          p.vx *= 0.98; p.vy *= 0.98;
        }
      }
    }
    // separar granos que se pisan
    for (let i = 0; i < granos.length; i++) {
      const p = granos[i];
      const cx = Math.floor(p.x / celda), cy = Math.floor(p.y / celda);
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const lst = mapa.get((cx + a) * 10000 + cy + b);
        if (!lst) continue;
        for (const j of lst) {
          if (j <= i) continue;
          const q = granos[j];
          const dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy, m = RAD * 2;
          if (d2 >= m * m || d2 < 1e-6) continue;
          const d = Math.sqrt(d2), sob = (m - d) / 2, nx = dx / d, ny = dy / d;
          p.x -= nx * sob; p.y -= ny * sob; q.x += nx * sob; q.y += ny * sob;
          const vr = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny;
          if (vr < 0) { p.vx += vr * nx * 0.5; p.vy += vr * ny * 0.5; q.vx -= vr * nx * 0.5; q.vy -= vr * ny * 0.5; }
        }
      }
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (!terminado) {
      // sale azúcar del caño
      acumula += dt * 110;
      while (acumula >= 1 && salidos < total) {
        acumula -= 1;
        salidos++;
        granos.push({ x: fuente.x + (Math.random() - 0.5) * 8, y: fuente.y + 26, vx: (Math.random() - 0.5) * 20, vy: 60, en: false });
      }
      const segs = segmentos();
      for (let k = 0; k < 3; k++) paso(dt / 3, segs);
      // contar los que entran en las tazas; sacar los que se van
      for (const p of granos) {
        if (p.en) continue;
        for (const tz of tazas) {
          if (tz.falta > 0 && p.x > tz.x + 4 && p.x < tz.x + tz.w - 4 && p.y > tz.y + tz.h * 0.35 && p.y < tz.y + tz.h) {
            p.en = true; tz.falta--;
            if (tz.falta === 0) A.sonido("ok");
            break;
          }
        }
      }
      granos = granos.filter((p) => p.y < L.h + 10 && p.x > -10 && p.x < L.w + 10);
      if (granos.length > 900) granos.splice(0, granos.length - 900);
      if (tazas.every((tz) => tz.falta <= 0)) ganar();
      else if (salidos >= total) {
        finT = (finT || 0) + dt;
        if (finT > 4) perder();
      }
    }
    dibujar();
    raf = requestAnimationFrame(bucle);
  }

  function taza(ctx, tz) {
    const { x, y, w, h } = tz;
    ctx.fillStyle = tz.falta <= 0 ? "#bff5c8" : "#ffffff";
    ctx.strokeStyle = "#3a2a6a";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.lineTo(x + 4, y + h); ctx.lineTo(x + w - 4, y + h); ctx.lineTo(x + w, y);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x + w, y + h * 0.45, h * 0.24, -Math.PI / 2, Math.PI / 2); ctx.stroke();
    ctx.fillStyle = tz.falta <= 0 ? "#1f8a2a" : "#3a2a6a";
    ctx.font = `700 ${Math.min(26, w * 0.38)}px Fredoka, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(tz.falta <= 0 ? "✔" : tz.falta, x + w / 2, y + h * 0.62);
  }

  function dibujar() {
    const ctx = L.ctx;
    ctx.clearRect(0, 0, L.w, L.h);
    // papel cuadriculado
    ctx.fillStyle = "#fdf6e3";
    ctx.fillRect(0, 0, L.w, L.h);
    ctx.strokeStyle = "rgba(120,150,220,.18)";
    ctx.lineWidth = 1;
    for (let x = 0; x < L.w; x += 24) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, L.h); ctx.stroke(); }
    for (let y = 0; y < L.h; y += 24) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(L.w, y); ctx.stroke(); }
    // caño
    ctx.fillStyle = "#3a2a6a";
    Util.redondeado(ctx, fuente.x - 16, 0, 32, 30, 6); ctx.fill();
    // obstáculos
    ctx.strokeStyle = "#6b3e14"; ctx.lineWidth = 6; ctx.lineCap = "round";
    for (const s of fijas) { ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); }
    // líneas dibujadas
    ctx.strokeStyle = "#2a2a3a"; ctx.lineWidth = 4; ctx.lineJoin = "round";
    for (const l of lineas.concat(trazo ? [trazo] : [])) {
      if (l.length < 2) continue;
      ctx.beginPath(); ctx.moveTo(l[0][0], l[0][1]);
      for (let i = 1; i < l.length; i++) ctx.lineTo(l[i][0], l[i][1]);
      ctx.stroke();
    }
    for (const tz of tazas) taza(ctx, tz);
    // azúcar
    ctx.fillStyle = "#5a4a3a";
    for (const p of granos) ctx.fillRect(p.x - RAD, p.y - RAD, RAD * 2, RAD * 2);
    // cuánta azúcar queda
    ctx.fillStyle = "#3a2a6a";
    ctx.font = "700 14px Fredoka, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillText(Math.max(0, total - salidos), 8, 8);
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { if (terminado) return; trazo = [pos(e)]; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) {
    if (!trazo) return;
    const p = pos(e), u = trazo[trazo.length - 1];
    if (Math.hypot(p[0] - u[0], p[1] - u[1]) >= 7) trazo.push(p);
  }
  function arriba() {
    if (!trazo) return;
    if (trazo.length > 1) lineas.push(trazo);
    trazo = null;
  }

  function ganar() {
    terminado = true;
    A.sonido("gana");
    A.guardar("nivel", nivel + 1);
    const tintas = lineas.length;
    setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: A.t("nivel") + " " + nivel, estrellas: tintas <= 2 ? 3 : tintas <= 4 ? 2 : 1,
      botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] }), 400);
  }
  function perder() {
    terminado = true;
    A.sonido("pierde");
    A.ventana({ titulo: A.t("perdiste"), texto: ({ es: "Se acabó el azúcar", en: "Out of sugar", pt: "O açúcar acabou" })[A.idioma],
      botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] });
  }

  function empezar(n) {
    nivel = n;
    granos = []; lineas = []; trazo = null; salidos = 0; acumula = 0; terminado = false; finT = 0;
    armar(n);
    A.sub(A.t("nivel") + " " + nivel);
    A.acciones([{ texto: ({ es: "BORRAR LÍNEAS", en: "CLEAR LINES", pt: "APAGAR LINHAS" })[A.idioma], clase: "azul", accion: () => { lineas = []; A.sonido("toque"); } }]);
  }

  App.registrar({
    id: "azucar",
    nombre: { es: "Azúcar", en: "Sugar Lines", pt: "Açúcar" },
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
