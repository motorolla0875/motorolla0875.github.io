// ── BLOQUE RODANTE (tipo Bloxorz) ──
// Un bloque de 1×1×2 rueda por las baldosas. Deslizá el dedo en diagonal (o usá las flechas)
// para hacerlo rodar. Tiene que quedar parado justo en el agujero. Si se sale, se cae.
// Cada nivel se arma haciendo rodar el bloque al azar (así siempre tiene solución).

(() => {
  const MOV = { "+x": [1, 0], "-x": [-1, 0], "+y": [0, 1], "-y": [0, -1] };
  let A, L, W, H, piso, meta, ini, est, nivel, minimo, movs, anim, terminado, raf, toque;

  function rodar(s, d) {
    const [x, y, o] = s;
    if (o === 0) return d === "+x" ? [x + 1, y, 1] : d === "-x" ? [x - 2, y, 1] : d === "+y" ? [x, y + 1, 2] : [x, y - 2, 2];
    if (o === 1) return d === "+x" ? [x + 2, y, 0] : d === "-x" ? [x - 1, y, 0] : d === "+y" ? [x, y + 1, 1] : [x, y - 1, 1];
    return d === "+y" ? [x, y + 2, 0] : d === "-y" ? [x, y - 1, 0] : d === "+x" ? [x + 1, y, 2] : [x - 1, y, 2];
  }
  const celdas = ([x, y, o]) => (o === 0 ? [[x, y]] : o === 1 ? [[x, y], [x + 1, y]] : [[x, y], [x, y + 1]]);
  const valido = (s, p) => celdas(s).every(([x, y]) => p.has(x * 100 + y));

  function bfs(p, a, b) {
    const k = (s) => s.join(",");
    const vis = new Set([k(a)]);
    let cola = [a], prof = 0;
    while (cola.length && prof < 80) {
      const sig = [];
      for (const s of cola) {
        if (s[0] === b[0] && s[1] === b[1] && s[2] === 0) return prof;
        for (const d of Object.keys(MOV)) {
          const t = rodar(s, d);
          if (!valido(t, p) || vis.has(k(t))) continue;
          vis.add(k(t));
          sig.push(t);
        }
      }
      cola = sig;
      prof++;
    }
    return -1;
  }

  function armar(n) {
    W = Math.min(6 + Math.floor(n / 3), 10);
    H = Math.min(6 + Math.floor(n / 4), 9);
    const objetivo = Math.min(4 + n, 22);
    let mejor = null;
    for (let intento = 0; intento < 60; intento++) {
      const rnd = Util.semilla(n * 619 + intento * 31 + 1);
      const s0 = [Math.floor(rnd() * W), Math.floor(rnd() * H), 0];
      const p = new Set([s0[0] * 100 + s0[1]]);
      let s = s0, ult = null, pasos = 0;
      const largo = 6 + n * 2;
      while (pasos < largo || s[2] !== 0) {
        if (pasos > largo + 30) break;
        const ds = Util.mezclar(Object.keys(MOV), rnd).filter((d) => !(ult && d[1] === ult[1] && d[0] !== ult[0]));
        let movido = false;
        for (const d of ds) {
          const t = rodar(s, d);
          if (celdas(t).every(([x, y]) => x >= 0 && y >= 0 && x < W && y < H)) {
            celdas(t).forEach(([x, y]) => p.add(x * 100 + y));
            s = t; ult = d; pasos++; movido = true; break;
          }
        }
        if (!movido) break;
      }
      if (s[2] !== 0 || (s[0] === s0[0] && s[1] === s0[1])) continue;
      // unas baldosas de más para que no se vea el camino
      const extra = Math.floor(p.size * 0.25);
      const lista = [...p];
      for (let k = 0; k < extra; k++) {
        const c = lista[Math.floor(rnd() * lista.length)];
        const x = Math.floor(c / 100) + Math.floor(rnd() * 3) - 1, y = (c % 100) + Math.floor(rnd() * 3) - 1;
        if (x >= 0 && y >= 0 && x < W && y < H) p.add(x * 100 + y);
      }
      const m = bfs(p, s0, s);
      if (m < 0) continue;
      if (!mejor || m > mejor.m) mejor = { p, s0, s, m };
      if (m >= objetivo) break;
    }
    piso = mejor.p; ini = mejor.s0; meta = [mejor.s[0], mejor.s[1]]; minimo = mejor.m;
  }

  function medidas() {
    const tw = Math.min((L.w - 20) / ((W + H) / 2), ((L.h - 60) / ((W + H) / 2 + 2)) * 2);
    const th = tw / 2, alto = th * 0.9;
    const cx = L.w / 2 - ((W - H) * tw) / 4;
    const cy = (L.h - ((W + H) * th) / 2) / 2 + alto * 0.5;
    return { tw, th, alto, cx, cy };
  }
  const iso = (x, y, m) => [m.cx + ((x - y) * m.tw) / 2, m.cy + ((x + y) * m.th) / 2];

  function caja(ctx, x, y, sx, sy, z0, h, m, col) {
    // prisma de sx × sy celdas y altura h (en unidades de baldosa), apoyado en z0
    const p = (a, b, z) => { const [u, v] = iso(a, b, m); return [u, v - z * m.alto * 1.6]; };
    const t = [p(x, y, z0 + h), p(x + sx, y, z0 + h), p(x + sx, y + sy, z0 + h), p(x, y + sy, z0 + h)];
    const b = [p(x, y, z0), p(x + sx, y, z0), p(x + sx, y + sy, z0), p(x, y + sy, z0)];
    const cara = (pts, c) => { ctx.beginPath(); pts.forEach(([u, v], i) => (i ? ctx.lineTo(u, v) : ctx.moveTo(u, v))); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 1.5; ctx.stroke(); };
    cara([t[1], t[2], b[2], b[1]], Util.tono(col, -0.25));
    cara([t[3], t[2], b[2], b[3]], Util.tono(col, -0.45));
    cara(t, Util.tono(col, 0.15));
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx, m = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    const ahora = performance.now();
    let k = 1, de = est, hacia = est, cae = false;
    if (anim) {
      k = Math.min(1, (ahora - anim.t0) / anim.dur);
      de = anim.de; hacia = anim.hacia; cae = anim.cae;
    }
    for (let s = 0; s <= W + H; s++) for (let x = 0; x < W; x++) {
      const y = s - x;
      if (y < 0 || y >= H || !piso.has(x * 100 + y)) continue;
      const esMeta = x === meta[0] && y === meta[1];
      if (esMeta) {
        const [u, v] = iso(x + 0.5, y + 0.5, m);
        ctx.fillStyle = "#14082e";
        ctx.beginPath(); ctx.moveTo(u, v - m.th / 2); ctx.lineTo(u + m.tw / 2, v); ctx.lineTo(u, v + m.th / 2); ctx.lineTo(u - m.tw / 2, v); ctx.fill();
        ctx.strokeStyle = "#ffd84a"; ctx.lineWidth = 2; ctx.stroke();
      } else caja(ctx, x, y, 1, 1, -0.25, 0.25, m, (x + y) % 2 ? "#b9a4f0" : "#c9b8f7");
    }
    // bloque
    const e = 1 - (1 - k) * (1 - k);
    const pos = (s) => { const [x, y, o] = s; return [x, y, o === 1 ? 2 : 1, o === 2 ? 2 : 1, o === 0 ? 2 : 1]; };
    const a = pos(de), b = pos(hacia);
    const mix = a.map((q, i) => q + (b[i] - q) * e);
    let z = 0;
    if (cae) z = -k * k * 6;
    if (!anim && terminado === "gano") z = 0;
    ctx.globalAlpha = cae && k > 0.6 ? (1 - k) / 0.4 : 1;
    caja(ctx, mix[0], mix[1], mix[2], mix[3], z, mix[4], m, "#ff7a1a");
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#fff";
    ctx.font = "700 17px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText((({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma]) + ": " + movs + "   ·   " + (({ es: "Mínimo", en: "Best", pt: "Mínimo" })[A.idioma]) + ": " + minimo, L.w / 2, 22);
    if (anim) {
      if (k >= 1) { const f = anim.fin; anim = null; f(); }
      raf = requestAnimationFrame(dibujar);
    }
  }

  function mover(d) {
    if (anim || terminado) return;
    const t = rodar(est, d);
    movs++;
    if (!valido(t, piso)) {
      A.sonido("error");
      anim = { de: t, hacia: t, cae: true, t0: performance.now(), dur: 700, fin: () => { est = ini.slice(); A.sonido("pierde"); dibujar(); } };
      raf = requestAnimationFrame(dibujar);
      return;
    }
    A.sonido("toque");
    anim = { de: est, hacia: t, t0: performance.now(), dur: 150, fin: () => {
      est = t;
      if (t[2] === 0 && t[0] === meta[0] && t[1] === meta[1]) {
        terminado = "gano";
        anim = { de: t, hacia: t, cae: true, t0: performance.now(), dur: 600, fin: ganar };
        A.sonido("ok");
      }
    } };
    raf = requestAnimationFrame(dibujar);
  }

  function ganar() {
    A.sonido("gana");
    A.guardar("nivel", nivel + 1);
    A.ventana({ titulo: A.t("ganaste"), texto: (({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma]) + ": " + movs, estrellas: movs <= minimo ? 3 : movs <= minimo * 1.6 ? 2 : 1,
      botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] });
  }

  function empezar(n) {
    nivel = n;
    armar(n);
    est = ini.slice(); movs = 0; anim = null; terminado = false;
    A.sub(A.t("nivel") + " " + nivel);
    A.acciones([
      { texto: "↖", clase: "azul", accion: () => mover("-x") },
      { texto: "↗", clase: "azul", accion: () => mover("-y") },
      { texto: "↙", clase: "azul", accion: () => mover("+y") },
      { texto: "↘", clase: "azul", accion: () => mover("+x") },
    ]);
    dibujar();
  }

  App.registrar({
    id: "rodante",
    nombre: { es: "Bloque rodante", en: "Rolling Block", pt: "Bloco rolante" },
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.addEventListener("pointerdown", (e) => { toque = [e.clientX, e.clientY]; });
      L.cv.addEventListener("pointerup", (e) => {
        if (!toque) return;
        const dx = e.clientX - toque[0], dy = e.clientY - toque[1];
        toque = null;
        if (Math.hypot(dx, dy) < 20) return;
        if (dx >= 0 && dy >= 0) mover("+x");
        else if (dx < 0 && dy < 0) mover("-x");
        else if (dx < 0 && dy >= 0) mover("+y");
        else mover("-y");
      });
      empezar(A.leer("nivel", 1));
    },
    reiniciar() { cancelAnimationFrame(raf); empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
