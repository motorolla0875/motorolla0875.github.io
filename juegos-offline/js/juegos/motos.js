// ── MOTOS (subir colinas) ──
// Mantené apretado el lado derecho para acelerar y el izquierdo para frenar / ir para atrás.
// En el aire: acelerar te inclina para atrás y frenar para adelante. Llegá a la bandera sin caerte de cabeza.

(() => {
  const RR = 0.42, DIST = 1.7, G = 22;
  let A, L, raf, tAnt, nivel, moto, gas, freno, estado, cam, largo, terreno, tiempo, giro, dedos, monedas, juntadas, polvo;

  function armarTerreno(n) {
    const rnd = Util.semilla(n * 733 + 5);
    largo = 140 + n * 25;
    const ondas = Array.from({ length: 5 }, (_, i) => ({ a: (0.6 + rnd() * 1.2) * (1 + Math.min(n, 12) * 0.07) / (i + 1), f: (0.05 + rnd() * 0.08) * (i + 1), p: rnd() * 6 }));
    // que las subidas no sean imposibles
    const maxPend = Math.min(0.75, 0.5 + n * 0.025), suma = ondas.reduce((t, o) => t + 2 * o.a * o.f, 0);
    if (suma > maxPend) ondas.forEach((o) => (o.a *= maxPend / suma));
    const saltos = [];
    for (let x = 30; x < largo - 20; x += 22 + rnd() * 25) if (rnd() < 0.35 + n * 0.03) saltos.push({ x, h: 1 + rnd() * (1 + n * 0.15) });
    terreno = { ondas, saltos };
    monedas = [];
    for (let x = 15; x < largo - 10; x += 9 + rnd() * 10) monedas.push({ x, y: alto(x) + 1.2 + rnd() * 1.5, tomada: false });
  }
  function alto(x) {
    if (x < 8) return 0;
    const k = Math.min(1, (x - 8) / 20);
    let h = 0;
    for (const o of terreno.ondas) h += Math.sin(x * o.f + o.p) * o.a * 2;
    for (const s of terreno.saltos) { const d = x - s.x; if (d > -4 && d < 0) h += s.h * (1 + d / 4); }
    return h * k;
  }
  const pendiente = (x) => (alto(x + 0.05) - alto(x - 0.05)) / 0.1;

  function empezar(n) {
    nivel = n; armarTerreno(n);
    moto = { x: 3, y: RR + 0.6, a: 0, vx: 0, vy: 0, w: 0, giroR: 0, enPiso: false };
    gas = freno = false; dedos = {}; estado = "listo"; tiempo = 0; juntadas = 0; polvo = [];
    cam = { x: moto.x, y: moto.y };
    sub();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  🪙 " + juntadas); }

  const rot = (x, y, a) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  function ruedas() {
    const [bx, by] = rot(-DIST / 2, 0, moto.a), [fx, fy] = rot(DIST / 2, 0, moto.a);
    return [{ x: moto.x + bx, y: moto.y + by, rx: bx, ry: by, atras: true }, { x: moto.x + fx, y: moto.y + fy, rx: fx, ry: fy, atras: false }];
  }
  function cabeza() { const [hx, hy] = rot(-0.15, 1.25, moto.a); return { x: moto.x + hx, y: moto.y + hy }; }

  function paso(dt) {
    const m = 1, I = 0.55;
    moto.vy -= G * dt;
    let tocando = 0;
    for (const r of ruedas()) {
      const h = alto(r.x), pen = h + RR - r.y;
      if (pen <= 0) continue;
      tocando++;
      const s = pendiente(r.x), nl = Math.hypot(-s, 1), nx = -s / nl, ny = 1 / nl, tx = ny, ty = -nx;
      // corregir posición
      moto.x += nx * pen * 0.8; moto.y += ny * pen * 0.8;
      // velocidad del punto de contacto
      const cx = r.rx - nx * RR, cy = r.ry - ny * RR;
      const vpx = moto.vx - moto.w * cy, vpy = moto.vy + moto.w * cx;
      const vn = vpx * nx + vpy * ny;
      if (vn < 0) {
        const rn = cx * ny - cy * nx, j = -(1.2 * vn) / (1 / m + (rn * rn) / I);
        moto.vx += (j * nx) / m; moto.vy += (j * ny) / m; moto.w += (rn * j) / I;
      }
      // motor y freno (solo rueda de atrás tracciona)
      const vt = moto.vx * tx + moto.vy * ty;
      let ft = 0;
      if (gas && r.atras) ft = 24 - Math.max(0, vt) * 0.7;
      if (freno) ft = vt > 0.5 ? -26 : vt > -4 ? -9 : 0;
      if (!gas && !freno) ft = -vt * 0.6;
      if (ft) {
        const rt = cx * ty - cy * tx;
        moto.vx += tx * ft * dt; moto.vy += ty * ft * dt; moto.w += (rt * ft * dt * 0.35) / I;
      }
      if (gas && r.atras && Math.random() < 0.3) polvo.push({ x: r.x - 0.3, y: r.y - RR + 0.1, t: performance.now() });
    }
    moto.enPiso = tocando > 0;
    if (!moto.enPiso) { if (gas) moto.w += 5.5 * dt; if (freno) moto.w -= 5.5 * dt; }
    moto.w *= Math.pow(moto.enPiso ? 0.2 : 0.7, dt);
    moto.w = Math.max(-7, Math.min(7, moto.w));
    moto.x += moto.vx * dt; moto.y += moto.vy * dt; moto.a += moto.w * dt;
    const v = Math.hypot(moto.vx, moto.vy); if (v > 28) { moto.vx *= 28 / v; moto.vy *= 28 / v; }
    if (moto.x < 1) { moto.x = 1; moto.vx = Math.max(0, moto.vx); }
    // cabeza contra el piso
    const c = cabeza();
    if (c.y - 0.3 < alto(c.x) || Math.cos(moto.a) < -0.2 && moto.enPiso) caer();
  }

  function caer() {
    if (estado !== "juega") return;
    estado = "cayo"; A.sonido("pierde"); navigator.vibrate && navigator.vibrate(150);
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: Math.round((moto.x / largo) * 100) + "%", botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] }), 700);
  }
  function llegar() {
    estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1);
    A.guardar("monedas", A.leer("monedas", 0) + juntadas);
    const ref = largo / 9;
    A.ventana({ titulo: A.t("ganaste"), texto: tiempo.toFixed(1) + " s  ·  🪙 " + juntadas, estrellas: tiempo < ref ? 3 : tiempo < ref * 1.5 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] });
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if ((estado === "juega" || estado === "cayo") && dt > 0) {
      if (estado === "juega") tiempo += dt;
      const sub2 = 4;
      for (let i = 0; i < sub2; i++) paso(dt / sub2);
      giro = (giro || 0) + moto.vx * dt / RR;
      for (const mo of monedas) if (!mo.tomada && Math.hypot(mo.x - moto.x, mo.y - (moto.y + 0.4)) < 1) { mo.tomada = true; juntadas++; A.sonido("moneda"); sub(); }
      if (estado === "juega" && moto.x >= largo) llegar();
    }
    cam.x += (moto.x + 3 - cam.x) * Math.min(1, dt * 5);
    cam.y += (moto.y - cam.y) * Math.min(1, dt * 3);
    dibujar();
    raf = requestAnimationFrame(bucle);
  }

  function dibujar() {
    const { ctx } = L, W = L.w, H = L.h, s = Math.min(W, H * 0.7) / 11, ahora = performance.now();
    const X = (x) => W * 0.4 + (x - cam.x) * s, Y = (y) => H * 0.55 - (y - cam.y) * s;
    const cielo = ctx.createLinearGradient(0, 0, 0, H); cielo.addColorStop(0, "#5ec8ff"); cielo.addColorStop(1, "#d8f4ff");
    ctx.fillStyle = cielo; ctx.fillRect(0, 0, W, H);
    // montañas de fondo
    ctx.fillStyle = "#9fd0e8";
    ctx.beginPath(); ctx.moveTo(0, H);
    for (let px = 0; px <= W; px += 10) { const wx = cam.x * 0.3 + px / s; ctx.lineTo(px, H * 0.5 - Math.sin(wx * 0.15) * s * 1.5 - Math.sin(wx * 0.37) * s * 0.6); }
    ctx.lineTo(W, H); ctx.fill();
    // terreno
    ctx.beginPath(); ctx.moveTo(0, H);
    const x0 = cam.x - W * 0.4 / s - 1, x1 = cam.x + W * 0.6 / s + 1;
    for (let x = x0; x <= x1; x += 0.25) ctx.lineTo(X(x), Y(alto(x)));
    ctx.lineTo(W, H); ctx.closePath();
    const tierra = ctx.createLinearGradient(0, H * 0.3, 0, H); tierra.addColorStop(0, "#b97a3e"); tierra.addColorStop(1, "#7a4a1e");
    ctx.fillStyle = tierra; ctx.fill();
    ctx.strokeStyle = "#5ec94a"; ctx.lineWidth = s * 0.28; ctx.lineJoin = "round";
    ctx.beginPath(); for (let x = x0; x <= x1; x += 0.25) { const p = [X(x), Y(alto(x)) + s * 0.1]; x === x0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]); } ctx.stroke();
    // meta
    const fx = X(largo), fy = Y(alto(largo));
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx, fy - s * 3); ctx.stroke();
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { ctx.fillStyle = (i + j) % 2 ? "#1a1030" : "#fff"; ctx.fillRect(fx + i * s * 0.35, fy - s * 3 + j * s * 0.35, s * 0.35, s * 0.35); }
    // monedas
    for (const mo of monedas) if (!mo.tomada && mo.x > x0 && mo.x < x1) {
      const k = Math.abs(Math.cos(ahora / 300 + mo.x));
      ctx.fillStyle = "#ffc531"; ctx.strokeStyle = "#b08000"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(X(mo.x), Y(mo.y), s * 0.3 * Math.max(0.2, k), s * 0.3, 0, 0, 7); ctx.fill(); ctx.stroke();
    }
    polvo = polvo.filter((p) => ahora - p.t < 500);
    for (const p of polvo) { const q = (ahora - p.t) / 500; ctx.fillStyle = `rgba(210,170,110,${0.6 * (1 - q)})`; ctx.beginPath(); ctx.arc(X(p.x - q * 0.8), Y(p.y + q * 0.5), s * (0.15 + q * 0.3), 0, 7); ctx.fill(); }
    // moto
    const [rb, rf] = ruedas();
    for (const r of [rb, rf]) {
      ctx.fillStyle = "#1a1a24"; ctx.beginPath(); ctx.arc(X(r.x), Y(r.y), RR * s, 0, 7); ctx.fill();
      ctx.fillStyle = "#9aa3b5"; ctx.beginPath(); ctx.arc(X(r.x), Y(r.y), RR * s * 0.5, 0, 7); ctx.fill();
      ctx.strokeStyle = "#444"; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { const a = -giro + (i * Math.PI) / 3; ctx.beginPath(); ctx.moveTo(X(r.x) + Math.cos(a) * RR * s * 0.5, Y(r.y) + Math.sin(a) * RR * s * 0.5); ctx.lineTo(X(r.x) - Math.cos(a) * RR * s * 0.5, Y(r.y) - Math.sin(a) * RR * s * 0.5); ctx.stroke(); }
    }
    ctx.save(); ctx.translate(X(moto.x), Y(moto.y)); ctx.rotate(-moto.a);
    const u = s;
    ctx.strokeStyle = "#555"; ctx.lineWidth = u * 0.1; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-DIST / 2 * u, 0); ctx.lineTo(-0.2 * u, -0.45 * u); ctx.moveTo(DIST / 2 * u, 0); ctx.lineTo(0.55 * u, -0.7 * u); ctx.stroke();
    ctx.fillStyle = "#ff4d5e"; ctx.strokeStyle = "#a81a2a"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(-0.7 * u, -0.35 * u); ctx.lineTo(0.55 * u, -0.45 * u); ctx.lineTo(0.75 * u, -0.75 * u); ctx.lineTo(0.2 * u, -0.8 * u); ctx.lineTo(-0.55 * u, -0.65 * u); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#333"; Util.redondeado(ctx, -0.6 * u, -0.85 * u, 0.6 * u, 0.15 * u, 4); ctx.fill();
    // piloto
    ctx.strokeStyle = "#3d8bff"; ctx.lineWidth = u * 0.2;
    ctx.beginPath(); ctx.moveTo(-0.3 * u, -0.85 * u); ctx.lineTo(-0.1 * u, -1.15 * u); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.3 * u, -0.85 * u); ctx.lineTo(0.15 * u, -0.6 * u); ctx.lineTo(0.25 * u, -0.35 * u); ctx.stroke();
    ctx.lineWidth = u * 0.12; ctx.beginPath(); ctx.moveTo(-0.1 * u, -1.1 * u); ctx.lineTo(0.5 * u, -0.85 * u); ctx.stroke();
    ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.arc(-0.15 * u, -1.28 * u, 0.25 * u, 0, 7); ctx.fill(); ctx.strokeStyle = "#b08000"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#1a1030"; ctx.fillRect(-0.05 * u, -1.35 * u, 0.18 * u, 0.1 * u);
    ctx.restore();
    // progreso
    const bw = Math.min(260, W - 40), bx = (W - bw) / 2, k = Math.max(0, Math.min(1, moto.x / largo));
    ctx.fillStyle = "rgba(20,5,50,.3)"; Util.redondeado(ctx, bx, 12, bw, 10, 5); ctx.fill();
    ctx.fillStyle = "#ffd43b"; Util.redondeado(ctx, bx, 12, Math.max(10, bw * k), 10, 5); ctx.fill();
    // botones de pantalla
    const bh = Math.min(90, H * 0.14);
    for (const [lado, act, txt] of [[0, freno, "◀"], [1, gas, "▶"]]) {
      const x = lado ? W - bh - 14 : 14, y = H - bh - 14;
      ctx.fillStyle = act ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.28)"; Util.redondeado(ctx, x, y, bh, bh, 22); ctx.fill();
      ctx.fillStyle = lado ? "#2fae38" : "#e8384f"; ctx.font = `800 ${Math.round(bh * 0.45)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(txt, x + bh / 2, y + bh / 2 + 2);
    }
    if (estado === "listo") {
      ctx.fillStyle = "#1a3a6a"; ctx.font = "700 18px Fredoka, sans-serif";
      ctx.fillText(({ es: "Mantené ▶ para acelerar", en: "Hold ▶ to accelerate", pt: "Segure ▶ para acelerar" })[A.idioma], W / 2, H * 0.2);
    }
  }

  function actualizar() {
    const v = Object.values(dedos);
    gas = v.includes("gas"); freno = v.includes("freno");
    if ((gas || freno) && estado === "listo") estado = "juega";
  }
  function abajo(e) { const r = L.cv.getBoundingClientRect(); dedos[e.pointerId] = e.clientX - r.left > L.w / 2 ? "gas" : "freno"; try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} actualizar(); }
  function arriba(e) { delete dedos[e.pointerId]; actualizar(); }
  function tecla(e) {
    if (!L) return;
    const k = { ArrowRight: "gas", ArrowLeft: "freno", KeyD: "gas", KeyA: "freno" }[e.code]; if (!k) return;
    e.preventDefault();
    if (e.type === "keydown") dedos["k" + k] = k; else delete dedos["k" + k];
    actualizar();
  }

  App.registrar({
    id: "motos",
    nombre: { es: "Motos", en: "Hill Bike", pt: "Motos" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      window.addEventListener("keydown", tecla); window.addEventListener("keyup", tecla);
      empezar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("keydown", tecla); window.removeEventListener("keyup", tecla); },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
