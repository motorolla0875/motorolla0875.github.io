// ── FLECHAS ──
// Cada flecha sale deslizándose hacia donde apunta, si nada la tapa en el camino.
// Si la tocás y está tapada, choca y perdés un corazón. Hay que sacar todas.
// Los niveles se arman al revés (siempre tienen solución): cada flecha nueva
// se pone con su salida libre de las que ya estaban.

(() => {
  const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const PALETA = ["#ff4d5e", "#3d8bff", "#38c75a", "#ffc531", "#a45bff", "#ff8a2b", "#29d4d0", "#ff6fc1"];
  let A, L, N, flechas, vidas, nivel, raf, mov, ocupado;

  function armar(n) {
    const rnd = Util.semilla(n * 131 + 7);
    N = Math.min(5 + Math.floor((n - 1) / 3), 10);
    const ocup = Array.from({ length: N }, () => Array(N).fill(-1));
    const lista = [];
    const meta = Math.floor(N * N * Math.min(0.55 + n * 0.01, 0.72));
    let celdas = 0;
    for (let intento = 0; intento < 4000 && celdas < meta; intento++) {
      const d = Math.floor(rnd() * 4);
      const [dr, dc] = DIRS[d];
      const largo = 2 + Math.floor(rnd() * Math.min(3, N - 2));
      const r0 = Math.floor(rnd() * N), c0 = Math.floor(rnd() * N);
      const cuerpo = [];
      let ok = true;
      for (let k = 0; k < largo; k++) {
        const r = r0 + dr * k, c = c0 + dc * k;
        if (r < 0 || c < 0 || r >= N || c >= N || ocup[r][c] >= 0) { ok = false; break; }
        cuerpo.push([r, c]);
      }
      if (!ok) continue;
      // la salida (desde la punta hasta el borde) tiene que estar libre de las que ya están
      let [r, c] = cuerpo[cuerpo.length - 1];
      r += dr; c += dc;
      while (r >= 0 && c >= 0 && r < N && c < N) {
        if (ocup[r][c] >= 0) { ok = false; break; }
        r += dr; c += dc;
      }
      if (!ok) continue;
      const id = lista.length;
      cuerpo.forEach(([a, b]) => (ocup[a][b] = id));
      lista.push({ cuerpo, d, color: PALETA[Math.floor(rnd() * PALETA.length)], fuera: false, dx: 0 });
      celdas += largo;
    }
    return lista;
  }

  function ocupacion() {
    const o = Array.from({ length: N }, () => Array(N).fill(-1));
    flechas.forEach((f, i) => { if (!f.fuera) f.cuerpo.forEach(([r, c]) => (o[r][c] = i)); });
    return o;
  }

  // cuántas celdas puede avanzar antes de chocar (Infinity = sale)
  function camino(i) {
    const f = flechas[i];
    const o = ocupacion();
    const [dr, dc] = DIRS[f.d];
    let [r, c] = f.cuerpo[f.cuerpo.length - 1];
    let pasos = 0;
    r += dr; c += dc;
    while (r >= 0 && c >= 0 && r < N && c < N) {
      if (o[r][c] >= 0 && o[r][c] !== i) return pasos;
      pasos++;
      r += dr; c += dc;
    }
    return Infinity;
  }

  function medidas() {
    const lado = Math.min(L.w - 24, L.h - 70);
    const s = lado / N;
    return { s, x0: (L.w - s * N) / 2, y0: (L.h - s * N) / 2 + 22 };
  }

  function dibujarFlecha(ctx, f, m, extra) {
    const [dr, dc] = DIRS[f.d];
    const s = m.s;
    const off = extra || 0;
    const cen = ([r, c]) => [m.x0 + (c + 0.5) * s + dc * off * s, m.y0 + (r + 0.5) * s + dr * off * s];
    const pts = f.cuerpo.map(cen);
    const grosor = s * 0.34;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const cola = pts[0], punta = pts[pts.length - 1];
    const fin = [punta[0] - dc * s * 0.12, punta[1] - dr * s * 0.12];
    // sombra, borde y relleno
    for (const [w, col, dy] of [[grosor + 6, "rgba(0,0,0,.28)", 3], [grosor + 4, Util.tono(f.color, -0.45), 0], [grosor, f.color, 0]]) {
      ctx.strokeStyle = col;
      ctx.lineWidth = w;
      ctx.beginPath();
      ctx.moveTo(cola[0], cola[1] + dy);
      ctx.lineTo(fin[0], fin[1] + dy);
      ctx.stroke();
    }
    // cabeza
    const v = [dc, dr], perp = [-dr, dc];
    const h = s * 0.42, ancho = s * 0.36;
    const tip = [punta[0] + v[0] * h * 0.75, punta[1] + v[1] * h * 0.75];
    const b1 = [punta[0] - v[0] * h * 0.25 + perp[0] * ancho, punta[1] - v[1] * h * 0.25 + perp[1] * ancho];
    const b2 = [punta[0] - v[0] * h * 0.25 - perp[0] * ancho, punta[1] - v[1] * h * 0.25 - perp[1] * ancho];
    ctx.beginPath();
    ctx.moveTo(tip[0], tip[1]);
    ctx.lineTo(b1[0], b1[1]);
    ctx.lineTo(b2[0], b2[1]);
    ctx.closePath();
    ctx.fillStyle = f.color;
    ctx.strokeStyle = Util.tono(f.color, -0.45);
    ctx.lineWidth = 2.5;
    ctx.fill();
    ctx.stroke();
    // brillo
    ctx.strokeStyle = "rgba(255,255,255,.4)";
    ctx.lineWidth = grosor * 0.25;
    ctx.beginPath();
    ctx.moveTo(cola[0] - dr * 0 - (dr ? grosor * 0.18 : 0), cola[1] - (dc ? grosor * 0.18 : 0));
    ctx.lineTo(fin[0] - (dr ? grosor * 0.18 : 0), fin[1] - (dc ? grosor * 0.18 : 0));
    ctx.stroke();
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx;
    ctx.clearRect(0, 0, L.w, L.h);
    const m = medidas();
    // tablero
    Util.redondeado(ctx, m.x0 - 8, m.y0 - 8, m.s * N + 16, m.s * N + 16, 18);
    ctx.fillStyle = "rgba(10,23,54,.45)";
    ctx.fill();
    ctx.fillStyle = "rgba(169,195,242,.25)";
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      ctx.beginPath();
      ctx.arc(m.x0 + (c + 0.5) * m.s, m.y0 + (r + 0.5) * m.s, m.s * 0.07, 0, 7);
      ctx.fill();
    }
    // corazones
    const corazon = dibujar.img || (dibujar.img = Object.assign(new Image(), { src: "img/corazon.png", onload: () => dibujar() }));
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = i < vidas ? 1 : 0.22;
      if (corazon.complete) ctx.drawImage(corazon, L.w / 2 - 66 + i * 46, 4, 40, 40);
    }
    ctx.globalAlpha = 1;
    const ahora = performance.now();
    let sigue = false;
    flechas.forEach((f, i) => {
      if (f.fuera) return;
      let extra = 0;
      if (mov && mov.i === i) {
        const k = (ahora - mov.t0) / mov.dur;
        if (mov.sale) {
          extra = k * k * (N + 4);
          ctx.globalAlpha = Math.max(0, 1 - k * 0.6);
        } else {
          // avanza hasta chocar y vuelve
          const ida = k < 0.5 ? k / 0.5 : (1 - k) / 0.5;
          extra = Math.max(0, ida) * (mov.pasos + 0.25);
        }
        sigue = true;
        if (k >= 1) {
          if (mov.sale) f.fuera = true;
          mov = null;
          ocupado = false;
          revisar();
        }
      }
      if (!f.fuera) dibujarFlecha(ctx, f, m, extra);
      ctx.globalAlpha = 1;
    });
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
    const r = L.cv.getBoundingClientRect();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const m = medidas();
    const c = Math.floor((x - m.x0) / m.s), f = Math.floor((y - m.y0) / m.s);
    if (c < 0 || f < 0 || c >= N || f >= N) return;
    const o = ocupacion();
    const i = o[f][c];
    if (i < 0) return;
    const p = camino(i);
    ocupado = true;
    if (p === Infinity) {
      mov = { i, sale: true, t0: performance.now(), dur: 380 };
      A.sonido("pop");
    } else {
      mov = { i, sale: false, pasos: p, t0: performance.now(), dur: 360 };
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
    colores: ["#ff7fa8", "#e8457a", "#9c1f4c"],
    dibujo: `<svg viewBox="0 0 100 80"><g stroke-linecap="round" stroke-width="9">
      <path d="M20 62V30" stroke="#38c75a"/><path d="M40 22h30" stroke="#3d8bff"/><path d="M48 44v22" stroke="#ffc531"/><path d="M84 56H66" stroke="#a45bff"/></g>
      <path d="M20 14l-10 14h20z" fill="#38c75a"/><path d="M86 22L72 12v20z" fill="#3d8bff"/><path d="M48 76l-10-12h20z" fill="#ffc531"/><path d="M54 56l14-10v20z" fill="#a45bff"/></svg>`,
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.addEventListener("pointerdown", tocar);
      empezar(A.leer("nivel", 1));
    },
    reiniciar() { cancelAnimationFrame(raf); empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    dato: (api) => api.t("nivel") + " " + api.leer("nivel", 1),
    insignia: (api) => api.leer("nivel", 1),
  });
})();
