// ── ACERTIJOS ──
// Preguntas con trampa: pensá distinto. Podés tocar, arrastrar cosas… ¡y hasta tocar las palabras de la pregunta!
// Si te trabás, usá la pista.

(() => {
  const T = (es, en, pt) => ({ es, en, pt: pt || es });
  const NIVELES = [
    { q: T("¿Cuál es el número más grande?", "Which is the biggest number?", "Qual é o maior número?"), pista: T("Mirá el tamaño, no el valor.", "Look at the size, not the value.", "Olhe o tamanho, não o valor."),
      objs: [{ id: "9", t: "9", x: 0.25, y: 0.3, s: 0.09 }, { id: "15", t: "15", x: 0.75, y: 0.3, s: 0.09 }, { id: "3", t: "3", x: 0.5, y: 0.62, s: 0.32 }, { id: "7", t: "7", x: 0.2, y: 0.8, s: 0.08 }],
      tap: (id) => id === "3" ? true : ["9", "15", "7"].includes(id) ? false : undefined },
    { q: T("¿Cuántos agujeros tiene una remera?", "How many holes does a T-shirt have?", "Quantos buracos tem uma camiseta?"), pista: T("Cuello, cintura y dos mangas.", "Neck, waist and two sleeves.", "Gola, cintura e duas mangas."),
      objs: [{ id: "img", e: "👕", x: 0.5, y: 0.3, s: 0.3 }, ...opciones(["1", "2", "4", "6"])], tap: (id) => op(id, "4") },
    { q: T("Prendé la lámpara", "Turn on the lamp", "Acenda a lâmpada"), pista: T("Tocá una palabra de la pregunta.", "Tap a word in the question.", "Toque uma palavra da pergunta."),
      objs: [{ id: "lampara", e: "💡", x: 0.5, y: 0.4, s: 0.32, apagado: true }, { id: "boton", e: "🔘", x: 0.5, y: 0.78, s: 0.14 }],
      tap: (id, st) => { if (id === "boton") { st.msg = T("¡Está roto!", "It's broken!", "Está quebrado!"); return undefined; } if (/^w:(prend|turn|acend|lampara|lamp|lampada)/.test(id)) { st.objs[0].apagado = false; return true; } } },
    { q: T("¿Qué pesa más?", "What weighs more?", "O que pesa mais?"), pista: T("Leé bien: los dos son 1 kg.", "Read carefully: both are 1 kg.", "Leia bem: os dois são 1 kg."),
      objs: [{ id: "a", e: "🪶", x: 0.28, y: 0.3, s: 0.2 }, { id: "b", e: "🔩", x: 0.72, y: 0.3, s: 0.2 }, ...opciones([T("1 kg de plumas", "1 kg of feathers", "1 kg de penas"), T("1 kg de hierro", "1 kg of iron", "1 kg de ferro"), T("Pesan igual", "Same weight", "Pesam igual")])],
      tap: (id) => op(id, "op2") },
    { q: T("Encontrá al ratón", "Find the mouse", "Encontre o rato"), pista: T("Mové la caja.", "Move the box.", "Mova a caixa."),
      objs: [{ id: "queso", e: "🧀", x: 0.2, y: 0.75, s: 0.14 }, { id: "raton", e: "🐭", x: 0.62, y: 0.5, s: 0.13 }, { id: "caja", e: "📦", x: 0.62, y: 0.48, s: 0.34, drag: true }],
      tap: (id) => id === "raton" ? true : undefined },
    { q: T("¿Cuántos meses tienen 28 días?", "How many months have 28 days?", "Quantos meses têm 28 dias?"), pista: T("Todos los meses llegan al día 28.", "Every month reaches day 28.", "Todos os meses chegam ao dia 28."),
      objs: [{ id: "img", e: "📅", x: 0.5, y: 0.28, s: 0.28 }, ...opciones(["1", "2", "6", "12"])], tap: (id) => op(id, "12") },
    { q: T("Ayudá al nene a dormir", "Help the kid sleep", "Ajude o menino a dormir"), pista: T("Es de día… bajá el sol.", "It's daytime… move the sun down.", "É dia… abaixe o sol."),
      objs: [{ id: "sol", e: "☀️", x: 0.78, y: 0.14, s: 0.2, drag: true }, { id: "nene", e: "🧒", x: 0.45, y: 0.55, s: 0.3 }, { id: "cama", e: "🛏️", x: 0.45, y: 0.78, s: 0.3 }],
      drop: (o, st) => { if (o.id === "sol" && o.y > 0.85) { o.oculto = true; st.objs[1].e = "😴"; st.noche = true; return true; } } },
    { q: T("¿Qué letra está en el medio de PARIS?", "Which letter is in the middle of PARIS?", "Qual letra está no meio de PARIS?"), pista: T("P-A-R-I-S", "P-A-R-I-S", "P-A-R-I-S"),
      objs: [{ id: "img", e: "🗼", x: 0.5, y: 0.28, s: 0.28 }, ...opciones(["A", "R", "I", T("Francia", "France", "França")])], tap: (id) => op(id, "R") },
    { q: T("¿Cuánto da 1 + 1 × 0?", "What is 1 + 1 × 0?", "Quanto é 1 + 1 × 0?"), pista: T("Primero se multiplica.", "Multiply first.", "Primeiro multiplique."),
      objs: [{ id: "img", t: "1 + 1 × 0", x: 0.5, y: 0.28, s: 0.13 }, ...opciones(["0", "1", "2", "3"])], tap: (id) => op(id, "1") },
    { q: T("Juntá las dos manzanas", "Put the two apples together", "Junte as duas maçãs"), pista: T("Arrastrá una arriba de la otra.", "Drag one onto the other.", "Arraste uma sobre a outra."),
      objs: [{ id: "m1", e: "🍎", x: 0.22, y: 0.4, s: 0.18, drag: true }, { id: "m2", e: "🍎", x: 0.78, y: 0.7, s: 0.18, drag: true }],
      drop: (o, st) => { const [a, b] = st.objs; if (Math.hypot(a.x - b.x, a.y - b.y) < 0.12) { b.oculto = true; a.s = 0.26; return true; } } },
    { q: T("Tocá el botón 5 veces", "Tap the button 5 times", "Toque o botão 5 vezes"), pista: T("¡No se queda quieto! Seguilo.", "It won't stay still! Follow it.", "Ele não fica parado! Siga-o."),
      objs: [{ id: "b", e: "🔴", x: 0.5, y: 0.5, s: 0.16 }],
      tap: (id, st) => { if (id !== "b") return; st.n = (st.n || 0) + 1; st.msg = st.n + " / 5"; const o = st.objs[0]; o.x = 0.15 + Math.random() * 0.7; o.y = 0.15 + Math.random() * 0.7; return st.n >= 5 ? true : undefined; } },
    { q: T("¿Cuál es el animal más pesado?", "Which is the heaviest animal?", "Qual é o animal mais pesado?"), pista: T("Vive en el mar.", "It lives in the sea.", "Vive no mar."),
      objs: [{ id: "e", e: "🐘", x: 0.28, y: 0.32, s: 0.22 }, { id: "b", e: "🐋", x: 0.72, y: 0.32, s: 0.22 }, { id: "j", e: "🦒", x: 0.28, y: 0.7, s: 0.22 }, { id: "v", e: "🐄", x: 0.72, y: 0.7, s: 0.22 }],
      tap: (id) => id === "b" ? true : ["e", "j", "v"].includes(id) ? false : undefined },
    { q: T("Hacé que el auto llegue a la meta", "Get the car to the finish", "Leve o carro até a chegada"), pista: T("La meta también se mueve.", "The finish line can move too.", "A chegada também se move."),
      objs: [{ id: "auto", e: "🚗", x: 0.15, y: 0.55, s: 0.16 }, { id: "muro", e: "🧱", x: 0.5, y: 0.55, s: 0.22 }, { id: "meta", e: "🏁", x: 0.85, y: 0.55, s: 0.16, drag: true }],
      tap: (id, st) => { if (id === "auto") st.msg = T("¡Hay un muro!", "There's a wall!", "Tem um muro!"); },
      drop: (o, st) => { const a = st.objs[0]; if (o.id === "meta" && Math.hypot(o.x - a.x, o.y - a.y) < 0.15) return true; } },
    { q: T("Encontrá la estrella escondida", "Find the hidden star", "Encontre a estrela escondida"), pista: T("Está detrás de una nube.", "It's behind a cloud.", "Está atrás de uma nuvem."),
      objs: [{ id: "estrella", e: "⭐", x: 0.72, y: 0.3, s: 0.1 }, { id: "n1", e: "☁️", x: 0.3, y: 0.45, s: 0.3, drag: true }, { id: "n2", e: "☁️", x: 0.72, y: 0.3, s: 0.3, drag: true }, { id: "n3", e: "☁️", x: 0.5, y: 0.72, s: 0.3, drag: true }],
      tap: (id) => id === "estrella" ? true : undefined },
    { q: T("¿Qué número sigue? 2, 4, 8, 16, …", "What comes next? 2, 4, 8, 16, …", "Qual número vem depois? 2, 4, 8, 16, …"), pista: T("Cada uno es el doble del anterior.", "Each one doubles the last.", "Cada um é o dobro do anterior."),
      objs: opciones(["18", "20", "24", "32"]), tap: (id) => op(id, "32") },
    { q: T("Despertá al gato", "Wake up the cat", "Acorde o gato"), pista: T("Usá el despertador.", "Use the alarm clock.", "Use o despertador."),
      objs: [{ id: "gato", e: "😺", x: 0.5, y: 0.55, s: 0.3, dormido: true }, { id: "reloj", e: "⏰", x: 0.18, y: 0.18, s: 0.15, drag: true }],
      tap: (id, st) => { if (id === "gato") st.msg = T("Zzz…", "Zzz…", "Zzz…"); },
      drop: (o, st) => { const g = st.objs[0]; if (o.id === "reloj" && Math.hypot(o.x - g.x, o.y - g.y) < 0.18) { g.dormido = false; g.e = "🙀"; return true; } } },
    { q: T("¿Cuántos ojos hay?", "How many eyes are there?", "Quantos olhos tem?"), pista: T("El amuleto azul también es un ojo.", "The blue charm is an eye too.", "O amuleto azul também é um olho."),
      objs: [{ id: "a", e: "🙂", x: 0.3, y: 0.3, s: 0.16 }, { id: "b", e: "😉", x: 0.7, y: 0.3, s: 0.16 }, { id: "c", e: "🧿", x: 0.5, y: 0.45, s: 0.1 }, ...opciones(["4", "5", "6", "3"])],
      tap: (id) => op(id, "5") },
    { q: T("Dale de comer al perro", "Feed the dog", "Dê comida ao cachorro"), pista: T("El hueso está arriba del árbol.", "The bone is up the tree.", "O osso está em cima da árvore."),
      objs: [{ id: "perro", e: "🐶", x: 0.25, y: 0.75, s: 0.22 }, { id: "arbol", e: "🌳", x: 0.72, y: 0.5, s: 0.45 }, { id: "hueso", e: "🦴", x: 0.72, y: 0.36, s: 0.12, drag: true }],
      drop: (o, st) => { const p = st.objs[0]; if (o.id === "hueso" && Math.hypot(o.x - p.x, o.y - p.y) < 0.18) { o.oculto = true; p.e = "🐕"; return true; } } },
  ];
  function opciones(lista) { return lista.map((t, i) => ({ id: typeof t === "string" ? t : "op" + i, t, opcion: true, x: i % 2 ? 0.73 : 0.27, y: 0.6 + Math.floor(i / 2) * 0.17, s: 0.075 })); }
  function op(id, bien) { if (id === bien) return true; if (!id.startsWith("w:") && id !== "img" && id !== "a" && id !== "b" && id !== "c") return false; }

  let A, L, nivel, st, arr, palabras, marca, raf;

  function armar(n) {
    nivel = Math.min(n, NIVELES.length); const N = NIVELES[nivel - 1];
    st = { objs: N.objs.map((o) => ({ ...o })), msg: null, n: 0 }; marca = null; arr = null;
    A.sub(A.t("nivel") + " " + nivel + " / " + NIVELES.length);
    A.acciones([{ texto: "💡 " + ({ es: "Pista", en: "Hint", pt: "Dica" })[A.idioma], clase: "naranja", accion: () => A.aviso(A.tx(N.pista)) }]);
    dibujar();
  }
  function geo() { const W = L.w, H = L.h, top = 110; return { W, H, top, aw: W, ah: H - top - 10, u: Math.min(W, H - top) }; }
  function dibujar() {
    if (!L) return;
    const { ctx } = L, { W, H, top, aw, ah, u } = geo(), N = NIVELES[nivel - 1];
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = st.noche ? "#1a2050" : "rgba(255,255,255,.95)"; Util.redondeado(ctx, 10, 10, W - 20, H - 20, 18); ctx.fill();
    // pregunta con palabras tocables
    ctx.font = "700 22px Fredoka, sans-serif"; ctx.textBaseline = "top"; ctx.textAlign = "left";
    const words = A.tx(N.q).split(" "); palabras = [];
    let lx = 26, ly = 26, lineas = [[]];
    for (const w of words) { const ww = ctx.measureText(w + " ").width; if (lx + ww > W - 26) { lx = 26; ly += 30; lineas.push([]); } palabras.push({ w, x: lx, y: ly, ww }); lineas[lineas.length - 1].push(palabras[palabras.length - 1]); lx += ww; }
    for (const ln of lineas) { if (!ln.length) continue; const ancho = ln[ln.length - 1].x + ln[ln.length - 1].ww - 26, off = (W - 52 - ancho) / 2; for (const p of ln) p.x += off; }
    ctx.fillStyle = st.noche ? "#fff" : "#2a2d4e"; for (const p of palabras) ctx.fillText(p.w, p.x, p.y);
    for (const o of st.objs) {
      if (o.oculto) continue;
      const x = o.x * aw, y = top + o.y * ah, s = o.s * u;
      if (o.opcion) {
        const w = aw * 0.4, h = s * 1.5;
        ctx.fillStyle = "#6a3fe0"; Util.redondeado(ctx, x - w / 2, y - h / 2 + 4, w, h, 14); ctx.fill();
        ctx.fillStyle = "#8a5bff"; Util.redondeado(ctx, x - w / 2, y - h / 2, w, h, 14); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.font = `800 ${Math.min(s * 0.6, 22)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(typeof o.t === "string" ? o.t : A.tx(o.t), x, y + 1);
        continue;
      }
      ctx.save(); if (o.apagado || o.dormido) ctx.globalAlpha = o.apagado ? 0.3 : 0.75;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      if (o.e) { ctx.font = `${s}px sans-serif`; ctx.fillText(o.e, x, y); if (o.dormido) { ctx.fillStyle = "#6a3fe0"; ctx.font = `800 ${s * 0.25}px Fredoka, sans-serif`; ctx.fillText("z z", x + s * 0.5, y - s * 0.5); } }
      else { ctx.fillStyle = "#2a2d4e"; ctx.font = `800 ${s}px Fredoka, sans-serif`; ctx.fillText(o.t, x, y); }
      ctx.restore();
      if (o.id === "lampara" && !o.apagado) { ctx.fillStyle = "rgba(255,230,80,.35)"; ctx.beginPath(); ctx.arc(x, y, s * 0.8, 0, 7); ctx.fill(); }
    }
    if (st.msg) { ctx.font = "800 20px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ff3b4e"; ctx.fillText(typeof st.msg === "string" ? st.msg : A.tx(st.msg), W / 2, H - 40); }
    if (marca) { ctx.font = `${u * 0.3}px sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(marca.ok ? "✅" : "❌", marca.x, marca.y); }
  }
  function hit(px, py) {
    const { top, aw, ah, u } = geo();
    for (const p of palabras) if (px >= p.x - 4 && px <= p.x + p.ww && py >= p.y - 4 && py <= p.y + 30) return { palabra: "w:" + Util_norm(p.w) };
    for (let i = st.objs.length - 1; i >= 0; i--) {
      const o = st.objs[i]; if (o.oculto) continue;
      const x = o.x * aw, y = top + o.y * ah, s = o.s * u;
      if (o.opcion ? Math.abs(px - x) < aw * 0.2 && Math.abs(py - y) < s * 0.75 : Math.abs(px - x) < s * 0.55 && Math.abs(py - y) < s * 0.55) return { o };
    }
    return {};
  }
  function Util_norm(w) { return w.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]/g, ""); }
  function resultado(r, px, py) {
    if (r === undefined) { dibujar(); return; }
    marca = { ok: r, x: px, y: py }; dibujar();
    if (r) {
      A.sonido("gana"); A.guardar("nivel", Math.max(A.leer("nivel", 1), nivel + 1));
      setTimeout(() => {
        marca = null; dibujar();
        if (nivel >= NIVELES.length) A.ventana({ titulo: A.t("ganaste"), texto: ({ es: "¡Resolviste todos los acertijos!", en: "You solved every riddle!", pt: "Você resolveu todos os enigmas!" })[A.idioma], estrellas: 3, botones: [{ texto: A.t("otra_vez"), accion: () => armar(1) }] });
        else A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] });
      }, 700);
    } else { A.sonido("error"); setTimeout(() => { marca = null; dibujar(); }, 600); }
  }
  function abajo(e) {
    if (marca && marca.ok) return;
    const rc = L.cv.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top, N = NIVELES[nivel - 1], h = hit(px, py);
    st.msg = st.msg && typeof st.msg === "string" && /\//.test(st.msg) ? st.msg : null;
    if (h.palabra) return resultado(N.tap ? N.tap(h.palabra, st) : undefined, px, py);
    if (!h.o) return dibujar();
    if (h.o.drag) { arr = { o: h.o, dx: px - h.o.x * geo().aw, dy: py - (geo().top + h.o.y * geo().ah), px, py, movio: false }; try { L.cv.setPointerCapture(e.pointerId); } catch (er) {} return; }
    A.sonido("toque");
    resultado(N.tap ? N.tap(h.o.id, st) : undefined, px, py);
  }
  function mueve(e) {
    if (!arr) return; const rc = L.cv.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top, { top, aw, ah } = geo();
    if (Math.hypot(px - arr.px, py - arr.py) > 6) arr.movio = true;
    arr.o.x = Math.max(0, Math.min(1, (px - arr.dx) / aw)); arr.o.y = Math.max(-0.05, Math.min(1.05, (py - arr.dy - top) / ah)); dibujar();
  }
  function arriba(e) {
    if (!arr) return; const o = arr.o, movio = arr.movio, N = NIVELES[nivel - 1]; arr = null;
    const rc = L.cv.getBoundingClientRect(), px = e.clientX - rc.left, py = e.clientY - rc.top;
    if (movio && N.drop) { const r = N.drop(o, st); if (r) return resultado(true, px, py); }
    if (!movio && N.tap) return resultado(N.tap(o.id, st), px, py);
    dibujar();
  }

  App.registrar({
    id: "acertijos",
    nombre: { es: "Acertijos", en: "Brain Teasers", pt: "Enigmas" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => st && dibujar());
      L.cv.addEventListener("pointerdown", abajo); L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba); L.cv.addEventListener("pointercancel", () => (arr = null));
      armar(A.leer("nivel", 1));
    },
    reiniciar() { armar(nivel); },
    salir() { L = null; },
    insignia: (api) => Math.min(api.leer("nivel", 1), NIVELES.length) + "/" + NIVELES.length,
  });
})();
