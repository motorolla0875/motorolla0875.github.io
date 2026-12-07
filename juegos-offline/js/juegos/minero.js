// ── MINERO DE ORO ──
// El gancho se balancea solo. Tocá la pantalla y baja: si agarra algo, lo sube
// (las cosas pesadas suben despacio). Juntá la plata que pide el nivel antes de que se acabe el tiempo.

(() => {
  const TIPOS = {
    oro1: { r: 0.035, val: 50, peso: 1.2, col: "#ffcf2e" },
    oro2: { r: 0.06, val: 150, peso: 2.4, col: "#ffcf2e" },
    oro3: { r: 0.095, val: 450, peso: 4.2, col: "#ffcf2e" },
    piedra1: { r: 0.045, val: 15, peso: 2.6, col: "#8a8f9e" },
    piedra2: { r: 0.075, val: 30, peso: 4.6, col: "#8a8f9e" },
    diamante: { r: 0.03, val: 600, peso: 0.8, col: "#7fe8ff" },
    bolsa: { r: 0.04, val: 0, peso: 1, col: "#c98b4a" },
  };
  let A, L, cosas, nivel, plata, meta, tiempo, gancho, terminado, raf, tAnt, efectos;

  function medidas() {
    const W = Math.min(L.w, 520);
    return { W, x0: (L.w - W) / 2, top: 92, ox: L.w / 2, oy: 86, piso: L.h - 6 };
  }

  function armar(n) {
    const rnd = Util.semilla(n * 457 + 9);
    const m = medidas();
    meta = 450 + n * 300 + Math.floor(n * n * 15);
    const lista = ["oro3", "oro2", "oro2", "oro1", "oro1", "oro1", "piedra2", "piedra1", "piedra1"];
    for (let k = 0; k < Math.min(n, 6); k++) lista.push(rnd() < 0.5 ? "piedra2" : "piedra1");
    for (let k = 0; k < Math.floor(n / 2) + 1; k++) lista.push("diamante");
    lista.push("bolsa");
    if (n > 3) lista.push("oro3", "bolsa");
    cosas = [];
    for (const t of lista) {
      const r = TIPOS[t].r * m.W;
      for (let intento = 0; intento < 60; intento++) {
        const x = m.x0 + r + rnd() * (m.W - 2 * r);
        const y = m.top + 70 + r + rnd() * (m.piso - m.top - 80 - 2 * r);
        if (cosas.every((c) => Math.hypot(c.x - x, c.y - y) > c.r + r + 6)) { cosas.push({ ...TIPOS[t], t, x, y, r }); break; }
      }
    }
  }

  function dibujarCosa(ctx, c, x, y) {
    const r = c.r;
    if (c.t.startsWith("oro")) {
      ctx.beginPath();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2, k = 0.8 + 0.2 * Math.sin(i * 2.3 + r);
        const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k * 0.85;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
      const gr = ctx.createRadialGradient(x - r * 0.3, y - r * 0.4, r * 0.1, x, y, r);
      gr.addColorStop(0, "#fff6b0"); gr.addColorStop(0.5, "#ffcf2e"); gr.addColorStop(1, "#c98a00");
      ctx.fillStyle = gr; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = "#8a5a00"; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.35, r * 0.2, r * 0.1, -0.5, 0, 7); ctx.fill();
    } else if (c.t.startsWith("piedra")) {
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2, k = 0.82 + 0.18 * Math.cos(i * 3.1);
        const px = x + Math.cos(a) * r * k, py = y + Math.sin(a) * r * k * 0.8;
        if (i) ctx.lineTo(px, py); else ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "#8a8f9e"; ctx.fill();
      ctx.lineWidth = 2.5; ctx.strokeStyle = "#4b4f5c"; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.25)";
      ctx.beginPath(); ctx.ellipse(x - r * 0.25, y - r * 0.3, r * 0.3, r * 0.15, -0.4, 0, 7); ctx.fill();
    } else if (c.t === "diamante") {
      ctx.beginPath();
      ctx.moveTo(x, y + r); ctx.lineTo(x - r, y - r * 0.2); ctx.lineTo(x - r * 0.55, y - r * 0.7); ctx.lineTo(x + r * 0.55, y - r * 0.7); ctx.lineTo(x + r, y - r * 0.2);
      ctx.closePath();
      ctx.fillStyle = "#9ff0ff"; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = "#2a9fc0"; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - r, y - r * 0.2); ctx.lineTo(x + r, y - r * 0.2); ctx.moveTo(x, y + r); ctx.lineTo(x - r * 0.3, y - r * 0.2); ctx.lineTo(x, y - r * 0.7); ctx.lineTo(x + r * 0.3, y - r * 0.2); ctx.closePath(); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(x, y + r * 0.15, r * 0.85, 0, 7);
      ctx.fillStyle = "#c98b4a"; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = "#6b4520"; ctx.stroke();
      ctx.fillStyle = "#c98b4a"; ctx.beginPath(); ctx.moveTo(x - r * 0.35, y - r * 0.6); ctx.lineTo(x + r * 0.35, y - r * 0.6); ctx.lineTo(x + r * 0.2, y - r * 0.9); ctx.lineTo(x - r * 0.2, y - r * 0.9); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#fff"; ctx.font = `700 ${r}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("?", x, y + r * 0.2);
    }
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.04, (t - (tAnt || t)) / 1000);
    tAnt = t;
    const m = medidas();
    if (!terminado) {
      tiempo -= dt;
      if (tiempo <= 0) { tiempo = 0; finNivel(); }
      const gk = gancho;
      if (gk.estado === "balancea") {
        gk.t += dt;
        gk.ang = Math.sin(gk.t * 1.9) * 1.25;
      } else {
        const largoMax = Math.hypot(L.w, L.h);
        if (gk.estado === "baja") {
          gk.largo += m.W * 1.1 * dt;
          const hx = m.ox + Math.sin(gk.ang) * gk.largo, hy = m.oy + Math.cos(gk.ang) * gk.largo;
          const c = cosas.find((q) => Math.hypot(q.x - hx, q.y - hy) < q.r + 6);
          if (c) { gk.lleva = c; cosas = cosas.filter((q) => q !== c); gk.estado = "sube"; A.sonido("toque"); }
          else if (hx < 0 || hx > L.w || hy > m.piso || gk.largo > largoMax) gk.estado = "sube";
        } else if (gk.estado === "sube") {
          const peso = gk.lleva ? gk.lleva.peso : 0.5;
          gk.largo -= (m.W * 0.95 * dt) / peso;
          if (gk.largo <= 30) {
            gk.largo = 30;
            if (gk.lleva) cobrar(gk.lleva);
            gk.lleva = null;
            gk.estado = "balancea";
          }
        }
      }
    }
    dibujar(m);
    raf = requestAnimationFrame(bucle);
  }

  function cobrar(c) {
    let v = c.val;
    if (c.t === "bolsa") {
      v = [80, 150, 300, 500, 20][Math.floor(Math.random() * 5)];
      if (Math.random() < 0.25) { tiempo += 10; efectos.push({ txt: "+10 s", t: performance.now() }); }
    }
    plata += v;
    efectos.push({ txt: "+$" + v, t: performance.now() });
    A.sonido(v >= 300 ? "premio" : v >= 100 ? "moneda" : "pop");
    sub();
  }

  function dibujar(m) {
    const ctx = L.ctx;
    ctx.clearRect(0, 0, L.w, L.h);
    // cielo y tierra
    ctx.fillStyle = "#ffe9a8";
    ctx.fillRect(0, 0, L.w, m.top);
    const gr = ctx.createLinearGradient(0, m.top, 0, L.h);
    gr.addColorStop(0, "#b8743a"); gr.addColorStop(0.5, "#8a5228"); gr.addColorStop(1, "#5e3417");
    ctx.fillStyle = gr;
    ctx.fillRect(0, m.top, L.w, L.h - m.top);
    ctx.fillStyle = "rgba(0,0,0,.08)";
    for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((i * 97) % L.w, m.top + 30 + ((i * 53) % (L.h - m.top)), 3 + (i % 4), 0, 7); ctx.fill(); }
    ctx.fillStyle = "#6b3e14";
    ctx.fillRect(0, m.top - 6, L.w, 8);
    // carteles: plata, meta, tiempo
    ctx.fillStyle = "#3a2410";
    ctx.font = "700 18px Fredoka, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("$" + plata, 14, 26);
    ctx.fillStyle = "#8a5a00";
    ctx.fillText((({ es: "Meta", en: "Goal", pt: "Meta" })[A.idioma]) + ": $" + meta, 14, 50);
    ctx.textAlign = "right";
    ctx.fillStyle = tiempo < 10 ? "#e0283c" : "#3a2410";
    ctx.font = "700 26px Fredoka, sans-serif";
    ctx.fillText(Math.ceil(tiempo), L.w - 16, 40);
    // minero con su máquina
    ctx.fillStyle = "#7a4a1e";
    Util.redondeado(ctx, m.ox - 34, m.oy - 26, 68, 22, 6); ctx.fill();
    ctx.beginPath(); ctx.arc(m.ox, m.oy - 4, 10, 0, 7); ctx.fillStyle = "#4b2a10"; ctx.fill();
    ctx.beginPath(); ctx.arc(m.ox + 50, m.oy - 46, 14, 0, 7); ctx.fillStyle = "#ffd8a8"; ctx.fill(); ctx.strokeStyle = "#6b3e14"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#ffcf2e"; ctx.beginPath(); ctx.arc(m.ox + 50, m.oy - 52, 14, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#3a2410"; ctx.beginPath(); ctx.arc(m.ox + 46, m.oy - 46, 2, 0, 7); ctx.arc(m.ox + 54, m.oy - 46, 2, 0, 7); ctx.fill();
    ctx.fillStyle = "#3d8bff"; Util.redondeado(ctx, m.ox + 38, m.oy - 32, 24, 26, 6); ctx.fill();
    // cosas
    for (const c of cosas) dibujarCosa(ctx, c, c.x, c.y);
    // soga y gancho
    const gk = gancho;
    const hx = m.ox + Math.sin(gk.ang) * gk.largo, hy = m.oy + Math.cos(gk.ang) * gk.largo;
    ctx.strokeStyle = "#3a2410";
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(m.ox, m.oy); ctx.lineTo(hx, hy); ctx.stroke();
    if (gk.lleva) dibujarCosa(ctx, gk.lleva, hx + Math.sin(gk.ang) * gk.lleva.r * 0.8, hy + Math.cos(gk.ang) * gk.lleva.r * 0.8);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(-gk.ang);
    ctx.strokeStyle = "#5a6070";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 6, 10, Math.PI * 0.1, Math.PI * 0.9, true); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 6, 10, Math.PI * 1.1, Math.PI * 1.9, false); ctx.stroke();
    ctx.restore();
    // textos que suben
    const ahora = performance.now();
    efectos = efectos.filter((e) => ahora - e.t < 900);
    efectos.forEach((e, i) => {
      const k = (ahora - e.t) / 900;
      ctx.globalAlpha = 1 - k;
      ctx.fillStyle = "#1f8a2a";
      ctx.font = "700 24px Fredoka, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(e.txt, L.w / 2 - 80, 80 - k * 40 - i * 4);
      ctx.globalAlpha = 1;
    });
  }

  function sub() { A.sub(A.t("nivel") + " " + nivel); }

  function tocar() {
    if (terminado || gancho.estado !== "balancea") return;
    gancho.estado = "baja";
    A.sonido("toque");
  }

  function finNivel() {
    terminado = true;
    if (plata >= meta) {
      A.sonido("gana");
      A.guardar("nivel", nivel + 1);
      A.ventana({ titulo: A.t("ganaste"), texto: "$" + plata, estrellas: plata >= meta * 1.6 ? 3 : plata >= meta * 1.25 ? 2 : 1,
        botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] });
    } else {
      A.sonido("pierde");
      A.ventana({ titulo: A.t("perdiste"), texto: "$" + plata + " / $" + meta, botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] });
    }
  }

  function empezar(n) {
    nivel = n;
    armar(n);
    plata = 0; tiempo = 60; terminado = false; efectos = [];
    gancho = { ang: 0, t: 0, largo: 30, estado: "balancea", lleva: null };
    sub();
    // si ya juntó la meta, puede terminar antes
    A.acciones([{ texto: ({ es: "TERMINAR NIVEL", en: "FINISH LEVEL", pt: "TERMINAR NÍVEL" })[A.idioma], clase: "naranja", accion: () => { if (!terminado && plata >= meta) finNivel(); else A.aviso(({ es: "Todavía no llegaste a la meta", en: "You haven't reached the goal yet", pt: "Você ainda não chegou à meta" })[A.idioma]); } }]);
  }

  App.registrar({
    id: "minero",
    nombre: { es: "Minero de oro", en: "Gold Miner", pt: "Mineiro de ouro" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
      empezar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
