// ── TORRE DE HANOI ──
// Pasá todos los discos al palo de la derecha. Tocá un palo para agarrar el disco de arriba y otro palo para soltarlo.
// Nunca podés poner un disco grande encima de uno más chico.

(() => {
  const COL = ["#ff3b4e", "#ff8a3d", "#ffd23d", "#3fd16a", "#3dd6ff", "#3d8bff", "#a45bff", "#ff7ad8"];
  let A, L, nivel, n, palos, mano, movs, raf;

  function armar(k) {
    nivel = k; n = Math.min(8, 2 + k); palos = [[], [], []]; for (let d = n; d >= 1; d--) palos[0].push(d);
    mano = null; movs = 0; sub(); dibujar();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel + " (" + n + ")  ·  " + ({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma] + ": " + movs + "  ·  🎯 " + (2 ** n - 1)); }
  function geo() { const W = L.w, H = L.h, base = H * 0.78, alto = Math.min(H * 0.62, n * 34 + 60), dh = Math.min(30, (alto - 30) / n), ancho = W / 3; return { W, H, base, alto, dh, ancho }; }
  function dibujar() {
    if (!L || !palos) return;
    const { ctx } = L, { W, base, alto, dh, ancho } = geo();
    ctx.clearRect(0, 0, W, L.h);
    ctx.fillStyle = "#7a4a2a"; Util.redondeado(ctx, 10, base, W - 20, 16, 8); ctx.fill();
    palos.forEach((p, i) => {
      const cx = ancho * (i + 0.5);
      ctx.fillStyle = mano && mano.de === i ? "#c89a6a" : "#a8743a"; Util.redondeado(ctx, cx - 6, base - alto, 12, alto, 6); ctx.fill();
      if (i === 2) { ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.font = "800 22px sans-serif"; ctx.textAlign = "center"; ctx.fillText("🏁", cx, base + 46); }
      p.forEach((d, j) => disco(ctx, cx, base - (j + 1) * dh, d, dh, ancho));
    });
    if (mano) disco(ctx, ancho * (mano.de + 0.5), base - alto - dh * 1.3, mano.d, dh, ancho);
  }
  function disco(ctx, cx, y, d, dh, ancho) { const w = (ancho - 16) * (0.3 + (0.7 * d) / n); ctx.fillStyle = COL[(d - 1) % COL.length]; Util.redondeado(ctx, cx - w / 2, y, w, dh - 3, (dh - 3) / 2); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.3)"; Util.redondeado(ctx, cx - w / 2 + 6, y + 3, w - 12, (dh - 3) * 0.3, 4); ctx.fill(); }
  function toque(e) {
    const rc = L.cv.getBoundingClientRect(), i = Math.max(0, Math.min(2, Math.floor((e.clientX - rc.left) / (L.w / 3))));
    if (!mano) { if (!palos[i].length) return; mano = { de: i, d: palos[i].pop() }; A.sonido("madera"); }
    else {
      const top = palos[i][palos[i].length - 1];
      if (top && top < mano.d) { A.sonido("error"); A.aviso(({ es: "No va arriba de uno más chico", en: "Can't go on a smaller disk", pt: "Não pode ficar sobre um menor" })[A.idioma]); return; }
      palos[i].push(mano.d); if (i !== mano.de) { movs++; sub(); } mano = null; A.sonido("madera");
      if (palos[2].length === n) { A.guardar("nivel", nivel + 1); const opt = 2 ** n - 1; setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), texto: ({ es: "Movimientos", en: "Moves", pt: "Movimentos" })[A.idioma] + ": " + movs + " (🎯 " + opt + ")", estrellas: movs <= opt ? 3 : movs <= opt * 1.5 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 400); }
    }
    dibujar();
  }

  App.registrar({
    id: "hanoi",
    nombre: { es: "Torre de Hanoi", en: "Tower of Hanoi", pt: "Torre de Hanói" },
    iniciar(api) { A = api; L = A.lienzo(() => dibujar()); L.cv.addEventListener("pointerdown", toque); armar(A.leer("nivel", 1)); },
    reiniciar() { armar(nivel); },
    salir() { L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
