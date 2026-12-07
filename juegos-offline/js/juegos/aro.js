// ── TIROS AL ARO ──
// Deslizá la pelota hacia arriba para tirar. Cuanto más rápido deslizás, más fuerte sale.
// Tenés 45 segundos. Cada 5 encestes el aro se empieza a mover. Encestar sin tocar el aro da doble.

(() => {
  let A, L, raf, tAnt, pelota, aro, puntos, record, tiempo, estado, toque, racha, textos, red;

  function empezar() {
    puntos = 0; racha = 0; tiempo = 45; estado = "listo"; textos = []; red = 0;
    aro = { x: 0, z: 1, y: 3.05, mov: 0, t: 0 };
    nuevaPelota(); A.sub(A.t("record") + ": " + record);
  }
  function nuevaPelota() { pelota = { x: (Math.random() - 0.5) * 1.2, y: 0, z: 0, vx: 0, vy: 0, vz: 0, vuela: false, toco: false, paso: false, giro: 0 }; }

  // proyección: z va de 0 (cerca) a 1 (aro)
  function proy(x, y, z) {
    const W = L.w, H = L.h, esc = 1 / (1 + z * 1.6), u = Math.min(W / 3.2, H / 6.5);
    return { sx: W / 2 + x * u * esc, sy: H * 0.86 - (z * H * 0.28) - y * u * esc * 0.8, e: esc, u };
  }

  function tirar(dx, dy, dtms) {
    const v = Math.min(2.6, (-dy / (L.h * 0.4)) * 2.2);
    if (dy > -30) return;
    pelota.vuela = true;
    pelota.vz = 1.15;
    pelota.vy = 3.2 + v * 2.4;
    pelota.vx = dx / L.w * 3.2;
    A.sonido("toque");
    if (estado === "listo") estado = "juega";
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (dt > 0) {
      if (estado === "juega") { tiempo -= dt; if (tiempo <= 0) return terminar(), (raf = requestAnimationFrame(bucle)); }
      // aro que se mueve
      if (puntos >= 5) { aro.t += dt; aro.x = Math.sin(aro.t * (0.8 + Math.min(1.5, (puntos - 5) * 0.08))) * Math.min(1.2, 0.4 + (puntos - 5) * 0.05); }
      red = Math.max(0, red - dt * 3);
      if (pelota.vuela) {
        const antes = { y: pelota.y, z: pelota.z };
        pelota.vy -= 9.8 * dt; pelota.x += pelota.vx * dt; pelota.y += pelota.vy * dt; pelota.z += pelota.vz * dt; pelota.giro += dt * 8;
        // al llegar a la profundidad del aro
        if (antes.z < aro.z && pelota.z >= aro.z) {
          const dxr = pelota.x - aro.x, dy = pelota.y - aro.y;
          if (pelota.vy < 0 && Math.abs(dy) < 0.45 && Math.abs(dxr) < 0.22) { encestar(); }
          else if (Math.abs(dy) < 0.4 && Math.abs(dxr) < 0.42) { // pega en el aro
            pelota.toco = true; A.sonido("caer");
            if (pelota.vy < 0 && Math.abs(dxr) < 0.32 && Math.random() < 0.55) encestar();
            else { pelota.vz = -0.6; pelota.vy = Math.abs(pelota.vy) * 0.4 + 1; pelota.vx = Math.sign(dxr || 1) * 1.2; }
          } else if (pelota.y < aro.y + 1.6 && pelota.y > aro.y - 0.2 && Math.abs(dxr) < 1.1 && pelota.vy > -1 && dy > 0.4) { // tablero
            pelota.vz = -0.5; pelota.vy *= 0.5; A.sonido("caer");
          }
        }
        if (pelota.y < -1.5 || pelota.z > 1.6 || pelota.z < -0.5) { if (!pelota.paso) { racha = 0; } nuevaPelota(); }
      }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function encestar() {
    pelota.paso = true; red = 1;
    const limpio = !pelota.toco;
    racha++;
    const p = (limpio ? 2 : 1) + (racha >= 3 ? 1 : 0);
    puntos += p;
    A.sonido(limpio ? "estrella" : "moneda");
    textos.push({ s: limpio ? (({ es: "¡Limpio!", en: "Swish!", pt: "Limpo!" })[A.idioma] + " +" + p) : "+" + p, t: performance.now() });
    pelota.vz = 0.05; pelota.vx = 0; pelota.vy = -1; pelota.x = aro.x;
    A.sub(A.t("puntos") + ": " + puntos + "  ·  " + A.t("record") + ": " + record);
  }
  function terminar() {
    estado = "fin"; tiempo = 0; A.sonido("gana");
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    A.ventana({ titulo: "⏱️", texto: txt, estrellas: puntos >= 40 ? 3 : puntos >= 25 ? 2 : puntos >= 12 ? 1 : 0, botones: [{ texto: A.t("otra_vez"), accion: empezar }] });
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, ahora = performance.now();
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2a1a5a"); g.addColorStop(0.55, "#5a2ab8"); g.addColorStop(0.56, "#c8864a"); g.addColorStop(1, "#e0a868");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 3;
    const p0 = proy(-1.6, 0, 0.2), p1 = proy(1.6, 0, 0.2); ctx.beginPath(); ctx.moveTo(p0.sx, p0.sy); ctx.lineTo(p1.sx, p1.sy); ctx.stroke();
    // tablero
    const tb = proy(aro.x, aro.y + 0.9, aro.z + 0.05), u = tb.u * tb.e;
    ctx.fillStyle = "rgba(255,255,255,.95)"; Util.redondeado(ctx, tb.sx - u * 0.95, tb.sy - u * 0.6, u * 1.9, u * 1.2, 8); ctx.fill();
    ctx.strokeStyle = "#ff4d1a"; ctx.lineWidth = 4; ctx.strokeRect(tb.sx - u * 0.95, tb.sy - u * 0.6, u * 1.9, u * 1.2);
    ctx.strokeRect(tb.sx - u * 0.3, tb.sy - u * 0.05, u * 0.6, u * 0.45);
    ctx.fillStyle = "#8a8f9e"; ctx.fillRect(tb.sx - 4, tb.sy + u * 0.6, 8, H);
    // pelota detrás o delante del aro
    const ar = proy(aro.x, aro.y, aro.z), ru = ar.u * ar.e;
    const detras = pelota.z > aro.z;
    const dibPelota = () => {
      const p = proy(pelota.x, pelota.y, pelota.z), r = 0.24 * p.u * p.e;
      ctx.fillStyle = "rgba(0,0,0,.2)"; const s = proy(pelota.x, 0, pelota.z); ctx.beginPath(); ctx.ellipse(s.sx, s.sy, r, r * 0.3, 0, 0, 7); ctx.fill();
      Util.bola(ctx, p.sx, p.sy, r, "#ff8a1a");
      ctx.strokeStyle = "#7a3a0a"; ctx.lineWidth = Math.max(1.5, r * 0.08);
      ctx.beginPath(); ctx.arc(p.sx, p.sy, r, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(p.sx - r * Math.cos(pelota.giro), p.sy - r * Math.sin(pelota.giro)); ctx.lineTo(p.sx + r * Math.cos(pelota.giro), p.sy + r * Math.sin(pelota.giro)); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(p.sx, p.sy, r * Math.abs(Math.sin(pelota.giro)), r, pelota.giro, 0, 7); ctx.stroke();
    };
    if (detras) dibPelota();
    // red
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 1.5;
    for (let i = 0; i <= 6; i++) { const k = i / 6, x0 = ar.sx - ru * 0.32 + k * ru * 0.64, x1 = ar.sx - ru * 0.2 + k * ru * 0.4; ctx.beginPath(); ctx.moveTo(x0, ar.sy); ctx.lineTo(x1 + Math.sin(ahora / 60) * red * 3, ar.sy + ru * 0.5 + red * 6); ctx.stroke(); }
    // aro
    ctx.strokeStyle = "#ff4d1a"; ctx.lineWidth = Math.max(3, ru * 0.06); ctx.beginPath(); ctx.ellipse(ar.sx, ar.sy, ru * 0.34, ru * 0.08, 0, 0, 7); ctx.stroke();
    if (!detras) dibPelota();
    textos = textos.filter((e) => ahora - e.t < 900);
    for (const e of textos) { const q = (ahora - e.t) / 900; ctx.globalAlpha = 1 - q; ctx.font = "800 28px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = "#6a1fb0"; ctx.fillStyle = "#ffd43b"; ctx.strokeText(e.s, W / 2, H * 0.4 - q * 40); ctx.fillText(e.s, W / 2, H * 0.4 - q * 40); ctx.globalAlpha = 1; }
    ctx.fillStyle = "#fff"; ctx.font = "800 26px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(puntos, 14, 10);
    ctx.textAlign = "right"; ctx.fillStyle = tiempo < 10 ? "#ff8a9a" : "#fff"; ctx.fillText("⏱ " + Math.ceil(Math.max(0, tiempo)), W - 14, 10);
    if (racha >= 3) { ctx.textAlign = "center"; ctx.fillStyle = "#ffd43b"; ctx.font = "800 16px Fredoka, sans-serif"; ctx.fillText("🔥 x" + racha, W / 2, 14); }
    if (estado === "listo") { ctx.textAlign = "center"; ctx.fillStyle = "#fff"; ctx.font = "700 18px Fredoka, sans-serif"; ctx.fillText(({ es: "Deslizá la pelota hacia arriba", en: "Swipe the ball up", pt: "Deslize a bola para cima" })[A.idioma], W / 2, H * 0.62); }
  }

  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) { if (pelota.vuela || estado === "fin") return; const [x, y] = pos(e); toque = { x, y, t: performance.now() }; }
  function arriba(e) {
    if (!toque) return;
    const [x, y] = pos(e); const t0 = toque; toque = null;
    tirar(x - t0.x, y - t0.y, performance.now() - t0.t);
  }

  App.registrar({
    id: "aro",
    nombre: { es: "Tiros al aro", en: "Basket Shot", pt: "Arremesso" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointerup", arriba);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
