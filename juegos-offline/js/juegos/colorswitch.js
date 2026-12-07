// ── CAMBIA COLOR (estilo Color Switch) ──
// Tocá para que la pelotita salte. Solo puede pasar por la parte del mismo color que ella.
// Las bolitas de colores le cambian el color. Las estrellas suman puntos.

(() => {
  const COLS = ["#ff2d8a", "#ffd43b", "#29d4d0", "#8a4dff"];
  let A, L, raf, tAnt, bola, obst, estado, puntos, record, cam, partes, sigY;

  function empezar() {
    bola = { y: 0, vy: 0, c: 0 };
    obst = []; partes = []; puntos = 0; cam = 0; estado = "listo"; sigY = 4.5;
    for (let i = 0; i < 4; i++) agregar();
    A.sub(A.t("record") + ": " + record);
  }

  function agregar() {
    const y = sigY, n = obst.length, tipo = n < 2 ? "aro" : ["aro", "aro", "doble", "barra", "cruz"][Math.floor(Math.random() * 5)];
    const vel = (1.4 + Math.min(1.6, n * 0.06)) * (Math.random() < 0.5 ? 1 : -1);
    obst.push({ tipo, y, r: tipo === "doble" ? 1.55 : 1.35, a: Math.random() * 6, vel, estrella: true });
    obst.push({ tipo: "cambio", y: y + (tipo === "doble" ? 2.4 : 2.2), usado: false });
    sigY = y + (tipo === "doble" ? 5.2 : 4.6);
  }

  // color de un aro en el ángulo dado
  const colorEn = (ang, giro) => { let a = (ang - giro) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return Math.floor(a / (Math.PI / 2)); };

  function choca(o) {
    const by = bola.y, br = 0.16, grosor = 0.2;
    if (o.tipo === "aro" || o.tipo === "doble") {
      const radios = o.tipo === "doble" ? [o.r, o.r - 0.35] : [o.r];
      for (const [k, r] of radios.entries()) {
        const giro = k ? -o.a : o.a;
        for (const [lado, ang] of [[1, -Math.PI / 2], [-1, Math.PI / 2]]) {
          const yAro = o.y - lado * r; // abajo (lado 1) y arriba (lado -1) en coordenadas que suben
          if (Math.abs(by - yAro) < br + grosor / 2) { if (colorEn(ang, giro) !== bola.c) return true; }
        }
      }
    } else if (o.tipo === "barra") {
      if (Math.abs(by - o.y) < br + 0.1) {
        // barra que se desliza: 4 colores de 1.2 de ancho cada uno, la bola está en x=0
        let x = ((-o.a * 0.8) % 4.8 + 4.8) % 4.8;
        if (Math.floor(x / 1.2) !== bola.c) return true;
      }
    } else if (o.tipo === "cruz") {
      // cruz que gira al costado: la bola pasa por x=0 y la cruz tiene centro en x=1.1
      for (let i = 0; i < 4; i++) {
        const a = o.a + (i * Math.PI) / 2;
        for (let d = 0.1; d < 1; d += 0.08) { const px = 1.1 + Math.cos(a) * d, py = o.y + Math.sin(a) * d; if (Math.hypot(px, py - by) < br + 0.07 && i !== bola.c) return true; }
      }
    }
    return false;
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      bola.vy -= 16 * dt; bola.y += bola.vy * dt;
      for (const o of obst) {
        if (o.vel) o.a += o.vel * dt;
        if (o.tipo === "cambio" && !o.usado && Math.abs(bola.y - o.y) < 0.3) { o.usado = true; let c; do { c = Math.floor(Math.random() * 4); } while (c === bola.c); bola.c = c; A.sonido("ok"); }
        if (o.estrella && o.tipo !== "cambio" && Math.abs(bola.y - o.y) < 0.3) { o.estrella = false; puntos++; A.sonido("estrella"); A.sub(A.t("puntos") + ": " + puntos + "  ·  " + A.t("record") + ": " + record); }
        if (o.tipo !== "cambio" && choca(o)) { morir(); break; }
      }
      if (bola.y < cam - 0.5) morir();
      cam = Math.max(cam, bola.y - 1.5);
      if (obst.length && obst[obst.length - 1].y < cam + 14) agregar();
      obst = obst.filter((o) => o.y > cam - 4);
    }
    for (const p of partes) { p.vy -= 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function morir() {
    if (estado !== "juega") return;
    estado = "fin"; A.sonido("error");
    for (let i = 0; i < 24; i++) partes.push({ x: 0, y: bola.y, vx: (Math.random() - 0.5) * 6, vy: Math.random() * 6, c: COLS[i % 4] });
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    setTimeout(() => { A.sonido("pierde"); A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }); }, 700);
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, u = Math.min(W / 4.2, H / 8), cx = W / 2;
    const Y = (y) => H * 0.72 - (y - cam) * u;
    ctx.fillStyle = "#1a1626"; ctx.fillRect(0, 0, W, H);
    for (const o of obst) {
      const y = Y(o.y); if (y < -u * 3 || y > H + u * 3) continue;
      if (o.tipo === "aro" || o.tipo === "doble") {
        const radios = o.tipo === "doble" ? [o.r, o.r - 0.35] : [o.r];
        radios.forEach((r, k) => { const giro = k ? -o.a : o.a; for (let i = 0; i < 4; i++) { ctx.strokeStyle = COLS[i]; ctx.lineWidth = u * 0.2; ctx.beginPath(); ctx.arc(cx, y, r * u, -(giro + (i + 1) * Math.PI / 2), -(giro + i * Math.PI / 2)); ctx.stroke(); } });
      } else if (o.tipo === "barra") {
        const off = ((-o.a * 0.8) % 4.8 + 4.8) % 4.8;
        for (let k = -2; k < 4; k++) for (let i = 0; i < 4; i++) { const x0 = cx + (k * 4.8 + i * 1.2 - off) * u; ctx.fillStyle = COLS[i]; ctx.fillRect(x0, y - u * 0.1, 1.2 * u + 1, u * 0.2); }
      } else if (o.tipo === "cruz") {
        for (let i = 0; i < 4; i++) { const a = o.a + (i * Math.PI) / 2; ctx.strokeStyle = COLS[i]; ctx.lineWidth = u * 0.16; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(cx + 1.1 * u, y); ctx.lineTo(cx + 1.1 * u + Math.cos(a) * u, y - Math.sin(a) * u); ctx.stroke(); }
      } else if (o.tipo === "cambio" && !o.usado) {
        for (let i = 0; i < 4; i++) { ctx.fillStyle = COLS[i]; ctx.beginPath(); ctx.moveTo(cx, y); ctx.arc(cx, y, u * 0.2, (i * Math.PI) / 2 + t / 400, ((i + 1) * Math.PI) / 2 + t / 400); ctx.fill(); }
      }
      if (o.estrella && o.tipo !== "cambio") { ctx.fillStyle = "#fff"; ctx.font = `${Math.round(u * 0.4)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("★", cx, y); }
    }
    if (estado !== "fin") { ctx.fillStyle = COLS[bola.c]; ctx.beginPath(); ctx.arc(cx, Y(bola.y), u * 0.16, 0, 7); ctx.fill(); }
    for (const p of partes) { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(cx + p.x * u, Y(p.y), u * 0.06, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#fff"; ctx.font = "800 30px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(puntos, 16, 12);
    if (estado === "listo") { ctx.textAlign = "center"; ctx.font = "700 18px Fredoka, sans-serif"; ctx.fillText(({ es: "Tocá para saltar", en: "Tap to jump", pt: "Toque para pular" })[A.idioma], cx, H * 0.85); }
  }

  function tocar() { if (estado === "listo") estado = "juega"; if (estado !== "juega") return; bola.vy = 6.2; A.sonido("toque"); }
  function tecla(e) { if (L && e.code === "Space") { e.preventDefault(); if (!e.repeat) tocar(); } }

  App.registrar({
    id: "colorswitch",
    nombre: { es: "Cambia color", en: "Color Jump", pt: "Troca cor" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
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
