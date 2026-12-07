// ── SOLITARIO (Klondike) ──
// Armá las 4 pilas de arriba del As al Rey, una por palo. En las columnas se ponen cartas
// alternando rojo y negro, de mayor a menor. Tocá una carta y se mueve sola al mejor lugar,
// o arrastrala. El mazo da de a una carta.

(() => {
  const PALOS = ["♠", "♥", "♦", "♣"];
  const VAL = ["", "A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const rojo = (c) => c.s === 1 || c.s === 2;
  let A, L, mazo, descarte, bases, cols, historial, movs, arrastre, terminado, raf, auto;

  function repartir() {
    const todas = [];
    for (let s = 0; s < 4; s++) for (let r = 1; r <= 13; r++) todas.push({ s, r, up: false });
    Util.mezclar(todas);
    cols = [];
    for (let i = 0; i < 7; i++) {
      const c = todas.splice(0, i + 1);
      c[c.length - 1].up = true;
      cols.push(c);
    }
    mazo = todas;
    descarte = [];
    bases = [[], [], [], []];
    historial = [];
    movs = 0;
    terminado = false;
    auto = false;
  }

  const copia = () => JSON.stringify({ mazo, descarte, bases, cols, movs });
  function guardarPaso() { historial.push(copia()); if (historial.length > 200) historial.shift(); }
  function deshacer() {
    if (!historial.length || terminado) return;
    const e = JSON.parse(historial.pop());
    ({ mazo, descarte, bases, cols, movs } = e);
    A.sonido("toque");
    dibujar();
  }

  function medidas() {
    const cw = Math.min((L.w - 12) / 7 - 4, 70);
    const ch = cw * 1.42;
    const x0 = (L.w - (cw + 4) * 7) / 2 + 2;
    return { cw, ch, x0, y0: 8, ty: 8 + ch + 16, paso: cw + 4 };
  }
  const xCol = (i, m) => m.x0 + i * m.paso;

  function separaciones(col, m) {
    // cuánto se separan las cartas (se aprietan si la columna es muy larga)
    const alto = L.h - m.ty - m.ch - 10;
    let abajo = 0, arriba = 0;
    col.forEach((c, k) => { if (k < col.length - 1) { if (c.up) arriba++; else abajo++; } });
    let su = m.ch * 0.3, sd = m.ch * 0.12;
    const total = arriba * su + abajo * sd;
    if (total > alto && total > 0) { const f = alto / total; su *= f; sd *= f; }
    return [sd, su];
  }
  function posCarta(ci, k, m) {
    const [sd, su] = separaciones(cols[ci], m);
    let y = m.ty;
    for (let q = 0; q < k; q++) y += cols[ci][q].up ? su : sd;
    return [xCol(ci, m), y];
  }

  function carta(ctx, x, y, m, c) {
    const { cw, ch } = m;
    Util.redondeado(ctx, x, y, cw, ch, cw * 0.12);
    if (!c.up) {
      const g = ctx.createLinearGradient(x, y, x + cw, y + ch);
      g.addColorStop(0, "#8c45e6");
      g.addColorStop(1, "#4a1aa0");
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.save();
      ctx.clip();
      ctx.strokeStyle = "rgba(255,255,255,.18)";
      ctx.lineWidth = 2;
      for (let i = -ch; i < cw + ch; i += 8) { ctx.beginPath(); ctx.moveTo(x + i, y); ctx.lineTo(x + i + ch, y + ch); ctx.stroke(); }
      ctx.restore();
      return;
    }
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#b9b0d6";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = rojo(c) ? "#e0283c" : "#1a1f3d";
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = `700 ${cw * 0.34}px Fredoka, sans-serif`;
    ctx.fillText(VAL[c.r], x + cw * 0.08, y + ch * 0.04);
    ctx.font = `${cw * 0.3}px sans-serif`;
    ctx.textAlign = "right";
    ctx.fillText(PALOS[c.s], x + cw * 0.94, y + ch * 0.05);
    ctx.font = `${cw * 0.62}px sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(PALOS[c.s], x + cw / 2, y + ch * 0.62);
  }
  function hueco(ctx, x, y, m, texto) {
    Util.redondeado(ctx, x, y, m.cw, m.ch, m.cw * 0.12);
    ctx.strokeStyle = "rgba(255,255,255,.35)";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 5]);
    ctx.stroke();
    ctx.setLineDash([]);
    if (texto) {
      ctx.fillStyle = "rgba(255,255,255,.3)";
      ctx.font = `${m.cw * 0.5}px sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(texto, x + m.cw / 2, y + m.ch / 2);
    }
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx, m = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    // mazo y descarte
    if (mazo.length) carta(ctx, xCol(0, m), m.y0, m, { up: false });
    else hueco(ctx, xCol(0, m), m.y0, m, "↻");
    const arr = arrastre;
    const descVis = arr && arr.desde === "d" ? descarte.slice(0, -1) : descarte;
    if (descVis.length) carta(ctx, xCol(1, m), m.y0, m, descVis[descVis.length - 1]);
    else hueco(ctx, xCol(1, m), m.y0, m);
    bases.forEach((b, i) => {
      const vis = arr && arr.desde === "b" + i ? b.slice(0, -1) : b;
      if (vis.length) carta(ctx, xCol(3 + i, m), m.y0, m, vis[vis.length - 1]);
      else hueco(ctx, xCol(3 + i, m), m.y0, m, PALOS[i]);
    });
    cols.forEach((col, i) => {
      if (!col.length) hueco(ctx, xCol(i, m), m.ty, m, "K");
      const hasta = arr && arr.desde === "c" + i ? arr.k : col.length;
      for (let k = 0; k < hasta; k++) { const [x, y] = posCarta(i, k, m); carta(ctx, x, y, m, col[k]); }
    });
    if (arr) {
      const [, su] = separaciones(cols[0] || [], m);
      arr.cartas.forEach((c, k) => carta(ctx, arr.x - arr.dx, arr.y - arr.dy + k * m.ch * 0.3, m, c));
    }
  }

  // ── reglas ──
  const vaEnBase = (c, b) => (b.length ? b[b.length - 1].s === c.s && b[b.length - 1].r === c.r - 1 : c.r === 1);
  const vaEnCol = (c, col) => {
    if (!col.length) return c.r === 13;
    const t = col[col.length - 1];
    return t.up && rojo(t) !== rojo(c) && t.r === c.r + 1;
  };
  function sacar(desde, k) {
    if (desde === "d") return [descarte.pop()];
    if (desde[0] === "b") return [bases[+desde.slice(1)].pop()];
    return cols[+desde.slice(1)].splice(k);
  }
  function darVuelta() {
    cols.forEach((c) => { if (c.length && !c[c.length - 1].up) { c[c.length - 1].up = true; } });
  }
  // a dónde puede ir; prioridad: base, columna con cartas, columna vacía
  function destinos(cartas, desde) {
    const out = [];
    if (cartas.length === 1) bases.forEach((b, i) => { if ("b" + i !== desde && vaEnBase(cartas[0], b)) out.push("b" + i); });
    cols.forEach((c, i) => { if ("c" + i !== desde && c.length && vaEnCol(cartas[0], c)) out.push("c" + i); });
    cols.forEach((c, i) => { if ("c" + i !== desde && !c.length && vaEnCol(cartas[0], c)) out.push("c" + i); });
    return out;
  }
  function mover(desde, k, hacia) {
    guardarPaso();
    const cs = sacar(desde, k);
    if (hacia[0] === "b") bases[+hacia.slice(1)].push(...cs); else cols[+hacia.slice(1)].push(...cs);
    darVuelta();
    movs++;
    A.sonido(hacia[0] === "b" ? "ok" : "toque");
    revisar();
  }

  function revisar() {
    A.sub((({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma]) + ": " + movs);
    if (bases.every((b) => b.length === 13)) {
      terminado = true;
      const g = A.leer("ganadas", 0) + 1;
      A.guardar("ganadas", g);
      A.sonido("gana");
      setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: (({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma]) + ": " + movs, estrellas: movs < 110 ? 3 : movs < 160 ? 2 : 1,
        botones: [{ texto: A.t("otra_vez"), accion: nueva }] }), 300);
      return;
    }
    // si ya está todo a la vista, se puede terminar solo
    const facil = !mazo.length && !descarte.length && cols.every((c) => c.every((q) => q.up));
    A.acciones([
      { texto: A.t("deshacer"), clase: "azul", accion: deshacer },
      ...(facil ? [{ texto: ({ es: "TERMINAR", en: "FINISH", pt: "TERMINAR" })[A.idioma], clase: "naranja", accion: terminarSolo }] : []),
    ]);
  }

  function terminarSolo() {
    if (auto) return;
    auto = true;
    const paso = () => {
      if (!L || terminado) return;
      for (let i = 0; i < 7; i++) {
        const c = cols[i];
        if (!c.length) continue;
        const t = c[c.length - 1];
        const b = bases.findIndex((q) => vaEnBase(t, q));
        if (b >= 0) { mover("c" + i, c.length - 1, "b" + b); dibujar(); setTimeout(paso, 90); return; }
      }
      auto = false;
    };
    paso();
  }

  // ── tocar y arrastrar ──
  function dondeToco(x, y) {
    const m = medidas();
    const en = (cx, cy, h = m.ch) => x >= cx && x < cx + m.cw && y >= cy && y < cy + h;
    if (en(xCol(0, m), m.y0)) return { mazo: true };
    if (descarte.length && en(xCol(1, m), m.y0)) return { desde: "d", k: 0, cartas: [descarte[descarte.length - 1]], x0: xCol(1, m), y0: m.y0 };
    for (let i = 0; i < 4; i++) if (bases[i].length && en(xCol(3 + i, m), m.y0)) return { desde: "b" + i, k: 0, cartas: [bases[i][bases[i].length - 1]], x0: xCol(3 + i, m), y0: m.y0 };
    for (let i = 0; i < 7; i++) {
      for (let k = cols[i].length - 1; k >= 0; k--) {
        const [cx, cy] = posCarta(i, k, m);
        if (en(cx, cy) && cols[i][k].up) return { desde: "c" + i, k, cartas: cols[i].slice(k), x0: cx, y0: cy };
        if (en(cx, cy)) return null;
      }
    }
    return null;
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) {
    if (terminado || auto) return;
    const [x, y] = pos(e);
    const d = dondeToco(x, y);
    if (!d) return;
    if (d.mazo) {
      guardarPaso();
      if (mazo.length) { const c = mazo.pop(); c.up = true; descarte.push(c); }
      else { mazo = descarte.reverse().map((c) => ({ ...c, up: false })); descarte = []; }
      A.sonido("toque");
      dibujar();
      return;
    }
    arrastre = { ...d, x, y, dx: x - d.x0, dy: y - d.y0, sx: x, sy: y, movio: false };
    L.cv.setPointerCapture(e.pointerId);
    dibujar();
  }
  function mueve(e) {
    if (!arrastre) return;
    const [x, y] = pos(e);
    arrastre.x = x; arrastre.y = y;
    if (Math.abs(x - arrastre.sx) + Math.abs(y - arrastre.sy) > 8) arrastre.movio = true;
    dibujar();
  }
  function arriba() {
    if (!arrastre) return;
    const a = arrastre;
    arrastre = null;
    const ds = destinos(a.cartas, a.desde);
    if (!a.movio) {
      // tocar: va sola al mejor lugar
      if (ds.length) mover(a.desde, a.k, ds[0]); else A.sonido("error");
      dibujar();
      return;
    }
    // soltar donde está el dedo
    const m = medidas();
    const cx = a.x - a.dx + m.cw / 2, cy = a.y - a.dy + m.ch / 2;
    const i = Math.max(0, Math.min(6, Math.floor((cx - m.x0) / m.paso)));
    const hacia = cy < m.ty - 8 ? (i >= 3 ? "b" + (i - 3) : null) : "c" + i;
    if (hacia && ds.includes(hacia)) mover(a.desde, a.k, hacia);
    else if (hacia && hacia[0] === "b" && a.cartas.length === 1) {
      // soltó arriba en cualquier base: si entra en alguna, va ahí
      const b = ds.find((q) => q[0] === "b");
      if (b) mover(a.desde, a.k, b); else A.sonido("error");
    } else A.sonido("error");
    dibujar();
  }

  function nueva() {
    repartir();
    revisar();
    dibujar();
  }

  App.registrar({
    id: "solitario",
    nombre: { es: "Solitario", en: "Solitaire", pt: "Paciência" },
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      nueva();
    },
    reiniciar() { nueva(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const g = api.leer("ganadas", 0); return g ? g : ""; },
  });
})();
