// ── DESLIZANTE 15 ──
// Ordená los números del 1 al último moviendo las fichas hacia el lugar vacío.
// Podés tocar cualquier ficha de la misma fila o columna del hueco y se corren todas juntas.

(() => {
  const TAM = [3, 3, 4, 4, 4, 5, 5, 6];
  const PALETAS = [["#ff8a3d", "#ffb36b"], ["#3d8bff", "#7ab0ff"], ["#a45bff", "#c79bff"], ["#3fae5a", "#7ad08a"], ["#ff3b4e", "#ff7a88"]];
  let A, L, nivel, n, fichas, hueco, movs, raf, anim, tIni, pal;

  function armar(k) {
    nivel = k; n = TAM[Math.min(k - 1, TAM.length - 1)]; pal = PALETAS[(k - 1) % PALETAS.length];
    fichas = []; for (let i = 0; i < n * n - 1; i++) fichas.push(i + 1); fichas.push(0);
    hueco = n * n - 1;
    // mezclar con movimientos válidos (así siempre tiene solución)
    let ult = -1; const rnd = Util.semilla(k * 991 + 7);
    for (let m = 0; m < n * n * 25; m++) {
      const vec = vecinos(hueco).filter((v) => v !== ult); const v = vec[Math.floor(rnd() * vec.length)];
      ult = hueco; fichas[hueco] = fichas[v]; fichas[v] = 0; hueco = v;
    }
    if (resuelto()) return armar(k);
    movs = 0; anim = {}; tIni = performance.now(); sub(); pintar();
  }
  function vecinos(i) { const r = Math.floor(i / n), c = i % n, v = []; if (r > 0) v.push(i - n); if (r < n - 1) v.push(i + n); if (c > 0) v.push(i - 1); if (c < n - 1) v.push(i + 1); return v; }
  function resuelto() { for (let i = 0; i < n * n - 1; i++) if (fichas[i] !== i + 1) return false; return true; }
  function sub() { A.sub(A.t("nivel") + " " + nivel + " (" + n + "×" + n + ")  ·  " + ({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma] + ": " + movs); }
  function geo() { const W = L.w, H = L.h, lado = Math.min(W - 24, H - 24), c = lado / n; return { c, x0: (W - lado) / 2, y0: (H - lado) / 2, lado }; }

  function pintar() {
    cancelAnimationFrame(raf);
    const f = () => { if (!L) return; const sigue = dibujar(); if (sigue) raf = requestAnimationFrame(f); };
    raf = requestAnimationFrame(f);
  }
  function dibujar() {
    const { ctx } = L, { c, x0, y0, lado } = geo(), ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, x0 - 8, y0 - 8, lado + 16, lado + 16, 18); ctx.fill();
    let sigue = false;
    for (let i = 0; i < n * n; i++) {
      const v = fichas[i]; if (!v) continue;
      let r = Math.floor(i / n), col = i % n;
      const a = anim[v];
      if (a) { const q = Math.min(1, (ahora - a.t) / 110); if (q < 1) { sigue = true; r = a.r + (r - a.r) * q; col = a.c + (col - a.c) * q; } else delete anim[v]; }
      const x = x0 + col * c + 3, y = y0 + r * c + 3, w = c - 6, bien = v === i + 1;
      ctx.fillStyle = "rgba(0,0,0,.3)"; Util.redondeado(ctx, x, y + 4, w, w, c * 0.14); ctx.fill();
      const g = ctx.createLinearGradient(0, y, 0, y + w); g.addColorStop(0, bien ? "#ffe07a" : pal[1]); g.addColorStop(1, bien ? "#ffb92e" : pal[0]);
      ctx.fillStyle = g; Util.redondeado(ctx, x, y, w, w, c * 0.14); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.3)"; Util.redondeado(ctx, x + 4, y + 4, w - 8, w * 0.3, c * 0.1); ctx.fill();
      ctx.fillStyle = bien ? "#7a4a00" : "#fff"; ctx.font = `800 ${c * 0.42}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(v, x + w / 2, y + w / 2 + 2);
    }
    return sigue;
  }
  function toque(e) {
    if (!fichas || resuelto()) return;
    const rc = L.cv.getBoundingClientRect(), { c, x0, y0 } = geo();
    const col = Math.floor((e.clientX - rc.left - x0) / c), r = Math.floor((e.clientY - rc.top - y0) / c);
    if (col < 0 || col >= n || r < 0 || r >= n) return;
    const hr = Math.floor(hueco / n), hc = hueco % n;
    if (r !== hr && col !== hc) return;
    if (r === hr && col === hc) return;
    // correr toda la fila o columna hacia el hueco
    const paso = r === hr ? (col < hc ? -1 : 1) : col < hc || r < hr ? -n : n, destino = r * n + col, ahora = performance.now();
    while (hueco !== destino) {
      const v = hueco + paso, val = fichas[v];
      anim[val] = { r: Math.floor(v / n), c: v % n, t: ahora };
      fichas[hueco] = val; fichas[v] = 0; hueco = v; movs++;
    }
    A.sonido("madera"); sub(); pintar();
    if (resuelto()) {
      const seg = Math.round((performance.now() - tIni) / 1000), opt = n * n * (n - 1);
      A.guardar("nivel", nivel + 1);
      setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), texto: ({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma] + ": " + movs + "  ·  ⏱ " + seg + "s", estrellas: movs <= opt ? 3 : movs <= opt * 2 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 400);
    }
  }

  App.registrar({
    id: "deslizante",
    nombre: { es: "Deslizante 15", en: "Slide 15", pt: "Deslizante 15" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => fichas && dibujar());
      L.cv.addEventListener("pointerdown", toque);
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
