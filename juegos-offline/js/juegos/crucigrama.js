// ── CRUCIGRAMA DE DIBUJOS ──
// Cada palabra tiene un dibujo como pista. Tocá una casilla para elegir la palabra y escribila con el teclado.
// Las palabras bien escritas se ponen verdes. Completá todo el crucigrama.

(() => {
  // dibujo, español, inglés, portugués
  const VOC = [
    ["🐶", "PERRO", "DOG", "CACHORRO"], ["🐱", "GATO", "CAT", "GATO"], ["🐟", "PEZ", "FISH", "PEIXE"], ["🐦", "PAJARO", "BIRD", "PASSARO"], ["🐴", "CABALLO", "HORSE", "CAVALO"],
    ["🐮", "VACA", "COW", "VACA"], ["🐷", "CERDO", "PIG", "PORCO"], ["🐑", "OVEJA", "SHEEP", "OVELHA"], ["🦁", "LEON", "LION", "LEAO"], ["🐻", "OSO", "BEAR", "URSO"],
    ["🐭", "RATON", "MOUSE", "RATO"], ["🐸", "RANA", "FROG", "SAPO"], ["🐍", "SERPIENTE", "SNAKE", "COBRA"], ["🐢", "TORTUGA", "TURTLE", "TARTARUGA"], ["🦆", "PATO", "DUCK", "PATO"],
    ["🐝", "ABEJA", "BEE", "ABELHA"], ["🦋", "MARIPOSA", "BUTTERFLY", "BORBOLETA"], ["🐘", "ELEFANTE", "ELEPHANT", "ELEFANTE"], ["🐵", "MONO", "MONKEY", "MACACO"], ["🦊", "ZORRO", "FOX", "RAPOSA"],
    ["🍎", "MANZANA", "APPLE", "MACA"], ["🍌", "BANANA", "BANANA", "BANANA"], ["🍇", "UVA", "GRAPE", "UVA"], ["🍋", "LIMON", "LEMON", "LIMAO"], ["🍓", "FRUTILLA", "STRAWBERRY", "MORANGO"],
    ["🍉", "SANDIA", "MELON", "MELANCIA"], ["🍞", "PAN", "BREAD", "PAO"], ["🧀", "QUESO", "CHEESE", "QUEIJO"], ["🥚", "HUEVO", "EGG", "OVO"], ["🍕", "PIZZA", "PIZZA", "PIZZA"],
    ["🥛", "LECHE", "MILK", "LEITE"], ["🍰", "TORTA", "CAKE", "BOLO"], ["🍦", "HELADO", "ICECREAM", "SORVETE"], ["🥕", "ZANAHORIA", "CARROT", "CENOURA"], ["🌽", "CHOCLO", "CORN", "MILHO"],
    ["☀️", "SOL", "SUN", "SOL"], ["🌙", "LUNA", "MOON", "LUA"], ["⭐", "ESTRELLA", "STAR", "ESTRELA"], ["☁️", "NUBE", "CLOUD", "NUVEM"], ["🌧️", "LLUVIA", "RAIN", "CHUVA"],
    ["❄️", "NIEVE", "SNOW", "NEVE"], ["🌳", "ARBOL", "TREE", "ARVORE"], ["🌸", "FLOR", "FLOWER", "FLOR"], ["🔥", "FUEGO", "FIRE", "FOGO"], ["🌊", "OLA", "WAVE", "ONDA"],
    ["🏠", "CASA", "HOUSE", "CASA"], ["🚗", "AUTO", "CAR", "CARRO"], ["🚌", "COLECTIVO", "BUS", "ONIBUS"], ["✈️", "AVION", "PLANE", "AVIAO"], ["🚲", "BICICLETA", "BIKE", "BICICLETA"],
    ["⛵", "BARCO", "BOAT", "BARCO"], ["🚂", "TREN", "TRAIN", "TREM"], ["📚", "LIBRO", "BOOK", "LIVRO"], ["✏️", "LAPIZ", "PENCIL", "LAPIS"], ["⚽", "PELOTA", "BALL", "BOLA"],
    ["🎈", "GLOBO", "BALLOON", "BALAO"], ["🎁", "REGALO", "GIFT", "PRESENTE"], ["🔑", "LLAVE", "KEY", "CHAVE"], ["🕐", "RELOJ", "CLOCK", "RELOGIO"], ["📱", "CELULAR", "PHONE", "CELULAR"],
    ["👑", "CORONA", "CROWN", "COROA"], ["🎸", "GUITARRA", "GUITAR", "VIOLAO"], ["🥁", "TAMBOR", "DRUM", "TAMBOR"], ["👟", "ZAPATILLA", "SHOE", "TENIS"], ["🎩", "SOMBRERO", "HAT", "CHAPEU"],
    ["👁️", "OJO", "EYE", "OLHO"], ["👃", "NARIZ", "NOSE", "NARIZ"], ["👂", "OREJA", "EAR", "ORELHA"], ["✋", "MANO", "HAND", "MAO"], ["❤️", "CORAZON", "HEART", "CORACAO"],
    ["🦷", "DIENTE", "TOOTH", "DENTE"], ["🪑", "SILLA", "CHAIR", "CADEIRA"], ["🛏️", "CAMA", "BED", "CAMA"], ["🚪", "PUERTA", "DOOR", "PORTA"], ["🌍", "MUNDO", "WORLD", "MUNDO"],
  ];
  const TECLAS = { es: ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM⌫"], en: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM⌫"], pt: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM⌫"] };
  let A, L, nivel, pal, celdas, W, H, sel, dir, ganado;

  function generar(n) {
    const col = { es: 1, en: 2, pt: 3 }[A.idioma] || 1, rnd = Util.semilla(n * 1031 + col);
    const cant = Math.min(9, 5 + Math.floor(n / 4)), lim = 11;
    for (let intento = 0; intento < 60; intento++) {
      const bolsa = Util.mezclar(VOC.slice(), rnd).filter((v) => v[col].length >= 3 && v[col].length <= 9);
      const mapa = new Map(), puestas = [];
      const poner = (w, r, c, d) => { for (let k = 0; k < w.length; k++) mapa.set((r + (d === "V" ? k : 0)) + "," + (c + (d === "H" ? k : 0)), w[k]); };
      const cabe = (w, r, c, d) => {
        let cruces = 0;
        const at = (rr, cc) => mapa.get(rr + "," + cc);
        if (at(r - (d === "V" ? 1 : 0), c - (d === "H" ? 1 : 0)) || at(r + (d === "V" ? w.length : 0), c + (d === "H" ? w.length : 0))) return -1;
        for (let k = 0; k < w.length; k++) {
          const rr = r + (d === "V" ? k : 0), cc = c + (d === "H" ? k : 0), ya = at(rr, cc);
          if (ya) { if (ya !== w[k]) return -1; cruces++; }
          else if (d === "H" ? at(rr - 1, cc) || at(rr + 1, cc) : at(rr, cc - 1) || at(rr, cc + 1)) return -1;
        }
        // que no se pase del tamaño
        const todos = [...mapa.keys()].map((s) => s.split(",").map(Number)).concat([[r, c], [r + (d === "V" ? w.length - 1 : 0), c + (d === "H" ? w.length - 1 : 0)]]);
        const rs = todos.map((p) => p[0]), cs = todos.map((p) => p[1]);
        if (Math.max(...rs) - Math.min(...rs) >= lim || Math.max(...cs) - Math.min(...cs) >= 9) return -1;
        return cruces;
      };
      const v0 = bolsa.shift(); poner(v0[col], 0, 0, "H"); puestas.push({ v: v0, w: v0[col], r: 0, c: 0, d: "H" });
      for (const v of bolsa) {
        if (puestas.length >= cant) break;
        const w = v[col]; let opciones = [];
        for (const p of puestas) for (let i = 0; i < p.w.length; i++) for (let j = 0; j < w.length; j++) {
          if (p.w[i] !== w[j]) continue;
          const d = p.d === "H" ? "V" : "H", r = p.d === "H" ? p.r - j : p.r + i, c = p.d === "H" ? p.c + i : p.c - j;
          const q = cabe(w, r, c, d); if (q > 0) opciones.push({ r, c, d, q });
        }
        if (!opciones.length) continue;
        const o = opciones[Math.floor(rnd() * opciones.length)]; poner(w, o.r, o.c, o.d); puestas.push({ v, w, r: o.r, c: o.c, d: o.d });
      }
      if (puestas.length >= Math.min(cant, 5)) {
        const rs = puestas.flatMap((p) => [p.r, p.r + (p.d === "V" ? p.w.length - 1 : 0)]), cs = puestas.flatMap((p) => [p.c, p.c + (p.d === "H" ? p.w.length - 1 : 0)]);
        const r0 = Math.min(...rs), c0 = Math.min(...cs);
        puestas.forEach((p) => { p.r -= r0; p.c -= c0; });
        H = Math.max(...rs) - r0 + 1; W = Math.max(...cs) - c0 + 1;
        return puestas;
      }
    }
  }
  function armar(n) {
    nivel = n; pal = generar(n); for (let k = 1; !pal && k < 20; k++) pal = generar(n + k * 997); ganado = false;
    celdas = new Map();
    pal.forEach((p, i) => { p.num = i + 1; for (let k = 0; k < p.w.length; k++) { const key = (p.r + (p.d === "V" ? k : 0)) + "," + (p.c + (p.d === "H" ? k : 0)); const c = celdas.get(key) || { ch: p.w[k], val: "", pals: [] }; c.pals.push(i); celdas.set(key, c); } });
    sel = pal[0]; dir = 0;
    A.sub(A.t("nivel") + " " + nivel); dibujar();
  }
  function ok(p) { for (let k = 0; k < p.w.length; k++) { const c = celdas.get((p.r + (p.d === "V" ? k : 0)) + "," + (p.c + (p.d === "H" ? k : 0))); if (c.val !== c.ch) return false; } return true; }
  function geo() {
    const Wc = L.w, Hc = L.h, tecH = Math.min(52, Hc * 0.065), zonaTec = tecH * 3 + 26, pistaH = 70;
    const s = Math.min((Wc - 20) / W, (Hc - zonaTec - pistaH - 20) / H, 52);
    return { Wc, Hc, s, x0: (Wc - s * W) / 2, y0: 10 + (Hc - zonaTec - pistaH - 20 - s * H) / 2, tecH, tecY: Hc - zonaTec + 6, pistaY: Hc - zonaTec - pistaH };
  }
  function dibujar() {
    if (!L || !pal) return;
    const { ctx } = L, g = geo(), { s, x0, y0 } = g;
    ctx.clearRect(0, 0, g.Wc, g.Hc);
    const enSel = new Set(); for (let k = 0; k < sel.w.length; k++) enSel.add((sel.r + (sel.d === "V" ? k : 0)) + "," + (sel.c + (sel.d === "H" ? k : 0)));
    const cursor = (sel.r + (sel.d === "V" ? dir : 0)) + "," + (sel.c + (sel.d === "H" ? dir : 0));
    for (const [key, c] of celdas) {
      const [r, col] = key.split(",").map(Number), x = x0 + col * s, y = y0 + r * s, bien = c.pals.some((i) => ok(pal[i]));
      ctx.fillStyle = bien ? "#7be08a" : key === cursor && !ganado ? "#ffd23d" : enSel.has(key) ? "#ffe9a8" : "#fff"; ctx.fillRect(x + 1, y + 1, s - 2, s - 2);
      if (c.val) { ctx.fillStyle = "#2a2d4e"; ctx.font = `800 ${s * 0.58}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(c.val, x + s / 2, y + s / 2 + 2); }
    }
    for (const p of pal) { const x = x0 + p.c * s, y = y0 + p.r * s; ctx.fillStyle = "#6a3fe0"; ctx.font = `700 ${s * 0.26}px Fredoka, sans-serif`; ctx.textAlign = "left"; ctx.textBaseline = "top"; ctx.fillText(p.num, x + 3, y + 2); }
    // pista: el dibujo de la palabra elegida
    ctx.fillStyle = "rgba(255,255,255,.95)"; Util.redondeado(ctx, 12, g.pistaY + 6, g.Wc - 24, 58, 16); ctx.fill();
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "40px sans-serif"; ctx.fillText(sel.v[0], g.Wc / 2 - 40, g.pistaY + 36);
    ctx.font = "700 20px Fredoka, sans-serif"; ctx.fillStyle = "#6a3fe0"; ctx.fillText(sel.num + (sel.d === "H" ? " →" : " ↓") + "  (" + sel.w.length + ")", g.Wc / 2 + 30, g.pistaY + 37);
    // teclado
    const filas = TECLAS[A.idioma] || TECLAS.es;
    filas.forEach((f, r) => { const u = (g.Wc - 12) / 10, tot = [...f].reduce((a, ch) => a + (ch === "⌫" ? 1.5 : 1), 0); let x = (g.Wc - u * tot) / 2;
      for (const ch of f) { const w = u * (ch === "⌫" ? 1.5 : 1), y = g.tecY + r * (g.tecH + 6); ctx.fillStyle = "#dfe2ec"; Util.redondeado(ctx, x + 2, y, w - 4, g.tecH, 8); ctx.fill(); ctx.fillStyle = "#2a2d3e"; ctx.font = "700 19px Fredoka, sans-serif"; ctx.fillText(ch, x + w / 2, y + g.tecH / 2 + 1); x += w; } });
  }
  function escribir(ch) {
    if (ganado) return;
    const key = (k) => (sel.r + (sel.d === "V" ? k : 0)) + "," + (sel.c + (sel.d === "H" ? k : 0));
    if (ch === "⌫") { const c = celdas.get(key(dir)); if (c.val) c.val = ""; else if (dir > 0) { dir--; celdas.get(key(dir)).val = ""; } A.sonido("madera"); }
    else { celdas.get(key(dir)).val = ch; if (dir < sel.w.length - 1) dir++; A.sonido("toque");
      if (ok(sel)) { A.sonido("estrella"); const sig = pal.find((p) => !ok(p)); if (sig) { sel = sig; dir = 0; } } }
    if (pal.every(ok)) { ganado = true; A.guardar("nivel", nivel + 1); setTimeout(() => { A.sonido("gana"); A.ventana({ titulo: A.t("ganaste"), estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }); }, 600); }
    dibujar();
  }
  function toque(e) {
    const r = L.cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, g = geo();
    if (py >= g.tecY - 3) {
      const filas = TECLAS[A.idioma] || TECLAS.es, fr = Math.floor((py - g.tecY) / (g.tecH + 6)), f = filas[Math.max(0, Math.min(2, fr))];
      const u = (g.Wc - 12) / 10, tot = [...f].reduce((a, ch) => a + (ch === "⌫" ? 1.5 : 1), 0); let x = (g.Wc - u * tot) / 2;
      for (const ch of f) { const w = u * (ch === "⌫" ? 1.5 : 1); if (px >= x && px < x + w) return escribir(ch); x += w; }
      return;
    }
    const col = Math.floor((px - g.x0) / g.s), fila = Math.floor((py - g.y0) / g.s), c = celdas.get(fila + "," + col);
    if (!c) return;
    // si toca la misma casilla que tiene dos palabras, cambia de palabra
    let i = c.pals[0]; if (c.pals.length > 1 && c.pals.includes(pal.indexOf(sel))) { const cur = (sel.r + (sel.d === "V" ? dir : 0)) + "," + (sel.c + (sel.d === "H" ? dir : 0)); i = cur === fila + "," + col ? c.pals.find((q) => q !== pal.indexOf(sel)) : pal.indexOf(sel); }
    sel = pal[i]; dir = sel.d === "H" ? col - sel.c : fila - sel.r; A.sonido("toque"); dibujar();
  }
  function tecla(e) { if (!L) return; if (e.key === "Backspace") escribir("⌫"); else if (/^[a-zñ]$/i.test(e.key)) escribir(e.key.toUpperCase()); }

  App.registrar({
    id: "crucigrama",
    nombre: { es: "Crucigrama de dibujos", en: "Picture Crossword", pt: "Cruzadinha de figuras" },
    iniciar(api) { A = api; L = A.lienzo(() => dibujar()); L.cv.addEventListener("pointerdown", toque); window.addEventListener("keydown", tecla); armar(A.leer("nivel", 1)); },
    reiniciar() { armar(nivel); },
    salir() { L = null; window.removeEventListener("keydown", tecla); },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
