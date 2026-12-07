// ── GIRAR Y CERRAR ──
// Tocá cada pieza para girarla. Ganás cuando todas las líneas quedan unidas, sin ninguna punta suelta.
// Relajado: no hay tiempo ni movimientos contados.

(() => {
  const DX = { 1: [0, -1], 2: [1, 0], 4: [0, 1], 8: [-1, 0] }, OP = { 1: 4, 2: 8, 4: 1, 8: 2 };
  const rot = (m) => ((m << 1) | (m >> 3)) & 15;
  const COLORES = ["#6af0ff", "#ff7ad8", "#ffd23d", "#7bff8a", "#b89bff", "#ff9a5a"];
  let A, L, nivel, cols, filas, celdas, raf, ganado, col, brillo;

  function armar(k) {
    nivel = k; ganado = false; brillo = 0; col = COLORES[(k - 1) % COLORES.length];
    cols = Math.min(8, 4 + Math.floor((k - 1) / 4)); filas = Math.min(11, cols + 1 + Math.floor((k - 1) / 6));
    const rnd = Util.semilla(k * 2671 + 41);
    celdas = Array.from({ length: cols * filas }, () => ({ m: 0, r: 0 }));
    const unir = (i, b) => { const x = i % cols, y = Math.floor(i / cols), nx = x + DX[b][0], ny = y + DX[b][1]; if (nx < 0 || ny < 0 || nx >= cols || ny >= filas) return false; celdas[i].m |= b; celdas[ny * cols + nx].m |= OP[b]; return true; };
    const dens = Math.min(0.62, 0.45 + k * 0.01);
    for (let i = 0; i < celdas.length; i++) { if (rnd() < dens) unir(i, 2); if (rnd() < dens) unir(i, 4); }
    for (let i = 0; i < celdas.length; i++) if (!celdas[i].m) { const op = [1, 2, 4, 8].filter((b) => { const x = i % cols, y = Math.floor(i / cols), nx = x + DX[b][0], ny = y + DX[b][1]; return nx >= 0 && ny >= 0 && nx < cols && ny < filas; }); unir(i, op[Math.floor(rnd() * op.length)]); }
    for (const c of celdas) { const g = Math.floor(rnd() * 4); for (let q = 0; q < g; q++) c.m = rot(c.m); }
    if (resuelto()) { for (const c of celdas) if (c.m !== 15 && c.m !== 5 && c.m !== 10) { c.m = rot(c.m); break; } }
    A.sub(A.t("nivel") + " " + nivel);
    pintar();
  }
  function resuelto() {
    for (let i = 0; i < celdas.length; i++) {
      const x = i % cols, y = Math.floor(i / cols), m = celdas[i].m;
      for (const b of [1, 2, 4, 8]) {
        const nx = x + DX[b][0], ny = y + DX[b][1], fuera = nx < 0 || ny < 0 || nx >= cols || ny >= filas;
        const vec = fuera ? 0 : celdas[ny * cols + nx].m & OP[b];
        if (!!(m & b) !== !!vec) return false;
      }
    }
    return true;
  }
  function geo() { const s = Math.floor(Math.min((L.w - 20) / cols, (L.h - 20) / filas)); return { s, x0: (L.w - s * cols) / 2, y0: (L.h - s * filas) / 2 }; }
  function pintar() { cancelAnimationFrame(raf); const f = () => { if (!L) return; const sigue = dibujar(); if (sigue) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  function dibujar() {
    const { ctx } = L, { s, x0, y0 } = geo(); let sigue = false;
    ctx.fillStyle = "#0e0f24"; ctx.fillRect(0, 0, L.w, L.h);
    if (ganado && brillo < 1) { brillo = Math.min(1, brillo + 0.04); sigue = true; }
    for (let i = 0; i < celdas.length; i++) {
      const c = celdas[i], x = x0 + (i % cols + 0.5) * s, y = y0 + (Math.floor(i / cols) + 0.5) * s;
      if (Math.abs(c.r) > 0.01) { c.r *= 0.7; sigue = true; } else c.r = 0;
      ctx.save(); ctx.translate(x, y); ctx.rotate(c.r);
      ctx.strokeStyle = ganado ? col : "#c8ccf0"; ctx.lineWidth = s * 0.14; ctx.lineCap = "round";
      if (ganado) { ctx.shadowColor = col; ctx.shadowBlur = 14 * brillo; }
      const bits = [1, 2, 4, 8].filter((b) => c.m & b);
      if (bits.length === 1) { const [dx, dy] = DX[bits[0]]; ctx.beginPath(); ctx.moveTo(dx * s / 2, dy * s / 2); ctx.lineTo(dx * s * 0.12, dy * s * 0.12); ctx.stroke(); ctx.lineWidth = s * 0.05; ctx.beginPath(); ctx.arc(0, 0, s * 0.16, 0, 7); ctx.stroke(); }
      else if (bits.length === 2 && (c.m === 3 || c.m === 6 || c.m === 12 || c.m === 9)) {
        // curva
        const [a, b] = bits, cx = (DX[a][0] + DX[b][0]) * s / 2, cy = (DX[a][1] + DX[b][1]) * s / 2;
        const ang = Math.atan2(-cy, -cx); ctx.beginPath(); ctx.arc(cx, cy, s / 2, ang - Math.PI / 4, ang + Math.PI / 4); ctx.stroke();
      } else { for (const b of bits) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(DX[b][0] * s / 2, DX[b][1] * s / 2); ctx.stroke(); } if (bits.length > 2) { ctx.fillStyle = ctx.strokeStyle; ctx.beginPath(); ctx.arc(0, 0, s * 0.1, 0, 7); ctx.fill(); } }
      ctx.restore();
    }
    return sigue;
  }
  function toque(e) {
    if (ganado) return;
    const rc = L.cv.getBoundingClientRect(), { s, x0, y0 } = geo(), x = Math.floor((e.clientX - rc.left - x0) / s), y = Math.floor((e.clientY - rc.top - y0) / s);
    if (x < 0 || y < 0 || x >= cols || y >= filas) return;
    const c = celdas[y * cols + x]; if (c.m === 15) return;
    c.m = rot(c.m); c.r -= Math.PI / 2; A.sonido("toque");
    if (resuelto()) { ganado = true; A.guardar("nivel", nivel + 1); setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 900); }
    pintar();
  }

  App.registrar({
    id: "girar",
    nombre: { es: "Girar y cerrar", en: "Loop Spin", pt: "Girar e fechar" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => celdas && dibujar());
      L.cv.addEventListener("pointerdown", toque);
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
