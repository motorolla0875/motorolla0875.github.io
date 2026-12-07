// ── FLECHAS ──
// Líneas con curvas que terminan en una flecha. Al tocar una, avanza hacia donde apunta
// y todo el cuerpo la sigue (como una víbora). Si el camino hasta el borde está libre, sale;
// si choca con otra, vuelve y perdés un corazón. Hay que sacar todas.
// Los niveles se arman al revés: cada flecha nueva tiene la salida libre de las que ya estaban,
// así que siempre hay solución (sacándolas en el orden inverso).

(() => {
  const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const TINTA = "#1a1f3d", ROJO = "#ff4d5e";
  let A, L, F, C, flechas, vidas, nivel, raf, mov, ocupado;

  function armar(n) {
    const rnd = Util.semilla(n * 131 + 7);
    C = Math.min(6 + Math.floor((n - 1) / 3), 10);
    F = Math.min(C + 3 + Math.floor((n - 1) / 5), 14);
    const ocup = Array.from({ length: F }, () => Array(C).fill(-1));
    const lista = [];
    const maxLargo = Math.min(4 + n, 16);
    const meta = Math.floor(F * C * Math.min(0.72 + n * 0.01, 0.9));
    let celdas = 0;
    const dentro = (r, c) => r >= 0 && c >= 0 && r < F && c < C;
    for (let intento = 0; intento < 30000 && celdas < meta; intento++) {
      const r0 = Math.floor(rnd() * F), c0 = Math.floor(rnd() * C);
      if (ocup[r0][c0] >= 0) continue;
      const largo = 2 + Math.floor(rnd() * (maxLargo - 1));
      const cuerpo = [[r0, c0]];
      const usado = new Set([r0 * 100 + c0]);
      let d = Math.floor(rnd() * 4);
      for (let k = 1; k < largo; k++) {
        // casi siempre sigue derecho; a veces dobla
        const opciones = rnd() < 0.55 ? [d, (d + 1) % 4, (d + 3) % 4] : Util.mezclar([d, (d + 1) % 4, (d + 3) % 4], rnd);
        let puso = false;
        for (const nd of opciones) {
          const [r, c] = cuerpo[cuerpo.length - 1];
          const nr = r + DIRS[nd][0], nc = c + DIRS[nd][1];
          if (dentro(nr, nc) && ocup[nr][nc] < 0 && !usado.has(nr * 100 + nc)) {
            cuerpo.push([nr, nc]); usado.add(nr * 100 + nc); d = nd; puso = true; break;
          }
        }
        if (!puso) break;
      }
      if (cuerpo.length < 2) continue;
      // la punta mira hacia el último paso; el camino al borde tiene que estar libre
      const [pr, pc] = cuerpo[cuerpo.length - 1], [ar, ac] = cuerpo[cuerpo.length - 2];
      const dir = DIRS.findIndex(([a, b]) => a === pr - ar && b === pc - ac);
      let r = pr + DIRS[dir][0], c = pc + DIRS[dir][1], libre = true;
      while (dentro(r, c)) {
        if (ocup[r][c] >= 0 || usado.has(r * 100 + c)) { libre = false; break; }
        r += DIRS[dir][0]; c += DIRS[dir][1];
      }
      if (!libre) continue;
      const id = lista.length;
      cuerpo.forEach(([a, b]) => (ocup[a][b] = id));
      lista.push({ cuerpo, d: dir, fuera: false });
      celdas += cuerpo.length;
    }
    return lista;
  }

  function ocupacion() {
    const o = Array.from({ length: F }, () => Array(C).fill(-1));
    flechas.forEach((f, i) => { if (!f.fuera) f.cuerpo.forEach(([r, c]) => (o[r][c] = i)); });
    return o;
  }

  // cuántas celdas avanza la punta antes de chocar (Infinity = sale)
  function camino(i) {
    const f = flechas[i], o = ocupacion();
    const [dr, dc] = DIRS[f.d];
    let [r, c] = f.cuerpo[f.cuerpo.length - 1], pasos = 0;
    r += dr; c += dc;
    while (r >= 0 && c >= 0 && r < F && c < C) {
      if (o[r][c] >= 0) return pasos;
      pasos++; r += dr; c += dc;
    }
    return Infinity;
  }

  function medidas() {
    const s = Math.min((L.w - 28) / C, (L.h - 80) / F);
    return { s, x0: (L.w - s * C) / 2, y0: 54 + (L.h - 60 - s * F) / 2 };
  }

  // recorrido completo: el cuerpo + la salida hasta afuera de la pantalla
  function recorrido(f, extra) {
    const pts = f.cuerpo.map(([r, c]) => [c, r]);
    const [dr, dc] = DIRS[f.d];
    let [x, y] = pts[pts.length - 1];
    for (let k = 0; k < extra; k++) { x += dc; y += dr; pts.push([x, y]); }
    return pts;
  }
  // tramo del recorrido entre la posición t y t+largo (t puede tener decimales)
  function tramo(pts, t, largo) {
    const punto = (u) => {
      const i = Math.max(0, Math.min(pts.length - 2, Math.floor(u)));
      const k = u - i;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    };
    const out = [punto(t)];
    for (let i = Math.ceil(t + 1e-6); i < t + largo; i++) out.push(pts[i]);
    out.push(punto(t + largo));
    return out;
  }

  function dibujarFlecha(ctx, f, m, avance, color) {
    const L0 = f.cuerpo.length - 1;
    const pts = recorrido(f, F + C + 4);
    const seg = tramo(pts, avance, L0);
    const P = (p) => [m.x0 + (p[0] + 0.5) * m.s, m.y0 + (p[1] + 0.5) * m.s];
    const pp = seg.map(P);
    const [dr, dc] = DIRS[f.d];
    const g = Math.max(3, m.s * 0.17);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = color;
    ctx.lineWidth = g;
    ctx.beginPath();
    ctx.moveTo(pp[0][0], pp[0][1]);
    const ult = pp[pp.length - 1];
    for (let i = 1; i < pp.length; i++) {
      // la línea termina un poco antes de la punta (ahí va el triángulo)
      if (i === pp.length - 1) ctx.lineTo(ult[0] - dc * m.s * 0.2, ult[1] - dr * m.s * 0.2);
      else ctx.lineTo(pp[i][0], pp[i][1]);
    }
    ctx.stroke();
    // punta
    const h = m.s * 0.42, a = m.s * 0.24;
    const tip = [ult[0] + dc * m.s * 0.18, ult[1] + dr * m.s * 0.18];
    ctx.beginPath();
    ctx.moveTo(tip[0], tip[1]);
    ctx.lineTo(tip[0] - dc * h - dr * a, tip[1] - dr * h + dc * a);
    ctx.lineTo(tip[0] - dc * h + dr * a, tip[1] - dr * h - dc * a);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx;
    ctx.clearRect(0, 0, L.w, L.h);
    const m = medidas();
    // corazones
    const corazon = dibujar.img || (dibujar.img = Object.assign(new Image(), { src: "img/corazon.png", onload: () => dibujar() }));
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = i < vidas ? 1 : 0.22;
      if (corazon.complete) ctx.drawImage(corazon, L.w / 2 - 66 + i * 46, 4, 40, 40);
    }
    ctx.globalAlpha = 1;
    // tablero blanco con puntitos
    Util.redondeado(ctx, m.x0 - 12, m.y0 - 12, m.s * C + 24, m.s * F + 24, 22);
    ctx.fillStyle = "#ffffff";
    ctx.shadowColor = "rgba(0,0,0,.35)";
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 6;
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.fillStyle = "#d9dcef";
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) {
      ctx.beginPath();
      ctx.arc(m.x0 + (c + 0.5) * m.s, m.y0 + (r + 0.5) * m.s, m.s * 0.07, 0, 7);
      ctx.fill();
    }
    ctx.save();
    Util.redondeado(ctx, m.x0 - 12, m.y0 - 12, m.s * C + 24, m.s * F + 24, 22);
    ctx.clip();
    const ahora = performance.now();
    let sigue = false;
    flechas.forEach((f, i) => {
      if (f.fuera) return;
      let avance = 0, color = TINTA;
      if (mov && mov.i === i) {
        const k = Math.min(1, (ahora - mov.t0) / mov.dur);
        if (mov.sale) {
          avance = k * k * (F + C + 2);
        } else {
          const ida = k < 0.5 ? k / 0.5 : (1 - k) / 0.5;
          avance = ida * (mov.pasos + 0.3);
          color = ROJO;
        }
        sigue = true;
        if (k >= 1) {
          if (mov.sale) f.fuera = true;
          mov = null;
          ocupado = false;
          revisar();
        }
      }
      if (!f.fuera) dibujarFlecha(ctx, f, m, avance, color);
    });
    ctx.restore();
    if (sigue) raf = requestAnimationFrame(dibujar);
  }

  function revisar() {
    if (flechas.every((f) => f.fuera)) {
      A.sonido("gana");
      A.guardar("nivel", nivel + 1);
      setTimeout(() => A.ventana({
        titulo: A.t("ganaste"), texto: A.t("nivel") + " " + nivel, estrellas: vidas,
        botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }],
      }), 250);
    } else if (vidas <= 0) {
      A.sonido("pierde");
      setTimeout(() => A.ventana({
        titulo: A.t("perdiste"), texto: ({ es: "Te quedaste sin corazones", en: "You ran out of hearts", pt: "Você ficou sem corações" })[A.idioma],
        botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }],
      }), 300);
    }
  }

  function tocar(e) {
    if (ocupado || vidas <= 0) return;
    const rc = L.cv.getBoundingClientRect();
    const x = e.clientX - rc.left, y = e.clientY - rc.top;
    const m = medidas();
    const o = ocupacion();
    // la celda tocada; si está vacía, la flecha más cercana (los dedos son grandes)
    let mejor = -1, md = 1e9;
    const cc = (x - m.x0) / m.s - 0.5, cf = (y - m.y0) / m.s - 0.5;
    for (let r = Math.floor(cf) - 1; r <= Math.ceil(cf) + 1; r++) for (let c = Math.floor(cc) - 1; c <= Math.ceil(cc) + 1; c++) {
      if (r < 0 || c < 0 || r >= F || c >= C || o[r][c] < 0) continue;
      const d = (r - cf) ** 2 + (c - cc) ** 2;
      if (d < md) { md = d; mejor = o[r][c]; }
    }
    if (mejor < 0 || md > 1.1) return;
    const p = camino(mejor);
    ocupado = true;
    if (p === Infinity) {
      mov = { i: mejor, sale: true, t0: performance.now(), dur: 520 };
      A.sonido("pop");
    } else {
      mov = { i: mejor, sale: false, pasos: p, t0: performance.now(), dur: 420 };
      vidas--;
      A.sonido("error");
      if (navigator.vibrate) navigator.vibrate(60);
    }
    raf = requestAnimationFrame(dibujar);
  }

  function empezar(n) {
    nivel = n;
    flechas = armar(n);
    vidas = 3;
    mov = null;
    ocupado = false;
    A.sub(A.t("nivel") + " " + nivel);
    dibujar();
  }

  App.registrar({
    id: "flechas",
    nombre: { es: "Flechas", en: "Arrows", pt: "Setas" },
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
