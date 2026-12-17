// ── FUEGO Y AGUA ──
// Dos personajes: Fuego (rojo) no puede tocar el agua y Agua (azul) no puede tocar la lava. Ninguno puede tocar el veneno verde.
// Los botones de la izquierda mueven a Fuego y los de la derecha a Agua (se juega solo con los dos pulgares o de a dos).
// Lleven a cada uno a su puerta. Las gemas de su color dan estrellas.

(() => {
  // # pared, - plataforma, L lava, W agua, G veneno, F/A inicio, f/a puertas, r/b gemas
  const NIVELES = [
    [
      "############",
      "#..........#",
      "#..........#",
      "#.f......a.#",
      "#----..----#",
      "#..........#",
      "#..r....b..#",
      "#..------..#",
      "#..........#",
      "#.b......r.#",
      "#---....---#",
      "#..........#",
      "#F........A#",
      "####LLWW####",
      "############",
    ],
    [
      "############",
      "#..........#",
      "#..........#",
      "#a........f#",
      "#---....---#",
      "#..........#",
      "#....rb....#",
      "#...----...#",
      "#..........#",
      "#r........b#",
      "#--WW--LL--#",
      "#..........#",
      "#A........F#",
      "####GG######",
      "############",
    ],
    [
      "############",
      "#..........#",
      "#..........#",
      "#f........a#",
      "#--..rb..--#",
      "#..........#",
      "#..........#",
      "#..-GGGG-..#",
      "#..........#",
      "#.r......b.#",
      "#---.WL.---#",
      "#..........#",
      "#F........A#",
      "###LL##WW###",
      "############",
    ],
    [
      "############",
      "#..........#",
      "#.a......f.#",
      "#.--....--.#",
      "#..........#",
      "#....br....#",
      "#-LL-GG-WW-#",
      "#..........#",
      "#..........#",
      "#.b......r.#",
      "#.--....--.#",
      "#..........#",
      "#A........F#",
      "###WW##LL###",
      "############",
    ],
  ];
  const VEL = 4.6, SALTO = 16.8, G = 40, AN = 0.7, AL = 0.92;
  let A, L, raf, tAnt, nivel, mapa, pjs, gemas, puertas, estado, dedos, botonesP, juntadas, total, teclas, tiempo;

  function armar(n) {
    nivel = n;
    const base = NIVELES[(n - 1) % NIVELES.length], esp = Math.floor((n - 1) / NIVELES.length) % 2 === 1;
    mapa = base.map((f) => (esp ? f.split("").reverse().join("") : f));
    pjs = {}; gemas = []; puertas = {};
    mapa.forEach((fila, y) => fila.split("").forEach((c, x) => {
      if (c === "F") pjs.fuego = { x: x + 0.5, y: y + 1, vx: 0, vy: 0, piso: false, tipo: "fuego", vivo: true, dir: 1 };
      if (c === "A") pjs.agua = { x: x + 0.5, y: y + 1, vx: 0, vy: 0, piso: false, tipo: "agua", vivo: true, dir: -1 };
      if (c === "f") puertas.fuego = { x: x + 0.5, y: y + 1 };
      if (c === "a") puertas.agua = { x: x + 0.5, y: y + 1 };
      if (c === "r" || c === "b") gemas.push({ x: x + 0.5, y: y + 0.5, tipo: c === "r" ? "fuego" : "agua", tomada: false });
    }));
    total = gemas.length; juntadas = 0; estado = "juega"; dedos = {}; tiempo = 0;
    A.sub(A.t("nivel") + " " + nivel);
  }
  const celda = (x, y) => (y < 0 || y >= mapa.length || x < 0 || x >= mapa[0].length ? "#" : mapa[y][x]);
  const solida = (c) => c === "#";
  const plataforma = (c) => c === "-" || c === "L" || c === "W" || c === "G";

  function mover(p, ctl, dt) {
    p.vx = (ctl.der ? VEL : 0) - (ctl.izq ? VEL : 0);
    if (p.vx) p.dir = Math.sign(p.vx);
    if (ctl.salta && p.piso) { p.vy = -SALTO; p.piso = false; A.sonido("toque"); }
    // horizontal
    p.x += p.vx * dt;
    const yA = Math.floor(p.y - AL + 0.05), yB = Math.floor(p.y - 0.05);
    for (let ty = yA; ty <= yB; ty++) {
      if (p.vx > 0 && solida(celda(Math.floor(p.x + AN / 2), ty))) p.x = Math.floor(p.x + AN / 2) - AN / 2 - 0.001;
      if (p.vx < 0 && solida(celda(Math.floor(p.x - AN / 2), ty))) p.x = Math.floor(p.x - AN / 2) + 1 + AN / 2 + 0.001;
    }
    // vertical (y crece hacia abajo; p.y = pies)
    const antes = p.y;
    p.vy = Math.min(22, p.vy + G * dt); p.y += p.vy * dt;
    const x0 = Math.floor(p.x - AN / 2 + 0.04), x1 = Math.floor(p.x + AN / 2 - 0.04);
    p.piso = false; p.bajo = null;
    if (p.vy >= 0) {
      const ty = Math.floor(p.y);
      for (let tx = x0; tx <= x1; tx++) {
        const c = celda(tx, ty);
        if (solida(c) || (plataforma(c) && antes <= ty + 0.02) || ((c === "L" || c === "W" || c === "G") && antes <= ty + 0.02)) { p.y = ty; p.vy = 0; p.piso = true; }
      }
      if (p.piso) {
        // ¿está pisando un líquido? (si lo pisa con más de un tercio del pie)
        for (let tx = x0; tx <= x1; tx++) {
          const c2 = celda(tx, Math.floor(p.y));
          if ("LWG".includes(c2)) { const solape = Math.min(p.x + AN / 2, tx + 1) - Math.max(p.x - AN / 2, tx); if (solape > 0.28) p.bajo = c2; }
        }
      }
    } else {
      const ty = Math.floor(p.y - AL);
      for (let tx = x0; tx <= x1; tx++) if (solida(celda(tx, ty))) { p.y = ty + 1 + AL; p.vy = 0; }
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.025, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      tiempo += dt;
      const c = controles();
      for (const k of ["fuego", "agua"]) {
        const p = pjs[k]; if (!p.vivo) continue;
        mover(p, c[k], dt);
        const b = p.bajo;
        if (b === "G" || (b === "W" && k === "fuego") || (b === "L" && k === "agua")) { p.vivo = false; perder(k); break; }
        for (const g of gemas) if (!g.tomada && g.tipo === k && Math.abs(g.x - p.x) < 0.6 && Math.abs(g.y - (p.y - AL / 2)) < 0.7) { g.tomada = true; juntadas++; A.sonido("moneda"); }
      }
      if (estado === "juega") {
        const enPuerta = (k) => Math.abs(pjs[k].x - puertas[k].x) < 0.45 && Math.abs(pjs[k].y - puertas[k].y) < 0.1;
        if (enPuerta("fuego") && enPuerta("agua")) ganar();
      }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function perder(k) {
    estado = "fin"; A.sonido("pierde");
    setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: k === "fuego" ? "🔥💧" : "💧🔥", botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }), 600);
  }
  function ganar() {
    estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1);
    const est = total ? Math.round((juntadas / total) * 3) : 3;
    A.ventana({ titulo: A.t("ganaste"), texto: "💎 " + juntadas + " / " + total + "  ·  " + Math.round(tiempo) + " s", estrellas: Math.max(1, est), botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] });
  }

  function medidas() {
    const zonaH = L.h - 100, c = Math.floor(Math.min(L.w / mapa[0].length, zonaH / mapa.length));
    return { c, x0: Math.floor((L.w - c * mapa[0].length) / 2), y0: Math.floor((zonaH - c * mapa.length) / 2) + 4 };
  }

  function dibujar(t) {
    const { ctx } = L, M = medidas(), { c, x0, y0 } = M, X = (x) => x0 + x * c, Y = (y) => y0 + y * c;
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#2a2418"; ctx.fillRect(x0, y0, c * mapa[0].length, c * mapa.length);
    ctx.strokeStyle = "rgba(255,220,150,.05)"; ctx.lineWidth = 1;
    for (let y = 0; y < mapa.length; y++) for (let x = 0; x < mapa[0].length; x++) ctx.strokeRect(X(x), Y(y), c, c);
    mapa.forEach((fila, y) => fila.split("").forEach((ch, x) => {
      if (ch === "#") { ctx.fillStyle = "#6b5a3a"; ctx.fillRect(X(x), Y(y), c + 0.5, c + 0.5); ctx.fillStyle = "#8a7650"; ctx.fillRect(X(x) + 2, Y(y) + 2, c - 4, c * 0.3); ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(X(x), Y(y) + c - 3, c, 3); }
      else if (ch === "-") { ctx.fillStyle = "#8a7650"; ctx.fillRect(X(x), Y(y), c + 0.5, c * 0.32); ctx.fillStyle = "#a89068"; ctx.fillRect(X(x), Y(y), c + 0.5, c * 0.1); }
      else if ("LWG".includes(ch)) {
        const col = ch === "L" ? ["#ff4d1a", "#ffb020"] : ch === "W" ? ["#1a6aff", "#6ac8ff"] : ["#3ccf4e", "#a8ff6a"];
        const enPiso = celda(x, y + 1) === "#" || y === mapa.length - 2 || mapa[y].length && "#".includes(celda(x, y + 1));
        ctx.fillStyle = "#6b5a3a"; ctx.fillRect(X(x), Y(y), c + 0.5, enPiso ? c : c * 0.32);
        const g = ctx.createLinearGradient(0, Y(y), 0, Y(y) + c * 0.3); g.addColorStop(0, col[1]); g.addColorStop(1, col[0]);
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(X(x), Y(y) + c * 0.3);
        for (let k = 0; k <= 4; k++) ctx.lineTo(X(x) + (c * k) / 4, Y(y) + c * 0.06 + Math.sin(t / 250 + k + x) * c * 0.04);
        ctx.lineTo(X(x + 1), Y(y) + c * 0.3); ctx.fill();
      }
    }));
    // puertas
    for (const [k, p] of Object.entries(puertas)) {
      const col = k === "fuego" ? "#ff4d1a" : "#3d8bff";
      ctx.fillStyle = "#3a2a1a"; Util.redondeado(ctx, X(p.x) - c * 0.48, Y(p.y) - c * 1.45, c * 0.96, c * 1.45, c * 0.4); ctx.fill();
      ctx.fillStyle = col; Util.redondeado(ctx, X(p.x) - c * 0.38, Y(p.y) - c * 1.35, c * 0.76, c * 1.35, c * 0.32); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.85)"; ctx.font = `${Math.round(c * 0.5)}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(k === "fuego" ? "🔥" : "💧", X(p.x), Y(p.y) - c * 0.75);
    }
    for (const g of gemas) if (!g.tomada) {
      const gx = X(g.x), gy = Y(g.y) + Math.sin(t / 300 + g.x) * c * 0.06, r = c * 0.28;
      ctx.fillStyle = g.tipo === "fuego" ? "#ff4d5e" : "#3d8bff";
      ctx.beginPath(); ctx.moveTo(gx, gy - r); ctx.lineTo(gx + r * 0.8, gy - r * 0.2); ctx.lineTo(gx, gy + r); ctx.lineTo(gx - r * 0.8, gy - r * 0.2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.beginPath(); ctx.moveTo(gx, gy - r); ctx.lineTo(gx + r * 0.3, gy - r * 0.2); ctx.lineTo(gx - r * 0.3, gy - r * 0.2); ctx.fill();
    }
    for (const k of ["fuego", "agua"]) personaje(ctx, pjs[k], X, Y, c, t);
    // botones
    botonesP = armarBotones();
    for (const b of botonesP) {
      const act = Object.values(dedos).some((d) => d && d.k === b.k && d.q === b.q) || (teclas[b.q] && teclas[b.q][b.k]);
      ctx.fillStyle = b.q === "fuego" ? (act ? "rgba(255,90,60,.75)" : "rgba(255,90,60,.4)") : act ? "rgba(70,140,255,.75)" : "rgba(70,140,255,.4)";
      Util.redondeado(ctx, b.x, b.y, b.w, b.h, 16); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(b.h * 0.4)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 2);
    }
  }

  function personaje(ctx, p, X, Y, c, t) {
    if (!p.vivo) return;
    const x = X(p.x), y = Y(p.y), w = c * AN, h = c * AL, fuego = p.tipo === "fuego";
    const col = fuego ? "#ff4d1a" : "#3d8bff", col2 = fuego ? "#ffc531" : "#a8e0ff";
    // cuerpo
    ctx.fillStyle = col; Util.redondeado(ctx, x - w * 0.32, y - h * 0.45, w * 0.64, h * 0.42, w * 0.15); ctx.fill();
    const paso = p.piso && p.vx ? Math.sin(t / 70) * w * 0.12 : 0;
    ctx.fillRect(x - w * 0.26 + paso, y - h * 0.06, w * 0.18, h * 0.06); ctx.fillRect(x + w * 0.08 - paso, y - h * 0.06, w * 0.18, h * 0.06);
    // cabeza (llama o gota)
    const hx = x, hy = y - h * 0.68, r = w * 0.4;
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(hx, hy, r, 0, Math.PI); ctx.lineTo(hx - r, hy);
    if (fuego) { const f = Math.sin(t / 90) * r * 0.15; ctx.quadraticCurveTo(hx - r * 0.8, hy - r * 1.3, hx - r * 0.2 + f, hy - r * 2.1); ctx.quadraticCurveTo(hx + r * 0.1, hy - r * 1.2, hx + r * 0.4 - f, hy - r * 1.7); ctx.quadraticCurveTo(hx + r * 1.1, hy - r * 0.9, hx + r, hy); }
    else { ctx.quadraticCurveTo(hx - r, hy - r * 1.1, hx, hy - r * 1.9); ctx.quadraticCurveTo(hx + r, hy - r * 1.1, hx + r, hy); }
    ctx.fill();
    ctx.fillStyle = col2; ctx.beginPath(); ctx.arc(hx, hy + r * 0.1, r * 0.65, 0, 7); ctx.fill();
    ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(hx - r * 0.25 + p.dir * r * 0.12, hy, r * 0.13, 0, 7); ctx.arc(hx + r * 0.25 + p.dir * r * 0.12, hy, r * 0.13, 0, 7); ctx.fill();
  }

  function armarBotones() {
    const h = 64, y = L.h - h - 12, w = Math.min(62, (L.w - 40) / 6), lista = [];
    [["fuego", 8], ["agua", L.w - 8 - w * 3 - 8]].forEach(([q, x0]) => {
      [["◀", "izq"], ["▶", "der"], ["⬆", "salta"]].forEach(([t, k], i) => lista.push({ x: x0 + i * (w + 4), y, w, h, t, k, q }));
    });
    return lista;
  }
  function controles() {
    const c = { fuego: { izq: false, der: false, salta: false }, agua: { izq: false, der: false, salta: false } };
    for (const d of Object.values(dedos)) if (d) c[d.q][d.k] = true;
    for (const q of ["fuego", "agua"]) for (const k in teclas[q]) if (teclas[q][k]) c[q][k] = true;
    return c;
  }
  function buscar(e) { const r = L.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return (botonesP || []).find((b) => x >= b.x - 3 && x <= b.x + b.w + 3 && y >= b.y - 16 && y <= b.y + b.h + 10) || null; }
  function abajo(e) { dedos[e.pointerId] = buscar(e); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} }
  function mueve(e) { if (e.pointerId in dedos) dedos[e.pointerId] = buscar(e); }
  function arriba(e) { delete dedos[e.pointerId]; }
  function tecla(e) {
    if (!L) return;
    const m = { ArrowLeft: ["fuego", "izq"], ArrowRight: ["fuego", "der"], ArrowUp: ["fuego", "salta"], KeyA: ["agua", "izq"], KeyD: ["agua", "der"], KeyW: ["agua", "salta"] }[e.code];
    if (!m) return; e.preventDefault(); teclas[m[0]][m[1]] = e.type === "keydown";
  }

  App.registrar({
    id: "fuegoagua",
    nombre: { es: "Fuego y Agua", en: "Fire & Water", pt: "Fogo e Água" },
    iniciar(api) {
      A = api; teclas = { fuego: {}, agua: {} };
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      window.addEventListener("keydown", tecla); window.addEventListener("keyup", tecla);
      armar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("keydown", tecla); window.removeEventListener("keyup", tecla); },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
