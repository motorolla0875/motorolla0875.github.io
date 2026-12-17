// ── TA-TE-TÍ ──
// Contra la compu o de a 2 en el mismo celular. Hacé 3 en línea.

(() => {
  const LINEAS = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
  let A, L, raf, tab, turno, empieza, modo, marcador, fin, linea, anim, piensa, dificil;
  const TX = {
    uno: { es: "1 JUGADOR", en: "1 PLAYER", pt: "1 JOGADOR" },
    dos: { es: "2 JUGADORES", en: "2 PLAYERS", pt: "2 JOGADORES" },
    vos: { es: "Vos", en: "You", pt: "Você" },
    compu: { es: "Compu", en: "CPU", pt: "CPU" },
    empate: { es: "Empate", en: "Draw", pt: "Empate" },
    facil: { es: "FÁCIL", en: "EASY", pt: "FÁCIL" },
    dificil: { es: "DIFÍCIL", en: "HARD", pt: "DIFÍCIL" },
    tocar: { es: "Tocá para seguir", en: "Tap to continue", pt: "Toque para continuar" },
  };

  const ganador = (b) => { for (const l of LINEAS) if (b[l[0]] && b[l[0]] === b[l[1]] && b[l[1]] === b[l[2]]) return { q: b[l[0]], l }; return b.every(Boolean) ? { q: "=" } : null; };

  function minimax(b, quien, prof) {
    const g = ganador(b);
    if (g) return g.q === "O" ? 10 - prof : g.q === "X" ? prof - 10 : 0;
    let mejor = quien === "O" ? -99 : 99;
    for (let i = 0; i < 9; i++) if (!b[i]) {
      b[i] = quien; const v = minimax(b, quien === "O" ? "X" : "O", prof + 1); b[i] = null;
      mejor = quien === "O" ? Math.max(mejor, v) : Math.min(mejor, v);
    }
    return mejor;
  }
  function jugadaCompu() {
    const libres = tab.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0);
    if (!dificil && Math.random() < 0.35) return libres[Math.floor(Math.random() * libres.length)];
    let mejor = -99, op = [];
    for (const i of libres) { tab[i] = "O"; const v = minimax(tab, "X", 1); tab[i] = null; if (v > mejor) { mejor = v; op = [i]; } else if (v === mejor) op.push(i); }
    return op[Math.floor(Math.random() * op.length)];
  }

  function nueva() {
    tab = new Array(9).fill(null); fin = null; linea = null; anim = {}; piensa = false;
    turno = empieza; empieza = empieza === "X" ? "O" : "X";
    if (modo === 1 && turno === "O") { piensa = true; setTimeout(() => { if (L) { piensa = false; poner(jugadaCompu()); } }, 500); }
    sub();
  }
  function sub() {
    const n1 = modo === 1 ? A.tx(TX.vos) : "X", n2 = modo === 1 ? A.tx(TX.compu) : "O";
    A.sub(`${n1} ${marcador.X}  ·  ${A.tx(TX.empate)} ${marcador["="]}  ·  ${n2} ${marcador.O}`);
  }

  function poner(i) {
    if (fin || tab[i]) return;
    tab[i] = turno; anim[i] = performance.now();
    A.sonido("toque");
    const g = ganador(tab);
    if (g) {
      fin = g; linea = g.l ? { l: g.l, t: performance.now() } : null; marcador[g.q]++;
      A.guardar("marcador" + modo, marcador);
      if (g.q === "=") A.sonido("error");
      else if (modo === 1 && g.q === "O") A.sonido("pierde");
      else A.sonido("gana");
      sub();
      return;
    }
    turno = turno === "X" ? "O" : "X";
    if (modo === 1 && turno === "O") { piensa = true; setTimeout(() => { if (L && !fin) { piensa = false; poner(jugadaCompu()); } }, 450); }
  }

  function medidas() { const s = Math.min(L.w - 40, L.h - 120, 420); return { s, x: (L.w - s) / 2, y: (L.h - s) / 2 + 10, c: s / 3 }; }

  function dibujar() {
    if (!L) return;
    const { ctx } = L, M = medidas(), ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "rgba(20,5,50,.35)"; Util.redondeado(ctx, M.x - 12, M.y - 12, M.s + 24, M.s + 24, 26); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 8; ctx.lineCap = "round";
    for (let i = 1; i < 3; i++) {
      ctx.beginPath(); ctx.moveTo(M.x + i * M.c, M.y + 10); ctx.lineTo(M.x + i * M.c, M.y + M.s - 10); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(M.x + 10, M.y + i * M.c); ctx.lineTo(M.x + M.s - 10, M.y + i * M.c); ctx.stroke();
    }
    for (let i = 0; i < 9; i++) {
      if (!tab[i]) continue;
      const cx = M.x + (i % 3) * M.c + M.c / 2, cy = M.y + Math.floor(i / 3) * M.c + M.c / 2, r = M.c * 0.3;
      const k = Math.min(1, (ahora - (anim[i] || 0)) / 220);
      ctx.lineWidth = M.c * 0.13; ctx.lineCap = "round";
      if (tab[i] === "X") {
        ctx.strokeStyle = "#b8183a"; ctx.lineWidth = M.c * 0.17;
        for (const pas of [0, 1]) {
          ctx.strokeStyle = pas ? "#ff4d6d" : "#9a1030"; ctx.lineWidth = M.c * (pas ? 0.12 : 0.17);
          const a = Math.min(1, k * 2), b = Math.max(0, k * 2 - 1);
          ctx.beginPath(); ctx.moveTo(cx - r, cy - r); ctx.lineTo(cx - r + 2 * r * a, cy - r + 2 * r * a); ctx.stroke();
          if (b > 0) { ctx.beginPath(); ctx.moveTo(cx + r, cy - r); ctx.lineTo(cx + r - 2 * r * b, cy - r + 2 * r * b); ctx.stroke(); }
        }
      } else {
        for (const pas of [0, 1]) {
          ctx.strokeStyle = pas ? "#4dc3ff" : "#1a5aa8"; ctx.lineWidth = M.c * (pas ? 0.12 : 0.17);
          ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * k); ctx.stroke();
        }
      }
    }
    if (linea) {
      const k = Math.min(1, (ahora - linea.t) / 300);
      const p = (i) => [M.x + (i % 3) * M.c + M.c / 2, M.y + Math.floor(i / 3) * M.c + M.c / 2];
      const [a, b] = [p(linea.l[0]), p(linea.l[2])];
      ctx.strokeStyle = "#ffd43b"; ctx.lineWidth = 12;
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); ctx.stroke();
    }
    // turno / resultado
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "800 24px Fredoka, sans-serif"; ctx.fillStyle = "#fff";
    let txt;
    if (fin) {
      txt = fin.q === "=" ? A.tx(TX.empate) : modo === 1 ? (fin.q === "X" ? A.t("ganaste") : A.t("perdiste")) : (fin.q === "X" ? "¡X!" : "¡O!") + " 🏆";
      ctx.fillText(txt, L.w / 2, M.y - 40);
      ctx.font = "600 15px Fredoka, sans-serif"; ctx.fillText(A.tx(TX.tocar), L.w / 2, M.y + M.s + 36);
    } else {
      txt = modo === 1 ? (turno === "X" ? A.tx(TX.vos) + " (X)" : A.tx(TX.compu) + " (O)…") : (turno === "X" ? "X" : "O");
      ctx.fillStyle = turno === "X" ? "#ff8aa0" : "#8ad8ff"; ctx.fillText(txt, L.w / 2, M.y - 40);
    }
    raf = requestAnimationFrame(dibujar);
  }

  function tocar(e) {
    if (fin) { if (performance.now() - (linea ? linea.t : 0) > 400) nueva(); return; }
    if (piensa || (modo === 1 && turno === "O")) return;
    const r = L.cv.getBoundingClientRect(), M = medidas();
    const c = Math.floor((e.clientX - r.left - M.x) / M.c), f = Math.floor((e.clientY - r.top - M.y) / M.c);
    if (c < 0 || c > 2 || f < 0 || f > 2) return;
    poner(f * 3 + c);
  }

  function botones() {
    A.acciones([
      { texto: modo === 1 ? A.tx(TX.dos) : A.tx(TX.uno), clase: "naranja", accion: () => { modo = modo === 1 ? 2 : 1; A.guardar("modo", modo); marcador = A.leer("marcador" + modo, { X: 0, O: 0, "=": 0 }); empieza = "X"; botones(); nueva(); } },
      ...(modo === 1 ? [{ texto: dificil ? A.tx(TX.dificil) : A.tx(TX.facil), clase: "azul", accion: () => { dificil = !dificil; A.guardar("dificil", dificil); botones(); } }] : []),
    ]);
  }

  App.registrar({
    id: "tateti",
    nombre: { es: "Ta-te-tí", en: "Tic Tac Toe", pt: "Jogo da velha" },
    iniciar(api) {
      A = api;
      modo = A.leer("modo", 1); dificil = A.leer("dificil", false);
      marcador = A.leer("marcador" + modo, { X: 0, O: 0, "=": 0 });
      empieza = "X"; piensa = false;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
      botones();
      nueva();
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { empieza = "X"; nueva(); },
    salir() { cancelAnimationFrame(raf); L = null; },
  });
})();
