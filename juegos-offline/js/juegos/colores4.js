// ── 4 COLORES ──
// Tirá una carta del mismo color o del mismo número/símbolo que la de la mesa. Si no tenés, robá del mazo.
// ⊘ salta al siguiente, ⇄ cambia el sentido, +2 hace robar 2, y las comodines cambian el color. Ganás si te quedás sin cartas.

(() => {
  const COL = ["#e8283a", "#f7c021", "#2fae4a", "#2a6ae0"];
  let A, L, mazo, pila, manos, turno, sentido, color, estado, aviso, robo;

  function nuevoMazo() {
    const m = [];
    for (let c = 0; c < 4; c++) { m.push({ c, v: "0" }); for (const v of ["1", "2", "3", "4", "5", "6", "7", "8", "9", "⊘", "⇄", "+2"]) m.push({ c, v }, { c, v }); }
    for (let k = 0; k < 4; k++) m.push({ c: -1, v: "★" }, { c: -1, v: "+4" });
    return Util.mezclar(m);
  }
  function robar(j, n) { for (let k = 0; k < n; k++) { if (!mazo.length) { const top = pila.pop(); mazo = Util.mezclar(pila.map((x) => (x.c === -1 || x.w ? { c: -1, v: x.v } : x))); pila = [top]; } if (mazo.length) manos[j].push(mazo.pop()); } }
  function empezar() {
    mazo = nuevoMazo(); manos = [[], [], [], []]; for (let j = 0; j < 4; j++) robar(j, 7);
    let p; do { p = mazo.pop(); if (p.c === -1 || isNaN(+p.v)) mazo.unshift(p); } while (p.c === -1 || isNaN(+p.v));
    pila = [p]; color = p.c; turno = 0; sentido = 1; estado = "juega"; aviso = null; robo = false; orden(); sub(); dibujar();
  }
  function orden() { manos[0].sort((a, b) => a.c - b.c || String(a.v).localeCompare(String(b.v))); }
  function sub() { A.sub((turno === 0 ? ({ es: "Tu turno", en: "Your turn", pt: "Sua vez" })[A.idioma] : "🤖 " + turno) + "  ·  " + manos.map((m, j) => (j ? "🤖" : "🙂") + m.length).join(" ")); }
  const top = () => pila[pila.length - 1];
  const puede = (c) => c.c === -1 || c.c === color || c.v === top().v;
  function sig(n = 1) { return (((turno + sentido * n) % 4) + 4) % 4; }
  function jugar(j, idx, elegido) {
    const c = manos[j].splice(idx, 1)[0]; pila.push(c); A.sonido("carta");
    if (c.c === -1) { color = elegido; c.w = true; } else color = c.c;
    if (!manos[j].length) return fin(j);
    if (manos[j].length === 1) mostrar(j ? "🤖 " + j + ": ¡1!" : "¡1!");
    let salto = 1;
    if (c.v === "⊘") salto = 2;
    if (c.v === "⇄") sentido *= -1;
    if (c.v === "+2") { robar(sig(), 2); salto = 2; mostrar("+2"); }
    if (c.v === "+4") { robar(sig(), 4); salto = 2; mostrar("+4"); }
    turno = sig(salto); robo = false; orden(); sub(); dibujar();
    if (turno !== 0) setTimeout(cpu, 900);
  }
  function mostrar(s) { aviso = { s, t: performance.now() }; const f = () => { dibujar(); if (aviso && performance.now() - aviso.t < 1000) requestAnimationFrame(f); }; requestAnimationFrame(f); }
  function cpu() {
    if (!L || estado !== "juega" || turno === 0) return;
    const m = manos[turno], ops = m.map((c, i) => ({ c, i })).filter((o) => puede(o.c));
    if (!ops.length) { robar(turno, 1); A.sonido("carta"); const nueva = m[m.length - 1]; if (puede(nueva)) return setTimeout(() => cpuJuega(m.length - 1), 500); turno = sig(); sub(); dibujar(); if (turno !== 0) setTimeout(cpu, 800); return; }
    // primero cartas comunes, deja las comodines para después
    ops.sort((a, b) => (a.c.c === -1) - (b.c.c === -1) || (isNaN(+b.c.v) ? 1 : 0) - (isNaN(+a.c.v) ? 1 : 0));
    cpuJuega(ops[0].i);
  }
  function cpuJuega(i) {
    const m = manos[turno], cuenta = [0, 0, 0, 0]; for (const c of m) if (c.c >= 0) cuenta[c.c]++;
    jugar(turno, i, cuenta.indexOf(Math.max(...cuenta)));
  }
  function fin(j) {
    estado = "fin"; dibujar(); if (!j) A.guardar("ganadas", A.leer("ganadas", 0) + 1);
    A.sonido(j ? "pierde" : "gana");
    A.ventana({ titulo: j ? A.t("perdiste") : A.t("ganaste"), texto: j ? "🤖 " + j : "🎉", estrellas: j ? 0 : 3, botones: [{ texto: A.t("otra_vez"), accion: empezar }] });
  }
  function carta(ctx, x, y, w, h, c, dorso) {
    ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, x + 2, y + 3, w, h, w * 0.14); ctx.fill();
    ctx.fillStyle = "#fff"; Util.redondeado(ctx, x, y, w, h, w * 0.14); ctx.fill();
    if (dorso) { ctx.fillStyle = "#2a2d4e"; Util.redondeado(ctx, x + 3, y + 3, w - 6, h - 6, w * 0.1); ctx.fill(); ctx.fillStyle = "#e8283a"; ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.5); ctx.beginPath(); ctx.ellipse(0, 0, w * 0.32, h * 0.32, 0, 0, 7); ctx.fill(); ctx.restore(); return; }
    if (c.c === -1 || c.w) { const q = [[0, 0], [1, 0], [0, 1], [1, 1]]; q.forEach(([a, b], k) => { ctx.fillStyle = COL[k]; ctx.fillRect(x + 4 + a * (w - 8) / 2, y + 4 + b * (h - 8) / 2, (w - 8) / 2, (h - 8) / 2); }); if (c.w) { ctx.strokeStyle = COL[color]; ctx.lineWidth = 4; Util.redondeado(ctx, x + 2, y + 2, w - 4, h - 4, w * 0.12); ctx.stroke(); } }
    else { ctx.fillStyle = COL[c.c]; Util.redondeado(ctx, x + 4, y + 4, w - 8, h - 8, w * 0.1); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.save(); ctx.translate(x + w / 2, y + h / 2); ctx.rotate(-0.5); ctx.beginPath(); ctx.ellipse(0, 0, w * 0.34, h * 0.36, 0, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.fillStyle = c.c === -1 || c.w ? "#fff" : COL[c.c]; ctx.font = `800 ${w * (String(c.v).length > 1 ? 0.36 : 0.46)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    if (c.c === -1 || c.w) { ctx.strokeStyle = "#1a1030"; ctx.lineWidth = 4; ctx.strokeText(c.v, x + w / 2, y + h / 2 + 2); }
    ctx.fillText(c.v, x + w / 2, y + h / 2 + 2);
  }
  function geo() {
    const W = L.w, H = L.h, cw = Math.min(70, W / 6), ch = cw * 1.45, n = manos[0].length, paso = Math.min(cw * 0.95, (W - 20 - cw) / Math.max(1, n - 1));
    return { W, H, cw, ch, n, paso, mx: (W - (paso * (n - 1) + cw)) / 2, my: H - ch - 14 };
  }
  function dibujar() {
    if (!L || !manos) return;
    const { ctx } = L, g = geo();
    ctx.clearRect(0, 0, g.W, g.H);
    // rivales
    const sw = g.cw * 0.45, sh = sw * 1.45;
    [[1, 12, g.H * 0.32, "v"], [2, g.W / 2, 14, "h"], [3, g.W - 12 - sw, g.H * 0.32, "v"]].forEach(([j, x, y, o]) => {
      const n = manos[j].length, vis = Math.min(n, 8);
      for (let k = 0; k < vis; k++) carta(ctx, o === "h" ? x - (vis * sw * 0.45) / 2 + k * sw * 0.45 : x, o === "v" ? y + k * sh * 0.35 : y, sw, sh, null, true);
      ctx.fillStyle = turno === j ? "#ffd23d" : "#fff"; ctx.font = "800 16px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top";
      ctx.fillText("🤖" + j + " · " + n, o === "h" ? x : x + sw / 2, o === "h" ? y + sh + 4 : y + vis * sh * 0.35 + sh * 0.7);
    });
    // mesa
    const cx = g.W / 2, cy = g.H * 0.42;
    carta(ctx, cx - g.cw - 14, cy - g.ch / 2, g.cw, g.ch, null, true);
    carta(ctx, cx + 14, cy - g.ch / 2, g.cw, g.ch, top(), false);
    ctx.fillStyle = COL[color]; ctx.beginPath(); ctx.arc(cx + g.cw + 40, cy, 16, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "800 22px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(sentido > 0 ? "↻" : "↺", cx, cy + g.ch / 2 + 22);
    if (aviso && performance.now() - aviso.t < 1000) { ctx.font = "800 34px Fredoka, sans-serif"; ctx.fillStyle = "#ffd23d"; ctx.fillText(aviso.s, cx, cy - g.ch / 2 - 26); }
    // mi mano
    manos[0].forEach((c, i) => { const ok = turno === 0 && estado === "juega" && puede(c); carta(ctx, g.mx + i * g.paso, g.my - (ok ? 14 : 0), g.cw, g.ch, c, false); if (turno === 0 && !ok) { ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, g.mx + i * g.paso, g.my, g.cw, g.ch, g.cw * 0.14); ctx.fill(); } });
    if (eligiendo) { ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(0, 0, g.W, g.H); COL.forEach((col, k) => { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(g.W / 2 + (k - 1.5) * 76, g.H / 2, 32, 0, 7); ctx.fill(); ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.stroke(); }); }
  }
  let eligiendo = null;
  function toque(e) {
    if (estado !== "juega" || turno !== 0) return;
    const r = L.cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, g = geo();
    if (eligiendo !== null) { for (let k = 0; k < 4; k++) if (Math.hypot(px - (g.W / 2 + (k - 1.5) * 76), py - g.H / 2) < 36) { const i = eligiendo; eligiendo = null; jugar(0, i, k); return; } return; }
    // robar del mazo
    const cx = g.W / 2, cy = g.H * 0.42;
    if (px > cx - g.cw - 14 && px < cx - 14 && Math.abs(py - cy) < g.ch / 2) {
      if (robo) { turno = sig(); robo = false; sub(); dibujar(); setTimeout(cpu, 700); return; }
      robar(0, 1); robo = true; A.sonido("carta"); orden(); dibujar();
      if (!manos[0].some(puede)) { setTimeout(() => { turno = sig(); robo = false; sub(); dibujar(); setTimeout(cpu, 700); }, 600); }
      else A.aviso(({ es: "Tocá el mazo de nuevo para pasar", en: "Tap the deck again to pass", pt: "Toque o monte de novo para passar" })[A.idioma]);
      return;
    }
    if (py < g.my - 16) return;
    for (let i = manos[0].length - 1; i >= 0; i--) {
      const x = g.mx + i * g.paso; if (px >= x && px <= x + g.cw) {
        const c = manos[0][i]; if (!puede(c)) { A.sonido("error"); return; }
        if (c.c === -1) { eligiendo = i; dibujar(); return; }
        jugar(0, i); return;
      }
    }
  }

  App.registrar({
    id: "colores4",
    nombre: { es: "4 Colores", en: "Color Cards", pt: "4 Cores" },
    iniciar(api) { A = api; L = A.lienzo(() => dibujar()); L.cv.addEventListener("pointerdown", toque); empezar(); },
    reiniciar() { eligiendo = null; empezar(); },
    salir() { L = null; },
    insignia: (api) => { const r = api.leer("ganadas", 0); return r ? "🏆" + r : ""; },
  });
})();
