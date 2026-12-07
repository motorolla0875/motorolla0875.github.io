// ── AJEDREZ ──
// Tocá una pieza y después el casillero adonde querés moverla. Contra la compu o de a 2.

(() => {
  const VAL = { p: 100, n: 310, b: 320, r: 500, q: 900, k: 0 };
  const SIMB = { k: "♚\uFE0E", q: "♛\uFE0E", r: "♜\uFE0E", b: "♝\uFE0E", n: "♞\uFE0E", p: "♟\uFE0E" };
  let A, L, raf, pos, sel, legales, modo, dificil, fin, piensa, ultima, anim, girar;
  const TX = {
    uno: { es: "1 JUGADOR", en: "1 PLAYER", pt: "1 JOGADOR" },
    dos: { es: "2 JUGADORES", en: "2 PLAYERS", pt: "2 JOGADORES" },
    facil: { es: "FÁCIL", en: "EASY", pt: "FÁCIL" },
    dificil: { es: "DIFÍCIL", en: "HARD", pt: "DIFÍCIL" },
    jaque: { es: "¡Jaque!", en: "Check!", pt: "Xeque!" },
    mate: { es: "¡Jaque mate!", en: "Checkmate!", pt: "Xeque-mate!" },
    ahogado: { es: "Empate (ahogado)", en: "Stalemate", pt: "Empate (afogado)" },
    blancas: { es: "Juegan las blancas", en: "White to move", pt: "Jogam as brancas" },
    negras: { es: "Juegan las negras", en: "Black to move", pt: "Jogam as pretas" },
    tu: { es: "Tu turno", en: "Your turn", pt: "Sua vez" },
    piensa: { es: "La compu piensa…", en: "CPU is thinking…", pt: "A CPU está pensando…" },
  };

  const blanca = (p) => p && p === p.toUpperCase();
  const de = (p, c) => p && (c === "w" ? blanca(p) : !blanca(p));
  const dentro = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;

  function inicial() {
    const f = "rnbqkbnr";
    const b = [f.split(""), "pppppppp".split(""), ...Array.from({ length: 4 }, () => new Array(8).fill(null)), "PPPPPPPP".split(""), f.toUpperCase().split("")];
    return { b, turno: "w", enroque: { K: true, Q: true, k: true, q: true }, ep: null };
  }

  function atacada(b, r, c, por) {
    const pd = por === "w" ? 1 : -1;
    for (const dc of [-1, 1]) { const rr = r + pd, cc = c + dc; if (dentro(rr, cc) && b[rr][cc] && de(b[rr][cc], por) && b[rr][cc].toLowerCase() === "p") return true; }
    for (const [dr, dc] of [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]]) { const rr = r + dr, cc = c + dc; if (dentro(rr, cc) && de(b[rr][cc], por) && b[rr][cc].toLowerCase() === "n") return true; }
    for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      let rr = r + dr, cc = c + dc, d = 1;
      while (dentro(rr, cc)) {
        const p = b[rr][cc];
        if (p) {
          if (de(p, por)) { const t = p.toLowerCase(); const recta = dr === 0 || dc === 0; if (t === "q" || (recta && t === "r") || (!recta && t === "b") || (d === 1 && t === "k")) return true; }
          break;
        }
        rr += dr; cc += dc; d++;
      }
    }
    return false;
  }
  function rey(b, c) { for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) if (b[r][k] === (c === "w" ? "K" : "k")) return [r, k]; return null; }
  const enJaque = (P, c) => { const k = rey(P.b, c); return k && atacada(P.b, k[0], k[1], c === "w" ? "b" : "w"); };

  function pseudo(P) {
    const b = P.b, c = P.turno, mv = [];
    for (let r = 0; r < 8; r++) for (let k = 0; k < 8; k++) {
      const p = b[r][k]; if (!de(p, c)) continue;
      const t = p.toLowerCase();
      const add = (r2, k2, extra) => mv.push({ de: [r, k], a: [r2, k2], ...extra });
      if (t === "p") {
        const d = c === "w" ? -1 : 1, ini = c === "w" ? 6 : 1, ult = c === "w" ? 0 : 7;
        if (dentro(r + d, k) && !b[r + d][k]) { add(r + d, k, r + d === ult ? { promo: true } : {}); if (r === ini && !b[r + 2 * d][k]) add(r + 2 * d, k, { doble: true }); }
        for (const dc of [-1, 1]) { const rr = r + d, cc = k + dc; if (!dentro(rr, cc)) continue; if (b[rr][cc] && !de(b[rr][cc], c)) add(rr, cc, rr === ult ? { promo: true } : {}); if (P.ep && P.ep[0] === rr && P.ep[1] === cc) add(rr, cc, { alPaso: true }); }
      } else if (t === "n" || t === "k") {
        const ds = t === "n" ? [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        for (const [dr, dc] of ds) { const rr = r + dr, cc = k + dc; if (dentro(rr, cc) && !de(b[rr][cc], c)) add(rr, cc); }
        if (t === "k") {
          const fila = c === "w" ? 7 : 0, en = P.enroque, op = c === "w" ? "b" : "w";
          if (r === fila && k === 4 && !atacada(b, fila, 4, op)) {
            if ((c === "w" ? en.K : en.k) && !b[fila][5] && !b[fila][6] && !atacada(b, fila, 5, op) && !atacada(b, fila, 6, op)) add(fila, 6, { enroque: "corto" });
            if ((c === "w" ? en.Q : en.q) && !b[fila][3] && !b[fila][2] && !b[fila][1] && !atacada(b, fila, 3, op) && !atacada(b, fila, 2, op)) add(fila, 2, { enroque: "largo" });
          }
        }
      } else {
        const ds = t === "r" ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : t === "b" ? [[1, 1], [1, -1], [-1, 1], [-1, -1]] : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
        for (const [dr, dc] of ds) { let rr = r + dr, cc = k + dc; while (dentro(rr, cc)) { if (b[rr][cc]) { if (!de(b[rr][cc], c)) add(rr, cc); break; } add(rr, cc); rr += dr; cc += dc; } }
      }
    }
    return mv;
  }

  function aplicar(P, m) {
    const b = P.b.map((f) => f.slice()), [r, k] = m.de, [r2, k2] = m.a;
    let p = b[r][k];
    const comida = b[r2][k2];
    b[r2][k2] = p; b[r][k] = null;
    if (m.alPaso) b[r][k2] = null;
    if (m.promo) b[r2][k2] = blanca(p) ? "Q" : "q";
    if (m.enroque === "corto") { b[r2][5] = b[r2][7]; b[r2][7] = null; }
    if (m.enroque === "largo") { b[r2][3] = b[r2][0]; b[r2][0] = null; }
    const en = { ...P.enroque };
    if (p === "K") en.K = en.Q = false; if (p === "k") en.k = en.q = false;
    if ((r === 7 && k === 7) || (r2 === 7 && k2 === 7)) en.K = false; if ((r === 7 && k === 0) || (r2 === 7 && k2 === 0)) en.Q = false;
    if ((r === 0 && k === 7) || (r2 === 0 && k2 === 7)) en.k = false; if ((r === 0 && k === 0) || (r2 === 0 && k2 === 0)) en.q = false;
    return { b, turno: P.turno === "w" ? "b" : "w", enroque: en, ep: m.doble ? [(r + r2) / 2, k] : null, comida: comida || (m.alPaso ? "p" : null) };
  }
  const movidas = (P) => pseudo(P).filter((m) => !enJaque(aplicar(P, m), P.turno));

  // tablas de posición sencillas
  const CENTRO = (r, c) => 3.5 - Math.max(Math.abs(3.5 - r), Math.abs(3.5 - c));
  function evaluar(P) {
    let v = 0;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = P.b[r][c]; if (!p) continue;
      const t = p.toLowerCase(), s = blanca(p) ? -1 : 1; // positivo = bueno para negras (la compu)
      let x = VAL[t];
      if (t === "n" || t === "b") x += CENTRO(r, c) * 8;
      if (t === "p") x += (blanca(p) ? 6 - r : r - 1) * 8 + CENTRO(r, c) * 3;
      if (t === "q") x += CENTRO(r, c) * 2;
      v += s * x;
    }
    return v;
  }
  function ordenar(P, mv) { return mv.map((m) => ({ m, s: P.b[m.a[0]][m.a[1]] ? VAL[P.b[m.a[0]][m.a[1]].toLowerCase()] * 10 - VAL[P.b[m.de[0]][m.de[1]].toLowerCase()] : m.promo ? 800 : 0 })).sort((a, b) => b.s - a.s).map((x) => x.m); }
  function ab(P, d, a, be) {
    const mv = movidas(P);
    if (!mv.length) return enJaque(P, P.turno) ? (P.turno === "b" ? -100000 - d : 100000 + d) : 0;
    if (d === 0) return evaluar(P);
    if (P.turno === "b") { let m = -1e9; for (const x of ordenar(P, mv)) { m = Math.max(m, ab(aplicar(P, x), d - 1, a, be)); a = Math.max(a, m); if (a >= be) break; } return m; }
    let m = 1e9; for (const x of ordenar(P, mv)) { m = Math.min(m, ab(aplicar(P, x), d - 1, a, be)); be = Math.min(be, m); if (a >= be) break; } return m;
  }
  function jugadaCompu() {
    const mv = ordenar(pos, movidas(pos)), prof = dificil ? 2 : 1;
    let mejor = -1e9, op = [];
    for (const m of mv) { const v = ab(aplicar(pos, m), prof, -1e9, 1e9) + Math.random() * (dificil ? 8 : 40); if (v > mejor) { mejor = v; op = [m]; } }
    return op[0];
  }

  function nueva() { pos = inicial(); sel = null; legales = movidas(pos); fin = false; piensa = false; ultima = null; anim = null; sub(); }
  function sub() {
    if (fin) return;
    const j = enJaque(pos, pos.turno) ? A.tx(TX.jaque) + " " : "";
    A.sub(j + (modo === 1 ? (pos.turno === "w" ? A.tx(TX.tu) : A.tx(TX.piensa)) : pos.turno === "w" ? A.tx(TX.blancas) : A.tx(TX.negras)));
  }

  function jugar(m) {
    const pieza = pos.b[m.de[0]][m.de[1]];
    anim = { m, pieza, t: performance.now() };
    setTimeout(() => {
      if (!L) return;
      pos = aplicar(pos, m); anim = null; ultima = m; sel = null;
      A.sonido(pos.comida ? "pop" : "toque");
      legales = movidas(pos);
      if (!legales.length) {
        fin = true;
        const mate = enJaque(pos, pos.turno);
        const ganoBlanca = pos.turno === "b";
        let titulo = mate ? A.tx(TX.mate) : A.tx(TX.ahogado);
        if (mate && modo === 1) { titulo = ganoBlanca ? A.t("ganaste") : A.t("perdiste"); if (ganoBlanca) A.guardar("ganadas", A.leer("ganadas", 0) + 1); }
        A.sonido(mate && (modo === 2 || ganoBlanca) ? "gana" : "pierde");
        A.sub(mate ? A.tx(TX.mate) : A.tx(TX.ahogado));
        setTimeout(() => A.ventana({ titulo, texto: mate && modo === 1 ? A.tx(TX.mate) : "", botones: [{ texto: A.t("otra_vez"), accion: nueva }] }), 600);
        return;
      }
      if (enJaque(pos, pos.turno)) A.sonido("error");
      sub();
      if (modo === 1 && pos.turno === "b") { piensa = true; setTimeout(() => { if (!L) return; const m2 = jugadaCompu(); piensa = false; jugar(m2); }, 60); }
    }, 220);
  }

  function medidas() { const s = Math.floor(Math.min(L.w - 16, L.h - 40, 560) / 8); return { s, x: Math.floor((L.w - s * 8) / 2), y: Math.floor((L.h - s * 8) / 2) }; }
  const vista = (r, c) => (girar && modo === 2 && pos.turno === "b" ? [7 - r, 7 - c] : [r, c]);

  function pieza(ctx, p, x, y, s) {
    const t = p.toLowerCase(), b = blanca(p);
    ctx.font = `${Math.round(s * 0.82)}px "Segoe UI Symbol","Apple Symbols","Noto Sans Symbols2",serif`;
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = s * 0.06; ctx.strokeStyle = b ? "#3a2a1a" : "#f4ecdc";
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillText(SIMB[t], x + 2, y + s * 0.06 + 3);
    ctx.strokeText(SIMB[t], x, y + s * 0.06);
    ctx.fillStyle = b ? "#fffaf0" : "#2a1a3a"; ctx.fillText(SIMB[t], x, y + s * 0.06);
  }

  function dibujar() {
    if (!L) return;
    const { ctx } = L, M = medidas(), ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#4a2a14"; Util.redondeado(ctx, M.x - 10, M.y - 10, M.s * 8 + 20, M.s * 8 + 20, 14); ctx.fill();
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const [vr, vc] = vista(r, c);
      ctx.fillStyle = (r + c) % 2 ? "#b58863" : "#f0d9b5"; ctx.fillRect(M.x + vc * M.s, M.y + vr * M.s, M.s, M.s);
    }
    const marca = (r, c, col) => { const [vr, vc] = vista(r, c); ctx.fillStyle = col; ctx.fillRect(M.x + vc * M.s, M.y + vr * M.s, M.s, M.s); };
    if (ultima) { marca(...ultima.de, "rgba(255,212,59,.35)"); marca(...ultima.a, "rgba(255,212,59,.45)"); }
    if (enJaque(pos, pos.turno)) { const k = rey(pos.b, pos.turno); if (k) marca(k[0], k[1], "rgba(255,40,60,.55)"); }
    if (sel) marca(sel[0], sel[1], "rgba(60,207,78,.45)");
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = pos.b[r][c]; if (!p) continue;
      if (anim && anim.m.de[0] === r && anim.m.de[1] === c) continue;
      const [vr, vc] = vista(r, c);
      pieza(ctx, p, M.x + vc * M.s + M.s / 2, M.y + vr * M.s + M.s / 2, M.s);
    }
    if (sel) for (const m of legales) if (m.de[0] === sel[0] && m.de[1] === sel[1]) {
      const [vr, vc] = vista(...m.a), cx = M.x + vc * M.s + M.s / 2, cy = M.y + vr * M.s + M.s / 2;
      ctx.fillStyle = "rgba(20,60,20,.35)";
      if (pos.b[m.a[0]][m.a[1]]) { ctx.lineWidth = 4; ctx.strokeStyle = "rgba(20,60,20,.45)"; ctx.beginPath(); ctx.arc(cx, cy, M.s * 0.44, 0, 7); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(cx, cy, M.s * 0.15, 0, 7); ctx.fill(); }
    }
    if (anim) {
      const k = Math.min(1, (ahora - anim.t) / 200), [r0, c0] = vista(...anim.m.de), [r1, c1] = vista(...anim.m.a);
      pieza(ctx, anim.pieza, M.x + (c0 + (c1 - c0) * k) * M.s + M.s / 2, M.y + (r0 + (r1 - r0) * k) * M.s + M.s / 2, M.s);
    }
    raf = requestAnimationFrame(dibujar);
  }

  function tocar(e) {
    if (fin || anim || piensa || (modo === 1 && pos.turno === "b")) return;
    const rc = L.cv.getBoundingClientRect(), M = medidas();
    let c = Math.floor((e.clientX - rc.left - M.x) / M.s), r = Math.floor((e.clientY - rc.top - M.y) / M.s);
    if (!dentro(r, c)) { sel = null; return; }
    [r, c] = vista(r, c);
    if (sel) {
      const m = legales.find((m) => m.de[0] === sel[0] && m.de[1] === sel[1] && m.a[0] === r && m.a[1] === c);
      if (m) return jugar(m);
    }
    if (de(pos.b[r][c], pos.turno) && legales.some((m) => m.de[0] === r && m.de[1] === c)) { sel = [r, c]; A.sonido("toque"); }
    else sel = null;
  }

  function botones() {
    A.acciones([
      { texto: modo === 1 ? A.tx(TX.dos) : A.tx(TX.uno), clase: "naranja", accion: () => { modo = modo === 1 ? 2 : 1; A.guardar("modo", modo); botones(); nueva(); } },
      ...(modo === 1 ? [{ texto: dificil ? A.tx(TX.dificil) : A.tx(TX.facil), clase: "azul", accion: () => { dificil = !dificil; A.guardar("dificil", dificil); botones(); } }] : []),
    ]);
  }

  App.registrar({
    id: "ajedrez",
    nombre: { es: "Ajedrez", en: "Chess", pt: "Xadrez" },
    iniciar(api) {
      A = api; modo = A.leer("modo", 1); dificil = A.leer("dificil", false); girar = false;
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
