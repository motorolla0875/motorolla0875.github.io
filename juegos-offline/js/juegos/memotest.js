// ── MEMOTEST ──
// Dá vuelta las cartas de a dos y encontrá todos los pares. Cada nivel tiene más cartas.
// Cuantos menos intentos uses, más estrellas ganás.

(() => {
  const FIG = ["🍎", "🐶", "⭐", "🚗", "🌈", "🍕", "🎈", "🐱", "⚽", "🌻", "🦋", "🍩", "🐸", "🚀", "🎁", "🍉", "🐢", "👑", "🎸", "🍦", "🦊", "🌙", "🐙", "🍓"];
  const TAM = [[3, 4], [4, 4], [4, 5], [4, 6], [5, 6], [6, 6], [6, 8]];
  let A, L, nivel, cartas, abiertas, bloqueo, intentos, pares, cols, filas, raf, tInicio;

  function armar(n) {
    nivel = n; const [c, f] = TAM[Math.min(n - 1, TAM.length - 1)]; cols = c; filas = f;
    const np = (c * f) / 2, figs = Util.mezclar(FIG.slice()).slice(0, np);
    cartas = Util.mezclar([...figs, ...figs]).map((fig) => ({ fig, abierta: false, hecha: false, giro: 0 }));
    abiertas = []; bloqueo = false; intentos = 0; pares = 0; tInicio = performance.now();
    sub(); anim();
  }
  function sub() { A.sub(A.t("nivel") + " " + nivel + "  ·  " + ({ es: "Intentos", en: "Tries", pt: "Tentativas" })[A.idioma] + ": " + intentos); }

  function geo() {
    const W = L.w, H = L.h, m = 8, s = Math.min((W - m * (cols + 1)) / cols, (H - m * (filas + 1)) / filas);
    return { s, m, x0: (W - (s * cols + m * (cols - 1))) / 2, y0: (H - (s * filas + m * (filas - 1))) / 2 };
  }
  function anim() {
    cancelAnimationFrame(raf);
    const f = () => {
      if (!L) return;
      let mov = false;
      for (const c of cartas) { const obj = c.abierta || c.hecha ? 1 : 0; if (Math.abs(c.giro - obj) > 0.01) { c.giro += (obj - c.giro) * 0.25; mov = true; } else c.giro = obj; }
      dibujar();
      if (mov) raf = requestAnimationFrame(f);
    };
    raf = requestAnimationFrame(f);
  }
  function dibujar() {
    const { ctx } = L, { s, m, x0, y0 } = geo();
    ctx.clearRect(0, 0, L.w, L.h);
    cartas.forEach((c, i) => {
      const x = x0 + (i % cols) * (s + m), y = y0 + Math.floor(i / cols) * (s + m), esc = Math.abs(Math.cos(c.giro * Math.PI)), frente = c.giro > 0.5;
      ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.scale(Math.max(0.02, esc), 1);
      ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, -s / 2, -s / 2 + 4, s, s, s * 0.14); ctx.fill();
      Util.redondeado(ctx, -s / 2, -s / 2, s, s, s * 0.14);
      if (frente) { ctx.fillStyle = c.hecha ? "#d9ffd6" : "#fff"; ctx.fill(); ctx.font = `${s * 0.58}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.globalAlpha = c.hecha ? 0.75 : 1; ctx.fillText(c.fig, 0, s * 0.04); }
      else {
        const g = ctx.createLinearGradient(0, -s / 2, 0, s / 2); g.addColorStop(0, "#8a5bff"); g.addColorStop(1, "#5a2fd0"); ctx.fillStyle = g; ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2; Util.redondeado(ctx, -s / 2 + 5, -s / 2 + 5, s - 10, s - 10, s * 0.1); ctx.stroke();
        ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.font = `800 ${s * 0.35}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", 0, 2);
      }
      ctx.restore();
    });
  }
  function toque(e) {
    if (bloqueo) return;
    const r = L.cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, { s, m, x0, y0 } = geo();
    const c = Math.floor((px - x0) / (s + m)), f = Math.floor((py - y0) / (s + m));
    if (c < 0 || c >= cols || f < 0 || f >= filas) return;
    const carta = cartas[f * cols + c];
    if (!carta || carta.abierta || carta.hecha) return;
    carta.abierta = true; abiertas.push(carta); A.sonido("carta"); anim();
    if (abiertas.length === 2) {
      intentos++; sub();
      const [a, b] = abiertas;
      if (a.fig === b.fig) {
        a.hecha = b.hecha = true; a.abierta = b.abierta = false; abiertas = []; pares++;
        setTimeout(() => A.sonido("estrella"), 250);
        if (pares === cartas.length / 2) {
          const np = cartas.length / 2, est = intentos <= np * 1.4 ? 3 : intentos <= np * 2 ? 2 : 1, seg = Math.round((performance.now() - tInicio) / 1000);
          A.guardar("nivel", nivel + 1);
          setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), texto: ({ es: "Intentos", en: "Tries", pt: "Tentativas" })[A.idioma] + ": " + intentos + "  ·  ⏱ " + seg + "s", estrellas: est, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 600);
        }
      } else {
        bloqueo = true;
        setTimeout(() => { a.abierta = b.abierta = false; abiertas = []; bloqueo = false; anim(); }, 850);
      }
    }
  }

  App.registrar({
    id: "memotest",
    nombre: { es: "Memotest", en: "Memory Match", pt: "Jogo da memória" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => cartas && dibujar());
      L.cv.addEventListener("pointerdown", toque);
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
