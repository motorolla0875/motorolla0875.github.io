// ── BOMBAS EN EL LABERINTO (estilo Bomberman) ──
// Movete con las flechas y poné bombas con 💣. Rompé las cajas y eliminá a los 3 rivales.
// Las cajas a veces sueltan premios: más bombas 💣, más alcance 🔥 o más velocidad 👟. ¡No te quedes en la explosión!

(() => {
  const C = 11, F = 13;
  const COLS = ["#3d8bff", "#ff4d5e", "#3ccf4e", "#ffc531"];
  let A, L, raf, tAnt, grilla, bombas, fuegos, premios, jugs, estado, dedos, botonesP, nivel, teclas;

  function armar(n) {
    nivel = n;
    grilla = [];
    for (let y = 0; y < F; y++) { grilla.push([]); for (let x = 0; x < C; x++) grilla[y].push(x === 0 || y === 0 || x === C - 1 || y === F - 1 || (x % 2 === 0 && y % 2 === 0) ? 2 : 0); }
    const esquinas = [[1, 1], [C - 2, 1], [1, F - 2], [C - 2, F - 2]];
    const libre = (x, y) => esquinas.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) <= 1);
    for (let y = 1; y < F - 1; y++) for (let x = 1; x < C - 1; x++) if (!grilla[y][x] && !libre(x, y) && Math.random() < 0.62) grilla[y][x] = 1;
    jugs = esquinas.map(([x, y], i) => ({ i, x, y, tx: x, ty: y, vivo: true, bombas: 1, alcance: 1 + (i ? Math.min(1, Math.floor(n / 3)) : 0), vel: 3.4, plan: null, piensa: 0, dir: [0, 1] }));
    bombas = []; fuegos = []; premios = []; estado = "juega"; dedos = {};
    A.sub(A.t("nivel") + " " + nivel);
  }

  const libreCelda = (x, y, ignorar) => grilla[y] && grilla[y][x] === 0 && !bombas.some((b) => b.x === x && b.y === y && b !== ignorar);
  const enLlamas = (x, y) => fuegos.some((f) => f.celdas.some(([a, b]) => a === x && b === y));

  function ponerBomba(j) {
    if (!j.vivo) return;
    const x = Math.round(j.x), y = Math.round(j.y);
    if (bombas.filter((b) => b.de === j).length >= j.bombas || bombas.some((b) => b.x === x && b.y === y)) return;
    bombas.push({ x, y, t: 2.4, de: j, alcance: j.alcance, pasa: [j] });
    if (j.i === 0) A.sonido("toque");
  }

  function celdasExplosion(b) {
    const c = [[b.x, b.y]];
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (let k = 1; k <= b.alcance; k++) {
      const x = b.x + dx * k, y = b.y + dy * k, g = grilla[y][x];
      if (g === 2) break;
      c.push([x, y]);
      if (g === 1) break;
    }
    return c;
  }
  function explotar(b) {
    bombas.splice(bombas.indexOf(b), 1);
    const c = celdasExplosion(b);
    fuegos.push({ celdas: c, t: 0.45 });
    for (const [x, y] of c) {
      if (grilla[y][x] === 1) { grilla[y][x] = 0; if (Math.random() < 0.3) premios.push({ x, y, tipo: ["bomba", "fuego", "vel"][Math.floor(Math.random() * 3)] }); }
      premios = premios.filter((p) => !(p.x === x && p.y === y && grilla[y][x] === 0 && p.nuevo === false));
      const otra = bombas.find((o) => o.x === x && o.y === y); if (otra) otra.t = Math.min(otra.t, 0.05);
    }
    premios.forEach((p) => (p.nuevo = false));
    A.sonido("explosion");
  }

  // peligro: celdas que van a explotar pronto
  function peligro() {
    const set = new Set();
    for (const b of bombas) for (const [x, y] of celdasExplosion(b)) set.add(x + "," + y);
    for (const f of fuegos) for (const [x, y] of f.celdas) set.add(x + "," + y);
    return set;
  }
  function bfs(j, objetivo, evitar) {
    const sx = Math.round(j.x), sy = Math.round(j.y), vis = new Map([[sx + "," + sy, null]]), cola = [[sx, sy]];
    while (cola.length) {
      const [x, y] = cola.shift();
      if (objetivo(x, y) && !(x === sx && y === sy)) { let k = x + "," + y, camino = []; while (vis.get(k)) { camino.unshift(k.split(",").map(Number)); k = vis.get(k); } return camino; }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = nx + "," + ny;
        if (vis.has(k) || !libreCelda(nx, ny) || (evitar && evitar.has(k) && !objetivo(nx, ny))) continue;
        vis.set(k, x + "," + y); cola.push([nx, ny]);
      }
    }
    return null;
  }

  function pensar(j) {
    const pel = peligro(), x = Math.round(j.x), y = Math.round(j.y);
    if (pel.has(x + "," + y)) { const c = bfs(j, (a, b) => !pel.has(a + "," + b), null); j.plan = c; return; }
    const yo = jugs[0];
    // si hay una caja o rival cerca y tiene escapatoria, pone bomba
    const vecinoCaja = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => grilla[y + dy][x + dx] === 1);
    const rivalCerca = jugs.some((o) => o !== j && o.vivo && ((Math.round(o.x) === x && Math.abs(Math.round(o.y) - y) <= j.alcance) || (Math.round(o.y) === y && Math.abs(Math.round(o.x) - x) <= j.alcance)));
    if ((vecinoCaja || rivalCerca) && Math.random() < 0.7) {
      const sim = { x, y, alcance: j.alcance }, celdas = new Set(celdasExplosion(sim).map((c) => c.join(",")));
      for (const k of pel) celdas.add(k);
      const huida = bfs(j, (a, b) => !celdas.has(a + "," + b), null);
      if (huida && huida.length <= 4) { ponerBomba(j); j.plan = huida; return; }
    }
    // ir a un premio, a una caja o hacia el jugador
    let c = bfs(j, (a, b) => premios.some((p) => p.x === a && p.y === b), pel);
    if (!c || c.length > 6) c = bfs(j, (a, b) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => grilla[b + dy] && grilla[b + dy][a + dx] === 1), pel);
    if (!c) c = bfs(j, (a, b) => yo.vivo && Math.abs(a - Math.round(yo.x)) + Math.abs(b - Math.round(yo.y)) <= 1, pel);
    j.plan = c ? c.slice(0, 3) : null;
  }

  function moverHacia(j, tx, ty, dt) {
    const v = j.vel * dt, dx = tx - j.x, dy = ty - j.y;
    if (Math.abs(dx) > 0.001) { j.x += Math.sign(dx) * Math.min(Math.abs(dx), v); j.dir = [Math.sign(dx), 0]; }
    else if (Math.abs(dy) > 0.001) { j.y += Math.sign(dy) * Math.min(Math.abs(dy), v); j.dir = [0, Math.sign(dy)]; }
    return Math.abs(tx - j.x) < 0.001 && Math.abs(ty - j.y) < 0.001;
  }

  function moverYo(j, dt) {
    const c = controles();
    let dx = c.der ? 1 : c.izq ? -1 : 0, dy = dx ? 0 : c.abajo ? 1 : c.arriba ? -1 : 0;
    if (!dx && !dy) { // terminar de acomodarse en la celda
      moverHacia(j, Math.round(j.x), Math.round(j.y), dt); return;
    }
    j.dir = [dx, dy];
    const v = j.vel * dt;
    if (dx) {
      const fy = Math.round(j.y);
      if (Math.abs(j.y - fy) > 0.05) { j.y += Math.sign(fy - j.y) * Math.min(Math.abs(fy - j.y), v); return; }
      j.y = fy;
      const nx = Math.round(j.x) + dx;
      const bloque = !libreCelda(nx, fy) && !(bombas.find((b) => b.x === nx && b.y === fy) || {}).pasa?.includes(j);
      if (!bloque || Math.sign(Math.round(j.x) - j.x) === dx) j.x += dx * v;
      if (bloque && (j.x - Math.round(j.x)) * dx > 0) j.x = Math.round(j.x);
    } else {
      const fx = Math.round(j.x);
      if (Math.abs(j.x - fx) > 0.05) { j.x += Math.sign(fx - j.x) * Math.min(Math.abs(fx - j.x), v); return; }
      j.x = fx;
      const ny = Math.round(j.y) + dy;
      const bloque = !libreCelda(fx, ny) && !(bombas.find((b) => b.x === fx && b.y === ny) || {}).pasa?.includes(j);
      if (!bloque || Math.sign(Math.round(j.y) - j.y) === dy) j.y += dy * v;
      if (bloque && (j.y - Math.round(j.y)) * dy > 0) j.y = Math.round(j.y);
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.03, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      for (const b of [...bombas]) { b.t -= dt; b.pasa = b.pasa.filter((j) => Math.abs(j.x - b.x) < 0.9 && Math.abs(j.y - b.y) < 0.9); if (b.t <= 0) explotar(b); }
      for (const f of fuegos) f.t -= dt; fuegos = fuegos.filter((f) => f.t > 0);
      const yo = jugs[0];
      if (yo.vivo) moverYo(yo, dt);
      for (const j of jugs.slice(1)) {
        if (!j.vivo) continue;
        j.piensa -= dt;
        if ((!j.plan || !j.plan.length) && j.piensa <= 0) { pensar(j); j.piensa = 0.15 + Math.random() * 0.25 - Math.min(0.12, nivel * 0.02); }
        if (j.plan && j.plan.length) {
          const [tx, ty] = j.plan[0];
          if (!libreCelda(tx, ty) && !(Math.round(j.x) === tx && Math.round(j.y) === ty)) { j.plan = null; continue; }
          if (moverHacia(j, tx, ty, dt)) j.plan.shift();
        }
      }
      // premios y fuego
      for (const j of jugs) {
        if (!j.vivo) continue;
        const x = Math.round(j.x), y = Math.round(j.y);
        const p = premios.find((p) => p.x === x && p.y === y && grilla[y][x] === 0);
        if (p) { premios.splice(premios.indexOf(p), 1); if (p.tipo === "bomba") j.bombas++; else if (p.tipo === "fuego") j.alcance++; else j.vel = Math.min(5.5, j.vel + 0.5); if (j.i === 0) A.sonido("estrella"); }
        if (enLlamas(x, y)) { j.vivo = false; A.sonido(j.i === 0 ? "pierde" : "pop"); }
      }
      if (!yo.vivo) { estado = "fin"; setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: "💥", botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }), 700); }
      else if (jugs.slice(1).every((j) => !j.vivo)) { estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1); setTimeout(() => A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }), 600); }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function medidas() { const zonaH = L.h - 150, c = Math.floor(Math.min(L.w / C, zonaH / F)); return { c, x0: Math.floor((L.w - c * C) / 2), y0: Math.floor((zonaH - c * F) / 2) + 4 }; }

  function dibujar(t) {
    const { ctx } = L, M = medidas(), { c, x0, y0 } = M, X = (x) => x0 + x * c, Y = (y) => y0 + y * c;
    ctx.clearRect(0, 0, L.w, L.h);
    for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) {
      const g = grilla[y][x];
      if (g === 2) { ctx.fillStyle = "#5a6a8a"; ctx.fillRect(X(x), Y(y), c + 0.5, c + 0.5); ctx.fillStyle = "#7a8aaa"; ctx.fillRect(X(x) + 2, Y(y) + 2, c - 4, c * 0.35); ctx.fillStyle = "#3a4a6a"; ctx.fillRect(X(x), Y(y) + c - 4, c, 4); }
      else { ctx.fillStyle = (x + y) % 2 ? "#5ab84a" : "#66c454"; ctx.fillRect(X(x), Y(y), c + 0.5, c + 0.5); }
      if (g === 1) { ctx.fillStyle = "#c27a3a"; Util.redondeado(ctx, X(x) + 2, Y(y) + 2, c - 4, c - 4, 4); ctx.fill(); ctx.strokeStyle = "#8a4a1e"; ctx.lineWidth = 2; ctx.strokeRect(X(x) + 5, Y(y) + 5, c - 10, c - 10); ctx.beginPath(); ctx.moveTo(X(x) + 5, Y(y) + 5); ctx.lineTo(X(x) + c - 5, Y(y) + c - 5); ctx.stroke(); }
    }
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (const p of premios) if (grilla[p.y][p.x] === 0) { ctx.fillStyle = "rgba(255,255,255,.85)"; Util.redondeado(ctx, X(p.x) + 3, Y(p.y) + 3, c - 6, c - 6, 6); ctx.fill(); ctx.font = `${Math.round(c * 0.55)}px sans-serif`; ctx.fillStyle = "#1a1030"; ctx.fillText(p.tipo === "bomba" ? "💣" : p.tipo === "fuego" ? "🔥" : "👟", X(p.x) + c / 2, Y(p.y) + c / 2 + 1); }
    for (const b of bombas) {
      const k = 1 + Math.sin(t / (b.t < 0.8 ? 50 : 120)) * 0.08, bx = X(b.x) + c / 2, by = Y(b.y) + c / 2 + 2;
      Util.bola(ctx, bx, by, c * 0.36 * k, "#2a2a3a");
      ctx.strokeStyle = "#c08040"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + c * 0.15, by - c * 0.3); ctx.quadraticCurveTo(bx + c * 0.3, by - c * 0.5, bx + c * 0.35, by - c * 0.42); ctx.stroke();
      ctx.fillStyle = Math.floor(t / 90) % 2 ? "#ffd43b" : "#ff4d1a"; ctx.beginPath(); ctx.arc(bx + c * 0.35, by - c * 0.42, 3, 0, 7); ctx.fill();
    }
    for (const f of fuegos) for (const [x, y] of f.celdas) { const q = f.t / 0.45; ctx.fillStyle = `rgba(255,${120 + q * 100},30,${0.5 + q * 0.5})`; Util.redondeado(ctx, X(x) + 1, Y(y) + 1, c - 2, c - 2, c * 0.3); ctx.fill(); ctx.fillStyle = `rgba(255,240,180,${q})`; Util.redondeado(ctx, X(x) + c * 0.25, Y(y) + c * 0.25, c * 0.5, c * 0.5, c * 0.2); ctx.fill(); }
    for (const j of jugs) {
      if (!j.vivo) continue;
      const jx = X(j.x) + c / 2, jy = Y(j.y) + c / 2, r = c * 0.36;
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(jx, jy + r * 0.9, r * 0.8, r * 0.25, 0, 0, 7); ctx.fill();
      ctx.fillStyle = COLS[j.i]; Util.redondeado(ctx, jx - r * 0.7, jy - r * 0.1, r * 1.4, r * 1.1, r * 0.4); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(jx, jy - r * 0.45, r * 0.62, 0, 7); ctx.fill();
      ctx.fillStyle = COLS[j.i]; ctx.beginPath(); ctx.arc(jx, jy - r * 1.05, r * 0.15, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a1030"; ctx.fillRect(jx - r * 0.3 + j.dir[0] * r * 0.15, jy - r * 0.6 + j.dir[1] * r * 0.1, r * 0.14, r * 0.3); ctx.fillRect(jx + r * 0.16 + j.dir[0] * r * 0.15, jy - r * 0.6 + j.dir[1] * r * 0.1, r * 0.14, r * 0.3);
    }
    // controles
    botonesP = armarBotones();
    for (const b of botonesP) {
      const act = Object.values(dedos).includes(b.k);
      ctx.fillStyle = b.k === "bomba" ? (act ? "rgba(255,80,80,.8)" : "rgba(255,80,80,.5)") : act ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.28)";
      Util.redondeado(ctx, b.x, b.y, b.w, b.h, b.k === "bomba" ? b.w / 2 : 14); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(b.h * 0.42)}px Fredoka, sans-serif`; ctx.fillText(b.t, b.x + b.w / 2, b.y + b.h / 2 + 2);
    }
    const yo = jugs[0];
    ctx.fillStyle = "#fff"; ctx.font = "700 14px Fredoka, sans-serif"; ctx.textAlign = "left";
    ctx.fillText(`💣${yo.bombas}  🔥${yo.alcance}  👟${(yo.vel - 2.4).toFixed(1)}`, 10, L.h - 18 - Math.min(54, L.h * 0.07) * 3 - 12);
  }

  function armarBotones() {
    const s = Math.min(54, L.h * 0.07), cx = 18 + s * 1.5, cy = L.h - 18 - s * 1.5;
    return [
      { x: cx - s / 2, y: cy - s * 1.5, w: s, h: s, t: "▲", k: "arriba" },
      { x: cx - s / 2, y: cy + s * 0.5, w: s, h: s, t: "▼", k: "abajo" },
      { x: cx - s * 1.5, y: cy - s / 2, w: s, h: s, t: "◀", k: "izq" },
      { x: cx + s * 0.5, y: cy - s / 2, w: s, h: s, t: "▶", k: "der" },
      { x: L.w - 20 - s * 1.7, y: cy - s * 0.85, w: s * 1.7, h: s * 1.7, t: "💣", k: "bomba" },
    ];
  }
  function controles() { const v = Object.values(dedos), c = {}; for (const k of ["arriba", "abajo", "izq", "der", "bomba"]) c[k] = v.includes(k) || !!teclas[k]; return c; }
  function buscar(e) {
    const r = L.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, bs = botonesP || [];
    const b = bs.find((b) => x >= b.x - 6 && x <= b.x + b.w + 6 && y >= b.y - 6 && y <= b.y + b.h + 6);
    if (b) return b.k;
    // si toca cerca de la cruz, la dirección según el ángulo
    const s = Math.min(54, L.h * 0.07), cx = 18 + s * 1.5, cy = L.h - 18 - s * 1.5, dx = x - cx, dy = y - cy;
    if (Math.hypot(dx, dy) < s * 2.4 && Math.hypot(dx, dy) > 8) return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "der" : "izq") : dy > 0 ? "abajo" : "arriba";
    return null;
  }
  function abajo(e) { dedos[e.pointerId] = buscar(e); try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} if (dedos[e.pointerId] === "bomba") ponerBomba(jugs[0]); }
  function mueve(e) { if (e.pointerId in dedos && dedos[e.pointerId] !== "bomba") dedos[e.pointerId] = buscar(e); }
  function arriba(e) { delete dedos[e.pointerId]; }
  function tecla(e) {
    if (!L) return;
    const k = { ArrowUp: "arriba", ArrowDown: "abajo", ArrowLeft: "izq", ArrowRight: "der", Space: "bomba" }[e.code]; if (!k) return;
    e.preventDefault(); teclas[k] = e.type === "keydown"; if (k === "bomba" && e.type === "keydown") ponerBomba(jugs[0]);
  }

  App.registrar({
    id: "bombas",
    nombre: { es: "Bombas en el laberinto", en: "Maze Bombers", pt: "Bombas no labirinto" },
    iniciar(api) {
      A = api; teclas = {};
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
