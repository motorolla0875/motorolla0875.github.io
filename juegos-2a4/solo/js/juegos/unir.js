// ── UNIR PUNTOS (tipo Flow) ──
// Uní cada par de puntos del mismo color con un camino. Los caminos no se pueden cruzar
// y hay que llenar todo el tablero. Si pasás por arriba de otro camino, lo cortás.
// Los niveles se arman llenando el tablero con caminos al azar (siempre tienen solución).

(() => {
  const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const PAL = ["#ff3b4f", "#3d8bff", "#38c75a", "#ffd02b", "#ff8a1f", "#29d4d0", "#b45bff", "#ff6fc1", "#8b5a2b", "#ffffff", "#9be15d", "#1f3fbf"];
  let A, L, N, puntos, caminos, nivel, dibujando, terminado, raf;

  function partir(n, k) {
    const rnd = Util.semilla(n * 577 + k * 9173 + 3);
    const dentro = (r, c) => r >= 0 && c >= 0 && r < N && c < N;
    const libre = Array.from({ length: N }, () => Array(N).fill(true));
    const vec = (r, c) => DIRS.map(([a, b]) => [r + a, c + b]).filter(([x, y]) => dentro(x, y) && libre[x][y]);
    const lista = [];
    const celdas = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) celdas.push([r, c]);
    Util.mezclar(celdas, rnd);
    // empezar por las celdas con menos salidas (esquinas y bordes) ayuda a no dejar huecos
    celdas.sort((a, b) => vec(a[0], a[1]).length - vec(b[0], b[1]).length);
    const maxL = Math.max(5, Math.ceil((N * N) / Math.min(PAL.length, N + 1)) + 3);
    for (const [r0, c0] of celdas) {
      if (!libre[r0][c0]) continue;
      const p = [[r0, c0]];
      libre[r0][c0] = false;
      const meta = 3 + Math.floor(rnd() * (maxL - 2));
      for (let lado = 0; lado < 2; lado++) {
        while (p.length < meta) {
          const [r, c] = lado === 0 ? p[p.length - 1] : p[0];
          const vs = vec(r, c);
          if (!vs.length) break;
          vs.sort((u, v) => vec(u[0], u[1]).length - vec(v[0], v[1]).length + (rnd() - 0.5) * 1.5);
          const e = vs[0];
          libre[e[0]][e[1]] = false;
          if (lado === 0) p.push(e); else p.unshift(e);
        }
      }
      lista.push(p);
    }
    // los caminos cortos se pegan a la punta de un vecino
    for (let vuelta = 0; vuelta < 4; vuelta++) {
      for (let i = lista.length - 1; i >= 0; i--) {
        const p = lista[i];
        if (p.length >= 3) continue;
        let pegado = false;
        for (let j = 0; j < lista.length && !pegado; j++) {
          if (j === i) continue;
          const q = lista[j];
          for (const extremoP of [0, p.length - 1]) {
            for (const extremoQ of [0, q.length - 1]) {
              const [a, b] = p[extremoP], [c, d] = q[extremoQ];
              if (Math.abs(a - c) + Math.abs(b - d) !== 1) continue;
              const pp = extremoP === 0 ? p.slice().reverse() : p.slice();
              // q termina en extremoQ: se agrega p ahí
              if (extremoQ === q.length - 1) lista[j] = q.concat(pp.reverse());
              else lista[j] = pp.concat(q);
              pegado = true;
              break;
            }
            if (pegado) break;
          }
        }
        if (pegado) lista.splice(i, 1);
      }
    }
    return lista;
  }

  function armar(n) {
    N = Math.min(5 + Math.floor((n - 1) / 4), 9);
    let mejor = null;
    for (let k = 0; k < 80; k++) {
      const l = partir(n, k);
      if (l.some((p) => p.length < 3) || l.length > PAL.length) continue;
      // que ninguna pareja esté pegada (sería muy fácil)
      if (l.some((p) => Math.abs(p[0][0] - p[p.length - 1][0]) + Math.abs(p[0][1] - p[p.length - 1][1]) <= 1)) continue;
      if (!mejor || Math.abs(l.length - (N + 1)) < Math.abs(mejor.length - (N + 1))) mejor = l;
      if (l.length >= N - 1 && l.length <= N + 2) break;
    }
    return mejor.map((p, i) => ({ a: p[0], b: p[p.length - 1], color: PAL[i] }));
  }

  function medidas() {
    const s = Math.min((L.w - 24) / N, (L.h - 60) / N);
    return { s, x0: (L.w - s * N) / 2, y0: (L.h - s * N) / 2 + 14 };
  }

  const igual = (p, q) => p[0] === q[0] && p[1] === q[1];
  function puntoEn(r, c) { return puntos.findIndex((p) => igual(p.a, [r, c]) || igual(p.b, [r, c])); }
  function caminoEn(r, c) {
    for (let i = 0; i < caminos.length; i++) {
      const k = caminos[i].findIndex((q) => igual(q, [r, c]));
      if (k >= 0) return [i, k];
    }
    return [-1, -1];
  }
  const completo = (i) => {
    const c = caminos[i];
    if (c.length < 2) return false;
    const p = puntos[i];
    return (igual(c[0], p.a) && igual(c[c.length - 1], p.b)) || (igual(c[0], p.b) && igual(c[c.length - 1], p.a));
  };

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx, m = medidas();
    ctx.clearRect(0, 0, L.w, L.h);
    Util.redondeado(ctx, m.x0 - 8, m.y0 - 8, m.s * N + 16, m.s * N + 16, 16);
    ctx.fillStyle = "#14082e";
    ctx.fill();
    // celdas pintadas
    caminos.forEach((c, i) => {
      ctx.fillStyle = puntos[i].color;
      ctx.globalAlpha = 0.22;
      c.forEach(([r, k]) => ctx.fillRect(m.x0 + k * m.s + 1, m.y0 + r * m.s + 1, m.s - 2, m.s - 2));
    });
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "rgba(180,150,255,.25)";
    ctx.lineWidth = 1.5;
    for (let i = 0; i <= N; i++) {
      ctx.beginPath(); ctx.moveTo(m.x0 + i * m.s, m.y0); ctx.lineTo(m.x0 + i * m.s, m.y0 + N * m.s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(m.x0, m.y0 + i * m.s); ctx.lineTo(m.x0 + N * m.s, m.y0 + i * m.s); ctx.stroke();
    }
    const cen = ([r, c]) => [m.x0 + (c + 0.5) * m.s, m.y0 + (r + 0.5) * m.s];
    // caminos
    caminos.forEach((c, i) => {
      if (c.length < 2) return;
      ctx.strokeStyle = puntos[i].color;
      ctx.lineWidth = m.s * 0.34;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      c.forEach((q, k) => { const [x, y] = cen(q); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      ctx.stroke();
    });
    // puntos
    puntos.forEach((p, i) => {
      for (const q of [p.a, p.b]) {
        const [x, y] = cen(q);
        ctx.beginPath();
        ctx.arc(x, y, m.s * 0.36, 0, 7);
        ctx.fillStyle = p.color;
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = Util.tono(p.color === "#ffffff" ? "#cccccc" : p.color, -0.4);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x - m.s * 0.1, y - m.s * 0.12, m.s * 0.1, 0, 7);
        ctx.fillStyle = "rgba(255,255,255,.55)";
        ctx.fill();
        if (completo(i)) {
          ctx.beginPath(); ctx.arc(x, y, m.s * 0.44, 0, 7);
          ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 2; ctx.stroke();
        }
      }
    });
    const llenas = caminos.reduce((a, c) => a + c.length, 0);
    const unidos = puntos.filter((_, i) => completo(i)).length;
    A.sub(A.t("nivel") + " " + nivel + "  ·  " + unidos + "/" + puntos.length + "  ·  " + Math.round((llenas / (N * N)) * 100) + "%");
  }

  function celda(e) {
    const r = L.cv.getBoundingClientRect(), m = medidas();
    const x = e.clientX - r.left, y = e.clientY - r.top;
    const c = Math.floor((x - m.x0) / m.s), f = Math.floor((y - m.y0) / m.s);
    return f >= 0 && c >= 0 && f < N && c < N ? [f, c] : null;
  }

  function abajo(e) {
    if (terminado) return;
    const q = celda(e);
    if (!q) return;
    const pi = puntoEn(q[0], q[1]);
    if (pi >= 0) {
      caminos[pi] = [q];
      dibujando = pi;
    } else {
      const [ci, k] = caminoEn(q[0], q[1]);
      if (ci < 0) return;
      caminos[ci] = caminos[ci].slice(0, k + 1);
      dibujando = ci;
    }
    L.cv.setPointerCapture(e.pointerId);
    A.sonido("toque");
    dibujar();
  }

  function mueve(e) {
    if (dibujando === null || dibujando === undefined || terminado) return;
    const q = celda(e);
    if (!q) return;
    const c = caminos[dibujando];
    const ult = c[c.length - 1];
    if (igual(q, ult)) return;
    if (Math.abs(q[0] - ult[0]) + Math.abs(q[1] - ult[1]) !== 1) return;
    // volver para atrás por el mismo camino
    const k = c.findIndex((p) => igual(p, q));
    if (k >= 0) { caminos[dibujando] = c.slice(0, k + 1); dibujar(); return; }
    if (completo(dibujando)) return;
    const pi = puntoEn(q[0], q[1]);
    if (pi >= 0 && pi !== dibujando) return;
    // si pasa por otro camino, lo corta
    const [ci, ck] = caminoEn(q[0], q[1]);
    if (ci >= 0 && ci !== dibujando) caminos[ci] = caminos[ci].slice(0, ck);
    c.push(q);
    if (completo(dibujando)) A.sonido("ok");
    dibujar();
  }

  function arriba() {
    if (dibujando === null) return;
    dibujando = null;
    const todos = puntos.every((_, i) => completo(i));
    const llenas = caminos.reduce((a, c) => a + c.length, 0);
    if (todos && llenas === N * N) {
      terminado = true;
      A.sonido("gana");
      A.guardar("nivel", nivel + 1);
      setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: A.t("nivel") + " " + nivel, estrellas: 3,
        botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] }), 250);
    } else if (todos) {
      A.aviso(({ es: "¡Llená todo el tablero!", en: "Fill the whole board!", pt: "Preencha todo o tabuleiro!" })[A.idioma]);
    }
  }

  function empezar(n) {
    nivel = n;
    puntos = armar(n);
    caminos = puntos.map(() => []);
    dibujando = null;
    terminado = false;
    dibujar();
  }

  App.registrar({
    id: "unir",
    nombre: { es: "Unir puntos", en: "Connect Dots", pt: "Ligar pontos" },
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
