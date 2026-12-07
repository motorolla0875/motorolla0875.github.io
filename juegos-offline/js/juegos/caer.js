// ── NÚMEROS QUE CAEN (tipo 2248 / Drop Merge) ──
// Tocás una columna y el número cae. Si queda al lado (o arriba) de números iguales,
// se juntan todos en uno: 2 iguales = el doble, 3 = el cuádruple... y puede seguir en cadena.
// Se termina cuando ya no entra ningún número.

(() => {
  const C = 5, F = 7;
  const COL = { 2: "#ff5a8c", 4: "#ffb020", 8: "#3dcc6a", 16: "#2fa8ff", 32: "#8b5bff", 64: "#ff4d4d", 128: "#14c2b4", 256: "#ff7a1a",
    512: "#c040ff", 1024: "#3d6bff", 2048: "#ffd700", 4096: "#ff2e6e", 8192: "#00b38f" };
  let A, L, g, actual, sig, puntos, record, maximo, ocupado, terminado, anim, raf;

  const color = (v) => COL[v] || "#444";
  const texto = (v) => (v >= 100000 ? Math.round(v / 1000) + "K" : String(v));

  function nuevoValor() {
    const top = Math.max(2, Math.min(64, maximo / 16));
    const opciones = [];
    for (let v = 2; v <= top; v *= 2) opciones.push(v);
    return opciones[Math.floor(Math.random() * opciones.length)];
  }

  function medidas() {
    const s = Math.min((L.w - 30) / C, (L.h - 130) / F);
    return { s, x0: (L.w - s * C) / 2, y0: L.h - s * F - 16 };
  }

  function ficha(ctx, x, y, s, v, esc = 1) {
    const cx = x + s / 2, cy = y + s / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(esc, esc);
    const w = s - 6;
    Util.redondeado(ctx, -w / 2, -w / 2 + 4, w, w, s * 0.2);
    ctx.fillStyle = Util.tono(color(v), -0.4);
    ctx.fill();
    Util.redondeado(ctx, -w / 2, -w / 2, w, w, s * 0.2);
    const gr = ctx.createLinearGradient(0, -w / 2, 0, w / 2);
    gr.addColorStop(0, Util.tono(color(v), 0.25));
    gr.addColorStop(1, color(v));
    ctx.fillStyle = gr;
    ctx.fill();
    Util.redondeado(ctx, -w / 2 + 6, -w / 2 + 4, w - 12, w * 0.24, 8);
    ctx.fillStyle = "rgba(255,255,255,.3)";
    ctx.fill();
    const t = texto(v);
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${s * (t.length <= 2 ? 0.42 : t.length === 3 ? 0.34 : 0.27)}px Fredoka, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(0,0,0,.25)";
    ctx.strokeText(t, 0, 2);
    ctx.fillText(t, 0, 2);
    ctx.restore();
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx, m = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#ffd84a";
    ctx.font = "700 30px Fredoka, sans-serif";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(puntos, 18, 24);
    // tablero
    Util.redondeado(ctx, m.x0 - 8, m.y0 - 8, m.s * C + 16, m.s * F + 16, 16);
    ctx.fillStyle = "#1e0842";
    ctx.fill();
    for (let c = 0; c < C; c++) {
      ctx.fillStyle = c % 2 ? "rgba(160,120,240,.10)" : "rgba(160,120,240,.18)";
      ctx.fillRect(m.x0 + c * m.s, m.y0, m.s, m.s * F);
    }
    const ahora = performance.now();
    const k = anim ? Math.min(1, (ahora - anim.t0) / anim.dur) : 1;
    for (let c = 0; c < C; c++) for (let f = 0; f < F; f++) {
      const v = g[c][f];
      if (!v) continue;
      if (anim && anim.ocultar && anim.ocultar.has(c * 10 + f)) continue;
      ficha(ctx, m.x0 + c * m.s, m.y0 + (F - 1 - f) * m.s, m.s, v, anim && anim.crece === c * 10 + f ? 1 + Math.sin(k * Math.PI) * 0.18 : 1);
    }
    if (anim && anim.mueven) {
      for (const mv of anim.mueven) {
        const e = mv.caida ? k * k : 1 - (1 - k) * (1 - k);
        const x = mv.c0 + (mv.c1 - mv.c0) * e, f = mv.f0 + (mv.f1 - mv.f0) * e;
        ficha(ctx, m.x0 + x * m.s, m.y0 + (F - 1 - f) * m.s, m.s, mv.v, mv.chica ? 1 - e * 0.3 : 1);
      }
    }
    // el que sigue, arriba
    if (!terminado) {
      ctx.globalAlpha = 0.9;
      ficha(ctx, L.w / 2 - m.s / 2, m.y0 - m.s - 22, m.s, actual);
      ctx.globalAlpha = 0.6;
      ficha(ctx, L.w / 2 + m.s * 0.75, m.y0 - m.s * 0.75 - 22, m.s * 0.6, sig);
      ctx.globalAlpha = 1;
    }
    if (anim) {
      if (k >= 1) { const fin = anim.fin; anim = null; fin(); }
      raf = requestAnimationFrame(dibujar);
    }
  }

  const alto = (c) => g[c].findIndex((v) => !v) === -1 ? F : g[c].findIndex((v) => !v);

  function tirar(c) {
    if (ocupado || terminado) return;
    const h = alto(c);
    if (h >= F) {
      // columna llena: solo entra si es igual al de arriba
      if (g[c][F - 1] === actual) {
        ocupado = true;
        juntarArriba(c);
        return;
      }
      A.sonido("error");
      return;
    }
    ocupado = true;
    const v = actual;
    actual = sig;
    sig = nuevoValor();
    A.sonido("caer");
    anim = { t0: performance.now(), dur: 90 + (F - h) * 30, mueven: [{ v, c0: c, c1: c, f0: F, f1: h, caida: true }], fin: () => { g[c][h] = v; revisar([[c, h]]); } };
    raf = requestAnimationFrame(dibujar);
  }

  function juntarArriba(c) {
    const v = actual;
    actual = sig;
    sig = nuevoValor();
    anim = { t0: performance.now(), dur: 180, mueven: [{ v, c0: c, c1: c, f0: F, f1: F - 1, caida: true }], fin: () => { g[c][F - 1] *= 2; puntos += g[c][F - 1]; A.sonido("pop"); revisar([[c, F - 1]]); } };
    raf = requestAnimationFrame(dibujar);
  }

  // revisa las celdas que cambiaron: junta iguales y aplica la caída, en cadena
  function revisar(lista) {
    while (lista.length) {
      const [c, f] = lista.shift();
      const v = g[c][f];
      if (!v) continue;
      const vec = [[c - 1, f], [c + 1, f], [c, f - 1], [c, f + 1]].filter(([a, b]) => a >= 0 && a < C && b >= 0 && b < F && g[a][b] === v);
      if (!vec.length) continue;
      const nuevo = v * Math.pow(2, vec.length);
      anim = {
        t0: performance.now(), dur: 170, crece: c * 10 + f,
        ocultar: new Set(vec.map(([a, b]) => a * 10 + b)),
        mueven: vec.map(([a, b]) => ({ v, c0: a, c1: c, f0: b, f1: f, chica: true })),
        fin: () => {
          vec.forEach(([a, b]) => (g[a][b] = 0));
          g[c][f] = nuevo;
          puntos += nuevo;
          if (nuevo > maximo) { maximo = nuevo; if (nuevo >= 256) A.aviso("¡" + nuevo + "!"); }
          A.sonido(vec.length >= 2 ? "limpiar" : "pop");
          caer([[c, f], ...lista]);
        },
      };
      raf = requestAnimationFrame(dibujar);
      return;
    }
    // terminó la cadena
    ocupado = false;
    if (puntos > record) { record = puntos; A.guardar("record", record); }
    A.guardar("partida", { g, puntos, actual, sig, maximo });
    if (!hayLugar()) fin();
    dibujar();
  }

  function caer(pendientes) {
    const mueven = [];
    const cambiadas = [];
    for (let c = 0; c < C; c++) {
      let h = 0;
      for (let f = 0; f < F; f++) {
        if (!g[c][f]) continue;
        if (f !== h) { mueven.push({ v: g[c][f], c0: c, c1: c, f0: f, f1: h, caida: true }); g[c][h] = g[c][f]; g[c][f] = 0; cambiadas.push([c, h]); }
        h++;
      }
    }
    // las que se movieron y la que se juntó se revisan de nuevo
    const lista = pendientes.map(([c, f]) => {
      const m = mueven.find((x) => x.c0 === c && x.f0 === f);
      return m ? [c, m.f1] : [c, f];
    }).concat(cambiadas);
    if (!mueven.length) { revisar(lista); return; }
    const ocultar = new Set(mueven.map((x) => x.c1 * 10 + x.f1));
    anim = { t0: performance.now(), dur: 140, ocultar, mueven, fin: () => revisar(lista) };
    raf = requestAnimationFrame(dibujar);
  }

  const hayLugar = () => [...Array(C).keys()].some((c) => alto(c) < F || g[c][F - 1] === actual);

  function fin() {
    terminado = true;
    A.guardar("partida", null);
    A.sonido("pierde");
    setTimeout(() => A.ventana({ titulo: A.t("sin_lugar"), texto: A.t("puntos") + ": " + puntos + "  ·  " + A.t("record") + ": " + record,
      botones: [{ texto: A.t("otra_vez"), accion: nueva }] }), 300);
  }

  function nueva() {
    g = Array.from({ length: C }, () => Array(F).fill(0));
    puntos = 0; maximo = 2; ocupado = false; terminado = false; anim = null;
    actual = nuevoValor(); sig = nuevoValor();
    record = A.leer("record", 0);
    A.sub(A.t("record") + ": " + record);
    A.guardar("partida", null);
    dibujar();
  }

  function tocar(e) {
    const r = L.cv.getBoundingClientRect(), m = medidas();
    const c = Math.floor((e.clientX - r.left - m.x0) / m.s);
    if (c >= 0 && c < C) tirar(c);
  }

  App.registrar({
    id: "caer",
    nombre: { es: "Números que caen", en: "Drop Merge", pt: "Números que caem" },
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.addEventListener("pointerdown", tocar);
      const p = A.leer("partida", null);
      if (p && p.g) {
        g = p.g; puntos = p.puntos; actual = p.actual; sig = p.sig; maximo = p.maximo;
        ocupado = false; terminado = false; anim = null; record = A.leer("record", 0);
        A.sub(A.t("record") + ": " + record);
        dibujar();
      } else nueva();
    },
    reiniciar() { cancelAnimationFrame(raf); nueva(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
