// ── CUCHILLOS (estilo Knife Hit) ──
// El tronco gira. Tocá para tirar un cuchillo. Si pega contra otro cuchillo clavado, perdés.
// Clavá todos para romper el tronco. Las manzanas dan puntos extra. Cada 5 troncos viene un jefe.

(() => {
  let A, L, raf, tAnt, etapa, quedan, clavados, manzanas, rot, vel, patron, tiempo, vuela, estado, record, puntos, pedazos, rebote, temblor, golpe;

  function m() {
    const W = Math.min(L.w, 460), R = W * 0.2;
    return { W, cx: L.w / 2, cy: L.h * 0.33, R, largo: R * 0.95, ancho: R * 0.16, by: L.h - 90 };
  }

  function armarEtapa(n) {
    const jefe = n % 5 === 0;
    quedan = jefe ? 9 : Math.min(5 + Math.floor(n / 2), 9);
    clavados = []; manzanas = []; pedazos = []; vuela = null; rebote = null; tiempo = 0;
    const pre = jefe ? 3 : Math.min(Math.floor((n - 1) / 2), 4);
    for (let i = 0; i < pre; i++) {
      for (let k = 0; k < 30; k++) { const a = Math.random() * Math.PI * 2; if (clavados.every((c) => Math.abs(dif(a, c)) > 0.5)) { clavados.push(a); break; } }
    }
    const nm = Math.random() < 0.6 ? 1 + Math.floor(Math.random() * 2) : 0;
    for (let i = 0; i < nm; i++) {
      for (let k = 0; k < 30; k++) { const a = Math.random() * Math.PI * 2; if (clavados.every((c) => Math.abs(dif(a, c)) > 0.4) && manzanas.every((c) => Math.abs(dif(a, c)) > 0.5)) { manzanas.push(a); break; } }
    }
    patron = jefe ? 3 : n < 3 ? 0 : (n % 3);
    vel = (jefe ? 2.6 : 1.6 + Math.min(n * 0.08, 1.2)) * (Math.random() < 0.5 ? 1 : -1);
    estado = "juega";
    sub();
  }
  const dif = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

  function velocidad(t) {
    if (patron === 0) return vel;
    if (patron === 1) return vel * (0.4 + Math.abs(Math.sin(t * 0.9)) * 1.3);
    if (patron === 2) return vel * Math.sin(t * 0.7) * 1.6;
    return vel * (Math.sin(t * 1.3) > 0 ? 1.4 : -0.9);
  }

  function empezar() { etapa = 1; puntos = 0; rot = 0; temblor = 0; armarEtapa(1); }
  function sub() { A.sub((etapa % 5 === 0 ? "👑 " : "") + ({ es: "Etapa", en: "Stage", pt: "Etapa" })[A.idioma] + " " + etapa + "  ·  🍎 " + puntos); }

  function tirar() {
    if (estado !== "juega" || vuela || quedan <= 0) return;
    const M = m();
    vuela = { y: M.by };
    quedan--;
    A.sonido("toque");
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const M = m();
    if (estado === "juega" || estado === "rompe") {
      tiempo += dt;
      rot += velocidad(tiempo) * dt;
    }
    if (vuela && estado === "juega") {
      vuela.y -= 2600 * dt;
      if (vuela.y <= M.cy + M.R) {
        const a = Math.PI / 2 - rot;
        if (clavados.some((c) => Math.abs(dif(a, c)) < 0.17)) {
          rebote = { x: M.cx, y: M.cy + M.R + M.largo * 0.5, vx: (Math.random() - 0.5) * 300, vy: 300, r: 0, t: performance.now() };
          vuela = null; estado = "fin";
          A.sonido("error"); navigator.vibrate && navigator.vibrate(120);
          perder();
        } else {
          clavados.push(a); vuela = null; temblor = 1; golpe = performance.now();
          A.sonido("caer");
          const mz = manzanas.findIndex((c) => Math.abs(dif(a, c)) < 0.22);
          if (mz >= 0) { manzanas.splice(mz, 1); puntos += 2; A.sonido("moneda"); }
          if (quedan === 0) romperTronco(M);
          sub();
        }
      }
    }
    temblor = Math.max(0, temblor - dt * 8);
    for (const p of pedazos) { p.vy += 1600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; }
    if (rebote) { rebote.vy += 2200 * dt; rebote.x += rebote.vx * dt; rebote.y += rebote.vy * dt; rebote.r += 9 * dt; }
    dibujar(M);
    raf = requestAnimationFrame(bucle);
  }

  function romperTronco(M) {
    estado = "rompe";
    A.sonido("limpiar");
    for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2; pedazos.push({ x: M.cx, y: M.cy, vx: Math.cos(a) * 380, vy: Math.sin(a) * 380 - 400, r: 0, vr: (Math.random() - 0.5) * 10, a0: a, tipo: "tronco" }); }
    for (const c of clavados) pedazos.push({ x: M.cx + Math.cos(c + rot) * M.R, y: M.cy + Math.sin(c + rot) * M.R, vx: Math.cos(c + rot) * 450, vy: Math.sin(c + rot) * 450 - 300, r: c + rot, vr: (Math.random() - 0.5) * 14, tipo: "cuchillo" });
    clavados = [];
    setTimeout(() => {
      if (!L) return;
      etapa++;
      if (etapa - 1 > record) { record = etapa - 1; A.guardar("record", record); }
      if ((etapa - 1) % 5 === 0) A.sonido("premio");
      armarEtapa(etapa);
    }, 900);
  }

  function perder() {
    let txt = ({ es: "Llegaste a la etapa", en: "You reached stage", pt: "Você chegou à etapa" })[A.idioma] + " " + etapa;
    if (etapa > record) { record = etapa; A.guardar("record", record); txt = A.t("nuevo_record") + "  " + etapa; }
    A.sonido("pierde");
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 700);
  }

  function cuchillo(ctx, x, y, ang, M) {
    // dibuja un cuchillo con la punta en (x,y) apuntando hacia "ang"
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang + Math.PI / 2);
    const l = M.largo, w = M.ancho;
    ctx.fillStyle = "#e8edf5"; ctx.strokeStyle = "#7a8399"; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w / 2, l * 0.18); ctx.lineTo(w / 2, l * 0.55); ctx.lineTo(-w / 2, l * 0.55); ctx.lineTo(-w / 2, l * 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.8)"; ctx.fillRect(-w * 0.35, l * 0.15, w * 0.18, l * 0.38);
    ctx.fillStyle = "#4b4f5c"; ctx.fillRect(-w * 0.75, l * 0.55, w * 1.5, l * 0.07);
    ctx.fillStyle = "#3a2a6a"; Util.redondeado(ctx, -w * 0.45, l * 0.62, w * 0.9, l * 0.38, w * 0.4); ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(-w * 0.2, l * 0.66, w * 0.15, l * 0.3);
    ctx.restore();
  }

  function tronco(ctx, M, jefe) {
    const R = M.R;
    const g = ctx.createRadialGradient(-R * 0.3, -R * 0.3, R * 0.1, 0, 0, R);
    g.addColorStop(0, jefe ? "#d9a0ff" : "#e0a868"); g.addColorStop(1, jefe ? "#6a2aa8" : "#9a5a24");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, R, 0, 7); ctx.fill();
    ctx.lineWidth = R * 0.08; ctx.strokeStyle = jefe ? "#4a1a7a" : "#6b3e14"; ctx.stroke();
    ctx.lineWidth = 2; ctx.strokeStyle = jefe ? "rgba(255,255,255,.25)" : "rgba(107,62,20,.45)";
    for (const k of [0.3, 0.55, 0.78]) { ctx.beginPath(); ctx.arc(0, 0, R * k, 0.3, 5.9); ctx.stroke(); }
    if (jefe) { ctx.fillStyle = "#ffd43b"; ctx.font = `${R * 0.6}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("👑", 0, 0); }
  }

  function dibujar(M) {
    const { ctx } = L, ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    const jefe = etapa % 5 === 0;
    // fondo con luz
    const g = ctx.createRadialGradient(M.cx, M.cy, 10, M.cx, M.cy, L.h * 0.7);
    g.addColorStop(0, jefe ? "rgba(255,80,120,.35)" : "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, L.w, L.h);
    if (estado !== "rompe") {
      const off = temblor * 6;
      ctx.save(); ctx.translate(M.cx, M.cy - off);
      // cuchillos clavados (detrás del tronco)
      for (const c of clavados) { const a = c + rot; cuchillo(ctx, Math.cos(a) * M.R * 0.65, Math.sin(a) * M.R * 0.65, a + Math.PI, M); }
      // manzanas en el borde
      for (const c of manzanas) {
        const a = c + rot, x = Math.cos(a) * M.R * 1.12, y = Math.sin(a) * M.R * 1.12;
        Util.bola(ctx, x, y, M.R * 0.16, "#ff3b4e");
        ctx.fillStyle = "#3ccf4e"; ctx.beginPath(); ctx.ellipse(x + 4, y - M.R * 0.17, 5, 2.5, -0.5, 0, 7); ctx.fill();
      }
      ctx.rotate(rot);
      tronco(ctx, M, jefe);
      ctx.restore();
    }
    for (const p of pedazos) {
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      if (p.tipo === "tronco") { ctx.fillStyle = jefe ? "#a45bff" : "#c98b4a"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, M.R, p.a0, p.a0 + 1.05); ctx.closePath(); ctx.fill(); ctx.strokeStyle = "#6b3e14"; ctx.lineWidth = 3; ctx.stroke(); }
      else cuchillo(ctx, 0, 0, Math.PI, M);
      ctx.restore();
    }
    if (vuela) cuchillo(ctx, M.cx, vuela.y, -Math.PI / 2, M);
    else if (estado === "juega" && quedan > 0) cuchillo(ctx, M.cx, M.by, -Math.PI / 2, M);
    if (rebote) { ctx.save(); ctx.translate(rebote.x, rebote.y); ctx.rotate(rebote.r); cuchillo(ctx, 0, -M.largo / 2, -Math.PI / 2, M); ctx.restore(); }
    // cuchillos que quedan
    for (let i = 0; i < quedan + (vuela ? 0 : 0); i++) {
      ctx.save(); ctx.globalAlpha = i === 0 && !vuela ? 1 : 0.85;
      ctx.translate(30, L.h - 70 - i * 30); ctx.scale(0.7, 0.7); cuchillo(ctx, 0, 0, -Math.PI / 2 + 0.0001 - Math.PI / 2 * 0 + Math.PI / 2 * 0, { largo: 60, ancho: 14 });
      ctx.restore();
    }
    // estrellitas al clavar
    if (golpe && ahora - golpe < 200) { const q = (ahora - golpe) / 200; ctx.fillStyle = `rgba(255,255,255,${1 - q})`; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + Math.PI / 2 + (i - 2) * 0.5; ctx.beginPath(); ctx.arc(M.cx + Math.cos(a) * (M.R + q * 30) * 0.3, M.cy + M.R + q * 20, 3, 0, 7); ctx.fill(); } }
    if (jefe && estado === "juega" && tiempo < 1.2) {
      ctx.fillStyle = "#ffd43b"; ctx.font = "800 32px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = "#6a1fb0";
      const s = ({ es: "¡JEFE!", en: "BOSS!", pt: "CHEFE!" })[A.idioma];
      ctx.strokeText(s, M.cx, L.h * 0.62); ctx.fillText(s, M.cx, L.h * 0.62);
    }
  }

  App.registrar({
    id: "cuchillos",
    nombre: { es: "Cuchillos", en: "Knife Throw", pt: "Facas" },
    iniciar(api) {
      A = api;
      record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tirar);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
