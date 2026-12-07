// ── ESCAPÁ DEL TORO (corredor de 3 carriles) ──
// Deslizá a los costados para cambiar de carril, para arriba para saltar y para abajo para agacharte.
// Si te tropezás, el toro se acerca. Si te tropezás dos veces seguidas o chocás un carro, ¡te alcanza!

(() => {
  let A, L, raf, tAnt, cosas, carril, carrilX, salto, agacha, vel, dist, monedas, record, estado, toroCerca, ultimoTropiezo, toque, sig, paso, tiempoAgacha;

  function empezar() {
    cosas = []; carril = 1; carrilX = 1; salto = 0; agacha = 0; vel = 11; dist = 0; monedas = 0; estado = "juega";
    toroCerca = 0.6; ultimoTropiezo = -99; sig = 30; paso = 0;
    A.sub(A.t("record") + ": " + record);
  }

  function generar() {
    // una "fila" de obstáculos a lo lejos, siempre con al menos un carril pasable
    const z = 60, tipos = ["valla", "cartel", "carro"], libre = Math.floor(Math.random() * 3);
    const n = Math.random() < 0.5 ? 1 : 2;
    const usados = new Set();
    for (let i = 0; i < n; i++) {
      let c; do { c = Math.floor(Math.random() * 3); } while (c === libre || usados.has(c));
      usados.add(c);
      cosas.push({ tipo: tipos[Math.floor(Math.random() * (dist > 300 ? 3 : 2))], c, z });
    }
    // monedas en el carril libre
    if (Math.random() < 0.7) for (let k = 0; k < 5; k++) cosas.push({ tipo: "moneda", c: libre, z: z + k * 1.6, y: 0 });
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      vel = Math.min(26, 11 + dist / 120);
      dist += vel * dt; paso += vel * dt;
      carrilX += (carril - carrilX) * Math.min(1, dt * 14);
      if (salto > 0) salto = Math.max(0, salto - dt);
      if (agacha > 0) agacha = Math.max(0, agacha - dt);
      for (const o of cosas) o.z -= vel * dt;
      sig -= vel * dt;
      if (sig <= 0) { generar(); sig = Math.max(12, 22 - dist / 80) + Math.random() * 8; }
      // el toro se va alejando de a poco si no tropezás
      toroCerca = Math.max(0, toroCerca - dt * 0.06);
      const alto = salto > 0 ? Math.sin((1 - salto / 0.62) * Math.PI) : 0;
      for (const o of cosas) {
        if (o.hecho || Math.abs(o.z) > 0.7 || Math.abs(o.c - carrilX) > 0.5) continue;
        if (o.tipo === "moneda") { if (alto < 0.8) { o.hecho = true; monedas++; A.sonido("moneda"); } continue; }
        o.hecho = true;
        if (o.tipo === "carro") return atrapado(), (raf = requestAnimationFrame(bucle));
        if (o.tipo === "valla" && alto > 0.35) continue;
        if (o.tipo === "cartel" && agacha > 0) continue;
        tropezar();
        if (estado !== "juega") return (raf = requestAnimationFrame(bucle));
      }
      cosas = cosas.filter((o) => o.z > -3);
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function tropezar() {
    A.sonido("error"); navigator.vibrate && navigator.vibrate(60);
    if (dist - ultimoTropiezo < 120 || toroCerca > 0.5) return atrapado();
    ultimoTropiezo = dist; toroCerca = 1;
  }
  function atrapado() {
    estado = "fin"; toroCerca = 1.4; A.sonido("pierde");
    const p = Math.floor(dist) + monedas * 10;
    let txt = A.t("puntos") + ": " + p + "  ·  🪙 " + monedas;
    if (p > record) { record = p; A.guardar("record", p); txt = A.t("nuevo_record") + "  " + p; }
    setTimeout(() => A.ventana({ titulo: "🐂 " + A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 800);
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, hor = H * 0.3, piso = H * 0.92, ancho = W * 0.36;
    const P = (c, z, y = 0) => { const e = 1 / (1 + Math.max(-0.9, z) / 7); return { x: W / 2 + (c - 1) * ancho * e, y: hor + (piso - hor) * e - y * ancho * e, e }; };
    // cielo y ciudad (Pamplona)
    const g = ctx.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, "#5ec8ff"); g.addColorStop(1, "#ffe8c0"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, hor);
    for (let i = 0; i < 8; i++) { const x = (i / 8) * W, h = H * (0.08 + ((i * 37) % 5) * 0.025); ctx.fillStyle = ["#f4c890", "#e8a870", "#ffd8a8", "#d89060"][i % 4]; ctx.fillRect(x, hor - h, W / 8 + 1, h); ctx.fillStyle = "rgba(60,30,10,.3)"; for (let k = 0; k < 3; k++) ctx.fillRect(x + 8 + k * 14, hor - h + 10, 7, 9); }
    // calle
    const a = P(-0.5, 60), b = P(2.5, 60), c2 = P(2.5, -0.9), d = P(-0.5, -0.9);
    ctx.fillStyle = "#c8a878"; ctx.fillRect(0, hor, W, H - hor);
    ctx.fillStyle = "#a88a60"; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.lineTo(c2.x, c2.y); ctx.lineTo(d.x, d.y); ctx.fill();
    // adoquines que se mueven
    ctx.strokeStyle = "rgba(80,50,20,.25)"; ctx.lineWidth = 2;
    for (let k = 0; k < 30; k++) { const z = k * 2 - (paso % 2); const l = P(-0.5, z), r = P(2.5, z); ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(r.x, r.y); ctx.stroke(); }
    for (const cx of [0.5, 1.5]) { const p1 = P(cx, 60), p2 = P(cx, -0.9); ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke(); }
    // obstáculos de lejos a cerca
    const lista = cosas.filter((o) => !o.hecho || o.tipo !== "moneda").sort((p, q) => q.z - p.z);
    for (const o of lista) {
      if (o.z < -0.9 || o.z > 60) continue;
      const p = P(o.c, o.z), s = ancho * p.e;
      if (o.tipo === "moneda") { if (o.hecho) continue; ctx.fillStyle = "#ffc531"; ctx.strokeStyle = "#b08000"; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(p.x, p.y - s * 0.35, s * 0.12 * Math.abs(Math.cos(t / 200 + o.z)), s * 0.12, 0, 0, 7); ctx.fill(); ctx.stroke(); continue; }
      if (o.tipo === "valla") { ctx.fillStyle = "#ff4d5e"; ctx.fillRect(p.x - s * 0.42, p.y - s * 0.32, s * 0.84, s * 0.12); ctx.fillStyle = "#fff"; for (let k = 0; k < 4; k++) ctx.fillRect(p.x - s * 0.42 + k * s * 0.24, p.y - s * 0.32, s * 0.1, s * 0.12); ctx.fillStyle = "#6b3e14"; ctx.fillRect(p.x - s * 0.4, p.y - s * 0.32, s * 0.06, s * 0.32); ctx.fillRect(p.x + s * 0.34, p.y - s * 0.32, s * 0.06, s * 0.32); }
      else if (o.tipo === "cartel") { ctx.fillStyle = "#6b3e14"; ctx.fillRect(p.x - s * 0.42, p.y - s * 0.9, s * 0.06, s * 0.9); ctx.fillRect(p.x + s * 0.36, p.y - s * 0.9, s * 0.06, s * 0.9); ctx.fillStyle = "#ffc531"; Util.redondeado(ctx, p.x - s * 0.46, p.y - s * 1.0, s * 0.92, s * 0.36, 6); ctx.fill(); ctx.fillStyle = "#8a1a1a"; ctx.font = `800 ${Math.max(8, Math.round(s * 0.18))}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("⬇", p.x, p.y - s * 0.82); }
      else { ctx.fillStyle = "#8a5a2a"; Util.redondeado(ctx, p.x - s * 0.42, p.y - s * 0.95, s * 0.84, s * 0.75, 6); ctx.fill(); ctx.fillStyle = "#c27a3a"; ctx.fillRect(p.x - s * 0.36, p.y - s * 0.88, s * 0.72, s * 0.1); ctx.fillStyle = "#3d2a1a"; ctx.beginPath(); ctx.arc(p.x - s * 0.28, p.y - s * 0.15, s * 0.14, 0, 7); ctx.arc(p.x + s * 0.28, p.y - s * 0.15, s * 0.14, 0, 7); ctx.fill(); ctx.font = `${Math.round(s * 0.3)}px sans-serif`; ctx.textAlign = "center"; ctx.fillText("🍉", p.x, p.y - s * 0.95); }
    }
    // corredor
    const alto = salto > 0 ? Math.sin((1 - salto / 0.62) * Math.PI) * 0.8 : 0;
    const pc = P(carrilX, 0, alto), s = ancho;
    ctx.fillStyle = "rgba(0,0,0,.25)"; const sp = P(carrilX, 0); ctx.beginPath(); ctx.ellipse(sp.x, sp.y, s * 0.2, s * 0.06, 0, 0, 7); ctx.fill();
    const bajo = agacha > 0, pierna = Math.sin(paso * 1.2) * s * 0.06;
    ctx.save(); ctx.translate(pc.x, pc.y);
    if (bajo) { ctx.fillStyle = "#fff"; Util.redondeado(ctx, -s * 0.16, -s * 0.28, s * 0.32, s * 0.26, 8); ctx.fill(); ctx.fillStyle = "#ff2d3c"; ctx.fillRect(-s * 0.16, -s * 0.28, s * 0.32, s * 0.05); ctx.fillStyle = "#3a2410"; ctx.beginPath(); ctx.arc(0, -s * 0.32, s * 0.1, 0, 7); ctx.fill(); }
    else {
      ctx.strokeStyle = "#f4ecdc"; ctx.lineWidth = s * 0.07; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-s * 0.06, -s * 0.3); ctx.lineTo(-s * 0.07, -s * 0.02 + pierna); ctx.moveTo(s * 0.06, -s * 0.3); ctx.lineTo(s * 0.07, -s * 0.02 - pierna); ctx.stroke();
      ctx.fillStyle = "#fff"; Util.redondeado(ctx, -s * 0.13, -s * 0.62, s * 0.26, s * 0.34, 8); ctx.fill();
      ctx.fillStyle = "#ff2d3c"; ctx.fillRect(-s * 0.13, -s * 0.36, s * 0.26, s * 0.05);
      ctx.beginPath(); ctx.moveTo(-s * 0.05, -s * 0.62); ctx.lineTo(s * 0.05, -s * 0.62); ctx.lineTo(0, -s * 0.52); ctx.fill();
      ctx.strokeStyle = "#ffd0a8"; ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.moveTo(-s * 0.13, -s * 0.56); ctx.lineTo(-s * 0.22, -s * 0.42 - pierna); ctx.moveTo(s * 0.13, -s * 0.56); ctx.lineTo(s * 0.22, -s * 0.42 + pierna); ctx.stroke();
      ctx.fillStyle = "#3a2410"; ctx.beginPath(); ctx.arc(0, -s * 0.72, s * 0.11, 0, 7); ctx.fill();
    }
    ctx.restore();
    // toro
    if (toroCerca > 0.02) {
      const ty = H + s * 0.5 - toroCerca * s * 0.9, tx = W / 2 + (carrilX - 1) * ancho * 0.7 + Math.sin(t / 120) * 6;
      ctx.save(); ctx.translate(tx, ty);
      ctx.fillStyle = "#3a2010"; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.38, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "#f4ecdc"; ctx.lineWidth = s * 0.07; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-s * 0.3, -s * 0.2); ctx.quadraticCurveTo(-s * 0.55, -s * 0.35, -s * 0.5, -s * 0.6); ctx.moveTo(s * 0.3, -s * 0.2); ctx.quadraticCurveTo(s * 0.55, -s * 0.35, s * 0.5, -s * 0.6); ctx.stroke();
      ctx.fillStyle = "#ff2d3c"; ctx.beginPath(); ctx.arc(-s * 0.15, -s * 0.12, s * 0.06, 0, 7); ctx.arc(s * 0.15, -s * 0.12, s * 0.06, 0, 7); ctx.fill();
      ctx.fillStyle = "#c08a6a"; ctx.beginPath(); ctx.ellipse(0, s * 0.12, s * 0.18, s * 0.12, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#e8e8f0"; ctx.beginPath(); ctx.arc(0, s * 0.2, s * 0.06, 0, Math.PI); ctx.lineWidth = 4; ctx.strokeStyle = "#c0c8d8"; ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#3a2010"; ctx.lineWidth = 5; ctx.font = "800 26px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "top";
    ctx.strokeText(Math.floor(dist) + " m", 12, 10); ctx.fillText(Math.floor(dist) + " m", 12, 10);
    ctx.textAlign = "right"; ctx.font = "800 20px Fredoka, sans-serif"; ctx.strokeText("🪙 " + monedas, W - 12, 12); ctx.fillText("🪙 " + monedas, W - 12, 12);
  }

  function accion(d) {
    if (estado !== "juega") return;
    if (d === "izq" && carril > 0) { carril--; A.sonido("toque"); }
    if (d === "der" && carril < 2) { carril++; A.sonido("toque"); }
    if (d === "arriba" && salto <= 0) { salto = 0.62; agacha = 0; A.sonido("toque"); }
    if (d === "abajo") { agacha = 0.65; salto = 0; A.sonido("toque"); }
  }
  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { const [x, y] = pos(e); toque = { x, y, usado: false }; L.cv.setPointerCapture(e.pointerId); }
  function mueve(e) {
    if (!toque || toque.usado) return;
    const [x, y] = pos(e), dx = x - toque.x, dy = y - toque.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 22) return;
    toque.usado = true;
    accion(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "der" : "izq") : dy > 0 ? "abajo" : "arriba");
  }
  function arriba() { toque = null; }
  function tecla(e) { const k = { ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "arriba", ArrowDown: "abajo" }[e.code]; if (k && L && e.type === "keydown") { e.preventDefault(); accion(k); } }

  App.registrar({
    id: "toro",
    nombre: { es: "Escapá del toro", en: "Bull Run", pt: "Fuja do touro" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      window.addEventListener("keydown", tecla);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("keydown", tecla); },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
