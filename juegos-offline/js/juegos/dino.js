// ── DINOSAURIO (corredor sin fin, como el de Chrome sin internet) ──
// Tocá para saltar (mantené apretado para saltar más alto). Deslizá hacia abajo para agacharte.
// Esquivá cactus y pájaros. Cada vez va más rápido.

(() => {
  let A, L, raf, tAnt, estado, dino, obs, nubes, vel, puntos, record, sigObs, apretado, y0, noche, nocheK, finT, paso, hito;
  const TX = {
    empezar: { es: "Tocá para saltar", en: "Tap to jump", pt: "Toque para pular" },
    abajo: { es: "Deslizá abajo para agacharte", en: "Swipe down to duck", pt: "Deslize para baixo para abaixar" },
  };

  function m() {
    const W = L.w, H = L.h;
    const u = Math.min(W / 12, H / 14, 40);
    return { W, H, u, suelo: H * 0.72 };
  }

  function empezar() {
    estado = "listo";
    dino = { y: 0, vy: 0, abajo: false, t: 0 };
    obs = []; puntos = 0; vel = 0; sigObs = 0; noche = false; nocheK = 0; paso = 0; hito = 100;
    nubes = Array.from({ length: 4 }, (_, i) => ({ x: Math.random(), y: 0.08 + Math.random() * 0.3, k: 0.6 + Math.random() * 0.6 }));
    sub();
  }
  function sub() { A.sub(A.t("record") + ": " + record); }

  function saltar() {
    if (estado === "listo") { estado = "juega"; }
    if (estado !== "juega") return;
    if (dino.y <= 0.001) { dino.vy = 19; dino.y = 0.001; A.sonido("toque"); }
  }

  function nuevoObs(M) {
    const r = Math.random();
    if (puntos > 250 && r < 0.28) {
      const alt = [0.35, 1.35, 2.5][Math.floor(Math.random() * 3)];
      obs.push({ tipo: "pajaro", x: M.W / M.u + 1, y: alt, w: 1.4, h: 0.8 });
    } else {
      const n = 1 + Math.floor(Math.random() * Math.min(3, 1 + puntos / 200));
      const grande = Math.random() < 0.45;
      obs.push({ tipo: "cactus", x: M.W / M.u + 1, y: 0, w: n * (grande ? 0.75 : 0.55), h: grande ? 1.6 : 1.1, n, grande });
    }
  }

  function choca(M) {
    const dw = dino.abajo && dino.y < 0.01 ? 1.9 : 1.25, dh = dino.abajo && dino.y < 0.01 ? 0.95 : 1.55;
    const dx = 1.4 + 0.15, dy = dino.y;
    for (const o of obs) {
      const ax = o.x + 0.12, aw = o.w - 0.24, ay = o.y + 0.08, ah = o.h - 0.2;
      if (dx < ax + aw && dx + dw - 0.3 > ax && dy < ay + ah && dy + dh - 0.15 > ay) return true;
    }
    return false;
  }

  function perder() {
    estado = "fin"; finT = performance.now();
    A.sonido("pierde");
    const p = Math.floor(puntos);
    let txt = A.t("puntos") + ": " + p;
    if (p > record) { record = p; A.guardar("record", p); txt = A.t("nuevo_record") + "  " + p; }
    sub();
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: () => { empezar(); estado = "juega"; } }] }), 500);
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.04, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const M = m();
    if (estado === "juega") {
      vel = Math.min(17, 8 + puntos / 90);
      // salto (si mantiene apretado sube más)
      if (dino.y > 0 || dino.vy > 0) {
        const g = apretado && dino.vy > 0 ? 38 : dino.abajo ? 160 : 70;
        dino.vy -= g * dt;
        dino.y += dino.vy * dt;
        if (dino.y <= 0) { dino.y = 0; dino.vy = 0; }
      }
      dino.t += dt * vel;
      for (const o of obs) o.x -= vel * dt * (o.tipo === "pajaro" ? 1.12 : 1);
      obs = obs.filter((o) => o.x > -3);
      sigObs -= vel * dt;
      if (sigObs <= 0) { nuevoObs(M); sigObs = vel * (0.55 + Math.random() * 0.9) + 4; }
      for (const n of nubes) { n.x -= dt * 0.03 * n.k; if (n.x < -0.2) { n.x = 1.2; n.y = 0.08 + Math.random() * 0.3; } }
      puntos += dt * vel * 1.2;
      paso = (paso + vel * dt) % 2;
      if (puntos >= hito) { hito += 100; A.sonido("estrella"); }
      if (Math.floor(puntos / 700) % 2 === 1 !== noche) noche = !noche;
      if (choca(M)) perder();
    }
    nocheK += ((noche ? 1 : 0) - nocheK) * Math.min(1, dt * 2);
    dibujar(M);
    raf = requestAnimationFrame(bucle);
  }

  const mezcla = (a, b, k) => {
    const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
    return "rgb(" + pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(",") + ")";
  };

  function dibujar(M) {
    const { ctx } = L, { W, H, u, suelo } = M, k = nocheK;
    const cielo = ctx.createLinearGradient(0, 0, 0, suelo);
    cielo.addColorStop(0, mezcla("#7fd3ff", "#1a1446", k));
    cielo.addColorStop(1, mezcla("#e8f8ff", "#4a2d7a", k));
    ctx.fillStyle = cielo; ctx.fillRect(0, 0, W, suelo);
    // sol / luna
    ctx.fillStyle = k > 0.5 ? "#fff6d0" : "#ffe066";
    ctx.beginPath(); ctx.arc(W * 0.82, H * 0.13, u * 0.7, 0, 7); ctx.fill();
    if (k > 0.5) { ctx.fillStyle = mezcla("#7fd3ff", "#1a1446", k); ctx.beginPath(); ctx.arc(W * 0.82 + u * 0.3, H * 0.13 - u * 0.15, u * 0.6, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255," + (k * 0.8) + ")"; for (let i = 0; i < 18; i++) ctx.fillRect((i * 97) % W, (i * 53) % (suelo * 0.6), 2, 2); }
    // nubes
    ctx.fillStyle = "rgba(255,255,255," + (0.9 - k * 0.6) + ")";
    for (const n of nubes) {
      const x = n.x * W, y = n.y * H, r = u * 0.45 * n.k;
      ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.arc(x + r, y - r * 0.5, r * 1.2, 0, 7); ctx.arc(x + r * 2.2, y, r, 0, 7); ctx.fill();
    }
    // suelo
    const tierra = ctx.createLinearGradient(0, suelo, 0, H);
    tierra.addColorStop(0, mezcla("#f2c27a", "#6b4a8a", k)); tierra.addColorStop(1, mezcla("#d99a4e", "#3d2a5a", k));
    ctx.fillStyle = tierra; ctx.fillRect(0, suelo, W, H - suelo);
    ctx.fillStyle = mezcla("#c98a3e", "#2a1d40", k); ctx.fillRect(0, suelo, W, 3);
    const off = ((dino ? dino.t : 0) * u) % (u * 3);
    ctx.fillStyle = mezcla("#b97a32", "#2a1d40", k);
    for (let x = -off; x < W; x += u * 3) { ctx.fillRect(x, suelo + u * 0.35, u * 0.5, 3); ctx.fillRect(x + u * 1.6, suelo + u * 0.8, u * 0.3, 3); }
    // obstáculos
    for (const o of obs) {
      const x = o.x * u, y = suelo - o.y * u;
      if (o.tipo === "cactus") {
        for (let i = 0; i < o.n; i++) {
          const cw = (o.w / o.n) * u, cx = x + i * cw + cw / 2, ch = o.h * u * (i % 2 ? 0.85 : 1);
          ctx.fillStyle = "#2f9e44"; ctx.strokeStyle = "#1d6b2c"; ctx.lineWidth = 2;
          Util.redondeado(ctx, cx - cw * 0.22, y - ch, cw * 0.44, ch, cw * 0.22); ctx.fill(); ctx.stroke();
          Util.redondeado(ctx, cx - cw * 0.48, y - ch * 0.7, cw * 0.18, ch * 0.32, cw * 0.09); ctx.fill(); ctx.stroke();
          Util.redondeado(ctx, cx + cw * 0.3, y - ch * 0.8, cw * 0.18, ch * 0.36, cw * 0.09); ctx.fill(); ctx.stroke();
          ctx.fillStyle = "rgba(255,255,255,.3)"; ctx.fillRect(cx - cw * 0.1, y - ch + 4, 2, ch - 8);
        }
      } else {
        const ala = Math.sin(performance.now() / 90) > 0;
        ctx.fillStyle = "#a45bff"; ctx.strokeStyle = "#5a24a8"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.ellipse(x + o.w * u * 0.5, y - o.h * u * 0.5, o.w * u * 0.42, o.h * u * 0.28, 0, 0, 7); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(x + o.w * u * 0.35, y - o.h * u * 0.5); ctx.lineTo(x + o.w * u * 0.75, y - o.h * u * (ala ? 1.15 : -0.05)); ctx.lineTo(x + o.w * u * 0.65, y - o.h * u * 0.5); ctx.closePath(); ctx.fill(); ctx.stroke();
        ctx.fillStyle = "#ffc531"; ctx.beginPath(); ctx.moveTo(x, y - o.h * u * 0.55); ctx.lineTo(x + o.w * u * 0.15, y - o.h * u * 0.65); ctx.lineTo(x + o.w * u * 0.15, y - o.h * u * 0.45); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x + o.w * u * 0.22, y - o.h * u * 0.6, 3, 0, 7); ctx.fill();
      }
    }
    // dino
    dibujarDino(ctx, 1.4 * u, suelo - dino.y * u, u);
    // puntos
    ctx.fillStyle = k > 0.5 ? "#fff" : "#3a2a6a";
    ctx.font = `700 ${Math.round(u * 0.7)}px Fredoka, sans-serif`; ctx.textAlign = "right"; ctx.textBaseline = "top";
    ctx.fillText(String(Math.floor(puntos)).padStart(5, "0"), W - 14, 12);
    if (estado === "listo") {
      ctx.textAlign = "center"; ctx.fillStyle = "#3a2a6a";
      ctx.font = `700 ${Math.round(u * 0.75)}px Fredoka, sans-serif`; ctx.fillText(A.tx(TX.empezar), W / 2, H * 0.3);
      ctx.font = `600 ${Math.round(u * 0.45)}px Fredoka, sans-serif`; ctx.fillText(A.tx(TX.abajo), W / 2, H * 0.3 + u);
    }
  }

  function dibujarDino(ctx, x, yPie, u) {
    const ag = dino.abajo && dino.y < 0.01 && estado === "juega", muerto = estado === "fin";
    const verde = "#38c75a", oscuro = "#1d7a30";
    ctx.lineWidth = 2.5; ctx.strokeStyle = oscuro;
    const pierna = dino.y > 0.01 || estado !== "juega" ? 0 : (paso < 1 ? 1 : -1);
    ctx.fillStyle = verde;
    // piernas
    const py = yPie - u * 0.35;
    ctx.fillRect(x + u * 0.35, py - (pierna > 0 ? u * 0.08 : 0), u * 0.2, u * 0.35);
    ctx.fillRect(x + u * 0.75, py - (pierna < 0 ? u * 0.08 : 0), u * 0.2, u * 0.35);
    if (ag) {
      Util.redondeado(ctx, x, yPie - u * 0.95, u * 1.6, u * 0.7, u * 0.3); ctx.fill(); ctx.stroke();
      Util.redondeado(ctx, x + u * 1.25, yPie - u * 1.05, u * 0.75, u * 0.55, u * 0.22); ctx.fill(); ctx.stroke();
      ojo(ctx, x + u * 1.7, yPie - u * 0.88, u, muerto);
      return;
    }
    // cola
    ctx.beginPath(); ctx.moveTo(x + u * 0.15, yPie - u * 0.9); ctx.lineTo(x - u * 0.35, yPie - u * 0.75); ctx.lineTo(x + u * 0.2, yPie - u * 0.55); ctx.closePath(); ctx.fill(); ctx.stroke();
    // cuerpo
    Util.redondeado(ctx, x + u * 0.1, yPie - u * 1.15, u * 1.0, u * 0.85, u * 0.35); ctx.fill(); ctx.stroke();
    // panza
    ctx.fillStyle = "#b8f5c4"; Util.redondeado(ctx, x + u * 0.45, yPie - u * 0.85, u * 0.5, u * 0.5, u * 0.22); ctx.fill();
    // cabeza
    ctx.fillStyle = verde;
    Util.redondeado(ctx, x + u * 0.55, yPie - u * 1.7, u * 0.9, u * 0.7, u * 0.28); ctx.fill(); ctx.stroke();
    ojo(ctx, x + u * 1.1, yPie - u * 1.45, u, muerto);
    ctx.strokeStyle = oscuro; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + u * 1.15, yPie - u * 1.18); ctx.lineTo(x + u * 1.38, yPie - u * 1.18); ctx.stroke();
    // brazo
    ctx.fillStyle = verde; ctx.fillRect(x + u * 0.95, yPie - u * 0.85, u * 0.22, u * 0.12);
  }
  function ojo(ctx, x, y, u, muerto) {
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(x, y, u * 0.15, 0, 7); ctx.fill();
    if (muerto) { ctx.strokeStyle = "#1a1030"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 4, y - 4); ctx.lineTo(x + 4, y + 4); ctx.moveTo(x + 4, y - 4); ctx.lineTo(x - 4, y + 4); ctx.stroke(); }
    else { ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(x + u * 0.04, y, u * 0.07, 0, 7); ctx.fill(); }
  }

  function abajo(e) {
    if (estado === "fin") return;
    y0 = e.clientY; apretado = true;
    saltar();
  }
  function mueve(e) {
    if (y0 == null || estado !== "juega") return;
    if (e.clientY - y0 > 22) { dino.abajo = true; apretado = false; }
  }
  function arriba() { y0 = null; apretado = false; if (dino) dino.abajo = false; }
  function tecla(e) {
    if (!L) return;
    if (e.type === "keydown") {
      if (e.code === "Space" || e.code === "ArrowUp") { e.preventDefault(); if (!e.repeat) { apretado = true; saltar(); } }
      if (e.code === "ArrowDown") { e.preventDefault(); if (estado === "juega") dino.abajo = true; }
    } else {
      if (e.code === "Space" || e.code === "ArrowUp") apretado = false;
      if (e.code === "ArrowDown" && dino) dino.abajo = false;
    }
  }

  App.registrar({
    id: "dino",
    nombre: { es: "Dinosaurio", en: "Dino Run", pt: "Dinossauro" },
    iniciar(api) {
      A = api;
      record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      window.addEventListener("keydown", tecla);
      window.addEventListener("keyup", tecla);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("keydown", tecla); window.removeEventListener("keyup", tecla); },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
