// ── COMECOCOS ──
// Comé todas las bolitas del laberinto sin que te atrapen los bichos.
// Las bolas grandes los asustan por unos segundos y ahí te los podés comer. Deslizá el dedo para cambiar de dirección.

(() => {
  const MAPA = [
    "###################",
    "#........#........#",
    "#o##.###.#.###.##o#",
    "#.................#",
    "#.##.#.#####.#.##.#",
    "#....#...#...#....#",
    "####.### # ###.####",
    "   #.#   G   #.#   ",
    "####.# ##-## #.####",
    "    .  #GGG#  .    ",
    "####.# ##### #.####",
    "   #.#       #.#   ",
    "####.# ##### #.####",
    "#........#........#",
    "#.##.###.#.###.##.#",
    "#o.#.....P.....#.o#",
    "##.#.#.#####.#.#.##",
    "#....#...#...#....#",
    "#.######.#.######.#",
    "#.................#",
    "###################",
  ];
  const C = MAPA[0].length, F = MAPA.length, DIRS = { izq: [-1, 0], der: [1, 0], arr: [0, -1], aba: [0, 1] };
  const COLORES = ["#ff3b4e", "#ff8ad8", "#3dd6ff", "#ffa531"];
  let A, L, raf, tAnt, celdas, pj, fantasmas, quedan, puntos, record, vidas, nivel, estado, susto, pausa, comboF, boca;

  function libre(x, y, fantasma) { if (x < 0 || x >= C) return y === 9; const ch = celdas[y] && celdas[y][x]; return ch !== "#" && (ch !== "-" || fantasma); }
  function armar() {
    celdas = MAPA.map((f) => f.split("")); quedan = 0;
    for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) { const ch = celdas[y][x]; if (ch === "." || ch === "o") quedan++; }
    ubicar();
  }
  function ubicar() {
    pj = { x: 9, y: 15, dir: "izq", quiere: "izq", px: 9, py: 15, prog: 0 };
    fantasmas = [{ x: 9, y: 7 }, { x: 8, y: 9 }, { x: 9, y: 9 }, { x: 10, y: 9 }].map((p, i) => ({ ...p, px: p.x, py: p.y, prog: 0, dir: "arr", col: COLORES[i], casa: i > 0, sale: i * 3, comido: false }));
    susto = 0; pausa = 1.2; comboF = 0;
  }
  function empezar(n) { nivel = n || 1; if (nivel === 1) { puntos = 0; vidas = 3; } estado = "juega"; armar(); sub(); }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + "❤️".repeat(vidas) + "  ·  " + puntos); }

  function mover(e, vel, dt, elegir) {
    e.prog += vel * dt;
    while (e.prog >= 1) {
      e.prog -= 1; e.px = e.x; e.py = e.y;
      if (e.x < 0) e.x = C - 1; else if (e.x >= C) e.x = 0;
      e.px = e.x; e.py = e.y;
      elegir(e);
      const [dx, dy] = DIRS[e.dir];
      if (libre(e.x + dx, e.y + dy, e.fantasma)) { e.x += dx; e.y += dy; } else e.prog = 0;
      if (e === pj) comer();
    }
  }
  function elegirPj(e) { const [dx, dy] = DIRS[e.quiere]; if (libre(e.x + dx, e.y + dy)) e.dir = e.quiere; }
  function elegirF(f) {
    const opuesto = { izq: "der", der: "izq", arr: "aba", aba: "arr" }[f.dir];
    let obj;
    if (f.comido) obj = [9, 9];
    else if (f.casa) obj = [9, 7];
    else if (susto > 0) obj = [Math.floor(Math.random() * C), Math.floor(Math.random() * F)];
    else { const i = fantasmas.indexOf(f), [dx, dy] = DIRS[pj.dir]; obj = i === 0 ? [pj.x, pj.y] : i === 1 ? [pj.x + dx * 4, pj.y + dy * 4] : i === 2 ? [C - 1 - pj.x, F - 1 - pj.y] : Math.hypot(f.x - pj.x, f.y - pj.y) > 6 ? [pj.x, pj.y] : [0, F - 1]; if (Math.random() < 0.15) obj = [pj.x, pj.y]; }
    let mejor = null, md = 1e9;
    for (const d of ["arr", "izq", "aba", "der"]) {
      if (d === opuesto && !(f.casa || f.comido)) continue;
      const [dx, dy] = DIRS[d]; if (!libre(f.x + dx, f.y + dy, true)) continue;
      if (!f.comido && !f.casa && celdas[f.y + dy] && celdas[f.y + dy][f.x + dx] === "-" ) continue;
      const dd = Math.hypot(f.x + dx - obj[0], f.y + dy - obj[1]); if (dd < md) { md = dd; mejor = d; }
    }
    if (mejor) f.dir = mejor; else f.dir = opuesto;
    if (f.comido && f.x === 9 && f.y === 9) { f.comido = false; f.casa = true; f.sale = 1; }
    if (f.casa && f.y <= 7) f.casa = false;
  }
  function comer() {
    const ch = celdas[pj.y] && celdas[pj.y][pj.x];
    if (ch === ".") { celdas[pj.y][pj.x] = " "; puntos += 10; quedan--; if (quedan % 2 === 0) A.sonido("toque"); }
    else if (ch === "o") { celdas[pj.y][pj.x] = " "; puntos += 50; quedan--; susto = Math.max(3, 8 - nivel); comboF = 0; A.sonido("estrella"); for (const f of fantasmas) if (!f.casa && !f.comido) f.dir = { izq: "der", der: "izq", arr: "aba", aba: "arr" }[f.dir]; }
    if (quedan <= 0) { estado = "pasa"; A.sonido("gana"); setTimeout(() => { if (!L) return; empezar(nivel + 1); }, 1500); }
  }
  function pos(e) { return [e.px + (e.x - e.px) * e.prog, e.py + (e.y - e.py) * e.prog]; }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      if (pausa > 0) pausa -= dt;
      else {
        boca = (boca || 0) + dt * 10;
        susto = Math.max(0, susto - dt);
        mover(pj, 7.5 + nivel * 0.3, dt, elegirPj);
        for (const f of fantasmas) {
          if (f.sale > 0) { f.sale -= dt; continue; }
          f.fantasma = true;
          const v = f.comido ? 14 : susto > 0 && !f.casa ? 4 : f.y === 9 && (f.x < 3 || f.x > C - 4) ? 4 : 6.5 + nivel * 0.4;
          mover(f, v, dt, elegirF);
        }
        const [px, py] = pos(pj);
        for (const f of fantasmas) {
          if (f.comido) continue;
          const [fx, fy] = pos(f);
          if (Math.hypot(fx - px, fy - py) < 0.6) {
            if (susto > 0 && !f.casa) { f.comido = true; comboF++; puntos += 200 * comboF; A.sonido("pop"); }
            else { vidas--; A.sonido("pierde"); if (vidas <= 0) { fin(); break; } estado = "muere"; setTimeout(() => { if (!L || estado !== "muere") return; ubicar(); estado = "juega"; sub(); }, 1200); break; }
          }
        }
        if (Math.floor(t / 400) !== Math.floor((t - dt * 1000) / 400)) sub();
      }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }
  function fin() {
    estado = "fin"; sub();
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    A.ventana({ titulo: A.t("perdiste"), texto: txt, botones: [{ texto: A.t("otra_vez"), accion: () => empezar(1) }] });
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, s = Math.floor(Math.min(W / C, (H - 10) / F)), x0 = (W - s * C) / 2, y0 = (H - s * F) / 2;
    ctx.fillStyle = "#06061a"; ctx.fillRect(0, 0, W, H);
    for (let y = 0; y < F; y++) for (let x = 0; x < C; x++) {
      const ch = celdas[y][x], X = x0 + x * s, Y = y0 + y * s;
      if (ch === "#") {
        ctx.fillStyle = "#1d2fd0"; ctx.fillRect(X, Y, s, s);
        ctx.fillStyle = "#06061a"; const m = s * 0.22;
        const vec = (dx, dy) => (celdas[y + dy] || [])[x + dx] === "#";
        ctx.fillRect(X + (vec(-1, 0) ? 0 : m), Y + (vec(0, -1) ? 0 : m), s - (vec(-1, 0) ? 0 : m) - (vec(1, 0) ? 0 : m), s - (vec(0, -1) ? 0 : m) - (vec(0, 1) ? 0 : m));
      } else if (ch === "-") { ctx.fillStyle = "#ffb3e0"; ctx.fillRect(X, Y + s * 0.4, s, s * 0.2); }
      else if (ch === ".") { ctx.fillStyle = "#ffd9a8"; ctx.beginPath(); ctx.arc(X + s / 2, Y + s / 2, s * 0.12, 0, 7); ctx.fill(); }
      else if (ch === "o" && Math.floor(t / 250) % 2) { ctx.fillStyle = "#ffd9a8"; ctx.beginPath(); ctx.arc(X + s / 2, Y + s / 2, s * 0.32, 0, 7); ctx.fill(); }
    }
    // personaje
    const [px, py] = pos(pj), cx = x0 + (px + 0.5) * s, cy = y0 + (py + 0.5) * s;
    const ang = { der: 0, aba: Math.PI / 2, izq: Math.PI, arr: -Math.PI / 2 }[pj.dir], ab = estado === "muere" ? Math.PI * 0.9 : Math.abs(Math.sin(boca || 0)) * 0.7;
    ctx.fillStyle = "#7be04a"; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, s * 0.45, ang + ab / 2, ang + Math.PI * 2 - ab / 2); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#2a7a1a"; ctx.lineWidth = 1.5; ctx.stroke();
    { const ea = ang - (pj.dir === "izq" ? -1 : 1) * Math.PI / 2.6, ex = cx + Math.cos(ea) * s * 0.22, ey = cy + Math.sin(ea) * s * 0.22; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex, ey, s * 0.13, 0, 7); ctx.fill(); ctx.fillStyle = "#1a1030"; ctx.beginPath(); ctx.arc(ex + Math.cos(ang) * s * 0.04, ey + Math.sin(ang) * s * 0.04, s * 0.07, 0, 7); ctx.fill(); }
    for (const f of fantasmas) {
      const [fx, fy] = pos(f), X = x0 + (fx + 0.5) * s, Y = y0 + (fy + 0.5) * s, r = s * 0.45;
      if (!f.comido) {
        const asust = susto > 0 && !f.casa;
        ctx.fillStyle = asust ? (susto < 2 && Math.floor(t / 200) % 2 ? "#fff" : "#2a3aff") : f.col;
        ctx.beginPath(); ctx.arc(X, Y - r * 0.1, r, Math.PI, 0); ctx.lineTo(X + r, Y + r);
        for (let k = 0; k < 4; k++) ctx.lineTo(X + r - (k + 0.5) * (r / 2), Y + r - (k % 2 ? 0 : r * 0.3) + Math.sin(t / 100) * 1.5);
        ctx.lineTo(X - r, Y + r); ctx.fill();
        ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X - r * 0.4, Y - r * 0.9); ctx.lineTo(X - r * 0.7, Y - r * 1.4); ctx.moveTo(X + r * 0.4, Y - r * 0.9); ctx.lineTo(X + r * 0.7, Y - r * 1.4); ctx.stroke();
        ctx.beginPath(); ctx.arc(X - r * 0.7, Y - r * 1.4, r * 0.15, 0, 7); ctx.arc(X + r * 0.7, Y - r * 1.4, r * 0.15, 0, 7); ctx.fill();
        if (asust) { ctx.fillStyle = "#ffd9a8"; ctx.fillRect(X - r * 0.4, Y - r * 0.3, r * 0.2, r * 0.2); ctx.fillRect(X + r * 0.2, Y - r * 0.3, r * 0.2, r * 0.2); continue; }
      }
      const [dx, dy] = DIRS[f.dir];
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(X - r * 0.35, Y - r * 0.2, r * 0.28, 0, 7); ctx.arc(X + r * 0.35, Y - r * 0.2, r * 0.28, 0, 7); ctx.fill();
      ctx.fillStyle = "#1a2aa0"; ctx.beginPath(); ctx.arc(X - r * 0.35 + dx * r * 0.12, Y - r * 0.2 + dy * r * 0.12, r * 0.13, 0, 7); ctx.arc(X + r * 0.35 + dx * r * 0.12, Y - r * 0.2 + dy * r * 0.12, r * 0.13, 0, 7); ctx.fill();
    }
    if (pausa > 0 && estado === "juega") { ctx.fillStyle = "#ffe23d"; ctx.font = `800 ${s * 1.1}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(({ es: "¡LISTO!", en: "READY!", pt: "PRONTO!" })[A.idioma], W / 2, y0 + 11.5 * s); }
  }

  let ini = null;
  function abajo(e) { ini = [e.clientX, e.clientY]; }
  function mueve(e) {
    if (!ini) return; const dx = e.clientX - ini[0], dy = e.clientY - ini[1];
    if (Math.hypot(dx, dy) < 18) return;
    pj.quiere = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "der" : "izq") : dy > 0 ? "aba" : "arr";
    ini = [e.clientX, e.clientY];
  }
  function tecla(e) { const d = { ArrowLeft: "izq", ArrowRight: "der", ArrowUp: "arr", ArrowDown: "aba" }[e.code]; if (d && L) { e.preventDefault(); pj.quiere = d; } }

  App.registrar({
    id: "comecocos",
    nombre: { es: "Comecocos", en: "Dot Muncher", pt: "Come-bolinhas" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", () => (ini = null));
      window.addEventListener("keydown", tecla);
      empezar(1);
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(1); },
    salir() { cancelAnimationFrame(raf); L = null; window.removeEventListener("keydown", tecla); },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
