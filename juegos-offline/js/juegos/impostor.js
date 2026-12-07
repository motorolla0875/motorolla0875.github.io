// ── IMPOSTOR EN LA NAVE ──
// Sos un robot de la tripulación. Movete arrastrando el dedo y hacé tus tareas (los ⭐ amarillos).
// Uno de los robots es el impostor y va apagando a los demás. Si encontrás uno apagado, reportalo y voten.
// También podés jugar siendo vos el impostor: apagá robots sin que te vean y no dejes que terminen sus tareas.

(() => {
  const SALAS = [
    { n: { es: "Motores", en: "Engines", pt: "Motores" }, r: [0, 0, 10, 8] },
    { n: { es: "Comedor", en: "Cafeteria", pt: "Refeitório" }, r: [16, 0, 28, 9] },
    { n: { es: "Armas", en: "Weapons", pt: "Armas" }, r: [34, 0, 44, 8] },
    { n: { es: "Electricidad", en: "Electrical", pt: "Elétrica" }, r: [0, 16, 10, 24] },
    { n: { es: "Control", en: "Admin", pt: "Controle" }, r: [16, 15, 28, 24] },
    { n: { es: "Navegación", en: "Navigation", pt: "Navegação" }, r: [34, 16, 44, 24] },
  ];
  const PASILLOS = [[10, 3, 16, 5], [28, 3, 34, 5], [10, 19, 16, 21], [28, 19, 34, 21], [4, 8, 6, 16], [21, 9, 23, 15], [38, 8, 40, 16]];
  const NODOS = [[5, 4], [22, 4.5], [39, 4], [5, 20], [22, 19.5], [39, 20], [13, 4], [31, 4], [13, 20], [31, 20], [5, 12], [22, 12], [39, 12]];
  const ARISTAS = [[0, 6], [6, 1], [1, 7], [7, 2], [3, 8], [8, 4], [4, 9], [9, 5], [0, 10], [10, 3], [1, 11], [11, 4], [2, 12], [12, 5]];
  const COLS = [["#3d8bff", { es: "Azul", en: "Blue", pt: "Azul" }], ["#ff4d5e", { es: "Rojo", en: "Red", pt: "Vermelho" }], ["#3ccf4e", { es: "Verde", en: "Green", pt: "Verde" }], ["#ffc531", { es: "Amarillo", en: "Yellow", pt: "Amarelo" }], ["#a45bff", { es: "Violeta", en: "Purple", pt: "Roxo" }], ["#ff8a1a", { es: "Naranja", en: "Orange", pt: "Laranja" }], ["#29d4d0", { es: "Celeste", en: "Cyan", pt: "Ciano" }]];
  const MINI = ["cables", "numeros", "carga", "tarjeta"];
  let A, L, raf, tAnt, modo, robots, yo, cuerpos, tareas, estado, mini, reunion, cooldown, toque, tareasHechas, tareasTotal, msg, botonesP;
  const TX = {
    usar: { es: "USAR", en: "USE", pt: "USAR" }, reportar: { es: "REPORTAR", en: "REPORT", pt: "REPORTAR" }, apagar: { es: "APAGAR", en: "KILL", pt: "DESLIGAR" },
    tripulante: { es: "SER TRIPULANTE", en: "PLAY CREW", pt: "SER TRIPULANTE" }, impostor: { es: "SER IMPOSTOR", en: "PLAY IMPOSTOR", pt: "SER IMPOSTOR" },
    saltear: { es: "SALTEAR", en: "SKIP", pt: "PULAR" }, votar: { es: "¿A quién echan?", en: "Who gets ejected?", pt: "Quem sai?" },
  };

  const dentroDe = (x, y, r) => x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3];
  const caminable = (x, y) => SALAS.some((s) => dentroDe(x, y, s.r)) || PASILLOS.some((p) => dentroDe(x, y, p));
  const libre = (x, y, r = 0.35) => caminable(x - r, y - r) && caminable(x + r, y - r) && caminable(x - r, y + r) && caminable(x + r, y + r);
  const salaDe = (x, y) => SALAS.findIndex((s) => dentroDe(x, y, s.r));
  const nodoCerca = (x, y) => { let m = 0, md = 1e9; NODOS.forEach(([a, b], i) => { const d = Math.hypot(a - x, b - y); if (d < md) { md = d; m = i; } }); return m; };
  function ruta(de, a) {
    const prev = { [de]: -1 }, cola = [de];
    while (cola.length) { const n = cola.shift(); if (n === a) break; for (const [p, q] of ARISTAS) { const o = p === n ? q : q === n ? p : -1; if (o >= 0 && !(o in prev)) { prev[o] = n; cola.push(o); } } }
    const r = []; let k = a; while (k !== -1 && k !== undefined) { r.unshift(k); k = prev[k]; } return r;
  }

  function empezar() {
    robots = COLS.map(([col, nombre], i) => { const s = SALAS[1].r; return { i, col, nombre, x: s[0] + 2 + (i % 4) * 2.5, y: s[1] + 3 + Math.floor(i / 4) * 2.5, vivo: true, camino: [], espera: Math.random() * 2, tareas: modo === "impostor" ? 3 : 2, imp: false, vio: [], hist: [] }; });
    yo = robots[0];
    const imp = 1 + Math.floor(Math.random() * 6);
    if (modo === "impostor") yo.imp = true; else robots[imp].imp = true;
    cuerpos = [];
    tareas = Util.mezclar([0, 1, 2, 3, 4, 5]).slice(0, 4).map((s, k) => { const r = SALAS[s].r; return { sala: s, x: r[0] + 1.5 + Math.random() * (r[2] - r[0] - 3), y: r[1] + 1.2, tipo: MINI[k], hecha: false }; });
    tareasTotal = (modo === "impostor" ? 0 : 4) + robots.filter((r) => !r.imp && r !== yo).reduce((t, r) => t + r.tareas, 0); tareasHechas = 0;
    estado = "juega"; mini = null; reunion = null; cooldown = modo === "impostor" ? 12 : 20; msg = null;
    A.sub(modo === "impostor" ? "😈 " + A.tx(TX.impostor) : "🤖 " + A.tx(TX.tripulante));
    botones();
  }
  function botones() { A.acciones(estado === "juega" && !mini && !reunion ? [{ texto: modo === "impostor" ? A.tx(TX.tripulante) : A.tx(TX.impostor), clase: "naranja", accion: () => { modo = modo === "impostor" ? "tripulante" : "impostor"; A.guardar("modo", modo); empezar(); } }] : []); }

  function irA(r, sala) { const s = SALAS[sala].r, tx = s[0] + 1.5 + Math.random() * (s[2] - s[0] - 3), ty = s[1] + 1.5 + Math.random() * (s[3] - s[1] - 3); const c = ruta(nodoCerca(r.x, r.y), sala).map((n) => NODOS[n]); c.push([tx, ty]); r.camino = c; r.destino = sala; }

  function logicaBots(dt) {
    for (const r of robots) {
      if (r === yo || !r.vivo) continue;
      // historial de salas (para las pistas)
      r.hist.push({ s: salaDe(r.x, r.y), t: performance.now() }); if (r.hist.length > 400) r.hist.shift();
      if (r.imp) {
        cooldown -= dt;
        // elige una víctima y la sigue
        if (!r.victima || !r.victima.vivo) { const v = robots.filter((o) => o.vivo && !o.imp); r.victima = v[Math.floor(Math.random() * v.length)]; }
        const v = r.victima;
        if (v) {
          const d = Math.hypot(v.x - r.x, v.y - r.y);
          const testigos = robots.filter((o) => o.vivo && o !== v && o !== r && Math.hypot(o.x - v.x, o.y - v.y) < 7);
          if (d < 1.3 && cooldown <= 0 && !testigos.length) { apagar(r, v); cooldown = 22 + Math.random() * 10; r.victima = null; irA(r, Math.floor(Math.random() * 6)); continue; }
          if (cooldown < 6 && (!r.camino.length || Math.random() < 0.02)) r.camino = [[v.x, v.y]];
        }
      }
      if (r.camino.length) {
        const [tx, ty] = r.camino[0], dx = tx - r.x, dy = ty - r.y, d = Math.hypot(dx, dy), vel = 3.6 * dt;
        if (d < vel) { r.x = tx; r.y = ty; r.camino.shift(); if (!r.camino.length) r.espera = 2 + Math.random() * 3; }
        else { r.x += (dx / d) * vel; r.y += (dy / d) * vel; r.dir = Math.sign(dx) || r.dir; }
      } else {
        r.espera -= dt;
        if (r.espera <= 0) {
          if (!r.imp && r.tareas > 0 && r.destino != null && Math.random() < (modo === "impostor" ? 0.28 : 0.4)) { r.tareas--; tareasHechas++; }
          irA(r, Math.floor(Math.random() * 6));
        }
      }
      // un tripulante que ve un cuerpo lo reporta
      if (!r.imp) for (const c of cuerpos) if (!c.visto && Math.hypot(c.x - r.x, c.y - r.y) < 3.5) { c.visto = true; return llamarReunion(r, c); }
    }
  }

  function apagar(asesino, v) {
    v.vivo = false;
    const testigos = robots.filter((o) => o.vivo && o !== asesino && Math.hypot(o.x - v.x, o.y - v.y) < 7);
    testigos.forEach((o) => o.vio.push(asesino));
    const sala = salaDe(v.x, v.y);
    // quiénes estuvieron por esa sala hace poco
    const ahora = performance.now(), cerca = robots.filter((o) => o.vivo && o !== v && (o === asesino || o.hist.some((h) => h.s === sala && sala >= 0 && ahora - h.t < 8000) || (o === yo && salaDe(yo.x, yo.y) === sala)));
    cuerpos.push({ x: v.x, y: v.y, col: v.col, de: v, sala, cerca, visto: false });
    if (v === yo) { estado = "fin"; A.sonido("pierde"); setTimeout(() => A.ventana({ titulo: "💀 " + A.t("perdiste"), texto: ({ es: "El impostor era ", en: "The impostor was ", pt: "O impostor era " })[A.idioma] + A.tx(asesino.nombre), botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 600); return; }
    if (asesino === yo) A.sonido("pop");
    revisarFin();
  }

  function llamarReunion(quien, cuerpo) {
    if (estado !== "juega") return;
    mini = null; estado = "reunion"; A.sonido("premio");
    const vivos = robots.filter((r) => r.vivo);
    reunion = { quien, cuerpo, votos: {}, fin: null, t: performance.now() };
    // votan los robots
    for (const r of vivos) {
      if (r === yo) continue;
      let voto = null;
      if (r.imp) { const op = (cuerpo ? cuerpo.cerca : vivos).filter((o) => o !== r && o.vivo); voto = op.length && Math.random() < 0.7 ? op[Math.floor(Math.random() * op.length)] : null; }
      else if (r.vio.length && r.vio.some((o) => o.vivo)) voto = r.vio.find((o) => o.vivo);
      else { const op = (cuerpo ? cuerpo.cerca : []).filter((o) => o !== r && o.vivo); voto = op.length && Math.random() < 0.65 ? op[Math.floor(Math.random() * op.length)] : null; }
      reunion.votos[r.i] = voto ? voto.i : -1;
    }
    botones();
  }
  function votar(i) {
    if (!reunion || reunion.fin) return;
    reunion.votos[yo.i] = i;
    const cuenta = {}; for (const v of Object.values(reunion.votos)) cuenta[v] = (cuenta[v] || 0) + 1;
    let max = 0, elegido = -1, empate = false;
    for (const [k, n] of Object.entries(cuenta)) { if (n > max) { max = n; elegido = +k; empate = false; } else if (n === max) empate = true; }
    if (empate) elegido = -1;
    const echado = elegido >= 0 ? robots[elegido] : null;
    reunion.fin = { echado, t: performance.now() };
    A.sonido("toque");
    setTimeout(() => {
      if (!L) return;
      if (echado) echado.vivo = false;
      for (const c of cuerpos) c.visto = true;
      cuerpos = [];
      reunion = null; estado = "juega";
      robots.forEach((r) => { if (r.vivo) { const s = SALAS[1].r; r.x = s[0] + 2 + (r.i % 4) * 2.5; r.y = s[1] + 3 + Math.floor(r.i / 4) * 2.5; r.camino = []; r.espera = 1 + Math.random() * 2; r.vio = []; } });
      cooldown = Math.max(cooldown, 12);
      revisarFin(); botones();
    }, 2600);
  }

  function revisarFin() {
    if (estado === "fin") return;
    const imp = robots.find((r) => r.imp), crew = robots.filter((r) => r.vivo && !r.imp).length;
    let gano = null;
    if (!imp.vivo) gano = "crew";
    else if (crew <= 1) gano = "imp";
    else if (tareasHechas >= tareasTotal) gano = "crew";
    if (!gano) return;
    estado = "fin";
    const yoGano = (gano === "imp") === (modo === "impostor");
    A.sonido(yoGano ? "gana" : "pierde");
    if (yoGano) A.guardar("ganadas", A.leer("ganadas", 0) + 1);
    const txt = gano === "crew" ? ({ es: "Ganó la tripulación", en: "Crew wins", pt: "A tripulação venceu" })[A.idioma] : ({ es: "Ganó el impostor: ", en: "Impostor wins: ", pt: "O impostor venceu: " })[A.idioma] + A.tx(imp.nombre);
    setTimeout(() => A.ventana({ titulo: yoGano ? A.t("ganaste") : A.t("perdiste"), texto: txt, estrellas: yoGano ? 3 : -1, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }), 700);
  }

  // ── mini tareas ──
  function abrirMini(t) {
    const m = { t, tipo: t.tipo };
    if (t.tipo === "cables") { m.izq = Util.mezclar([0, 1, 2, 3]); m.der = Util.mezclar([0, 1, 2, 3]); m.hechos = []; m.arr = null; }
    if (t.tipo === "numeros") { m.orden = Util.mezclar([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]); m.sig = 1; }
    if (t.tipo === "carga") { m.k = 0; m.apretado = false; }
    if (t.tipo === "tarjeta") { m.x = 0; m.arr = null; m.msg = ""; }
    mini = m; A.sonido("toque"); botones();
  }
  function terminarMini() { mini.t.hecha = true; tareasHechas++; A.sonido("estrella"); setTimeout(() => { mini = null; botones(); revisarFin(); }, 400); mini.ok = true; }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      if (!mini && yo.vivo && toque && toque.mov) {
        const d = Math.hypot(toque.dx, toque.dy);
        if (d > 6) { const k = Math.min(1, d / 40), vx = (toque.dx / d) * 4.2 * k * dt, vy = (toque.dy / d) * 4.2 * k * dt; if (libre(yo.x + vx, yo.y)) yo.x += vx; if (libre(yo.x, yo.y + vy)) yo.y += vy; yo.dir = Math.sign(vx) || yo.dir; yo.paso = (yo.paso || 0) + dt; }
      }
      yo.hist.push({ s: salaDe(yo.x, yo.y), t: performance.now() }); if (yo.hist.length > 400) yo.hist.shift();
      if (modo === "impostor") cooldown = Math.max(0, cooldown - dt);
      if (mini && mini.tipo === "carga" && mini.apretado && !mini.ok) { mini.k += dt / 2.5; if (mini.k >= 1) terminarMini(); }
      logicaBots(dt);
      if (estado === "juega") revisarFin();
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  // ── dibujo ──
  function robot(ctx, r, x, y, s, t, apagado) {
    ctx.save(); ctx.translate(x, y);
    if (apagado) { ctx.rotate(Math.PI / 2); ctx.globalAlpha = 0.85; }
    const p = r.camino && r.camino.length || (r === yo && toque && toque.mov) ? Math.sin(t / 90) * s * 0.06 : 0;
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, s * 0.5, s * 0.4, s * 0.12, 0, 0, 7); ctx.fill();
    ctx.fillStyle = Util.tono(r.col, -0.3); ctx.fillRect(-s * 0.25 + p, s * 0.25, s * 0.16, s * 0.25); ctx.fillRect(s * 0.09 - p, s * 0.25, s * 0.16, s * 0.25);
    ctx.fillStyle = r.col; Util.redondeado(ctx, -s * 0.38, -s * 0.15, s * 0.76, s * 0.5, s * 0.14); ctx.fill();
    ctx.fillStyle = Util.tono(r.col, 0.2); Util.redondeado(ctx, -s * 0.34, -s * 0.62, s * 0.68, s * 0.5, s * 0.16); ctx.fill();
    ctx.fillStyle = apagado ? "#333" : "#1a2a3a"; Util.redondeado(ctx, -s * 0.26, -s * 0.54, s * 0.52, s * 0.32, s * 0.1); ctx.fill();
    if (!apagado) { ctx.fillStyle = "#6af0ff"; const d = (r.dir || 1) * s * 0.04; ctx.fillRect(-s * 0.15 + d, -s * 0.45, s * 0.08, s * 0.12); ctx.fillRect(s * 0.07 + d, -s * 0.45, s * 0.08, s * 0.12); }
    else { ctx.strokeStyle = "#ff4d5e"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-s * 0.15, -s * 0.48); ctx.lineTo(-s * 0.05, -s * 0.36); ctx.moveTo(-s * 0.05, -s * 0.48); ctx.lineTo(-s * 0.15, -s * 0.36); ctx.moveTo(s * 0.05, -s * 0.48); ctx.lineTo(s * 0.15, -s * 0.36); ctx.moveTo(s * 0.15, -s * 0.48); ctx.lineTo(s * 0.05, -s * 0.36); ctx.stroke(); }
    ctx.strokeStyle = Util.tono(r.col, -0.3); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -s * 0.62); ctx.lineTo(0, -s * 0.78); ctx.stroke();
    ctx.fillStyle = apagado ? "#555" : "#ff4d5e"; ctx.beginPath(); ctx.arc(0, -s * 0.8, s * 0.06, 0, 7); ctx.fill();
    ctx.restore();
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, s = Math.min(W, H) / 11, X = (x) => W / 2 + (x - yo.x) * s, Y = (y) => H / 2 + (y - yo.y) * s;
    ctx.fillStyle = "#0a0a1a"; ctx.fillRect(0, 0, W, H);
    // estrellas del espacio
    ctx.fillStyle = "rgba(255,255,255,.6)"; for (let i = 0; i < 60; i++) ctx.fillRect(((i * 97 - yo.x * 3) % W + W) % W, ((i * 61 - yo.y * 3) % H + H) % H, 2, 2);
    // nave
    for (const p of PASILLOS) { ctx.fillStyle = "#5a6478"; ctx.fillRect(X(p[0]), Y(p[1]), (p[2] - p[0]) * s, (p[3] - p[1]) * s); }
    SALAS.forEach((sa, i) => {
      const r = sa.r; ctx.fillStyle = ["#7a8aa8", "#8a9ab0", "#7a8aa8", "#8a9ab0", "#7a8aa8", "#8a9ab0"][i]; ctx.fillRect(X(r[0]), Y(r[1]), (r[2] - r[0]) * s, (r[3] - r[1]) * s);
      ctx.strokeStyle = "#2a3448"; ctx.lineWidth = 6; ctx.strokeRect(X(r[0]), Y(r[1]), (r[2] - r[0]) * s, (r[3] - r[1]) * s);
      ctx.fillStyle = "rgba(255,255,255,.08)"; for (let x = r[0]; x < r[2]; x += 2) for (let y = r[1]; y < r[3]; y += 2) if ((x + y) % 4 === 0) ctx.fillRect(X(x), Y(y), s * 2, s * 2);
      ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.font = `700 ${Math.round(s * 0.42)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(A.tx(sa.n), X((r[0] + r[2]) / 2), Y(r[3] - 0.7));
    });
    for (const p of PASILLOS) { ctx.fillStyle = "#5a6478"; ctx.fillRect(X(p[0]) + 3, Y(p[1]) + 3, (p[2] - p[0]) * s - 6, (p[3] - p[1]) * s - 6); }
    // tareas
    if (modo !== "impostor") for (const ta of tareas) { if (ta.hecha) continue; ctx.fillStyle = "#2a3448"; Util.redondeado(ctx, X(ta.x) - s * 0.45, Y(ta.y) - s * 0.5, s * 0.9, s * 0.7, 6); ctx.fill(); ctx.fillStyle = `rgba(255,212,59,${0.6 + Math.sin(t / 200) * 0.4})`; ctx.font = `${Math.round(s * 0.5)}px sans-serif`; ctx.fillText("⭐", X(ta.x), Y(ta.y) - s * 0.15); }
    for (const c of cuerpos) robot(ctx, c.de, X(c.x), Y(c.y), s, t, true);
    const vivos = robots.filter((r) => r.vivo).sort((a, b) => a.y - b.y);
    for (const r of vivos) {
      if (r !== yo && Math.hypot(r.x - yo.x, r.y - yo.y) > 6.5) continue;
      robot(ctx, r, X(r.x), Y(r.y), s, t, false);
      if (modo === "impostor" && r.imp) { ctx.fillStyle = "#ff4d5e"; ctx.font = `700 ${Math.round(s * 0.28)}px Fredoka, sans-serif`; ctx.fillText(A.tx(r.nombre), X(r.x), Y(r.y) - s * 1.05); }
    }
    // visión
    const g = ctx.createRadialGradient(W / 2, H / 2, s * 4.5, W / 2, H / 2, s * 7.5); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.92)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // barra de tareas
    ctx.fillStyle = "rgba(0,0,0,.5)"; Util.redondeado(ctx, 10, 10, W * 0.55, 18, 9); ctx.fill();
    ctx.fillStyle = "#3ccf4e"; Util.redondeado(ctx, 10, 10, Math.max(18, W * 0.55 * Math.min(1, tareasHechas / tareasTotal)), 18, 9); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 11px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.fillText(({ es: "Tareas", en: "Tasks", pt: "Tarefas" })[A.idioma], 16, 20);
    // botones de acción
    botonesP = [];
    if (estado === "juega" && !mini && yo.vivo) {
      const bs = Math.min(84, W * 0.21), bx = W - bs - 14; let by = H - bs - 14;
      const boton = (txt, k, col, activo) => { ctx.globalAlpha = activo ? 1 : 0.4; ctx.fillStyle = col; Util.redondeado(ctx, bx, by, bs, bs, 18); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(bs * 0.18)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.fillText(txt, bx + bs / 2, by + bs / 2 + 2); ctx.globalAlpha = 1; if (activo) botonesP.push({ x: bx, y: by, w: bs, h: bs, k }); by -= bs + 10; };
      const cuerpoCerca = cuerpos.find((c) => Math.hypot(c.x - yo.x, c.y - yo.y) < 2.2);
      boton(A.tx(TX.reportar), "reportar", "#e8384f", !!cuerpoCerca);
      if (modo === "impostor") { const v = robots.find((r) => r.vivo && !r.imp && Math.hypot(r.x - yo.x, r.y - yo.y) < 1.4); boton(cooldown > 0 ? Math.ceil(cooldown) + "" : A.tx(TX.apagar), "apagar", "#8a1a2a", !!v && cooldown <= 0); }
      else { const ta = tareas.find((ta) => !ta.hecha && Math.hypot(ta.x - yo.x, ta.y - yo.y) < 1.6); boton(A.tx(TX.usar), "usar", "#3d8bff", !!ta); }
    }
    if (toque && toque.mov && !mini && !reunion) { ctx.strokeStyle = "rgba(255,255,255,.4)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(toque.x0, toque.y0, 40, 0, 7); ctx.stroke(); ctx.fillStyle = "rgba(255,255,255,.4)"; const d = Math.min(40, Math.hypot(toque.dx, toque.dy)), a = Math.atan2(toque.dy, toque.dx); ctx.beginPath(); ctx.arc(toque.x0 + Math.cos(a) * d, toque.y0 + Math.sin(a) * d, 16, 0, 7); ctx.fill(); }
    if (mini) dibujarMini(ctx, W, H, t);
    if (reunion) dibujarReunion(ctx, W, H, t);
  }

  function marcoMini(W, H) { const w = Math.min(W - 30, 360), h = Math.min(H - 60, 420); return { x: (W - w) / 2, y: (H - h) / 2, w, h }; }
  function dibujarMini(ctx, W, H, t) {
    const m = mini, F = marcoMini(W, H);
    ctx.fillStyle = "rgba(0,0,0,.6)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#2a3448"; Util.redondeado(ctx, F.x, F.y, F.w, F.h, 18); ctx.fill(); ctx.strokeStyle = "#6a7a98"; ctx.lineWidth = 4; ctx.stroke();
    ctx.fillStyle = "#fff"; ctx.font = "700 14px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const CC = ["#ff4d5e", "#3d8bff", "#ffc531", "#ff6fc1"];
    if (m.tipo === "cables") {
      ctx.fillText(({ es: "Uní cada cable con su color", en: "Connect each wire", pt: "Ligue cada cabo" })[A.idioma], W / 2, F.y + 24);
      for (let i = 0; i < 4; i++) {
        const y = F.y + 70 + i * (F.h - 100) / 4;
        ctx.fillStyle = CC[m.izq[i]]; ctx.fillRect(F.x + 10, y - 10, 34, 20);
        ctx.fillStyle = CC[m.der[i]]; ctx.fillRect(F.x + F.w - 44, y - 10, 34, 20);
      }
      for (const h of m.hechos) { const yi = F.y + 70 + h.i * (F.h - 100) / 4, yd = F.y + 70 + h.d * (F.h - 100) / 4; ctx.strokeStyle = CC[m.izq[h.i]]; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(F.x + 44, yi); ctx.lineTo(F.x + F.w - 44, yd); ctx.stroke(); }
      if (m.arr) { const yi = F.y + 70 + m.arr.i * (F.h - 100) / 4; ctx.strokeStyle = CC[m.izq[m.arr.i]]; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(F.x + 44, yi); ctx.lineTo(m.arr.x, m.arr.y); ctx.stroke(); }
    } else if (m.tipo === "numeros") {
      ctx.fillText(({ es: "Tocá del 1 al 10 en orden", en: "Tap 1 to 10 in order", pt: "Toque de 1 a 10" })[A.idioma], W / 2, F.y + 24);
      m.orden.forEach((n, k) => { const cw = (F.w - 40) / 5, x = F.x + 20 + (k % 5) * cw, y = F.y + 60 + Math.floor(k / 5) * cw * 1.1; ctx.fillStyle = n < m.sig ? "#3ccf4e" : "#4a5a78"; Util.redondeado(ctx, x + 3, y, cw - 6, cw - 6, 8); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(cw * 0.4)}px Fredoka, sans-serif`; ctx.fillText(n, x + cw / 2, y + cw / 2 - 2); });
    } else if (m.tipo === "carga") {
      ctx.fillText(({ es: "Mantené apretado para cargar", en: "Hold to charge", pt: "Segure para carregar" })[A.idioma], W / 2, F.y + 24);
      ctx.fillStyle = "#1a2030"; Util.redondeado(ctx, F.x + 30, F.y + 70, F.w - 60, 30, 15); ctx.fill();
      ctx.fillStyle = "#ffc531"; Util.redondeado(ctx, F.x + 30, F.y + 70, Math.max(30, (F.w - 60) * m.k), 30, 15); ctx.fill();
      ctx.fillStyle = m.apretado ? "#ff8a1a" : "#e8384f"; ctx.beginPath(); ctx.arc(W / 2, F.y + F.h * 0.62, F.w * 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = "800 22px Fredoka, sans-serif"; ctx.fillText("⚡", W / 2, F.y + F.h * 0.62);
    } else if (m.tipo === "tarjeta") {
      ctx.fillText(({ es: "Deslizá la tarjeta de izquierda a derecha", en: "Swipe the card left to right", pt: "Deslize o cartão" })[A.idioma], W / 2, F.y + 24);
      ctx.fillStyle = "#1a2030"; ctx.fillRect(F.x + 20, F.y + F.h * 0.45, F.w - 40, 16);
      const cx = F.x + 20 + m.x * (F.w - 120);
      ctx.fillStyle = "#fff"; Util.redondeado(ctx, cx, F.y + F.h * 0.45 - 50, 80, 52, 6); ctx.fill(); ctx.fillStyle = "#3d8bff"; ctx.fillRect(cx + 6, F.y + F.h * 0.45 - 42, 24, 30);
      ctx.fillStyle = m.msg.includes("✔") ? "#3ccf4e" : "#ffc531"; ctx.font = "700 16px Fredoka, sans-serif"; ctx.fillText(m.msg, W / 2, F.y + F.h * 0.7);
    }
    if (m.ok) { ctx.fillStyle = "#3ccf4e"; ctx.font = "800 40px Fredoka, sans-serif"; ctx.fillText("✔", W / 2, F.y + F.h - 40); }
    ctx.fillStyle = "#fff"; ctx.font = "800 22px Fredoka, sans-serif"; ctx.fillText("✕", F.x + F.w - 20, F.y + 20);
  }

  function dibujarReunion(ctx, W, H, t) {
    ctx.fillStyle = "rgba(10,20,40,.94)"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "800 22px Fredoka, sans-serif"; ctx.fillText("📢 " + A.tx(TX.votar), W / 2, 30);
    const c = reunion.cuerpo;
    ctx.font = "600 13px Fredoka, sans-serif";
    if (c) {
      ctx.fillText("💀 " + A.tx(c.de.nombre) + " — " + (c.sala >= 0 ? A.tx(SALAS[c.sala].n) : "?"), W / 2, 58);
      const cerca = c.cerca.filter((o) => o.vivo).map((o) => A.tx(o.nombre)).join(", ");
      ctx.fillStyle = "#ffd43b"; ctx.fillText(({ es: "Estuvieron cerca: ", en: "Seen nearby: ", pt: "Estavam perto: " })[A.idioma] + (cerca || "—"), W / 2, 78);
    }
    const vivos = robots.filter((r) => r.vivo), cw = (W - 30) / 2, ch = 58;
    vivos.forEach((r, k) => {
      const x = 15 + (k % 2) * cw, y = 100 + Math.floor(k / 2) * (ch + 8);
      ctx.fillStyle = reunion.fin && reunion.fin.echado === r ? "#8a1a2a" : "#2a3448"; Util.redondeado(ctx, x + 3, y, cw - 6, ch, 12); ctx.fill();
      robot(ctx, r, x + 30, y + ch * 0.62, ch * 0.7, t, false);
      ctx.fillStyle = "#fff"; ctx.font = "700 15px Fredoka, sans-serif"; ctx.textAlign = "left"; ctx.fillText(A.tx(r.nombre) + (r === yo ? " (" + ({ es: "vos", en: "you", pt: "você" })[A.idioma] + ")" : ""), x + 58, y + ch / 2);
      if (reunion.fin) { const n = Object.values(reunion.votos).filter((v) => v === r.i).length; ctx.textAlign = "right"; ctx.fillStyle = "#ffd43b"; ctx.fillText("🗳️ " + n, x + cw - 14, y + ch / 2); }
      ctx.textAlign = "center";
    });
    const by = 100 + Math.ceil(vivos.length / 2) * (ch + 8) + 10;
    ctx.fillStyle = "#4a5a78"; Util.redondeado(ctx, W / 2 - 80, by, 160, 44, 22); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "800 16px Fredoka, sans-serif"; ctx.fillText(A.tx(TX.saltear) + (reunion.fin ? "  🗳️ " + Object.values(reunion.votos).filter((v) => v === -1).length : ""), W / 2, by + 22);
    if (reunion.fin) {
      const e = reunion.fin.echado;
      ctx.fillStyle = "#fff"; ctx.font = "800 18px Fredoka, sans-serif";
      ctx.fillText(e ? A.tx(e.nombre) + (e.imp ? ({ es: " ERA el impostor 😈", en: " WAS the impostor 😈", pt: " ERA o impostor 😈" })[A.idioma] : ({ es: " no era el impostor", en: " was not the impostor", pt: " não era o impostor" })[A.idioma]) : ({ es: "Nadie fue echado", en: "No one was ejected", pt: "Ninguém saiu" })[A.idioma], W / 2, by + 80);
    }
  }

  // ── toques ──
  function pos(e) { const r = L.cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function abajo(e) {
    const [x, y] = pos(e);
    L.cv.setPointerCapture(e.pointerId);
    if (reunion) {
      if (reunion.fin) return;
      const vivos = robots.filter((r) => r.vivo), cw = (L.w - 30) / 2, ch = 58;
      for (let k = 0; k < vivos.length; k++) { const bx = 15 + (k % 2) * cw, by = 100 + Math.floor(k / 2) * (ch + 8); if (x > bx && x < bx + cw && y > by && y < by + ch) return yo.vivo && votar(vivos[k].i); }
      const by = 100 + Math.ceil(vivos.length / 2) * (ch + 8) + 10;
      if (y > by && y < by + 44) votar(-1);
      return;
    }
    if (mini) return toqueMini(x, y, "abajo");
    const b = (botonesP || []).find((b) => x > b.x && x < b.x + b.w && y > b.y && y < b.y + b.h);
    if (b) {
      if (b.k === "usar") { const ta = tareas.find((ta) => !ta.hecha && Math.hypot(ta.x - yo.x, ta.y - yo.y) < 1.6); if (ta) abrirMini(ta); }
      if (b.k === "reportar") { const c = cuerpos.find((c) => Math.hypot(c.x - yo.x, c.y - yo.y) < 2.2); if (c) { c.visto = true; llamarReunion(yo, c); } }
      if (b.k === "apagar") { const v = robots.find((r) => r.vivo && !r.imp && Math.hypot(r.x - yo.x, r.y - yo.y) < 1.4); if (v && cooldown <= 0) { apagar(yo, v); cooldown = 16; } }
      return;
    }
    toque = { x0: x, y0: y, dx: 0, dy: 0, mov: true };
  }
  function mueve(e) { const [x, y] = pos(e); if (mini) return toqueMini(x, y, "mueve"); if (toque) { toque.dx = x - toque.x0; toque.dy = y - toque.y0; } }
  function arriba(e) { const [x, y] = pos(e); if (mini) toqueMini(x, y, "arriba"); toque = null; }

  function toqueMini(x, y, fase) {
    const m = mini, W = L.w, H = L.h, F = marcoMini(W, H);
    if (m.ok) return;
    if (fase === "abajo" && x > F.x + F.w - 40 && y < F.y + 40) { mini = null; botones(); return; }
    if (m.tipo === "cables") {
      const fila = (yy) => Math.round((yy - F.y - 70) / ((F.h - 100) / 4));
      if (fase === "abajo" && x < F.x + 70) { const i = fila(y); if (i >= 0 && i < 4 && !m.hechos.some((h) => h.i === i)) m.arr = { i, x, y }; }
      else if (fase === "mueve" && m.arr) { m.arr.x = x; m.arr.y = y; }
      else if (fase === "arriba" && m.arr) {
        const d = fila(y);
        if (x > F.x + F.w - 80 && d >= 0 && d < 4 && m.der[d] === m.izq[m.arr.i]) { m.hechos.push({ i: m.arr.i, d }); A.sonido("ok"); if (m.hechos.length === 4) terminarMini(); }
        m.arr = null;
      }
    } else if (m.tipo === "numeros" && fase === "abajo") {
      const cw = (F.w - 40) / 5;
      m.orden.forEach((n, k) => { const bx = F.x + 20 + (k % 5) * cw, by = F.y + 60 + Math.floor(k / 5) * cw * 1.1; if (x > bx && x < bx + cw && y > by && y < by + cw) { if (n === m.sig) { m.sig++; A.sonido("toque"); if (m.sig > 10) terminarMini(); } else { m.sig = 1; A.sonido("error"); } } });
    } else if (m.tipo === "carga") {
      if (fase === "abajo") m.apretado = Math.hypot(x - W / 2, y - (F.y + F.h * 0.62)) < F.w * 0.25;
      if (fase === "arriba") m.apretado = false;
    } else if (m.tipo === "tarjeta") {
      if (fase === "abajo") { m.arr = { x0: x, t: performance.now() }; m.x = 0; }
      else if (fase === "mueve" && m.arr) m.x = Math.max(0, Math.min(1, (x - m.arr.x0) / (F.w - 120)));
      else if (fase === "arriba" && m.arr) {
        const dur = (performance.now() - m.arr.t) / 1000;
        if (m.x < 0.95) m.msg = ({ es: "Llevala hasta el final", en: "Swipe all the way", pt: "Leve até o fim" })[A.idioma];
        else if (dur < 0.35) m.msg = ({ es: "Muy rápido", en: "Too fast", pt: "Muito rápido" })[A.idioma];
        else if (dur > 1.5) m.msg = ({ es: "Muy lento", en: "Too slow", pt: "Muito lento" })[A.idioma];
        else { m.msg = "✔"; terminarMini(); }
        if (!m.ok) { A.sonido("error"); m.x = 0; }
        m.arr = null;
      }
    }
  }

  App.registrar({
    id: "impostor",
    nombre: { es: "Impostor en la nave", en: "Space Impostor", pt: "Impostor na nave" },
    iniciar(api) {
      A = api; modo = A.leer("modo", "tripulante");
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const g = api.leer("ganadas", 0); return g ? g : ""; },
  });
})();
