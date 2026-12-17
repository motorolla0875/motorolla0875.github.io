// ── DAMAS ──
// Contra la compu o de a 2. Las fichas avanzan en diagonal; para comer saltás por encima (comer es obligatorio).
// Si llegás al otro lado, tu ficha se corona y puede moverse para atrás.

(() => {
  let A, L, raf, tab, turno, modo, dificil, sel, jugadas, anim, fin, piensa, ultima;
  const TX = {
    uno: { es: "1 JUGADOR", en: "1 PLAYER", pt: "1 JOGADOR" },
    dos: { es: "2 JUGADORES", en: "2 PLAYERS", pt: "2 JOGADORES" },
    facil: { es: "FÁCIL", en: "EASY", pt: "FÁCIL" },
    dificil: { es: "DIFÍCIL", en: "HARD", pt: "DIFÍCIL" },
    tuTurno: { es: "Tu turno", en: "Your turn", pt: "Sua vez" },
    piensa: { es: "La compu piensa…", en: "CPU is thinking…", pt: "A CPU está pensando…" },
    blancas: { es: "Turno de las blancas", en: "White's turn", pt: "Vez das brancas" },
    negras: { es: "Turno de las rojas", en: "Red's turn", pt: "Vez das vermelhas" },
    ganaBlanca: { es: "¡Ganaron las blancas!", en: "White wins!", pt: "As brancas ganharam!" },
    ganaNegra: { es: "¡Ganaron las rojas!", en: "Red wins!", pt: "As vermelhas ganharam!" },
  };

  const esDe = (p, col) => p && p.toLowerCase() === col;
  const dentro = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

  function inicial() {
    const b = [];
    for (let r = 0; r < 8; r++) { b.push([]); for (let c = 0; c < 8; c++) b[r].push((r + c) % 2 && r < 3 ? "b" : (r + c) % 2 && r > 4 ? "w" : null); }
    return b;
  }

  function dirs(p) {
    if (p === "W" || p === "B") return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    return p === "w" ? [[-1, -1], [-1, 1]] : [[1, -1], [1, 1]];
  }

  function movimientos(b, col) {
    const saltos = [], simples = [];
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!esDe(p, col)) continue;
      const buscar = (rr, cc, pieza, camino, comidas) => {
        let alguno = false;
        for (const [dr, dc] of dirs(pieza)) {
          const mr = rr + dr, mc = cc + dc, tr = rr + 2 * dr, tc = cc + 2 * dc;
          if (!dentro(tr, tc) || b[tr][tc] && !(tr === r && tc === c)) continue;
          const q = b[mr][mc];
          if (!q || esDe(q, col) || comidas.some(([a, d]) => a === mr && d === mc)) continue;
          alguno = true;
          const corona = pieza === "w" && tr === 0 || pieza === "b" && tr === 7;
          const nc = [...comidas, [mr, mc]], np = [...camino, [tr, tc]];
          if (corona || !buscar(tr, tc, pieza, np, nc)) saltos.push({ camino: np, comidas: nc });
        }
        return alguno;
      };
      buscar(r, c, p, [[r, c]], []);
      for (const [dr, dc] of dirs(p)) { const tr = r + dr, tc = c + dc; if (dentro(tr, tc) && !b[tr][tc]) simples.push({ camino: [[r, c], [tr, tc]], comidas: [] }); }
    }
    return saltos.length ? saltos : simples;
  }

  function aplicar(b, mv) {
    const n = b.map((f) => f.slice());
    const [r0, c0] = mv.camino[0], [r1, c1] = mv.camino[mv.camino.length - 1];
    let p = n[r0][c0]; n[r0][c0] = null;
    for (const [r, c] of mv.comidas) n[r][c] = null;
    if (p === "w" && r1 === 0) p = "W";
    if (p === "b" && r1 === 7) p = "B";
    n[r1][c1] = p;
    return n;
  }

  function evaluar(b) {
    let v = 0;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = b[r][c]; if (!p) continue;
      const centro = c > 1 && c < 6 ? 4 : 0;
      if (p === "b") v += 100 + r * 6 + centro; else if (p === "B") v += 175 + centro;
      else if (p === "w") v -= 100 + (7 - r) * 6 + centro; else v -= 175 + centro;
    }
    return v;
  }
  function ab(b, prof, a, be, col) {
    const mvs = movimientos(b, col);
    if (!mvs.length) return col === "b" ? -10000 - prof : 10000 + prof;
    if (prof === 0) return evaluar(b);
    if (col === "b") { let m = -1e9; for (const mv of mvs) { m = Math.max(m, ab(aplicar(b, mv), prof - 1, a, be, "w")); a = Math.max(a, m); if (a >= be) break; } return m; }
    let m = 1e9; for (const mv of mvs) { m = Math.min(m, ab(aplicar(b, mv), prof - 1, a, be, "b")); be = Math.min(be, m); if (a >= be) break; } return m;
  }
  function jugadaCompu() {
    const mvs = movimientos(tab, "b");
    const prof = dificil ? 6 : 2;
    let mejor = -1e9, op = [];
    for (const mv of mvs) { const v = ab(aplicar(tab, mv), prof - 1, -1e9, 1e9, "w") + (dificil ? 0 : Math.random() * 30); if (v > mejor) { mejor = v; op = [mv]; } else if (v === mejor) op.push(mv); }
    return op[Math.floor(Math.random() * op.length)];
  }

  function nueva() {
    tab = inicial(); turno = "w"; sel = null; anim = null; fin = false; piensa = false; ultima = null;
    jugadas = movimientos(tab, turno);
    sub();
  }
  function sub() {
    if (fin) return;
    if (modo === 1) A.sub(turno === "w" ? A.tx(TX.tuTurno) : A.tx(TX.piensa));
    else A.sub(turno === "w" ? A.tx(TX.blancas) : A.tx(TX.negras));
  }

  function mover(mv) {
    sel = null;
    anim = { mv, t: performance.now(), pieza: tab[mv.camino[0][0]][mv.camino[0][1]] };
    A.sonido(mv.comidas.length ? "pop" : "toque");
    const dur = 170 * (mv.camino.length - 1);
    setTimeout(() => {
      if (!L) return;
      tab = aplicar(tab, mv); anim = null; ultima = mv;
      if (mv.comidas.length > 1) A.sonido("limpiar");
      turno = turno === "w" ? "b" : "w";
      jugadas = movimientos(tab, turno);
      if (!jugadas.length) return terminar(turno === "w" ? "b" : "w");
      sub();
      if (modo === 1 && turno === "b") {
        piensa = true;
        setTimeout(() => { if (!L) return; piensa = false; mover(jugadaCompu()); }, 350);
      }
    }, dur);
  }

  function terminar(quien) {
    fin = true;
    const yoGano = modo === 2 || quien === "w";
    A.sonido(yoGano ? "gana" : "pierde");
    if (modo === 1 && quien === "w") A.guardar("ganadas", A.leer("ganadas", 0) + 1);
    const titulo = modo === 1 ? (quien === "w" ? A.t("ganaste") : A.t("perdiste")) : (quien === "w" ? A.tx(TX.ganaBlanca) : A.tx(TX.ganaNegra));
    setTimeout(() => A.ventana({ titulo, botones: [{ texto: A.t("otra_vez"), accion: nueva }] }), 500);
  }

  function medidas() { const s = Math.floor(Math.min(L.w - 16, L.h - 30, 520) / 8); return { s, x: Math.floor((L.w - s * 8) / 2), y: Math.floor((L.h - s * 8) / 2) }; }

  function ficha(ctx, x, y, s, p, brillo) {
    const blanca = p.toLowerCase() === "w", col = blanca ? "#f4ecdc" : "#e8384f", osc = blanca ? "#b8a888" : "#8a1028";
    const r = s * 0.38;
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(x, y + r * 0.22, r, r * 0.95, 0, 0, 7); ctx.fill();
    ctx.fillStyle = osc; ctx.beginPath(); ctx.arc(x, y + r * 0.12, r, 0, 7); ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, Util.tono(col, 0.3)); g.addColorStop(1, col);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
    ctx.strokeStyle = osc; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, r * 0.68, 0, 7); ctx.stroke();
    if (p === "W" || p === "B") {
      ctx.fillStyle = "#ffc531"; ctx.strokeStyle = "#8a5a00"; ctx.lineWidth = 1.5;
      const w = r * 0.9, h = r * 0.55;
      ctx.beginPath(); ctx.moveTo(x - w / 2, y + h / 2); ctx.lineTo(x - w / 2, y - h / 2); ctx.lineTo(x - w / 4, y); ctx.lineTo(x, y - h / 2 - 3); ctx.lineTo(x + w / 4, y); ctx.lineTo(x + w / 2, y - h / 2); ctx.lineTo(x + w / 2, y + h / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    if (brillo) { ctx.strokeStyle = "#ffd43b"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x, y, r + 4, 0, 7); ctx.stroke(); }
  }

  function dibujar() {
    if (!L) return;
    const { ctx } = L, M = medidas(), ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#5a3418"; Util.redondeado(ctx, M.x - 10, M.y - 10, M.s * 8 + 20, M.s * 8 + 20, 14); ctx.fill();
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) { ctx.fillStyle = (r + c) % 2 ? "#8a5a34" : "#f2d9a8"; ctx.fillRect(M.x + c * M.s, M.y + r * M.s, M.s, M.s); }
    if (ultima) { ctx.fillStyle = "rgba(255,212,59,.25)"; for (const [r, c] of [ultima.camino[0], ultima.camino[ultima.camino.length - 1]]) ctx.fillRect(M.x + c * M.s, M.y + r * M.s, M.s, M.s); }
    const puedeJugar = !fin && !anim && !piensa && (modo === 2 || turno === "w");
    const mueven = new Set(puedeJugar ? jugadas.map((j) => j.camino[0].join(",")) : []);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = tab[r][c]; if (!p) continue;
      if (anim && anim.mv.camino[0][0] === r && anim.mv.camino[0][1] === c) continue;
      let alfa = 1;
      if (anim && anim.mv.comidas.some(([a, b]) => a === r && b === c)) alfa = Math.max(0, 1 - (ahora - anim.t) / (170 * (anim.mv.camino.length - 1)));
      ctx.globalAlpha = alfa;
      ficha(ctx, M.x + c * M.s + M.s / 2, M.y + r * M.s + M.s / 2, M.s, p, sel && sel[0] === r && sel[1] === c);
      ctx.globalAlpha = 1;
      if (!sel && mueven.has(r + "," + c) && jugadas.some((j) => j.comidas.length)) { ctx.strokeStyle = "rgba(255,212,59," + (0.5 + 0.5 * Math.sin(ahora / 200)) + ")"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(M.x + c * M.s + M.s / 2, M.y + r * M.s + M.s / 2, M.s * 0.45, 0, 7); ctx.stroke(); }
    }
    if (sel) for (const j of jugadas) if (j.camino[0][0] === sel[0] && j.camino[0][1] === sel[1]) {
      const [r, c] = j.camino[j.camino.length - 1];
      ctx.fillStyle = "rgba(60,207,78,.85)"; ctx.beginPath(); ctx.arc(M.x + c * M.s + M.s / 2, M.y + r * M.s + M.s / 2, M.s * 0.16, 0, 7); ctx.fill();
    }
    if (anim) {
      const cam = anim.mv.camino, dur = 170, k = Math.min(cam.length - 1 - 1e-6, (ahora - anim.t) / dur), i = Math.floor(k), f = k - i;
      const [r0, c0] = cam[i], [r1, c1] = cam[i + 1];
      const x = M.x + (c0 + (c1 - c0) * f) * M.s + M.s / 2, y = M.y + (r0 + (r1 - r0) * f) * M.s + M.s / 2 - Math.sin(f * Math.PI) * M.s * 0.3;
      ficha(ctx, x, y, M.s, anim.pieza, false);
    }
    raf = requestAnimationFrame(dibujar);
  }

  function tocar(e) {
    if (fin || anim || piensa || (modo === 1 && turno === "b")) return;
    const rc = L.cv.getBoundingClientRect(), M = medidas();
    const c = Math.floor((e.clientX - rc.left - M.x) / M.s), r = Math.floor((e.clientY - rc.top - M.y) / M.s);
    if (!dentro(r, c)) { sel = null; return; }
    if (sel) {
      const j = jugadas.find((j) => j.camino[0][0] === sel[0] && j.camino[0][1] === sel[1] && j.camino[j.camino.length - 1][0] === r && j.camino[j.camino.length - 1][1] === c);
      if (j) return mover(j);
    }
    if (esDe(tab[r][c], turno)) {
      if (jugadas.some((j) => j.camino[0][0] === r && j.camino[0][1] === c)) { sel = [r, c]; A.sonido("toque"); }
      else { sel = null; if (jugadas.some((j) => j.comidas.length)) A.aviso(({ es: "¡Tenés que comer!", en: "You must capture!", pt: "Você tem que comer!" })[A.idioma]); }
    } else sel = null;
  }

  function botones() {
    A.acciones([
      { texto: modo === 1 ? A.tx(TX.dos) : A.tx(TX.uno), clase: "naranja", accion: () => { modo = modo === 1 ? 2 : 1; A.guardar("modo", modo); botones(); nueva(); } },
      ...(modo === 1 ? [{ texto: dificil ? A.tx(TX.dificil) : A.tx(TX.facil), clase: "azul", accion: () => { dificil = !dificil; A.guardar("dificil", dificil); botones(); } }] : []),
    ]);
  }

  App.registrar({
    id: "damas",
    nombre: { es: "Damas", en: "Checkers", pt: "Damas" },
    iniciar(api) {
      A = api;
      modo = A.leer("modo", 1); dificil = A.leer("dificil", false);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
      botones(); nueva();
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { nueva(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const g = api.leer("ganadas", 0); return g ? g : ""; },
  });
})();
