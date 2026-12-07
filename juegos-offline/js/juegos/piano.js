// ── TECLAS DE PIANO (estilo Piano Tiles) ──
// Tocá las teclas negras a medida que bajan, siempre la de más abajo. Cada una toca una nota de la canción.
// Si tocás una blanca o se te escapa una negra, perdés. Cada vez va más rápido.

(() => {
  // canciones de dominio público (notas en semitonos desde La 440)
  const CANCIONES = [
    { n: { es: "Himno de la alegría", en: "Ode to Joy", pt: "Hino da alegria" }, notas: [7, 7, 8, 10, 10, 8, 7, 5, 3, 3, 5, 7, 7, 5, 5, 7, 7, 8, 10, 10, 8, 7, 5, 3, 3, 5, 7, 5, 3, 3] },
    { n: { es: "Para Elisa", en: "Für Elise", pt: "Para Elisa" }, notas: [19, 18, 19, 18, 19, 14, 17, 15, 12, 3, 7, 12, 14, 7, 11, 14, 15, 7, 19, 18, 19, 18, 19, 14, 17, 15, 12, 3, 7, 12, 14, 7, 15, 14, 12] },
    { n: { es: "Estrellita", en: "Twinkle Twinkle", pt: "Brilha brilha" }, notas: [3, 3, 10, 10, 12, 12, 10, 8, 8, 7, 7, 5, 5, 3, 10, 10, 8, 8, 7, 7, 5, 10, 10, 8, 8, 7, 7, 5, 3, 3, 10, 10, 12, 12, 10, 8, 8, 7, 7, 5, 5, 3] },
    { n: { es: "Cumpleaños feliz", en: "Happy Birthday", pt: "Parabéns" }, notas: [3, 3, 5, 3, 8, 7, 3, 3, 5, 3, 10, 8, 3, 3, 15, 12, 8, 7, 5, 13, 13, 12, 8, 10, 8] },
  ];
  let A, L, raf, tAnt, filas, vel, avance, puntos, record, estado, cancion, nota, actx, error, cuenta;

  function empezar() {
    cancion = CANCIONES[Math.floor(Math.random() * CANCIONES.length)]; nota = 0;
    filas = []; for (let i = 0; i < 8; i++) filas.push(nuevaFila(i));
    vel = 2.2; avance = 0; puntos = 0; estado = "listo"; error = null; cuenta = 0;
    A.sub("🎵 " + A.tx(cancion.n));
  }
  let ultimaCol = -1;
  function nuevaFila(i) { let c; do { c = Math.floor(Math.random() * 4); } while (c === ultimaCol); ultimaCol = c; return { i, c, tocada: false }; }

  function sonar() {
    if (!A || !A.sonidoActivo() || (!window.AudioContext && !window.webkitAudioContext)) return;
    try {
      if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const n = cancion.notas[nota % cancion.notas.length]; nota++;
      const f = 440 * Math.pow(2, (n - 12) / 12), t = actx.currentTime;
      // piano sencillo: dos osciladores con caída rápida
      for (const [tipo, m, v] of [["triangle", 1, 0.35], ["sine", 2, 0.12]]) {
        const o = actx.createOscillator(), g = actx.createGain();
        o.type = tipo; o.frequency.value = f * m;
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.01); g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
        o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 1.2);
      }
    } catch (e) {}
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.033, (t - (tAnt || t)) / 1000);
    tAnt = t;
    if (estado === "juega" && dt > 0) {
      vel = Math.min(9, 2.2 + puntos * 0.035);
      avance += vel * dt;
      // si la fila de abajo sin tocar se fue de la pantalla, perdiste
      const abajo = filas.find((f) => !f.tocada);
      if (abajo && abajo.i - avance < -1.05) { error = { f: abajo, c: abajo.c }; perder(); }
      while (filas[0] && filas[0].i - avance < -2) { filas.shift(); filas.push(nuevaFila(filas[filas.length - 1].i + 1)); }
    }
    dibujar(t);
    raf = requestAnimationFrame(bucle);
  }

  function perder() {
    estado = "fin"; A.sonido("error");
    let txt = A.t("puntos") + ": " + puntos;
    if (puntos > record) { record = puntos; A.guardar("record", puntos); txt = A.t("nuevo_record") + "  " + puntos; }
    setTimeout(() => { A.sonido("pierde"); A.ventana({ titulo: A.t("perdiste"), texto: txt, estrellas: puntos >= 150 ? 3 : puntos >= 80 ? 2 : puntos >= 30 ? 1 : 0, botones: [{ texto: A.t("otra_vez"), accion: empezar }] }); }, 700);
  }

  function dibujar(t) {
    const { ctx } = L, W = L.w, H = L.h, cw = W / 4, fh = H / 4;
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);
    for (const f of filas) {
      const y = H - (f.i - avance + 1) * fh;
      if (y > H || y + fh < 0) continue;
      ctx.fillStyle = f.tocada ? "rgba(26,26,40,.15)" : "#1a1a28";
      ctx.fillRect(f.c * cw + 1, y + 1, cw - 2, fh - 2);
      if (!f.tocada && f === filas.find((x) => !x.tocada) && estado === "listo") { ctx.fillStyle = "#fff"; ctx.font = "800 20px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(({ es: "EMPEZAR", en: "START", pt: "COMEÇAR" })[A.idioma], f.c * cw + cw / 2, y + fh / 2); }
    }
    if (error) { const y = H - (error.f.i - avance + 1) * fh; ctx.fillStyle = Math.floor(t / 150) % 2 ? "#ff3b4e" : "#ffb3ba"; ctx.fillRect(error.c * cw + 1, y + 1, cw - 2, fh - 2); }
    ctx.strokeStyle = "#d8d8e0"; ctx.lineWidth = 1;
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.moveTo(k * cw, 0); ctx.lineTo(k * cw, H); ctx.stroke(); }
    ctx.fillStyle = "#ff3b4e"; ctx.font = "800 34px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "top"; ctx.fillText(puntos, W / 2, 12);
  }

  function tocar(e) {
    if (estado === "fin") return;
    const r = L.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, W = L.w, H = L.h, cw = W / 4, fh = H / 4;
    const col = Math.floor(x / cw), filaY = avance + (H - y) / fh; // índice de fila tocada
    const obj = filas.find((f) => !f.tocada);
    if (!obj) return;
    const enObj = filaY >= obj.i - 0.15 && filaY <= obj.i + 1.15;
    if (enObj && col === obj.c) {
      obj.tocada = true; puntos++; sonar();
      if (estado === "listo") estado = "juega";
      // si está muy abajo, adelantar para que no se acumule
      return;
    }
    // tocar una blanca en la fila objetivo (o cerca) es error
    if (estado === "juega" && enObj) { const fila = Math.floor(filaY); error = { f: filas.find((f) => f.i === fila) || obj, c: col }; perder(); }
  }

  App.registrar({
    id: "piano",
    nombre: { es: "Teclas de piano", en: "Piano Keys", pt: "Teclas de piano" },
    iniciar(api) {
      A = api; record = A.leer("record", 0);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
      empezar();
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => { const r = api.leer("record", 0); return r ? r : ""; },
  });
})();
