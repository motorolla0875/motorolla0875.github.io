// ── APAGÁ LAS LUCES ──
// Cada vez que tocás una luz, cambia ella y las 4 de al lado (arriba, abajo, izquierda y derecha).
// Dejá todas apagadas en la menor cantidad de toques.

(() => {
  let A, L, nivel, n, luz, toques, minimo, raf, anim;

  function armar(k) {
    nivel = k; n = k < 4 ? 3 : k < 10 ? 4 : 5;
    const rnd = Util.semilla(k * 4241 + 19);
    luz = Array(n * n).fill(0); anim = Array(n * n).fill(0);
    const usadas = new Set(); minimo = Math.min(n * n - 1, 2 + Math.floor(k / 2));
    while (usadas.size < minimo) usadas.add(Math.floor(rnd() * n * n));
    for (const i of usadas) cambiar(i, true);
    if (luz.every((v) => !v)) cambiar(0, true);
    toques = 0; sub(); pintar();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + ({ es: "Toques", en: "Taps", pt: "Toques" })[A.idioma] + ": " + toques + "  ·  🎯 " + minimo); }
  function cambiar(i, sin) {
    const x = i % n, y = Math.floor(i / n);
    for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx < 0 || ny < 0 || nx >= n || ny >= n) continue; const j = ny * n + nx; luz[j] ^= 1; if (!sin) anim[j] = 1; }
  }
  function geo() { const lado = Math.min(L.w - 30, L.h - 30), s = lado / n; return { s, x0: (L.w - lado) / 2, y0: (L.h - lado) / 2 }; }
  function pintar() { cancelAnimationFrame(raf); const f = () => { if (!L) return; const sigue = dibujar(); if (sigue) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  function dibujar() {
    const { ctx } = L, { s, x0, y0 } = geo(); let sigue = false;
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#14162e"; Util.redondeado(ctx, x0 - 10, y0 - 10, s * n + 20, s * n + 20, 20); ctx.fill();
    for (let i = 0; i < n * n; i++) {
      const x = x0 + (i % n) * s + s / 2, y = y0 + Math.floor(i / n) * s + s / 2, r = s * 0.38 * (1 + anim[i] * 0.12);
      if (anim[i] > 0.01) { anim[i] *= 0.82; sigue = true; } else anim[i] = 0;
      if (luz[i]) {
        ctx.save(); ctx.shadowColor = "#ffd23d"; ctx.shadowBlur = s * 0.35;
        const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r); g.addColorStop(0, "#fffbe0"); g.addColorStop(0.5, "#ffe36a"); g.addColorStop(1, "#ffb92e");
        ctx.fillStyle = g; Util.redondeado(ctx, x - r, y - r, r * 2, r * 2, r * 0.35); ctx.fill(); ctx.restore();
      } else { ctx.fillStyle = "#2a2d50"; Util.redondeado(ctx, x - r, y - r, r * 2, r * 2, r * 0.35); ctx.fill(); ctx.strokeStyle = "#3a3e6a"; ctx.lineWidth = 2; ctx.stroke(); }
    }
    return sigue;
  }
  function toque(e) {
    if (luz.every((v) => !v)) return;
    const rc = L.cv.getBoundingClientRect(), { s, x0, y0 } = geo(), x = Math.floor((e.clientX - rc.left - x0) / s), y = Math.floor((e.clientY - rc.top - y0) / s);
    if (x < 0 || y < 0 || x >= n || y >= n) return;
    cambiar(y * n + x); toques++; sub(); A.sonido("toque"); pintar();
    if (luz.every((v) => !v)) { A.guardar("nivel", nivel + 1); setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), texto: ({ es: "Toques", en: "Taps", pt: "Toques" })[A.idioma] + ": " + toques, estrellas: toques <= minimo ? 3 : toques <= minimo * 2 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 500); }
  }

  App.registrar({
    id: "luces",
    nombre: { es: "Apagá las luces", en: "Lights Off", pt: "Apague as luzes" },
    iniciar(api) { A = api; L = A.lienzo(() => luz && dibujar()); L.cv.addEventListener("pointerdown", toque); armar(A.leer("nivel", 1)); },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
