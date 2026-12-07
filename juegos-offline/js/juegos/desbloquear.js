// ── DESBLOQUEAR (tipo Unblock Me) ──
// Bloques de madera que solo se deslizan a lo largo (los acostados de costado, los parados
// para arriba y abajo). Hay que sacar el bloque rojo por la salida de la derecha.
// Cada nivel se arma al azar y se resuelve con una búsqueda para saber cuántos movimientos
// hacen falta como mínimo (así los niveles se van poniendo más difíciles).

(() => {
  const N = 6, FILA_ROJO = 2;
  let A, L, bloques, nivel, minimo, movs, arrastre, raf, terminado, saliendo;

  // búsqueda a lo ancho: cuántos movimientos hacen falta como mínimo (-1 si no tiene solución)
  // (las celdas ocupadas se guardan como bits en dos números, así es rápida)
  function resolver(bs, limite = 30000) {
    const nb = bs.length;
    const mascara = bs.map((b) => {
      const out = [];
      for (let p = 0; p <= N - b.len; p++) {
        let lo = 0, hi = 0;
        for (let k = 0; k < b.len; k++) {
          const cel = b.hor ? b.r * N + p + k : (p + k) * N + b.c;
          if (cel < 18) lo |= 1 << cel; else hi |= 1 << (cel - 18);
        }
        out.push([lo, hi]);
      }
      return out;
    });
    const clave = (p) => { let k = 0; for (let i = 0; i < nb; i++) k = k * 5 + p[i]; return k; };
    const ini = bs.map((b) => (b.hor ? b.c : b.r));
    const vistos = new Set([clave(ini)]);
    let cola = [ini], prof = 0;
    while (cola.length && vistos.size < limite) {
      const sig = [];
      for (const p of cola) {
        if (p[0] === N - 2) return prof;
        let lo = 0, hi = 0;
        for (let i = 0; i < nb; i++) { const m = mascara[i][p[i]]; lo |= m[0]; hi |= m[1]; }
        for (let i = 0; i < nb; i++) {
          const mi = mascara[i];
          const blo = lo & ~mi[p[i]][0], bhi = hi & ~mi[p[i]][1];
          for (const d of [-1, 1]) {
            let q = p[i] + d;
            while (q >= 0 && q < mi.length && !(mi[q][0] & blo) && !(mi[q][1] & bhi)) {
              const np = p.slice(); np[i] = q;
              const k = clave(np);
              if (!vistos.has(k)) { vistos.add(k); sig.push(np); }
              q += d;
            }
          }
        }
      }
      cola = sig;
      prof++;
    }
    return -1;
  }

  function armar(n) {
    const rnd = Util.semilla(n * 389 + 11);
    const meta = Math.min(4 + Math.floor(n * 0.9), 22);
    let mejor = null, mejorMin = -1;
    for (let intento = 0; intento < 60; intento++) {
      const g = Array.from({ length: N }, () => Array(N).fill(false));
      const bs = [];
      const rc = Math.floor(rnd() * 2);
      bs.push({ r: FILA_ROJO, c: rc, len: 2, hor: true, rojo: true });
      g[FILA_ROJO][rc] = g[FILA_ROJO][rc + 1] = true;
      const cant = Math.min(7 + Math.floor(n / 3) + Math.floor(rnd() * 3), 13);
      for (let k = 0, t = 0; k < cant && t < 200; t++) {
        const hor = rnd() < 0.5, len = rnd() < 0.72 ? 2 : 3;
        const r = Math.floor(rnd() * (hor ? N : N - len + 1)), c = Math.floor(rnd() * (hor ? N - len + 1 : N));
        if (hor && r === FILA_ROJO) continue; // en la fila del rojo, acostados lo trabarían para siempre
        let ok = true;
        for (let q = 0; q < len; q++) if (hor ? g[r][c + q] : g[r + q][c]) ok = false;
        if (!ok) continue;
        for (let q = 0; q < len; q++) { if (hor) g[r][c + q] = true; else g[r + q][c] = true; }
        bs.push({ r, c, len, hor });
        k++;
      }
      const m = resolver(bs);
      if (m > mejorMin) { mejorMin = m; mejor = bs; }
      if (m >= meta) break;
    }
    minimo = mejorMin;
    return mejor;
  }

  function medidas() {
    const s = Math.min((L.w - 60) / N, (L.h - 120) / N);
    return { s, x0: (L.w - s * N) / 2 - 8, y0: (L.h - s * N) / 2 + 10 };
  }

  function dibujarBloque(ctx, x, y, w, h, rojo) {
    const pad = 4;
    Util.redondeado(ctx, x + pad, y + pad + 3, w - 2 * pad, h - 2 * pad, 10);
    ctx.fillStyle = rojo ? "#8c1220" : "#7a4a1e";
    ctx.fill();
    Util.redondeado(ctx, x + pad, y + pad, w - 2 * pad, h - 2 * pad, 10);
    const g = ctx.createLinearGradient(x, y, x, y + h);
    if (rojo) { g.addColorStop(0, "#ff6b6b"); g.addColorStop(1, "#d6202f"); }
    else { g.addColorStop(0, "#f2b86a"); g.addColorStop(1, "#c98436"); }
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = rojo ? "#7a0f1a" : "#6b3e14";
    ctx.stroke();
    ctx.save();
    ctx.clip();
    if (!rojo) {
      // vetas de la madera
      ctx.strokeStyle = "rgba(120,70,20,.35)";
      ctx.lineWidth = 2;
      const hor = w > h;
      for (let i = 1; i < 4; i++) {
        ctx.beginPath();
        if (hor) { const yy = y + (h * i) / 4; ctx.moveTo(x, yy); ctx.bezierCurveTo(x + w * 0.3, yy - 4, x + w * 0.6, yy + 4, x + w, yy); }
        else { const xx = x + (w * i) / 4; ctx.moveTo(xx, y); ctx.bezierCurveTo(xx - 4, y + h * 0.3, xx + 4, y + h * 0.6, xx, y + h); }
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = "#fff";
      ctx.beginPath();
      const cx = x + w / 2, cy = y + h / 2, a = h * 0.18;
      ctx.moveTo(cx - a, cy - a * 1.2); ctx.lineTo(cx + a * 1.2, cy); ctx.lineTo(cx - a, cy + a * 1.2);
      ctx.closePath();
      ctx.globalAlpha = 0.85;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    Util.redondeado(ctx, x + pad + 6, y + pad + 4, w - 2 * pad - 12, Math.min(10, h * 0.16), 5);
    ctx.fillStyle = "rgba(255,255,255,.35)";
    ctx.fill();
  }

  function posBloque(b, i, m) {
    let off = 0;
    if (arrastre && arrastre.i === i) off = arrastre.off;
    if (saliendo && b.rojo) off = saliendo.off;
    const x = m.x0 + (b.c + (b.hor ? off : 0)) * m.s, y = m.y0 + (b.r + (b.hor ? 0 : off)) * m.s;
    return { x, y, w: b.hor ? b.len * m.s : m.s, h: b.hor ? m.s : b.len * m.s };
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx, m = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    // marco
    Util.redondeado(ctx, m.x0 - 14, m.y0 - 14, m.s * N + 28, m.s * N + 28, 20);
    ctx.fillStyle = "#4a2a12";
    ctx.fill();
    Util.redondeado(ctx, m.x0 - 4, m.y0 - 4, m.s * N + 8, m.s * N + 8, 12);
    ctx.fillStyle = "#e9cf9e";
    ctx.fill();
    ctx.strokeStyle = "rgba(120,80,30,.25)";
    ctx.lineWidth = 1.5;
    for (let i = 1; i < N; i++) {
      ctx.beginPath(); ctx.moveTo(m.x0 + i * m.s, m.y0); ctx.lineTo(m.x0 + i * m.s, m.y0 + N * m.s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(m.x0, m.y0 + i * m.s); ctx.lineTo(m.x0 + N * m.s, m.y0 + i * m.s); ctx.stroke();
    }
    // salida
    ctx.fillStyle = "#e9cf9e";
    ctx.fillRect(m.x0 + N * m.s - 2, m.y0 + FILA_ROJO * m.s + 4, 22, m.s - 8);
    ctx.fillStyle = "#ffd84a";
    ctx.beginPath();
    const ex = m.x0 + N * m.s + 22, ey = m.y0 + (FILA_ROJO + 0.5) * m.s;
    ctx.moveTo(ex, ey - 12); ctx.lineTo(ex + 14, ey); ctx.lineTo(ex, ey + 12); ctx.fill();
    ctx.save();
    if (!saliendo) { ctx.beginPath(); ctx.rect(m.x0 - 4, m.y0 - 4, m.s * N + 30, m.s * N + 8); ctx.clip(); }
    bloques.forEach((b, i) => { const p = posBloque(b, i, m); dibujarBloque(ctx, p.x, p.y, p.w, p.h, b.rojo); });
    ctx.restore();
    // movimientos
    ctx.fillStyle = "#fff";
    ctx.font = "700 18px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText((({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma]) + ": " + movs + "   ·   " + (({ es: "Mínimo", en: "Best", pt: "Mínimo" })[A.idioma]) + ": " + minimo, L.w / 2, m.y0 - 30);
    if (saliendo) raf = requestAnimationFrame(animarSalida);
  }

  function grilla(excepto) {
    const g = Array.from({ length: N }, () => Array(N).fill(false));
    bloques.forEach((b, i) => { if (i === excepto) return; for (let k = 0; k < b.len; k++) { if (b.hor) g[b.r][b.c + k] = true; else g[b.r + k][b.c] = true; } });
    return g;
  }
  function rango(i) {
    const b = bloques[i], g = grilla(i);
    let min = 0, max = 0;
    const libre = (p) => p >= 0 && p + b.len - 1 < N && [...Array(b.len)].every((_, k) => !(b.hor ? g[b.r][p + k] : g[p + k][b.c]));
    const base = b.hor ? b.c : b.r;
    while (libre(base + min - 1)) min--;
    while (libre(base + max + 1)) max++;
    return [min, max];
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) {
    if (terminado || saliendo) return;
    const [x, y] = pos(e), m = medidas();
    const i = bloques.findIndex((b, k) => { const p = posBloque(b, k, m); return x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h; });
    if (i < 0) return;
    const [min, max] = rango(i);
    arrastre = { i, x0: x, y0: y, off: 0, min, max };
    L.cv.setPointerCapture(e.pointerId);
  }
  function mueve(e) {
    if (!arrastre) return;
    const [x, y] = pos(e), m = medidas(), b = bloques[arrastre.i];
    const d = (b.hor ? x - arrastre.x0 : y - arrastre.y0) / m.s;
    arrastre.off = Math.max(arrastre.min, Math.min(arrastre.max, d));
    dibujar();
  }
  function arriba() {
    if (!arrastre) return;
    const b = bloques[arrastre.i];
    const paso = Math.round(arrastre.off);
    arrastre = null;
    if (paso) {
      if (b.hor) b.c += paso; else b.r += paso;
      movs++;
      A.sonido("caer");
      if (b.rojo && b.c === N - 2) { saliendo = { off: 0, t0: performance.now() }; A.sonido("gana"); }
    }
    dibujar();
  }
  function animarSalida() {
    if (!saliendo) return;
    const k = (performance.now() - saliendo.t0) / 500;
    saliendo.off = k * k * 4;
    if (k >= 1) { saliendo = null; ganar(); dibujar(); return; }
    dibujar();
  }

  function ganar() {
    terminado = true;
    A.guardar("nivel", nivel + 1);
    const est = movs <= minimo ? 3 : movs <= minimo * 1.6 ? 2 : 1;
    A.ventana({ titulo: A.t("ganaste"), texto: (({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma]) + ": " + movs, estrellas: est,
      botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] });
  }

  function empezar(n) {
    nivel = n;
    bloques = armar(n);
    movs = 0; arrastre = null; terminado = false; saliendo = null;
    A.sub(A.t("nivel") + " " + nivel);
    dibujar();
  }

  App.registrar({
    id: "desbloquear",
    nombre: { es: "Desbloquear", en: "Unblock", pt: "Desbloquear" },
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      empezar(A.leer("nivel", 1));
    },
    reiniciar() { cancelAnimationFrame(raf); empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
