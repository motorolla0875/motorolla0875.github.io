// ── ORDENÁ LAS LETRAS ──
// Las letras de una palabra están mezcladas: tocalas en orden para armarla. Cualquier palabra válida con todas las letras vale.
// Cada nivel tiene 5 palabras; cada vez son más largas.

(() => {
  let A, L, nivel, lista, idx, letras, usadas, dicc, pistas, errores, anim;

  function armar(n) {
    nivel = n; const ws = (PALABRAS[A.idioma] || PALABRAS.es).split(" ");
    dicc = new Set(ws);
    const largo = Math.min(8, 4 + Math.floor((n - 1) / 3)), rnd = Util.semilla(n * 7919 + A.idioma.charCodeAt(0));
    const cand = ws.slice(0, 3000 + n * 150).filter((w) => w.length === largo);
    lista = []; while (lista.length < 5 && cand.length) lista.push(cand.splice(Math.floor(rnd() * cand.length), 1)[0]);
    idx = 0; errores = 0; nueva(); A.acciones([{ texto: "🔀", clase: "azul", accion: () => { letras = Util.mezclar(letras); usadas = []; A.sonido("toque"); dibujar(); } }, { texto: "💡 " + ({ es: "Pista", en: "Hint", pt: "Dica" })[A.idioma], clase: "naranja", accion: pista }]);
  }
  function nueva() {
    const w = lista[idx]; let m; do { m = Util.mezclar([...w]); } while (m.join("") === w && new Set(w).size > 1);
    letras = m.map((ch, i) => ({ ch, i })); usadas = []; pistas = 0;
    A.sub(A.t("nivel") + " " + nivel + "  ·  " + (idx + 1) + " / " + lista.length); dibujar();
  }
  function pista() {
    const w = lista[idx]; if (pistas >= w.length - 1) return;
    pistas++; usadas = [];
    for (let k = 0; k < pistas; k++) { const l = letras.find((x) => x.ch === w[k] && !usadas.includes(x)); usadas.push(l); }
    A.sonido("estrella"); dibujar();
  }
  function geo() { const W = L.w, H = L.h, n = letras.length, s = Math.min(64, (W - 30) / n - 6); return { W, H, n, s }; }
  function dibujar() {
    if (!L || !letras) return;
    const { ctx } = L, { W, H, n, s } = geo();
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    // huecos de la respuesta
    const yR = H * 0.32, xR = (W - n * (s + 6)) / 2;
    for (let k = 0; k < n; k++) {
      const x = xR + k * (s + 6), l = usadas[k], fij = k < pistas;
      ctx.fillStyle = l ? (fij ? "#ffd23d" : "#ffb92e") : "rgba(255,255,255,.25)"; Util.redondeado(ctx, x, yR, s, s, s * 0.2); ctx.fill();
      if (l) { ctx.fillStyle = "#fff"; ctx.font = `800 ${s * 0.55}px Fredoka, sans-serif`; ctx.fillText(l.ch, x + s / 2, yR + s / 2 + 2); }
    }
    if (anim && performance.now() - anim.t < 800) { ctx.font = "800 26px Fredoka, sans-serif"; ctx.fillStyle = anim.col; ctx.fillText(anim.s, W / 2, yR - 40); }
    // fichas mezcladas
    const yL = H * 0.6;
    letras.forEach((l, k) => {
      const x = xR + k * (s + 6), usada = usadas.includes(l);
      if (usada) { ctx.fillStyle = "rgba(255,255,255,.1)"; Util.redondeado(ctx, x, yL, s, s, s * 0.2); ctx.fill(); return; }
      ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, x, yL + 5, s, s, s * 0.2); ctx.fill();
      ctx.fillStyle = "#fff4dc"; Util.redondeado(ctx, x, yL, s, s, s * 0.2); ctx.fill();
      ctx.fillStyle = "#4a2a8a"; ctx.font = `800 ${s * 0.55}px Fredoka, sans-serif`; ctx.fillText(l.ch, x + s / 2, yL + s / 2 + 2);
    });
  }
  function toque(e) {
    const r = L.cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, { W, H, n, s } = geo(), xR = (W - n * (s + 6)) / 2;
    const k = Math.floor((px - xR) / (s + 6)); if (k < 0 || k >= n) return;
    if (Math.abs(py - (H * 0.6 + s / 2)) < s * 0.7) { const l = letras[k]; if (usadas.includes(l)) return; usadas.push(l); A.sonido("toque"); }
    else if (Math.abs(py - (H * 0.32 + s / 2)) < s * 0.7) { if (k < pistas || k >= usadas.length) return; usadas.splice(k); A.sonido("madera"); }
    else return;
    if (usadas.length === n) {
      const w = usadas.map((l) => l.ch).join("");
      if (w === lista[idx] || dicc.has(w)) {
        anim = { s: "✓", col: "#3fd16a", t: performance.now() }; A.sonido("estrella");
        setTimeout(() => { idx++; if (idx >= lista.length) { A.guardar("nivel", nivel + 1); A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), estrellas: errores === 0 ? 3 : errores < 3 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); } else nueva(); }, 600);
      } else { errores++; anim = { s: "✗", col: "#ff3b4e", t: performance.now() }; A.sonido("error"); setTimeout(() => { usadas = usadas.slice(0, pistas); dibujar(); }, 500); }
    }
    dibujar();
  }

  App.registrar({
    id: "anagrama",
    nombre: { es: "Ordená las letras", en: "Word Scramble", pt: "Ordene as letras" },
    iniciar(api) { A = api; L = A.lienzo(() => dibujar()); L.cv.addEventListener("pointerdown", toque); armar(A.leer("nivel", 1)); },
    reiniciar() { armar(nivel); },
    salir() { L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
