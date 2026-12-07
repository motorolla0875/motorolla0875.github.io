// ── 2048 ──
// Deslizá para mover todas las fichas; dos iguales que se tocan se juntan y suman.
// Objetivo: llegar a 2048 (se puede seguir jugando después).

(() => {
  const N = 4;
  const COL = { 2: "#5cc2ff", 4: "#3d8bff", 8: "#38c75a", 16: "#1fa54a", 32: "#ffc531", 64: "#ff8a2b", 128: "#ff4d5e", 256: "#ff6fc1",
    512: "#a45bff", 1024: "#29d4d0", 2048: "#ffd700", 4096: "#ff3b3b", 8192: "#7a3ff0" };
  let A, caja, fichas, sig, puntos, record, ganado, terminado, inicio, ocupado, teclas;

  const color = (v) => COL[v] || "#222c4a";

  function medidas() {
    const r = A.area.getBoundingClientRect();
    const lado = Math.min(r.width - 24, r.height - 70);
    return { lado, s: (lado - 12) / N };
  }

  function armarCaja() {
    A.area.innerHTML = "";
    const m = medidas();
    caja = document.createElement("div");
    caja.style.cssText = `position:absolute;left:50%;top:calc(50% + 20px);width:${m.lado}px;height:${m.lado}px;transform:translate(-50%,-50%);
      border-radius:22px;background:#2a0a55;border:3px solid #9b6cf0;box-shadow:0 6px 0 #1c0640;touch-action:none`;
    for (let i = 0; i < N * N; i++) {
      const h = document.createElement("div");
      const r = Math.floor(i / N), c = i % N;
      h.style.cssText = `position:absolute;left:${6 + c * m.s + 4}px;top:${6 + r * m.s + 4}px;width:${m.s - 8}px;height:${m.s - 8}px;border-radius:14px;background:rgba(160,120,240,.2)`;
      caja.appendChild(h);
    }
    const pts = document.createElement("div");
    pts.id = "pts2048";
    pts.style.cssText = "position:absolute;left:0;right:0;top:4px;text-align:center;font-size:28px;font-weight:700;color:#ffd84a";
    A.area.appendChild(pts);
    A.area.appendChild(caja);
    fichas.forEach((f) => { f.el = null; pintar(f); });
    escribirPuntos();
  }

  function pintar(f, nueva) {
    const m = medidas();
    if (!f.el) {
      f.el = document.createElement("div");
      f.el.style.cssText = `position:absolute;left:0;top:0;width:${m.s - 8}px;height:${m.s - 8}px;border-radius:14px;display:flex;align-items:center;justify-content:center;
        font-weight:700;transition:transform .12s ease-in-out;text-shadow:0 2px 0 rgba(0,0,0,.25);`;
      caja.appendChild(f.el);
      if (nueva) {
        f.el.animate([{ scale: 0 }, { scale: 1 }], { duration: 160, easing: "cubic-bezier(.3,1.6,.5,1)" });
      }
    }
    const c = color(f.v);
    f.el.style.background = `linear-gradient(180deg, ${Util.tono(c, 0.25)}, ${Util.tono(c, -0.1)})`;
    f.el.style.border = `3px solid ${Util.tono(c, -0.35)}`;
    f.el.style.boxShadow = `inset 0 6px 0 rgba(255,255,255,.25), 0 4px 0 ${Util.tono(c, -0.45)}`;
    const dig = String(f.v).length;
    f.el.style.fontSize = (m.s * (dig <= 2 ? 0.42 : dig === 3 ? 0.34 : 0.27)) + "px";
    f.el.textContent = f.v;
    f.el.style.transform = `translate(${6 + f.c * m.s + 4}px, ${6 + f.r * m.s + 4}px)`;
  }

  function escribirPuntos() {
    const p = document.getElementById("pts2048");
    if (p) p.textContent = puntos;
    A.sub(A.t("record") + ": " + record);
  }

  function nuevaFicha() {
    const libres = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!fichas.some((f) => f.r === r && f.c === c)) libres.push([r, c]);
    if (!libres.length) return;
    const [r, c] = libres[Math.floor(Math.random() * libres.length)];
    const f = { id: sig++, v: Math.random() < 0.9 ? 2 : 4, r, c };
    fichas.push(f);
    pintar(f, true);
  }

  function mover(dr, dc) {
    if (ocupado || terminado) return;
    const grilla = Array.from({ length: N }, () => Array(N).fill(null));
    fichas.forEach((f) => (grilla[f.r][f.c] = f));
    const orden = [];
    for (let i = 0; i < N; i++) orden.push(i);
    if (dr > 0 || dc > 0) orden.reverse();
    let movio = false;
    const juntadas = [];
    const usadas = new Set();
    for (const r of dr ? orden : [0, 1, 2, 3]) {
      for (const c of dc ? orden : [0, 1, 2, 3]) {
        const f = grilla[r][c];
        if (!f) continue;
        let nr = r, nc = c;
        while (true) {
          const tr = nr + dr, tc = nc + dc;
          if (tr < 0 || tc < 0 || tr >= N || tc >= N) break;
          const otro = grilla[tr][tc];
          if (!otro) { nr = tr; nc = tc; continue; }
          if (otro.v === f.v && !usadas.has(otro.id)) {
            grilla[r][c] = null;
            f.r = tr; f.c = tc;
            usadas.add(otro.id);
            juntadas.push([f, otro]);
            movio = true;
            nr = null;
          }
          break;
        }
        if (nr === null) continue;
        if (nr !== r || nc !== c) {
          grilla[r][c] = null;
          grilla[nr][nc] = f;
          f.r = nr; f.c = nc;
          movio = true;
        }
      }
    }
    if (!movio) return;
    ocupado = true;
    fichas.forEach((f) => pintar(f));
    setTimeout(() => {
      juntadas.forEach(([f, otro]) => {
        f.el.remove();
        fichas = fichas.filter((x) => x !== f);
        otro.v *= 2;
        puntos += otro.v;
        pintar(otro);
        otro.el.animate([{ scale: 1 }, { scale: 1.18 }, { scale: 1 }], { duration: 160 });
        if (otro.v === 2048 && !ganado) {
          ganado = true;
          setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: "¡2048!", texto: A.t("ganaste"), estrellas: 3, botones: [{ texto: ({ es: "SEGUIR", en: "KEEP GOING", pt: "CONTINUAR" })[A.idioma], accion: () => {} }] }); }, 250);
        }
      });
      if (juntadas.length) A.sonido("pop"); else A.sonido("toque");
      if (puntos > record) { record = puntos; A.guardar("record", record); }
      nuevaFicha();
      escribirPuntos();
      A.guardar("partida", { fichas: fichas.map((f) => [f.v, f.r, f.c]), puntos, ganado });
      ocupado = false;
      if (!hayMovimientos()) fin();
    }, 125);
  }

  function hayMovimientos() {
    if (fichas.length < N * N) return true;
    const g = Array.from({ length: N }, () => Array(N).fill(0));
    fichas.forEach((f) => (g[f.r][f.c] = f.v));
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (c < N - 1 && g[r][c] === g[r][c + 1]) return true;
      if (r < N - 1 && g[r][c] === g[r + 1][c]) return true;
    }
    return false;
  }

  function fin() {
    terminado = true;
    A.guardar("partida", null);
    A.sonido("pierde");
    setTimeout(() => A.ventana({
      titulo: A.t("sin_lugar"), texto: A.t("puntos") + ": " + puntos + "  ·  " + A.t("record") + ": " + record,
      botones: [{ texto: A.t("otra_vez"), accion: nueva }],
    }), 400);
  }

  function nueva() {
    fichas = []; sig = 1; puntos = 0; ganado = false; terminado = false; ocupado = false;
    record = A.leer("record", 0);
    armarCaja();
    nuevaFicha(); nuevaFicha();
    A.guardar("partida", null);
  }

  function abajo(e) { inicio = [e.clientX, e.clientY]; }
  function arriba(e) {
    if (!inicio) return;
    const dx = e.clientX - inicio[0], dy = e.clientY - inicio[1];
    inicio = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
    if (Math.abs(dx) > Math.abs(dy)) mover(0, dx > 0 ? 1 : -1);
    else mover(dy > 0 ? 1 : -1, 0);
  }

  App.registrar({
    id: "2048",
    nombre: { es: "2048", en: "2048", pt: "2048" },
    colores: ["#ffd45a", "#f5a623", "#b06a0a"],
    dibujo: `<svg viewBox="0 0 100 80" font-family="Fredoka,sans-serif" font-weight="700" text-anchor="middle">
      <rect x="12" y="6" width="36" height="32" rx="7" fill="#3d8bff"/><text x="30" y="29" font-size="18" fill="#fff">2</text>
      <rect x="52" y="6" width="36" height="32" rx="7" fill="#38c75a"/><text x="70" y="29" font-size="18" fill="#fff">8</text>
      <rect x="12" y="42" width="36" height="32" rx="7" fill="#ff4d5e"/><text x="30" y="64" font-size="15" fill="#fff">128</text>
      <rect x="52" y="42" width="36" height="32" rx="7" fill="#ffd700"/><text x="70" y="64" font-size="13" fill="#7a4a00">2048</text></svg>`,
    iniciar(api) {
      A = api;
      fichas = []; sig = 1;
      record = A.leer("record", 0);
      const g = A.leer("partida", null);
      if (g && g.fichas && g.fichas.length) {
        fichas = g.fichas.map(([v, r, c]) => ({ id: sig++, v, r, c }));
        puntos = g.puntos; ganado = g.ganado; terminado = false; ocupado = false;
        armarCaja();
      } else nueva();
      A.area.addEventListener("pointerdown", abajo);
      A.area.addEventListener("pointerup", arriba);
      teclas = (e) => {
        const k = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
        if (k) { e.preventDefault(); mover(k[0], k[1]); }
      };
      window.addEventListener("keydown", teclas);
      this._tam = () => armarCaja();
      window.addEventListener("resize", this._tam);
    },
    reiniciar() { nueva(); },
    salir() {
      window.removeEventListener("keydown", teclas);
      window.removeEventListener("resize", this._tam);
      A.area.removeEventListener("pointerdown", abajo);
      A.area.removeEventListener("pointerup", arriba);
    },
    dato: (api) => api.t("record") + " " + api.leer("record", 0),
  });
})();
