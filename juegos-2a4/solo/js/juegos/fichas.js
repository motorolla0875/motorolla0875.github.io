// ── FICHAS IGUALES (tipo Tile Master) ──
// Fichas apiladas en capas. Tocás una ficha libre (que no tenga otra encima) y va a la barra
// de abajo. Tres iguales en la barra desaparecen. Si la barra se llena (7), perdés.

(() => {
  const BARRA = 7;
  let A, L, fichas, barra, nivel, vuelos, raf, terminado, ayudaDeshacer, ayudaMezclar, ultimo;

  function armar(n) {
    const rnd = Util.semilla(n * 211 + 5);
    const capas = Math.min(1 + Math.floor((n + 1) / 2), 4);
    const tipos = Math.min(4 + Math.floor(n / 2), 11);
    const meta = Math.min(15 + n * 6, 96);
    const W = 6, H = Math.max(3, Math.min(7, Math.round(meta / (W * Math.min(capas, 2) * 0.85))));
    let pos = [];
    for (let l = 0; l < capas; l++) {
      const w = W - l, h = H - l;
      if (h < 1) break;
      const prob = l === 0 ? 0.92 : Math.min(0.9, 0.6 + l * 0.1);
      for (let y = 0; y < h; y++) for (let x = 0; x < Math.ceil(w / 2); x++) {
        if (rnd() > prob) continue;
        const px = x + l * 0.5, py = y + l * 0.5;
        pos.push({ x: px, y: py, l });
        const espejo = W - 1 - px;
        if (Math.abs(espejo - px) > 0.01) pos.push({ x: espejo, y: py, l });
      }
    }
    // cantidad: múltiplo de 3 y cerca de la meta (se sacan de las capas de arriba primero)
    pos.sort((a, b) => b.l - a.l || rnd() - 0.5);
    let total = Math.min(pos.length, meta);
    total -= total % 3;
    pos = pos.slice(pos.length - total);
    const lista = [];
    for (let i = 0; i < total / 3; i++) { const t = i % tipos; lista.push(t, t, t); }
    Util.mezclar(lista, rnd);
    // centrar en la pantalla
    const minX = Math.min(...pos.map((p) => p.x)), maxX = Math.max(...pos.map((p) => p.x));
    const minY = Math.min(...pos.map((p) => p.y)), maxY = Math.max(...pos.map((p) => p.y));
    const dx = (6 - (maxX - minX + 1)) / 2 - minX, dy = (7 - (maxY - minY + 1)) / 2 - minY;
    return pos.map((p, i) => ({ ...p, x: p.x + dx, y: p.y + dy, t: lista[i], fuera: false }));
  }

  function medidas() {
    const t = Math.min((L.w - 30) / 6.4, (L.h - 190) / 7.6);
    const bw = t * 6, bh = t * 7;
    const x0 = (L.w - bw) / 2, y0 = Math.max(16, (L.h - 150 - bh) / 2);
    const s = Math.min((L.w - 40) / BARRA, t * 1.05);
    return { t, x0, y0, s, bx: (L.w - s * BARRA) / 2, by: L.h - s - 30 };
  }

  const tapada = (f) => fichas.some((o) => !o.fuera && o !== f && o.l > f.l && Math.abs(o.x - f.x) < 0.99 && Math.abs(o.y - f.y) < 0.99);

  function dibujarFicha(ctx, x, y, t, tipo, oscura) {
    const h = t * 0.1;
    Util.redondeado(ctx, x + 2, y + 2 + h, t - 4, t - 4, t * 0.18);
    ctx.fillStyle = "#b38c5a";
    ctx.fill();
    Util.redondeado(ctx, x + 2, y + 2, t - 4, t - 4, t * 0.18);
    const g = ctx.createLinearGradient(0, y, 0, y + t);
    g.addColorStop(0, "#fffaf0");
    g.addColorStop(1, "#f1e2c4");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = "#8a6638";
    ctx.stroke();
    dibujarFruta(ctx, x + t / 2, y + t / 2 + t * 0.04, t * 0.3, tipo, false);
    if (oscura) {
      Util.redondeado(ctx, x + 2, y + 2, t - 4, t - 4 + h, t * 0.18);
      ctx.fillStyle = "rgba(30,10,60,.45)";
      ctx.fill();
    }
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx, m = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    const orden = fichas.filter((f) => !f.fuera).sort((a, b) => a.l - b.l || a.y - b.y);
    for (const f of orden) dibujarFicha(ctx, m.x0 + f.x * m.t, m.y0 + f.y * m.t, m.t, f.t, tapada(f));
    // barra
    Util.redondeado(ctx, m.bx - 10, m.by - 10, m.s * BARRA + 20, m.s + 24, 18);
    ctx.fillStyle = "#5a2a14";
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#e0b070";
    ctx.stroke();
    for (let i = 0; i < BARRA; i++) {
      Util.redondeado(ctx, m.bx + i * m.s + 3, m.by - 2, m.s - 6, m.s, 10);
      ctx.fillStyle = "rgba(0,0,0,.25)";
      ctx.fill();
    }
    barra.forEach((b, i) => {
      if (b.llega) return;
      const k = b.sale ? Math.min(1, (performance.now() - b.sale) / 220) : 0;
      ctx.save();
      const cx = m.bx + i * m.s + m.s / 2, cy = m.by + m.s / 2 - 2;
      ctx.translate(cx, cy);
      ctx.scale(1 - k, 1 - k);
      dibujarFicha(ctx, -m.s / 2, -m.s / 2, m.s, b.t, false);
      ctx.restore();
    });
    // fichas volando a la barra
    const ahora = performance.now();
    let sigue = barra.some((b) => b.sale);
    vuelos = vuelos.filter((v) => {
      const k = Math.min(1, (ahora - v.t0) / 220);
      const e = 1 - (1 - k) * (1 - k);
      const x = v.x + (m.bx + v.i * m.s - v.x) * e, y = v.y + (m.by - 2 - v.y) * e;
      const s = v.t + (m.s - v.t) * e;
      dibujarFicha(ctx, x, y, s, v.tipo, false);
      if (k >= 1) { if (!v.hecho) { v.hecho = true; setTimeout(v.listo, 0); } return false; }
      sigue = true;
      return true;
    });
    if (sigue) raf = requestAnimationFrame(dibujar);
  }

  function tocar(e) {
    if (terminado || vuelos.length) return;
    const r = L.cv.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const m = medidas();
    const candidatas = fichas.filter((f) => !f.fuera && x >= m.x0 + f.x * m.t && x < m.x0 + (f.x + 1) * m.t && y >= m.y0 + f.y * m.t && y < m.y0 + (f.y + 1) * m.t);
    if (!candidatas.length) return;
    candidatas.sort((a, b) => b.l - a.l);
    const f = candidatas[0];
    if (tapada(f)) { A.sonido("error"); return; }
    if (barra.length >= BARRA) return;
    f.fuera = true;
    // se pone al lado de las iguales
    let i = barra.length;
    for (let k = barra.length - 1; k >= 0; k--) if (barra[k].t === f.t) { i = k + 1; break; }
    const item = { t: f.t, llega: true };
    barra.splice(i, 0, item);
    const destino = i;
    ultimo = f;
    A.sonido("toque");
    vuelos.push({
      x: m.x0 + f.x * m.t, y: m.y0 + f.y * m.t, t: m.t, tipo: f.t, i: destino, t0: performance.now(),
      listo: () => { item.llega = false; revisar(); },
    });
    raf = requestAnimationFrame(dibujar);
  }

  function revisar() {
    // tres iguales se van
    const cuenta = {};
    barra.forEach((b) => { if (!b.llega && !b.sale) cuenta[b.t] = (cuenta[b.t] || 0) + 1; });
    const tipo = Object.keys(cuenta).find((k) => cuenta[k] >= 3);
    if (tipo !== undefined) {
      let n = 0;
      barra.forEach((b) => { if (b.t == tipo && n < 3 && !b.sale) { b.sale = performance.now(); n++; } });
      A.sonido("limpiar");
      ultimo = null;
      setTimeout(() => {
        barra = barra.filter((b) => !b.sale);
        dibujar();
        if (fichas.every((f) => f.fuera) && !barra.length) ganar();
      }, 230);
      raf = requestAnimationFrame(dibujar);
      return;
    }
    if (barra.length >= BARRA && !barra.some((b) => b.llega)) perder();
    dibujar();
  }

  function ganar() {
    terminado = true;
    A.sonido("gana");
    A.guardar("nivel", nivel + 1);
    A.ventana({ titulo: A.t("ganaste"), texto: A.t("nivel") + " " + nivel, estrellas: 3 - (ayudaDeshacer ? 0 : 1) - (ayudaMezclar ? 0 : 1),
      botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] });
  }
  function perder() {
    terminado = true;
    A.sonido("pierde");
    A.ventana({ titulo: A.t("perdiste"), texto: A.t("sin_lugar"), botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] });
  }

  function deshacer() {
    if (!ayudaDeshacer || !ultimo || vuelos.length || terminado) { A.sonido("error"); return; }
    const i = barra.map((b) => b.t).lastIndexOf(ultimo.t);
    if (i < 0) return;
    barra.splice(i, 1);
    ultimo.fuera = false;
    ultimo = null;
    ayudaDeshacer = false;
    A.sonido("pop");
    dibujar();
  }
  function mezclar() {
    if (!ayudaMezclar || terminado) { A.sonido("error"); return; }
    const quedan = fichas.filter((f) => !f.fuera);
    const tipos = Util.mezclar(quedan.map((f) => f.t));
    quedan.forEach((f, i) => (f.t = tipos[i]));
    ayudaMezclar = false;
    A.sonido("agua");
    dibujar();
  }

  function empezar(n) {
    nivel = n;
    fichas = armar(n);
    barra = []; vuelos = []; terminado = false; ayudaDeshacer = true; ayudaMezclar = true; ultimo = null;
    A.sub(A.t("nivel") + " " + nivel);
    A.acciones([
      { texto: A.t("deshacer"), clase: "azul", accion: deshacer },
      { texto: ({ es: "MEZCLAR", en: "SHUFFLE", pt: "MISTURAR" })[A.idioma], clase: "naranja", accion: mezclar },
    ]);
    dibujar();
  }

  App.registrar({
    id: "fichas",
    nombre: { es: "Fichas iguales", en: "Tile Match", pt: "Peças iguais" },
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.addEventListener("pointerdown", tocar);
      empezar(A.leer("nivel", 1));
    },
    reiniciar() { cancelAnimationFrame(raf); empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
