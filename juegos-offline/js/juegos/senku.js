// ── SENKU ──
// Saltá una bolita por encima de otra (en línea recta) hasta un hueco vacío: la que saltaste se va.
// Ganás si queda una sola bolita.

(() => {
  const TAB = ["  ###  ", "  ###  ", "#######", "#######", "#######", "  ###  ", "  ###  "];
  const N = 7, D = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  let A, L, nivel, bolas, sel, hist, raf;
  const valido = (x, y) => x >= 0 && y >= 0 && x < N && y < N && TAB[y][x] === "#";

  // se arma al revés: desde una sola bolita se "deshacen" saltos, así siempre tiene solución
  function armar(k) {
    nivel = k; const rnd = Util.semilla(k * 811 + 23), objetivo = Math.min(31, 3 + k * 2);
    let mejor = null;
    for (let t = 0; t < 40; t++) {
      bolas = new Set([3 * N + 3]);
      for (let paso = 0; paso < 400 && bolas.size < objetivo; paso++) {
        const lista = [...bolas], b = lista[Math.floor(rnd() * lista.length)], x = b % N, y = Math.floor(b / N), [dx, dy] = D[Math.floor(rnd() * 4)];
        const mx = x + dx, my = y + dy, fx = x + 2 * dx, fy = y + 2 * dy;
        if (!valido(fx, fy) || bolas.has(my * N + mx) || bolas.has(fy * N + fx)) continue;
        bolas.delete(b); bolas.add(my * N + mx); bolas.add(fy * N + fx);
      }
      if (!mejor || bolas.size > mejor.size) mejor = new Set(bolas);
      if (bolas.size >= objetivo) break;
    }
    bolas = mejor; sel = null; hist = []; sub(); botones(); dibujar();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  ● " + bolas.size); }
  function botones() { A.acciones([{ texto: "↶ " + ({ es: "Deshacer", en: "Undo", pt: "Desfazer" })[A.idioma], clase: "azul", accion: () => { const h = hist.pop(); if (h) { bolas = h; sel = null; sub(); dibujar(); A.sonido("toque"); } } }]); }
  function hayMov() { for (const b of bolas) { const x = b % N, y = Math.floor(b / N); for (const [dx, dy] of D) if (bolas.has((y + dy) * N + x + dx) && valido(x + 2 * dx, y + 2 * dy) && !bolas.has((y + 2 * dy) * N + x + 2 * dx)) return true; } return false; }
  function geo() { const s = Math.min(L.w - 20, L.h - 20) / N; return { s, x0: (L.w - s * N) / 2, y0: (L.h - s * N) / 2 }; }
  function dibujar() {
    if (!L || !bolas) return;
    const { ctx } = L, { s, x0, y0 } = geo();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#8a5a2a"; ctx.beginPath(); ctx.arc(L.w / 2, L.h / 2, s * 3.75, 0, 7); ctx.fill();
    ctx.fillStyle = "#a8743a"; ctx.beginPath(); ctx.arc(L.w / 2, L.h / 2, s * 3.55, 0, 7); ctx.fill();
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      if (!valido(x, y)) continue;
      const cx = x0 + (x + 0.5) * s, cy = y0 + (y + 0.5) * s, i = y * N + x;
      ctx.fillStyle = "#5a3a1a"; ctx.beginPath(); ctx.arc(cx, cy, s * 0.2, 0, 7); ctx.fill();
      if (sel !== null && destinos(sel).includes(i)) { ctx.strokeStyle = "#3fd16a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(cx, cy, s * 0.3, 0, 7); ctx.stroke(); }
      if (bolas.has(i)) Util.bola(ctx, cx, cy - (sel === i ? 6 : 0), s * 0.36, sel === i ? "#ffd23d" : "#3d8bff");
    }
  }
  function destinos(b) { const x = b % N, y = Math.floor(b / N), r = []; for (const [dx, dy] of D) if (bolas.has((y + dy) * N + x + dx) && valido(x + 2 * dx, y + 2 * dy) && !bolas.has((y + 2 * dy) * N + x + 2 * dx)) r.push((y + 2 * dy) * N + x + 2 * dx); return r; }
  function toque(e) {
    const rc = L.cv.getBoundingClientRect(), { s, x0, y0 } = geo(), x = Math.floor((e.clientX - rc.left - x0) / s), y = Math.floor((e.clientY - rc.top - y0) / s);
    if (!valido(x, y)) return; const i = y * N + x;
    if (bolas.has(i)) { sel = sel === i ? null : i; A.sonido("toque"); dibujar(); return; }
    if (sel !== null && destinos(sel).includes(i)) {
      hist.push(new Set(bolas));
      const sx = sel % N, sy = Math.floor(sel / N); bolas.delete(sel); bolas.delete(((sy + y) / 2) * N + (sx + x) / 2); bolas.add(i); sel = null;
      A.sonido("ficha"); sub(); dibujar();
      if (bolas.size === 1) { A.guardar("nivel", nivel + 1); setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 400); }
      else if (!hayMov()) setTimeout(() => { A.sonido("pierde"); A.ventana({ titulo: A.t("perdiste"), texto: "● " + bolas.size, botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }); }, 500);
    }
  }

  App.registrar({
    id: "senku",
    nombre: { es: "Senku", en: "Peg Jump", pt: "Resta um" },
    iniciar(api) { A = api; L = A.lienzo(() => dibujar()); L.cv.addEventListener("pointerdown", toque); armar(A.leer("nivel", 1)); },
    reiniciar() { armar(nivel); },
    salir() { L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
