// ── PIZZERÍA ──
// Mirá el pedido del cliente. Poné salsa y queso, elegí cada ingrediente y tocá la pizza para ponerlo (la cantidad justa).
// Después, al horno: sacala cuando la aguja esté en la zona verde. Cuanto más parecida al pedido, más propina.

(() => {
  const ING = ["🍅", "🫑", "🍄", "🫒", "🥓", "🍍"];
  const CLIENTES = ["👨", "👩", "👴", "👵", "🧑", "👦", "👧", "🧔", "👨‍🦱", "👩‍🦰"];
  let A, L, raf, pedido, pizza, fase, elegido, horno, dia, cliente, propinas, resultado, monedas, botonesP;

  function nuevoDia() { dia = A.leer("dia", 1); cliente = 0; propinas = 0; nuevoCliente(); }
  function nuevoCliente() {
    const n = Math.min(3, 1 + Math.floor((dia + cliente) / 3));
    const tipos = Util.mezclar(ING.slice()).slice(0, n);
    pedido = { salsa: true, queso: Math.random() < 0.9, ing: tipos.map((e) => ({ e, n: 2 + Math.floor(Math.random() * 4) })), coccion: Math.random() < 0.6 ? 0.6 : 0.8, cara: CLIENTES[Math.floor(Math.random() * CLIENTES.length)] };
    pizza = { salsa: false, queso: false, ing: [] };
    fase = "armar"; elegido = null; horno = null; resultado = null;
    A.sub(({ es: "Día", en: "Day", pt: "Dia" })[A.idioma] + " " + dia + "  ·  " + ({ es: "Cliente", en: "Customer", pt: "Cliente" })[A.idioma] + " " + (cliente + 1) + "/5  ·  🪙 " + monedas);
  }

  function evaluar() {
    let p = 100;
    if (!pizza.salsa) p -= 20;
    if (pizza.queso !== pedido.queso) p -= 15;
    for (const i of pedido.ing) { const n = pizza.ing.filter((x) => x.e === i.e).length; p -= Math.min(20, Math.abs(n - i.n) * 6); }
    for (const x of new Set(pizza.ing.map((x) => x.e))) if (!pedido.ing.some((i) => i.e === x)) p -= 10;
    // reparto: que no estén todos amontonados
    if (pizza.ing.length > 2) { const cx = pizza.ing.reduce((s, x) => s + x.x, 0) / pizza.ing.length, cy = pizza.ing.reduce((s, x) => s + x.y, 0) / pizza.ing.length; if (Math.hypot(cx, cy) > 0.35) p -= 8; }
    const dc = Math.abs(horno.k - pedido.coccion); p -= Math.min(35, Math.round(dc * 120));
    return Math.max(0, Math.min(100, p));
  }

  function entregar() {
    const p = evaluar(), tip = Math.round(p / 10) + (p >= 90 ? 5 : 0);
    propinas += tip; monedas += tip; A.guardar("monedas", monedas);
    resultado = { p, tip, t: performance.now() };
    A.sonido(p >= 80 ? "gana" : p >= 50 ? "moneda" : "pierde");
    fase = "resultado";
    setTimeout(() => {
      if (!L) return;
      cliente++;
      if (cliente >= 5) { dia++; A.guardar("dia", dia); A.ventana({ titulo: "🍕 " + ({ es: "¡Fin del día!", en: "Day over!", pt: "Fim do dia!" })[A.idioma], texto: "🪙 +" + propinas, estrellas: propinas >= 60 ? 3 : propinas >= 40 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: nuevoDia }] }); }
      else nuevoCliente();
    }, 1800);
  }

  function medidas() { const W = L.w, H = L.h, r = Math.min(W * 0.36, H * 0.22); return { W, H, r, cx: W / 2, cy: H * 0.5 }; }

  function dibujar(t) {
    if (!L) return;
    const { ctx } = L, M = medidas(), { W, H, r, cx, cy } = M, ahora = performance.now();
    ctx.clearRect(0, 0, W, H);
    // mostrador
    ctx.fillStyle = "#f4e4c8"; ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += 40) for (let x = (y / 40) % 2 ? 20 : 0; x < W; x += 40) { ctx.fillStyle = "rgba(200,80,60,.12)"; ctx.fillRect(x, y, 20, 20); }
    // pedido (ticket)
    ctx.fillStyle = "#fff"; Util.redondeado(ctx, 10, 10, 150, 52 + pedido.ing.length * 24, 10); ctx.fill(); ctx.strokeStyle = "#d8c8a8"; ctx.lineWidth = 2; ctx.stroke();
    ctx.font = "30px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillText(pedido.cara, 18, 34);
    ctx.font = "700 13px Fredoka, sans-serif"; ctx.fillStyle = "#5a3a1a";
    ctx.fillText((pedido.queso ? "🧀 ✔" : "🧀 ✖") + "   🔥 " + (pedido.coccion > 0.7 ? "++" : "+"), 58, 34);
    pedido.ing.forEach((i, k) => { ctx.font = "18px sans-serif"; ctx.fillText(i.e, 20, 70 + k * 24); ctx.font = "800 16px Fredoka, sans-serif"; ctx.fillText("× " + i.n, 46, 71 + k * 24); });
    if (fase === "horno" || (fase === "resultado" && horno)) dibujarHorno(ctx, M, t);
    else dibujarPizza(ctx, cx, cy, r, pizza, 0);
    if (fase === "resultado") {
      const q = Math.min(1, (ahora - resultado.t) / 300);
      ctx.fillStyle = "rgba(20,5,50,.65)"; Util.redondeado(ctx, W / 2 - 110, H * 0.32, 220, 110, 20); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "800 36px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText(Math.round(resultado.p * q) + "%", W / 2, H * 0.32 + 40);
      ctx.font = "700 20px Fredoka, sans-serif"; ctx.fillText((resultado.p >= 80 ? "😋 " : resultado.p >= 50 ? "🙂 " : "😖 ") + "🪙 +" + resultado.tip, W / 2, H * 0.32 + 82);
    }
    // botones de ingredientes
    botonesP = [];
    if (fase === "armar") {
      const items = [["salsa", "🥫"], ["queso", "🧀"], ...ING.map((e) => ["ing", e])];
      const bw = Math.min(54, (W - 20) / items.length - 4), y = H - bw - 70;
      items.forEach(([k, e], i) => {
        const x = (W - items.length * (bw + 4)) / 2 + i * (bw + 4);
        const act = (k === "ing" && elegido === e) || (k === "salsa" && pizza.salsa) || (k === "queso" && pizza.queso);
        ctx.fillStyle = act ? "#ffd43b" : "#fff"; Util.redondeado(ctx, x, y, bw, bw, 12); ctx.fill(); ctx.strokeStyle = "#d8b878"; ctx.lineWidth = 2; ctx.stroke();
        ctx.font = `${Math.round(bw * 0.58)}px sans-serif`; ctx.textAlign = "center"; ctx.fillStyle = "#000"; ctx.fillText(e, x + bw / 2, y + bw / 2 + 2);
        botonesP.push({ x, y, w: bw, h: bw, k, e });
      });
      const hb = { x: W / 2 - 90, y: H - 58, w: 180, h: 46, k: "horno" };
      ctx.fillStyle = "#ff7a2b"; Util.redondeado(ctx, hb.x, hb.y, hb.w, hb.h, 22); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "800 18px Fredoka, sans-serif"; ctx.fillText("🔥 " + ({ es: "AL HORNO", en: "TO THE OVEN", pt: "AO FORNO" })[A.idioma], W / 2, hb.y + 24);
      botonesP.push(hb);
      if (!elegido && pizza.salsa) { ctx.fillStyle = "#8a5a2a"; ctx.font = "700 14px Fredoka, sans-serif"; ctx.fillText(({ es: "Elegí un ingrediente y tocá la pizza", en: "Pick a topping and tap the pizza", pt: "Escolha um ingrediente e toque a pizza" })[A.idioma], W / 2, y - 16); }
    }
    raf = requestAnimationFrame(dibujar);
  }

  function dibujarPizza(ctx, cx, cy, r, pz, coc) {
    ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.ellipse(cx, cy + r * 0.08, r * 1.02, r * 1.0, 0, 0, 7); ctx.fill();
    ctx.fillStyle = mezcla("#f2d29a", "#c27a3a", coc); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    if (pz.salsa) { ctx.fillStyle = mezcla("#e8452a", "#9a2a1a", coc * 0.6); ctx.beginPath(); ctx.arc(cx, cy, r * 0.88, 0, 7); ctx.fill(); }
    if (pz.queso) { ctx.fillStyle = mezcla("#ffe07a", "#e0a030", coc); for (let i = 0; i < 26; i++) { const a = i * 2.4, d = (i % 7) / 7 * r * 0.75; ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d, r * 0.17, r * 0.12, a, 0, 7); ctx.fill(); } }
    ctx.font = `${Math.round(r * 0.22)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const x of pz.ing) ctx.fillText(x.e, cx + x.x * r, cy + x.y * r);
  }
  function mezcla(a, b, k) { const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16)); return "rgb(" + pa.map((v, i) => Math.round(v + (pb[i] - v) * Math.max(0, Math.min(1, k)))).join(",") + ")"; }

  function dibujarHorno(ctx, M, t) {
    const { W, H, r, cx, cy } = M;
    if (horno.corriendo) horno.k = Math.min(1.1, (performance.now() - horno.t0) / 4200);
    ctx.fillStyle = "#8a3a1a"; Util.redondeado(ctx, cx - r * 1.35, cy - r * 1.15, r * 2.7, r * 2.2, r * 0.9); ctx.fill();
    ctx.fillStyle = "#2a0a04"; Util.redondeado(ctx, cx - r * 1.15, cy - r * 0.75, r * 2.3, r * 1.6, r * 0.7); ctx.fill();
    ctx.fillStyle = `rgba(255,${120 + Math.sin(t / 80) * 30},30,.35)`; Util.redondeado(ctx, cx - r * 1.15, cy - r * 0.75, r * 2.3, r * 1.6, r * 0.7); ctx.fill();
    ctx.save(); ctx.translate(cx, cy + r * 0.05); ctx.scale(0.85, 0.5); dibujarPizza(ctx, 0, 0, r, pizza, horno.k); ctx.restore();
    // medidor
    const bw = Math.min(280, W - 60), bx = (W - bw) / 2, by = cy + r * 1.3;
    ctx.fillStyle = "#3a2a1a"; Util.redondeado(ctx, bx, by, bw, 22, 11); ctx.fill();
    const z0 = pedido.coccion - 0.07, z1 = pedido.coccion + 0.07;
    ctx.fillStyle = "#3ccf4e"; ctx.fillRect(bx + bw * z0, by + 3, bw * (z1 - z0), 16);
    ctx.fillStyle = "#fff"; ctx.fillRect(bx + bw * Math.min(1, horno.k) - 2, by - 6, 4, 34);
    if (horno.corriendo) { const sb = { x: W / 2 - 80, y: H - 58, w: 160, h: 46, k: "sacar" }; ctx.fillStyle = "#3ccf4e"; Util.redondeado(ctx, sb.x, sb.y, sb.w, sb.h, 22); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "800 18px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.fillText("✋ " + ({ es: "SACAR", en: "TAKE OUT", pt: "TIRAR" })[A.idioma], W / 2, sb.y + 24); botonesP = [sb]; if (horno.k >= 1.1) sacar(); }
  }
  function sacar() { if (!horno.corriendo) return; horno.corriendo = false; A.sonido("ok"); setTimeout(entregar, 500); }

  function tocar(e) {
    const r0 = L.cv.getBoundingClientRect(), x = e.clientX - r0.left, y = e.clientY - r0.top, M = medidas();
    const b = (botonesP || []).find((b) => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
    if (b) {
      if (b.k === "salsa") { pizza.salsa = true; A.sonido("toque"); }
      else if (b.k === "queso") { pizza.queso = !pizza.queso; A.sonido("toque"); }
      else if (b.k === "ing") { elegido = elegido === b.e ? null : b.e; A.sonido("toque"); }
      else if (b.k === "horno") { fase = "horno"; horno = { t0: performance.now(), k: 0, corriendo: true }; A.sonido("toque"); }
      else if (b.k === "sacar") sacar();
      return;
    }
    if (fase === "armar" && elegido) {
      const dx = (x - M.cx) / M.r, dy = (y - M.cy) / M.r;
      if (Math.hypot(dx, dy) < 0.85) { pizza.ing.push({ e: elegido, x: dx, y: dy }); A.sonido("caer"); }
      else if (Math.hypot(dx, dy) < 1.1) { /* borde: nada */ }
    } else if (fase === "armar" && !elegido) {
      // tocar un ingrediente puesto lo saca
      const dx = (x - M.cx) / M.r, dy = (y - M.cy) / M.r;
      const i = pizza.ing.findIndex((p) => Math.hypot(p.x - dx, p.y - dy) < 0.12);
      if (i >= 0) { pizza.ing.splice(i, 1); A.sonido("toque"); }
    }
  }

  App.registrar({
    id: "pizzeria",
    nombre: { es: "Pizzería", en: "Pizza Shop", pt: "Pizzaria" },
    iniciar(api) {
      A = api; monedas = A.leer("monedas", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
      nuevoDia();
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { nuevoCliente(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("dia", 1),
  });
})();
