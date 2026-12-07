// ── CABEZONES FÚTBOL ──
// Movete con ◀ ▶, saltá con ⬆ y pateá con ⚽. Cabeceá y meté más goles que el rival en 60 segundos.
// En modo 2 jugadores, el de la izquierda usa los botones de la izquierda y el de la derecha los de la derecha.

(() => {
  const AN = 12, AL = 8, ARCO_AL = 3.3, ARCO_AN = 1.3, BR = 0.42, G = 20;
  let A, L, raf, tAnt, nivel, modo, j1, j2, pelota, goles, tiempo, estado, pausa, botonesP, dedos, gritoT;
  const TX = {
    uno: { es: "1 JUGADOR", en: "1 PLAYER", pt: "1 JOGADOR" },
    dos: { es: "2 JUGADORES", en: "2 PLAYERS", pt: "2 JOGADORES" },
    gol: { es: "¡GOOOL!", en: "GOAL!", pt: "GOOOL!" },
    empate: { es: "Empate", en: "Draw", pt: "Empate" },
  };

  const nuevoJ = (x, dir, col, pelo) => ({ x, y: 0, vx: 0, vy: 0, dir, col, pelo, patea: 0, ctl: { izq: false, der: false, salta: false, patea: false } });

  function saque(quien) {
    j1.x = 2.8; j1.y = 0; j1.vx = j1.vy = 0;
    j2.x = AN - 2.8; j2.y = 0; j2.vx = j2.vy = 0;
    pelota = { x: AN / 2 + (quien === 1 ? -0.6 : quien === 2 ? 0.6 : 0), y: 5.5, vx: 0, vy: 0, giro: 0 };
    pausa = performance.now() + 800;
  }
  function empezar() {
    j1 = nuevoJ(3.5, 1, "#3d8bff", "#3a2410"); j2 = nuevoJ(AN - 3.5, -1, "#ff4d5e", "#1a1030");
    goles = [0, 0]; tiempo = 60; estado = "juega"; dedos = {};
    saque(0); sub();
  }
  function sub() { A.sub(modo === 1 ? A.t("nivel") + " " + nivel : ""); }

  function moverJ(p, dt) {
    const vel = 6.5;
    p.vx = (p.ctl.der ? vel : 0) - (p.ctl.izq ? vel : 0);
    if (p.ctl.salta && p.y <= 0.001) { p.vy = 10.5; A.sonido("toque"); }
    if (p.ctl.patea && p.patea <= 0) { p.patea = 0.22; }
    p.patea -= dt;
    p.vy -= G * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    if (p.y < 0) { p.y = 0; p.vy = 0; }
    p.x = Math.max(0.7, Math.min(AN - 0.7, p.x));
  }

  function circulo(cx, cy, r, vx, vy, fuerza) {
    const dx = pelota.x - cx, dy = pelota.y - cy, d = Math.hypot(dx, dy), min = r + BR;
    if (d >= min || d === 0) return false;
    const nx = dx / d, ny = dy / d;
    pelota.x = cx + nx * min; pelota.y = cy + ny * min;
    const rvx = pelota.vx - vx, rvy = pelota.vy - vy, vn = rvx * nx + rvy * ny;
    if (vn < 0) { pelota.vx -= (1 + 0.65) * vn * nx; pelota.vy -= (1 + 0.65) * vn * ny; }
    pelota.vx += vx * 0.3 + nx * fuerza; pelota.vy += vy * 0.3 + ny * fuerza;
    return true;
  }

  function choques(p) {
    // cabeza, cuerpo y pie
    if (circulo(p.x, p.y + 1.75, 0.95, p.vx, p.vy, 1.2)) A.sonido("caer");
    circulo(p.x, p.y + 0.55, 0.45, p.vx, p.vy, 0.5);
    if (p.patea > 0) {
      const fx = p.x + p.dir * 0.75, fy = p.y + 0.35;
      if (Math.hypot(pelota.x - fx, pelota.y - fy) < BR + 0.5) {
        pelota.vx = p.dir * 13 + p.vx * 0.4; pelota.vy = 8.5; pelota.x = fx + p.dir * (BR + 0.5); p.patea = 0; A.sonido("pop");
      }
    }
  }

  function cpu(p, dt) {
    const dif = Math.min(1, 0.45 + nivel * 0.08);
    const atras = pelota.x + 0.9; // se pone del lado derecho de la pelota
    p.ctl = { izq: false, der: false, salta: false, patea: false };
    let obj = pelota.x > AN * 0.5 || pelota.vx > 0 ? atras : Math.max(AN * 0.55, atras);
    if (pelota.x > p.x + 0.3) obj = Math.min(AN - 1.2, pelota.x + 1.4);
    if (Math.abs(obj - p.x) > 0.25) { if (obj > p.x) p.ctl.der = true; else p.ctl.izq = true; }
    const dx = pelota.x - p.x;
    if (Math.random() < dif * 0.12 && pelota.y > 2.2 && Math.abs(dx) < 2 && pelota.vy < 2) p.ctl.salta = true;
    if (dx < 0 && dx > -1.7 && pelota.y < 1.6 && Math.random() < dif * 0.25) p.ctl.patea = true;
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.025, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && t > pausa && dt > 0) {
      tiempo -= dt;
      if (modo === 1) cpu(j2, dt);
      const pasos = 3;
      for (let i = 0; i < pasos; i++) {
        const h = dt / pasos;
        moverJ(j1, h); moverJ(j2, h);
        pelota.vy -= G * 0.85 * h;
        pelota.x += pelota.vx * h; pelota.y += pelota.vy * h;
        pelota.giro += pelota.vx * h;
        if (pelota.y < BR) { pelota.y = BR; if (pelota.vy < -2) A.sonido("caer"); pelota.vy = -pelota.vy * 0.62; pelota.vx *= 0.985; }
        if (pelota.y > AL - BR) { pelota.y = AL - BR; pelota.vy = -Math.abs(pelota.vy) * 0.6; }
        // travesaños
        for (const [x0, x1] of [[0, ARCO_AN], [AN - ARCO_AN, AN]]) {
          if (pelota.x > x0 - BR && pelota.x < x1 + BR && Math.abs(pelota.y - ARCO_AL) < BR + 0.1) {
            if (pelota.x > x0 && pelota.x < x1) { pelota.vy = -pelota.vy * 0.7; pelota.y = pelota.y > ARCO_AL ? ARCO_AL + BR + 0.1 : ARCO_AL - BR - 0.1; }
            else circulo(x0 === 0 ? x1 : x0, ARCO_AL, 0.1, 0, 0, 0);
          }
        }
        // paredes (arriba del arco hay pared)
        if (pelota.x < BR) { if (pelota.y > ARCO_AL) { pelota.x = BR; pelota.vx = Math.abs(pelota.vx) * 0.7; } }
        if (pelota.x > AN - BR) { if (pelota.y > ARCO_AL) { pelota.x = AN - BR; pelota.vx = -Math.abs(pelota.vx) * 0.7; } }
        choques(j1); choques(j2);
        const v = Math.hypot(pelota.vx, pelota.vy); if (v > 20) { pelota.vx *= 20 / v; pelota.vy *= 20 / v; }
        if (pelota.x < ARCO_AN * 0.55 && pelota.y < ARCO_AL) return gol(2), (raf = requestAnimationFrame(bucle));
        if (pelota.x > AN - ARCO_AN * 0.55 && pelota.y < ARCO_AL) return gol(1), (raf = requestAnimationFrame(bucle));
        if (pelota.x < 0) pelota.x = 0.1; if (pelota.x > AN) pelota.x = AN - 0.1;
      }
      if (tiempo <= 0) terminar();
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function gol(quien) {
    goles[quien - 1]++; gritoT = performance.now();
    A.sonido(quien === 1 || modo === 2 ? "gana" : "error");
    saque(quien === 1 ? 2 : 1);
  }
  function terminar() {
    estado = "fin"; tiempo = 0;
    const [a, b] = goles;
    let titulo;
    if (a === b) { titulo = A.tx(TX.empate); A.sonido("estrella"); }
    else if (modo === 1) { titulo = a > b ? A.t("ganaste") : A.t("perdiste"); A.sonido(a > b ? "gana" : "pierde"); if (a > b) { nivel++; A.guardar("nivel", nivel); } }
    else { titulo = a > b ? "🏆 🔵" : "🏆 🔴"; A.sonido("gana"); }
    A.ventana({ titulo, texto: a + " - " + b, estrellas: modo === 1 && a > b ? (a - b >= 3 ? 3 : a - b === 2 ? 2 : 1) : -1, botones: [{ texto: modo === 1 && a > b ? A.t("siguiente") : A.t("otra_vez"), accion: () => { sub(); empezar(); } }] });
  }

  function medidas() {
    const s = Math.min((L.w - 8) / AN, (L.h - 120) / (AL + 1));
    const ox = (L.w - s * AN) / 2, libre = L.h - 100, suelo = Math.max(44 + s * AL, (libre - s * (AL + 0.6)) / 2 + s * AL);
    return { s, ox, suelo };
  }

  function cabezon(ctx, p, M) {
    const X = (x) => M.ox + x * M.s, Y = (y) => M.suelo - y * M.s, s = M.s;
    // botín
    const pie = p.patea > 0 ? 0.6 : 0.15;
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.ellipse(X(p.x + p.dir * pie), Y(p.y + (p.patea > 0 ? 0.35 : 0.15)), s * 0.35, s * 0.18, p.patea > 0 ? -p.dir * 0.5 : 0, 0, 7); ctx.fill();
    // cuerpo
    ctx.fillStyle = p.col; Util.redondeado(ctx, X(p.x - 0.4), Y(p.y + 1.0), s * 0.8, s * 0.75, s * 0.25); ctx.fill();
    // cabeza
    const hx = X(p.x), hy = Y(p.y + 1.75), r = s * 0.95;
    const g = ctx.createRadialGradient(hx - r * 0.3, hy - r * 0.3, r * 0.1, hx, hy, r); g.addColorStop(0, "#ffe0c0"); g.addColorStop(1, "#f0b080");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(hx, hy, r, 0, 7); ctx.fill();
    ctx.strokeStyle = "#a86a3a"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = p.pelo; ctx.beginPath(); ctx.arc(hx, hy, r, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(hx + r * 0.6, hy - r * 0.45); ctx.lineTo(hx - r * 0.6, hy - r * 0.45); ctx.fill();
    // ojos que miran la pelota
    const ang = Math.atan2(Y(pelota.y) - hy, X(pelota.x) - hx);
    for (const e of [-0.32, 0.32]) {
      const ex = hx + (e + p.dir * 0.15) * r, ey = hy - r * 0.08;
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(ex, ey, r * 0.2, r * 0.25, 0, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(ex + Math.cos(ang) * r * 0.09, ey + Math.sin(ang) * r * 0.11, r * 0.1, 0, 7); ctx.fill();
    }
    ctx.strokeStyle = "#a8402a"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(hx + p.dir * r * 0.15, hy + r * 0.35, r * 0.25, 0.2, Math.PI - 0.2); ctx.stroke();
  }

  function dibujar(t) {
    const { ctx } = L, M = medidas(), { s, ox, suelo } = M;
    const X = (x) => ox + x * s, Y = (y) => suelo - y * s;
    ctx.clearRect(0, 0, L.w, L.h);
    // tribuna
    const cielo = ctx.createLinearGradient(0, Y(AL), 0, suelo); cielo.addColorStop(0, "#1a2a6a"); cielo.addColorStop(1, "#4a6ac8");
    ctx.fillStyle = cielo; Util.redondeado(ctx, X(0) - 6, Y(AL) - 6, s * AN + 12, s * AL + 12 + s * 0.6, 14); ctx.fill();
    for (let i = 0; i < 90; i++) { ctx.fillStyle = ["#ff4d5e", "#3d8bff", "#ffd43b", "#fff", "#3ccf4e"][i % 5]; ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(X((i * 0.41) % AN), Y(AL - 0.4 - ((i * 7) % 5) * 0.45) + Math.sin(t / 200 + i) * (gritoT && t - gritoT < 1500 ? 4 : 1), s * 0.14, 0, 7); ctx.fill(); }
    ctx.globalAlpha = 1;
    // pasto
    for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? "#3cae3c" : "#46bd46"; ctx.fillRect(X((AN / 8) * i), Y(3.2), (s * AN) / 8 + 1, suelo - Y(3.2) + s * 0.6); }
    ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(X(AN / 2), Y(3.2)); ctx.lineTo(X(AN / 2), suelo + s * 0.6); ctx.stroke();
    // arcos
    for (const [x0, lado] of [[0, 1], [AN - ARCO_AN, -1]]) {
      ctx.fillStyle = "rgba(255,255,255,.25)"; ctx.fillRect(X(x0), Y(ARCO_AL), s * ARCO_AN, s * ARCO_AL);
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1;
      for (let i = 0; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(X(x0), Y((ARCO_AL / 6) * i)); ctx.lineTo(X(x0 + ARCO_AN), Y((ARCO_AL / 6) * i)); ctx.stroke(); }
      for (let i = 0; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(X(x0 + (ARCO_AN / 3) * i), Y(0)); ctx.lineTo(X(x0 + (ARCO_AN / 3) * i), Y(ARCO_AL)); ctx.stroke(); }
      ctx.fillStyle = "#fff"; ctx.fillRect(X(x0), Y(ARCO_AL) - 4, s * ARCO_AN, 8);
      ctx.fillRect(lado === 1 ? X(x0 + ARCO_AN) - 4 : X(x0), Y(ARCO_AL), 6, s * ARCO_AL);
    }
    cabezon(ctx, j1, M); cabezon(ctx, j2, M);
    // pelota
    const bx = X(pelota.x), by = Y(pelota.y), br = BR * s;
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(bx, suelo, br * (1 - Math.min(0.6, pelota.y / 10)), br * 0.25, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill(); ctx.strokeStyle = "#333"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = "#1a1030";
    for (let i = 0; i < 5; i++) { const a = pelota.giro * 2 + (i * Math.PI * 2) / 5; ctx.beginPath(); ctx.arc(bx + Math.cos(a) * br * 0.6, by + Math.sin(a) * br * 0.6, br * 0.2, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.arc(bx, by, br * 0.25, 0, 7); ctx.fill();
    // marcador
    ctx.fillStyle = "rgba(20,5,50,.75)"; Util.redondeado(ctx, L.w / 2 - 80, 2, 160, 34, 12); ctx.fill();
    ctx.font = "800 20px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillStyle = "#6fb8ff"; ctx.fillText(goles[0], L.w / 2 - 55, 20); ctx.fillStyle = "#ff8a9a"; ctx.fillText(goles[1], L.w / 2 + 55, 20);
    ctx.fillStyle = "#fff"; ctx.fillText(Math.ceil(Math.max(0, tiempo)), L.w / 2, 20);
    if (gritoT && t - gritoT < 1200) {
      const q = (t - gritoT) / 1200; ctx.globalAlpha = 1 - q;
      ctx.font = `800 ${Math.round(s * 1.6)}px Fredoka, sans-serif`; ctx.lineWidth = 8; ctx.strokeStyle = "#6a1fb0"; ctx.fillStyle = "#ffd43b";
      ctx.strokeText(A.tx(TX.gol), L.w / 2, Y(AL * 0.6)); ctx.fillText(A.tx(TX.gol), L.w / 2, Y(AL * 0.6)); ctx.globalAlpha = 1;
    }
    // botones
    botonesP = armarBotones(M);
    for (const b of botonesP) {
      const act = Object.values(dedos).some((d) => d === b);
      ctx.fillStyle = act ? "rgba(255,255,255,.6)" : "rgba(255,255,255,.25)"; Util.redondeado(ctx, b.x, b.y, b.w, b.h, 16); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(b.h * 0.42)}px Fredoka, sans-serif`; ctx.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 2);
    }
  }

  function armarBotones(M) {
    const h = 74, top = L.h - h - 12, lista = [];
    const fila = (x0, ancho, quien) => {
      const w = (ancho - 18) / 4;
      [["◀", "izq"], ["▶", "der"], ["⬆", "salta"], ["⚽", "patea"]].forEach(([t, k], i) => lista.push({ x: x0 + i * (w + 6), y: top, w, h, t, k, quien }));
    };
    if (modo === 1) fila(10, L.w - 20, 1);
    else { fila(6, L.w / 2 - 12, 1); fila(L.w / 2 + 6, L.w / 2 - 12, 2); }
    return lista;
  }

  function actualizar() {
    for (const p of modo === 1 ? [j1] : [j1, j2]) p.ctl = { izq: false, der: false, salta: false, patea: false };
    for (const b of Object.values(dedos)) if (b) (b.quien === 1 ? j1 : j2).ctl[b.k] = true;
  }
  function buscar(e) { const r = L.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return (botonesP || []).find((b) => x >= b.x - 4 && x <= b.x + b.w + 4 && y >= b.y - 10 && y <= b.y + b.h + 10) || null; }
  function abajo(e) { dedos[e.pointerId] = buscar(e); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} actualizar(); }
  function mueve(e) { if (e.pointerId in dedos) { dedos[e.pointerId] = buscar(e); actualizar(); } }
  function arriba(e) { delete dedos[e.pointerId]; actualizar(); }
  function tecla(e) {
    if (!L) return;
    const k = { ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "salta", Space: "patea", KeyA: "izq", KeyD: "der", KeyW: "salta", KeyS: "patea" }[e.code];
    if (!k) return; e.preventDefault();
    j1.ctl[k] = e.type === "keydown";
  }

  function botones() {
    A.acciones([{ texto: modo === 1 ? A.tx(TX.dos) : A.tx(TX.uno), clase: "naranja", accion: () => { modo = modo === 1 ? 2 : 1; A.guardar("modo", modo); botones(); sub(); empezar(); } }]);
  }

  App.registrar({
    id: "cabezones",
    nombre: { es: "Cabezones fútbol", en: "Soccer Heads", pt: "Futebol de cabeça" },
    iniciar(api) {
      A = api; modo = A.leer("modo", 1); nivel = A.leer("nivel", 1);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      window.addEventListener("keydown", tecla); window.addEventListener("keyup", tecla);
      botones(); empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("keydown", tecla); window.removeEventListener("keyup", tecla); },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
