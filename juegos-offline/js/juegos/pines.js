// ── SACAR LOS PINES ──
// Tocá un pin para sacarlo. Las bolitas de color pintan a las grises cuando se tocan.
// Llevá las bolitas de color a la taza. ¡Ojo! Si una bomba toca una bolita de color, explota.

(() => {
  // mundo de 10 x 16 (y hacia abajo)
  const R = 0.26;
  let A, L, raf, tAnt, nivel, paredes, pines, bolas, estado, nivelDef, explosion, chispas, total;

  // embudo: cámara con salida abajo tapada por un pin
  function embudo(cx, y0, y1, w, hueco, lado) {
    const yb = y1 + (w - hueco) * 0.35;
    const pared = [[cx - w / 2, y0, cx - w / 2, y1], [cx - w / 2, y1, cx - hueco / 2, yb], [cx + w / 2, y0, cx + w / 2, y1], [cx + w / 2, y1, cx + hueco / 2, yb]];
    const pin = lado === "izq" ? [cx + hueco / 2 + 0.3, yb - 0.25, cx - w / 2 - 1.1, yb - 0.25] : [cx - hueco / 2 - 0.3, yb - 0.25, cx + w / 2 + 1.1, yb - 0.25];
    return { pared, pin, salida: [cx, yb] };
  }
  const TAZA = [[3, 12.6, 3.4, 15.6], [3.4, 15.6, 6.6, 15.6], [6.6, 15.6, 7, 12.6]];

  const NIVELES = [
    () => { const e = embudo(5, 1.5, 7, 6, 1.4, "der"); return { paredes: [...e.pared], pines: [e.pin], bolas: [{ caja: [2.5, 2, 7.5, 6.5], tipo: "c", n: 28 }] }; },
    () => {
      const a = embudo(2.6, 1, 4.5, 4.2, 1.1, "izq"), b = embudo(7.4, 1, 4.5, 4.2, 1.1, "der"), c = embudo(5, 7.5, 9.5, 8, 1.6, "der");
      return { paredes: [...a.pared, ...b.pared, ...c.pared], pines: [a.pin, b.pin, c.pin], bolas: [{ caja: [1, 1.5, 4.2, 4.2], tipo: "g", n: 14 }, { caja: [5.8, 1.5, 9, 4.2], tipo: "c", n: 14 }] };
    },
    () => {
      // bombas arriba: hay que sacarlas por el costado antes de soltar las de color
      const e = embudo(5, 5.6, 9, 6, 1.4, "izq");
      return { paredes: [[2, 1, 2, 5.3], [8, 1, 8, 3.6], [8, 5.3, 9.9, 7.2], ...e.pared], pines: [[8, 5.2, 8, 3.3], [8.5, 5.35, 1.2, 5.35], e.pin], bolas: [{ caja: [2.4, 1.5, 7.6, 5], tipo: "b", n: 6 }, { caja: [2.5, 6, 7.5, 8.6], tipo: "c", n: 20 }] };
    },
    () => {
      const a = embudo(5, 1, 4, 5, 1.2, "izq"), b = embudo(5, 5.6, 8.6, 7, 1.4, "der");
      return { paredes: [...a.pared, ...b.pared], pines: [a.pin, b.pin], bolas: [{ caja: [3, 1.5, 7, 3.6], tipo: "c", n: 8 }, { caja: [2, 6, 8, 8.2], tipo: "g", n: 22 }] };
    },
    () => {
      const a = embudo(2.5, 1, 4, 4, 1, "izq"), b = embudo(7.5, 1, 4, 4, 1, "der"), c = embudo(5, 6.5, 9.5, 9, 1.4, "izq");
      return { paredes: [...a.pared, ...b.pared, ...c.pared], pines: [a.pin, b.pin, c.pin], bolas: [{ caja: [1, 1.5, 4, 3.6], tipo: "g", n: 10 }, { caja: [6, 1.5, 9, 3.6], tipo: "g", n: 10 }, { caja: [2, 7, 8, 9.2], tipo: "c", n: 6 }] };
    },
  ];

  function armar(n) {
    nivel = n;
    const def = NIVELES[(n - 1) % NIVELES.length](), espejo = Math.floor((n - 1) / NIVELES.length) % 2 === 1;
    const fx = (s) => (espejo ? [10 - s[0], s[1], 10 - s[2], s[3]] : s.slice());
    paredes = [...def.paredes, ...TAZA].map(fx);
    pines = def.pines.map((p) => ({ s: fx(p), sale: 0, fuera: false }));
    bolas = [];
    for (const g of def.bolas) for (let i = 0; i < g.n; i++) {
      for (let k = 0; k < 40; k++) {
        let x = g.caja[0] + R + Math.random() * (g.caja[2] - g.caja[0] - 2 * R), y = g.caja[1] + R + Math.random() * (g.caja[3] - g.caja[1] - 2 * R);
        if (espejo) x = 10 - x;
        if (bolas.every((b) => Math.hypot(b.x - x, b.y - y) > R * 2)) { bolas.push({ x, y, vx: 0, vy: 0, tipo: g.tipo }); break; }
      }
    }
    total = bolas.filter((b) => b.tipo !== "b").length;
    estado = "juega"; explosion = null; chispas = [];
    A.sub(A.t("nivel") + " " + nivel);
  }

  function segChoque(b, s, rest) {
    const [x1, y1, x2, y2] = s, dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
    let k = ((b.x - x1) * dx + (b.y - y1) * dy) / l2; k = Math.max(0, Math.min(1, k));
    const px = x1 + dx * k, py = y1 + dy * k, ex = b.x - px, ey = b.y - py, d = Math.hypot(ex, ey), r = R + 0.07;
    if (d < r && d > 1e-6) {
      const nx = ex / d, ny = ey / d; b.x = px + nx * r; b.y = py + ny * r;
      const vn = b.vx * nx + b.vy * ny; if (vn < 0) { b.vx -= (1 + rest) * vn * nx; b.vy -= (1 + rest) * vn * ny; }
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.025, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if ((estado === "juega" || estado === "espera") && dt > 0) {
      for (const p of pines) if (p.sale > 0 && !p.fuera) { p.sale += dt * 3; if (p.sale >= 1) p.fuera = true; }
      const pasos = 4, h = dt / pasos;
      for (let s = 0; s < pasos; s++) {
        for (const b of bolas) { if (b.muerta) continue; b.vy += 18 * h; b.x += b.vx * h; b.y += b.vy * h; b.vx *= 0.999; }
        const segs = [...paredes, ...pines.filter((p) => !p.fuera).map((p) => desplazado(p))];
        for (const b of bolas) { if (b.muerta) continue; for (const sg of segs) segChoque(b, sg, 0.25); }
        for (let i = 0; i < bolas.length; i++) for (let j = i + 1; j < bolas.length; j++) {
          const a = bolas[i], b = bolas[j]; if (a.muerta || b.muerta) continue;
          const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
          if (d < R * 2 && d > 1e-6) {
            const nx = dx / d, ny = dy / d, sp = (R * 2 - d) / 2;
            a.x -= nx * sp; a.y -= ny * sp; b.x += nx * sp; b.y += ny * sp;
            const vn = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny; if (vn > 0) { a.vx -= vn * nx * 0.6; a.vy -= vn * ny * 0.6; b.vx += vn * nx * 0.6; b.vy += vn * ny * 0.6; }
            // contagio de color y bombas
            const par = [a.tipo, b.tipo].sort().join("");
            if (par === "cg") { a.tipo = b.tipo = "c"; }
            if (par === "bc" && estado === "juega") { explotar((a.x + b.x) / 2, (a.y + b.y) / 2); }
          }
        }
      }
      for (const b of bolas) if (b.y > 17) b.muerta = true;
      revisar(t);
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }
  function desplazado(p) {
    const [x1, y1, x2, y2] = p.s, dx = x2 - x1, dy = y2 - y1, k = p.sale * 1.1;
    return [x1 + dx * k, y1 + dy * k, x2 + dx * k, y2 + dy * k];
  }

  function enTaza(b) { return b.x > 3.3 && b.x < 6.7 && b.y > 12.8 && b.y < 15.7; }
  let quietoDesde = 0;
  function revisar(t) {
    if (estado !== "juega") return;
    const vivas = bolas.filter((b) => !b.muerta);
    const quieto = vivas.every((b) => Math.hypot(b.vx, b.vy) < 0.4);
    if (!quieto) { quietoDesde = t; return; }
    if (t - quietoDesde < 900) return;
    if (!pines.every((p) => p.fuera || p.sale > 0)) {
      // queda algún pin: si ya hay suficientes en la taza ganó; si no, espera
      if (cuenta() >= meta()) ganar();
      return;
    }
    if (cuenta() >= meta()) ganar(); else perder();
  }
  const cuenta = () => bolas.filter((b) => !b.muerta && b.tipo === "c" && enTaza(b)).length;
  const meta = () => Math.ceil(total * 0.75);

  function explotar(x, y) {
    estado = "fin"; explosion = { x, y, t: performance.now() }; A.sonido("pierde");
    for (const b of bolas) { const d = Math.hypot(b.x - x, b.y - y); if (d < 3) { b.vx += ((b.x - x) / (d || 1)) * 12; b.vy += ((b.y - y) / (d || 1)) * 12 - 4; } }
    estado = "espera";
    setTimeout(() => { estado = "fin"; A.ventana({ titulo: A.t("perdiste"), texto: "💣", botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }); }, 900);
  }
  function ganar() { estado = "fin"; A.sonido("gana"); A.guardar("nivel", nivel + 1); const k = cuenta() / total; A.ventana({ titulo: A.t("ganaste"), texto: cuenta() + " / " + total, estrellas: k > 0.95 ? 3 : k > 0.85 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }
  function perder() { estado = "fin"; A.sonido("pierde"); A.ventana({ titulo: A.t("perdiste"), texto: cuenta() + " / " + meta(), botones: [{ texto: A.t("otra_vez"), accion: () => armar(nivel) }] }); }

  function medidas() { const s = Math.min((L.w - 10) / 10, (L.h - 10) / 16.2); return { s, x0: (L.w - s * 10) / 2, y0: (L.h - s * 16.2) / 2 }; }

  function dibujar(t) {
    const { ctx } = L, { s, x0, y0 } = medidas(), X = (x) => x0 + x * s, Y = (y) => y0 + y * s, ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "rgba(255,255,255,.08)"; Util.redondeado(ctx, x0, y0, s * 10, s * 16.2, 16); ctx.fill();
    // taza
    ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.beginPath(); ctx.moveTo(X(3), Y(12.6)); ctx.lineTo(X(3.4), Y(15.6)); ctx.lineTo(X(6.6), Y(15.6)); ctx.lineTo(X(7), Y(12.6)); ctx.fill();
    ctx.lineCap = "round";
    for (const p of paredes) { ctx.strokeStyle = "#e8eef8"; ctx.lineWidth = s * 0.22; ctx.beginPath(); ctx.moveTo(X(p[0]), Y(p[1])); ctx.lineTo(X(p[2]), Y(p[3])); ctx.stroke(); }
    ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.round(s * 0.6)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(cuenta() + "/" + meta(), X(5), Y(14.2));
    // pines
    for (const p of pines) {
      if (p.fuera) continue;
      const [x1, y1, x2, y2] = desplazado(p);
      ctx.strokeStyle = "#ffc531"; ctx.lineWidth = s * 0.2; ctx.beginPath(); ctx.moveTo(X(x1), Y(y1)); ctx.lineTo(X(x2), Y(y2)); ctx.stroke();
      ctx.strokeStyle = "#b08000"; ctx.lineWidth = s * 0.08; ctx.beginPath(); ctx.arc(X(x2), Y(y2), s * 0.32, 0, 7); ctx.stroke();
      ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.arc(X(x2), Y(y2), s * 0.3, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.arc(X(x2), Y(y2), s * 0.12, 0, 7); ctx.fill();
    }
    for (const b of bolas) {
      if (b.muerta) continue;
      if (b.tipo === "b") { Util.bola(ctx, X(b.x), Y(b.y), R * s, "#2a2a3a"); ctx.strokeStyle = "#ff8a1a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X(b.x), Y(b.y - R)); ctx.lineTo(X(b.x + 0.15), Y(b.y - R - 0.2)); ctx.stroke(); }
      else Util.bola(ctx, X(b.x), Y(b.y), R * s, b.tipo === "c" ? ["#ff4d5e", "#ffc531", "#3d8bff", "#3ccf4e"][nivel % 4] : "#a8adb8");
    }
    if (explosion) { const q = (ahora - explosion.t) / 600; if (q < 1) { ctx.globalAlpha = 1 - q; ctx.fillStyle = "#ff8a1a"; ctx.beginPath(); ctx.arc(X(explosion.x), Y(explosion.y), s * (0.5 + q * 3), 0, 7); ctx.fill(); ctx.fillStyle = "#ffd43b"; ctx.beginPath(); ctx.arc(X(explosion.x), Y(explosion.y), s * (0.3 + q * 2), 0, 7); ctx.fill(); ctx.globalAlpha = 1; } }
  }

  function tocar(e) {
    if (estado !== "juega") return;
    const r = L.cv.getBoundingClientRect(), { s, x0, y0 } = medidas(), x = (e.clientX - r.left - x0) / s, y = (e.clientY - r.top - y0) / s;
    let mejor = null, md = 0.9;
    for (const p of pines) {
      if (p.fuera || p.sale > 0) continue;
      const [x1, y1, x2, y2] = p.s, dx = x2 - x1, dy = y2 - y1;
      let k = ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy); k = Math.max(0, Math.min(1, k));
      const d = Math.hypot(x - (x1 + dx * k), y - (y1 + dy * k));
      if (d < md) { md = d; mejor = p; }
    }
    if (mejor) { mejor.sale = 0.001; A.sonido("toque"); }
  }

  App.registrar({
    id: "pines",
    nombre: { es: "Sacar los pines", en: "Pull the Pin", pt: "Puxe o pino" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
      armar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
