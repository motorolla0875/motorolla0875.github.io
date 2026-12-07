// ── MAHJONG (parejas) ──
// Tocá dos fichas iguales que estén libres para sacarlas.
// Una ficha está libre si no tiene otra encima y tiene libre el costado izquierdo o el derecho.

(() => {
  const SIMB = ["🍎", "🍊", "🍋", "🍉", "🍇", "🍓", "🍒", "🥝", "🍍", "🥥", "🌽", "🥕", "🍄", "🌸", "🌻", "⭐", "🌙", "❤️", "🍀", "🐟", "🐱", "🐶", "🦋", "🐞"];
  let A, L, raf, fichas, sel, nivel, pista, salen, sacudir, fin, deshacer;

  // posiciones en medias fichas: cada ficha ocupa 2x2
  function plantilla(n) {
    const pos = [];
    const capa = (z, x0, y0, cols, filas, quitar) => {
      for (let f = 0; f < filas; f++) for (let c = 0; c < cols; c++) if (!quitar || !quitar(c, f, cols, filas)) pos.push({ x: x0 + c * 2, y: y0 + f * 2, z });
    };
    const forma = (n - 1) % 4;
    if (forma === 0) { capa(0, 0, 0, 6, 8); capa(1, 2, 2, 4, 6); capa(2, 4, 4, 2, 4); capa(3, 4, 6, 2, 1); capa(3, 4, 8, 2, 0); }
    else if (forma === 1) { capa(0, 0, 0, 6, 8, (c, f) => (f === 0 || f === 7) && (c === 0 || c === 5)); capa(1, 1, 1, 5, 7, (c, f) => (c + f) % 2 === 1); capa(2, 4, 6, 2, 2); }
    else if (forma === 2) { capa(0, 0, 0, 6, 8, (c, f) => f % 3 === 2 && c > 0 && c < 5); capa(1, 2, 0, 4, 8, (c, f) => f % 2 === 1); capa(2, 4, 4, 2, 4); }
    else { capa(0, 0, 0, 6, 8); capa(1, 0, 2, 6, 4, (c) => c === 2 || c === 3); capa(2, 2, 6, 4, 2); capa(3, 4, 6, 2, 1); }
    if (pos.length % 2) pos.pop();
    return pos;
  }

  const tapada = (t, lista) => lista.some((o) => o !== t && !o.fuera && o.z === t.z + 1 && Math.abs(o.x - t.x) < 2 && Math.abs(o.y - t.y) < 2);
  const vecino = (t, lista, dx) => lista.some((o) => o !== t && !o.fuera && o.z === t.z && o.x === t.x + dx && Math.abs(o.y - t.y) < 2);
  const libre = (t, lista) => !t.fuera && !tapada(t, lista) && (!vecino(t, lista, -2) || !vecino(t, lista, 2));

  // reparte símbolos jugando "al revés", así siempre tiene solución
  function repartir(lista, rnd) {
    for (let intento = 0; intento < 200; intento++) {
      const vivos = lista.map((t) => ({ ...t, fuera: false }));
      const orden = [];
      let ok = true;
      while (vivos.some((t) => !t.fuera)) {
        const libres = vivos.filter((t) => libre(t, vivos));
        if (libres.length < 2) { ok = false; break; }
        const a = libres.splice(Math.floor(rnd() * libres.length), 1)[0], b = libres[Math.floor(rnd() * libres.length)];
        a.fuera = b.fuera = true;
        orden.push([vivos.indexOf(a), vivos.indexOf(b)]);
      }
      if (!ok) continue;
      const tipos = Math.min(SIMB.length, 10 + nivel);
      const bolsa = Util.mezclar(Array.from({ length: orden.length }, (_, i) => i % tipos), rnd);
      orden.forEach(([i, j], k) => { lista[i].s = bolsa[k]; lista[j].s = bolsa[k]; });
      return true;
    }
    return false;
  }

  function empezar(n) {
    nivel = n;
    const rnd = Util.semilla(n * 977 + 3);
    fichas = plantilla(n).map((p) => ({ ...p, fuera: false, s: 0 }));
    repartir(fichas, rnd);
    sel = null; pista = null; salen = []; sacudir = null; fin = false; deshacer = [];
    sub(); botones();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + fichas.filter((t) => !t.fuera).length); }

  function jugadas() {
    const libres = fichas.filter((t) => libre(t, fichas));
    for (let i = 0; i < libres.length; i++) for (let j = i + 1; j < libres.length; j++) if (libres[i].s === libres[j].s) return [libres[i], libres[j]];
    return null;
  }

  function mezclar() {
    const vivos = fichas.filter((t) => !t.fuera);
    if (!repartir(vivos, Math.random)) return;
    sel = null; pista = null;
    A.sonido("limpiar");
  }

  function medidas() {
    const zona = L.h - 10;
    const tw = Math.floor(Math.min((L.w - 24) / 6.4, (zona - 20) / 8.2 / 1.3));
    const th = Math.floor(tw * 1.3), prof = Math.max(3, tw * 0.12);
    return { tw, th, prof, x0: (L.w - tw * 6) / 2 + prof, y0: (L.h - th * 8) / 2 + prof };
  }
  function lugar(t, M) { return [M.x0 + (t.x / 2) * M.tw - t.z * M.prof, M.y0 + (t.y / 2) * M.th - t.z * M.prof]; }

  function dibujar() {
    if (!L) return;
    const { ctx } = L, M = medidas(), ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    const orden = fichas.filter((t) => !t.fuera).sort((a, b) => a.z - b.z || a.y - b.y || b.x - a.x);
    for (const t of orden) {
      let [x, y] = lugar(t, M);
      if (sacudir && sacudir.t === t && ahora - sacudir.at < 300) x += Math.sin((ahora - sacudir.at) / 25) * 4;
      const lib = libre(t, fichas);
      ctx.fillStyle = "#b07a3a"; Util.redondeado(ctx, x + M.prof, y + M.prof, M.tw - 2, M.th - 2, 7); ctx.fill();
      ctx.fillStyle = "#e8d2a8"; Util.redondeado(ctx, x + M.prof * 0.5, y + M.prof * 0.5, M.tw - 2, M.th - 2, 7); ctx.fill();
      const g = ctx.createLinearGradient(x, y, x, y + M.th);
      const esSel = sel === t, esPista = pista && pista.includes(t) && Math.floor(ahora / 250) % 2;
      g.addColorStop(0, esSel ? "#fff6b0" : esPista ? "#c8ffd0" : "#fffdf6"); g.addColorStop(1, esSel ? "#ffd43b" : esPista ? "#7be08a" : "#f2e6cc");
      ctx.fillStyle = g; Util.redondeado(ctx, x, y, M.tw - 2, M.th - 2, 7); ctx.fill();
      ctx.strokeStyle = esSel ? "#e09000" : "rgba(120,80,30,.35)"; ctx.lineWidth = esSel ? 3 : 1.2; ctx.stroke();
      ctx.font = `${Math.round(M.tw * 0.62)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.globalAlpha = lib ? 1 : 0.55;
      ctx.fillText(SIMB[t.s], x + M.tw / 2 - 1, y + M.th / 2);
      ctx.globalAlpha = 1;
      if (!lib) { ctx.fillStyle = "rgba(60,30,10,.18)"; Util.redondeado(ctx, x, y, M.tw - 2, M.th - 2, 7); ctx.fill(); }
    }
    salen = salen.filter((s) => ahora - s.at < 350);
    for (const s of salen) {
      const q = (ahora - s.at) / 350, [x, y] = lugar(s.t, M);
      ctx.globalAlpha = 1 - q;
      ctx.fillStyle = "#fffdf6"; Util.redondeado(ctx, x - q * 6, y - q * 20, M.tw - 2, M.th - 2, 7); ctx.fill();
      ctx.font = `${Math.round(M.tw * 0.62)}px sans-serif`; ctx.fillText(SIMB[s.t.s], x + M.tw / 2, y + M.th / 2 - q * 20);
      ctx.globalAlpha = 1;
    }
    raf = requestAnimationFrame(dibujar);
  }

  function tocar(e) {
    if (fin) return;
    const rc = L.cv.getBoundingClientRect(), M = medidas(), px = e.clientX - rc.left, py = e.clientY - rc.top;
    const orden = fichas.filter((t) => !t.fuera).sort((a, b) => b.z - a.z || b.y - a.y || a.x - b.x);
    const t = orden.find((t) => { const [x, y] = lugar(t, M); return px >= x && px <= x + M.tw && py >= y && py <= y + M.th; });
    if (!t) { sel = null; return; }
    if (!libre(t, fichas)) { sacudir = { t, at: performance.now() }; A.sonido("error"); return; }
    if (!sel || sel === t) { sel = sel === t ? null : t; A.sonido("toque"); return; }
    if (sel.s === t.s) {
      sel.fuera = t.fuera = true; deshacer.push([sel, t]);
      salen.push({ t: sel, at: performance.now() }, { t, at: performance.now() });
      sel = null; pista = null;
      A.sonido("pop"); sub();
      if (fichas.every((f) => f.fuera)) { fin = true; A.sonido("gana"); A.guardar("nivel", nivel + 1); setTimeout(() => A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] }), 400); return; }
      if (!jugadas()) { A.aviso(({ es: "No hay más parejas: mezclando", en: "No more pairs: shuffling", pt: "Sem pares: misturando" })[A.idioma]); setTimeout(mezclar, 700); }
    } else { sel = t; A.sonido("toque"); }
  }

  function botones() {
    A.acciones([
      { texto: A.t("deshacer"), clase: "azul", accion: () => { const p = deshacer.pop(); if (p) { p[0].fuera = p[1].fuera = false; sel = null; sub(); A.sonido("toque"); } } },
      { texto: ({ es: "PISTA", en: "HINT", pt: "DICA" })[A.idioma], clase: "verde", accion: () => { pista = jugadas(); if (pista) A.sonido("ok"); } },
      { texto: ({ es: "MEZCLAR", en: "SHUFFLE", pt: "MISTURAR" })[A.idioma], clase: "naranja", accion: mezclar },
    ]);
  }

  App.registrar({
    id: "mahjong",
    nombre: { es: "Mahjong", en: "Mahjong", pt: "Mahjong" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
      empezar(A.leer("nivel", 1));
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
