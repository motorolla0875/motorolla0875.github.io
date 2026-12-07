// ── SALTARÍN (estilo Doodle Jump) ──
// El bichito rebota solo. Mantené apretado el lado izquierdo o derecho de la pantalla para moverlo.
// Subí lo más alto que puedas. Las plataformas marrones se rompen, las azules se mueven y los resortes te lanzan.

(() => {
  let A, L, raf, tAnt, pj, plats, cam, altura, record, estado, dedos, usarSensor, incl, enemigos;

  function empezar() {
    pj = { x: 0.5, y: 0.9, vy: -1.2, vx: 0, dir: 1, estira: 0 };
    plats = [{ x: 0.5, y: 1.0, t: "n" }]; cam = 0; altura = 0; estado = "juega"; dedos = {}; enemigos = [];
    let y = 1.0; while (y > -1.5) { y -= 0.09 + Math.random() * 0.06; agregar(y); }
    A.sub(A.t("record") + ": " + record);
  }
  function agregar(y) {
    const dif = Math.min(1, -y / 60), r = Math.random();
    const t = r < 0.08 + dif * 0.15 ? "m" : r < 0.16 + dif * 0.2 ? "r" : "n";
    const p = { x: 0.1 + Math.random() * 0.8, y, t, vx: t === "m" ? (Math.random() < 0.5 ? 0.25 : -0.25) * (1 + dif) : 0 };
    if (t === "n" && Math.random() < 0.06) p.resorte = true;
    plats.push(p);
    if (t === "r") { plats.push({ x: 0.1 + Math.random() * 0.8, y: y - 0.04, t: "n" }); }
    if (-y > 25 && Math.random() < 0.02 + dif * 0.03) enemigos.push({ x: Math.random(), y: y - 0.05, vx: 0.15, fase: Math.random() * 6 });
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      const lados = Object.values(dedos);
      let dirx = (lados.includes("der") ? 1 : 0) - (lados.includes("izq") ? 1 : 0);
      if (usarSensor) dirx = incl;
      pj.vx += (dirx * 1.05 - pj.vx) * Math.min(1, dt * 8);
      if (dirx) pj.dir = Math.sign(dirx);
      pj.x += pj.vx * dt;
      if (pj.x < -0.05) pj.x = 1.05; if (pj.x > 1.05) pj.x = -0.05;
      const antes = pj.y;
      pj.vy += 2.6 * dt; pj.y += pj.vy * dt;
      pj.estira = Math.max(0, pj.estira - dt * 4);
      if (pj.vy > 0) for (const p of plats) {
        if (p.roto) continue;
        if (antes <= p.y - 0.005 && pj.y >= p.y - 0.005 && Math.abs(pj.x - p.x) < 0.1) {
          if (p.t === "r") { p.roto = true; p.cae = 0; A.sonido("caer"); continue; }
          pj.y = p.y - 0.005; pj.vy = p.resorte ? -2.6 : -1.45; pj.estira = 1;
          A.sonido(p.resorte ? "estrella" : "toque");
          break;
        }
      }
      for (const p of plats) { if (p.t === "m") { p.x += p.vx * dt; if (p.x < 0.08 || p.x > 0.92) p.vx *= -1; } if (p.roto) p.cae += dt; }
      for (const e of enemigos) { e.fase += dt; e.x = 0.5 + Math.sin(e.fase) * 0.35;
        if (Math.hypot(e.x - pj.x, e.y - pj.y) < 0.07) { if (pj.vy > 0 && pj.y < e.y) { e.muerto = true; pj.vy = -1.6; A.sonido("pop"); } else return perder(), (raf = requestAnimationFrame(bucle)); } }
      enemigos = enemigos.filter((e) => !e.muerto && e.y < cam + 1.6);
      // la cámara sube con el jugador
      if (pj.y < cam + 0.45) cam = pj.y - 0.45;
      altura = Math.max(altura, Math.floor(-cam * 100));
      let alto = Math.min(...plats.map((p) => p.y));
      while (alto > cam - 0.4) { alto -= 0.09 + Math.random() * (0.06 + Math.min(0.08, -cam / 400)); agregar(alto); }
      plats = plats.filter((p) => p.y < cam + 1.6 && !(p.roto && p.cae > 1));
      if (pj.y > cam + 1.45) perder();
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function perder() {
    if (estado !== "juega") return;
    estado = "fin"; A.sonido("pierde");
    let txt = A.t("puntos") + ": " + altura;
    if (altura > record) { record = altura; A.guardar("record", altura); txt = A.t("nuevo_record") + "  " + altura; }
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 400);
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, s = Math.min(W, H / 1.45), x0 = (W - s) / 2;
    const X = (x) => x0 + x * s, Y = (y) => (y - cam) * s;
    // papel cuadriculado
    ctx.fillStyle = "#fdf8ec"; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(120,160,220,.25)"; ctx.lineWidth = 1;
    const g = s / 20, off = ((-cam * s) % g + g) % g;
    for (let y = off - g; y < H; y += g) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    for (let x = 0; x < W; x += g) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (const p of plats) {
      const x = X(p.x), y = Y(p.y) + (p.roto ? p.cae * p.cae * s : 0), w = s * 0.17, h = s * 0.03;
      ctx.save(); if (p.roto) { ctx.translate(x, y); ctx.rotate(p.cae * 0.6); ctx.translate(-x, -y); }
      ctx.fillStyle = p.t === "m" ? "#3d8bff" : p.t === "r" ? "#a8743a" : "#5ec94a";
      Util.redondeado(ctx, x - w / 2, y, w, h, h / 2); ctx.fill();
      ctx.strokeStyle = "rgba(0,0,0,.35)"; ctx.lineWidth = 2; ctx.stroke();
      if (p.t === "r") { ctx.strokeStyle = "#6b3e14"; ctx.beginPath(); ctx.moveTo(x - w * 0.1, y); ctx.lineTo(x + w * 0.05, y + h); ctx.stroke(); }
      ctx.restore();
      if (p.resorte) { ctx.strokeStyle = "#8a8f9e"; ctx.lineWidth = 3; ctx.beginPath(); for (let k = 0; k < 4; k++) ctx.lineTo(x + (k % 2 ? 6 : -6), y - k * 4); ctx.stroke(); }
    }
    for (const e of enemigos) {
      const x = X(e.x), y = Y(e.y), r = s * 0.045;
      ctx.fillStyle = "#a45bff"; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2 + t / 300; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 1.1, y + Math.sin(a) * r * 1.1, r * 0.3, 0, 7); ctx.fill(); }
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.1, r * 0.25, 0, 7); ctx.arc(x + r * 0.35, y - r * 0.1, r * 0.25, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.1, r * 0.12, 0, 7); ctx.arc(x + r * 0.35, y - r * 0.1, r * 0.12, 0, 7); ctx.fill();
    }
    // personaje
    const px = X(pj.x), py = Y(pj.y), r = s * 0.05, est = 1 + pj.estira * 0.15;
    ctx.save(); ctx.translate(px, py); ctx.scale(pj.dir * (1 / est), est);
    ctx.fillStyle = "#3a8a2a"; ctx.fillRect(-r * 0.6, -r * 0.4, r * 0.25, r * 0.4); ctx.fillRect(r * 0.2, -r * 0.4, r * 0.25, r * 0.4);
    ctx.fillStyle = "#c8e050"; ctx.beginPath(); ctx.ellipse(0, -r * 1.2, r * 0.9, r * 0.95, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = "#3a6a1a"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#c8e050"; Util.redondeado(ctx, r * 0.5, -r * 1.35, r * 0.8, r * 0.35, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(r * 0.2, -r * 1.5, r * 0.14, 0, 7); ctx.arc(r * 0.5, -r * 1.5, r * 0.14, 0, 7); ctx.fill();
    ctx.restore();
    ctx.fillStyle = "#3a2a6a"; ctx.font = "800 26px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(altura, 12, 8);
  }

  function lado(e) { const r = L.cv.getBoundingClientRect(); return e.clientX - r.left < L.w / 2 ? "izq" : "der"; }
  function abajo(e) { dedos[e.pointerId] = lado(e); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }
  function mueve(e) { if (e.pointerId in dedos) dedos[e.pointerId] = lado(e); }
  function arriba(e) { delete dedos[e.pointerId]; }
  function sensor(e) { if (e.gamma != null && usarSensor) incl = Math.max(-1, Math.min(1, e.gamma / 25)); }
  async function activarSensor() {
    try { if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") { const r = await DeviceOrientationEvent.requestPermission(); if (r !== "granted") return; } usarSensor = !usarSensor; incl = 0; botones(); } catch (er) {}
  }
  function botones() { A.acciones([{ texto: usarSensor ? ({ es: "USAR EL DEDO", en: "USE FINGER", pt: "USAR O DEDO" })[A.idioma] : ({ es: "INCLINAR CELULAR", en: "TILT PHONE", pt: "INCLINAR CELULAR" })[A.idioma], clase: "azul", accion: activarSensor }]); }
  function tecla(e) { if (!L) return; const k = { ArrowLeft: "izq", ArrowRight: "der" }[e.code]; if (!k) return; e.preventDefault(); if (e.type === "keydown") dedos["t" + k] = k; else delete dedos["t" + k]; }

  App.registrar({
    id: "saltarin",
    nombre: { es: "Saltarín", en: "Jumper", pt: "Saltitante" },
    iniciar(api) {
      A = api; record = A.leer("record", 0); usarSensor = false; incl = 0;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      window.addEventListener("deviceorientation", sensor);
      window.addEventListener("keydown", tecla); window.addEventListener("keyup", tecla);
      botones(); empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("deviceorientation", sensor); window.removeEventListener("keydown", tecla); window.removeEventListener("keyup", tecla); },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
