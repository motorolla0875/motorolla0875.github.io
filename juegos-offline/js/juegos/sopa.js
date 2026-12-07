// ── SOPA DE LETRAS ──
// Encontrá las palabras escondidas. Arrastrá el dedo desde la primera letra hasta la última.
// Pueden estar en horizontal, vertical o diagonal (y en niveles altos, al revés).

(() => {
  const TEMAS = {
    es: [
      ["ANIMALES", "PERRO GATO LEON TIGRE CABALLO VACA OVEJA CONEJO RATON JIRAFA MONO ZORRO LOBO OSO PATO"],
      ["FRUTAS", "MANZANA PERA BANANA UVA NARANJA LIMON KIWI MANGO SANDIA MELON FRUTILLA CEREZA DURAZNO PIÑA"],
      ["COLORES", "ROJO AZUL VERDE AMARILLO NEGRO BLANCO ROSA VIOLETA NARANJA GRIS MARRON CELESTE DORADO"],
      ["PAISES", "ARGENTINA BRASIL CHILE PERU MEXICO ESPAÑA ITALIA FRANCIA JAPON CHINA CANADA URUGUAY BOLIVIA CUBA"],
      ["DEPORTES", "FUTBOL TENIS BASQUET VOLEY RUGBY GOLF BOXEO NATACION HOCKEY CICLISMO KARATE JUDO ESQUI SURF"],
      ["COMIDAS", "PIZZA PASTA ARROZ CARNE POLLO SOPA PAN QUESO HUEVO TORTA FIDEOS EMPANADA ASADO GUISO"],
      ["CASA", "MESA SILLA CAMA PUERTA VENTANA COCINA BAÑO SOFA LAMPARA ESPEJO TECHO PISO PARED ROPERO"],
      ["NATURALEZA", "ARBOL FLOR RIO MAR MONTAÑA BOSQUE LAGO NUBE SOL LUNA ESTRELLA PLAYA ISLA VOLCAN"],
      ["OFICIOS", "MEDICO MAESTRO BOMBERO POLICIA PANADERO CHOFER PINTOR CARPINTERO COCINERO PILOTO ABOGADO"],
      ["CUERPO", "CABEZA BRAZO PIERNA MANO PIE OJO NARIZ BOCA OREJA DEDO RODILLA ESPALDA CODO HOMBRO"],
    ],
    en: [
      ["ANIMALS", "DOG CAT LION TIGER HORSE COW SHEEP RABBIT MOUSE GIRAFFE MONKEY FOX WOLF BEAR DUCK"],
      ["FRUITS", "APPLE PEAR BANANA GRAPE ORANGE LEMON KIWI MANGO MELON CHERRY PEACH PLUM STRAWBERRY LIME"],
      ["COLORS", "RED BLUE GREEN YELLOW BLACK WHITE PINK PURPLE ORANGE GRAY BROWN GOLD SILVER"],
      ["COUNTRIES", "ARGENTINA BRAZIL CHILE PERU MEXICO SPAIN ITALY FRANCE JAPAN CHINA CANADA EGYPT INDIA CUBA"],
      ["SPORTS", "SOCCER TENNIS BASKETBALL RUGBY GOLF BOXING SWIMMING HOCKEY CYCLING KARATE JUDO SKIING SURF"],
      ["FOOD", "PIZZA PASTA RICE MEAT CHICKEN SOUP BREAD CHEESE EGG CAKE BURGER SALAD SUSHI TACO"],
      ["HOME", "TABLE CHAIR BED DOOR WINDOW KITCHEN BATH SOFA LAMP MIRROR ROOF FLOOR WALL CLOSET"],
      ["NATURE", "TREE FLOWER RIVER SEA MOUNTAIN FOREST LAKE CLOUD SUN MOON STAR BEACH ISLAND VOLCANO"],
      ["JOBS", "DOCTOR TEACHER FIREMAN POLICE BAKER DRIVER PAINTER CARPENTER COOK PILOT LAWYER NURSE"],
      ["BODY", "HEAD ARM LEG HAND FOOT EYE NOSE MOUTH EAR FINGER KNEE BACK ELBOW SHOULDER"],
    ],
    pt: [
      ["ANIMAIS", "CACHORRO GATO LEAO TIGRE CAVALO VACA OVELHA COELHO RATO GIRAFA MACACO RAPOSA LOBO URSO PATO"],
      ["FRUTAS", "MACA PERA BANANA UVA LARANJA LIMAO KIWI MANGA MELANCIA MELAO MORANGO CEREJA PESSEGO ABACAXI"],
      ["CORES", "VERMELHO AZUL VERDE AMARELO PRETO BRANCO ROSA ROXO LARANJA CINZA MARROM DOURADO PRATA"],
      ["PAISES", "ARGENTINA BRASIL CHILE PERU MEXICO ESPANHA ITALIA FRANCA JAPAO CHINA CANADA URUGUAI CUBA"],
      ["ESPORTES", "FUTEBOL TENIS BASQUETE VOLEI RUGBY GOLFE BOXE NATACAO HOQUEI CICLISMO CARATE JUDO SURFE"],
      ["COMIDAS", "PIZZA MASSA ARROZ CARNE FRANGO SOPA PAO QUEIJO OVO BOLO FEIJAO SALADA LASANHA PASTEL"],
      ["CASA", "MESA CADEIRA CAMA PORTA JANELA COZINHA SOFA LAMPADA ESPELHO TELHADO CHAO PAREDE ARMARIO"],
      ["NATUREZA", "ARVORE FLOR RIO MAR MONTANHA FLORESTA LAGO NUVEM SOL LUA ESTRELA PRAIA ILHA VULCAO"],
      ["PROFISSOES", "MEDICO PROFESSOR BOMBEIRO POLICIAL PADEIRO MOTORISTA PINTOR CARPINTEIRO COZINHEIRO PILOTO"],
      ["CORPO", "CABECA BRACO PERNA MAO PE OLHO NARIZ BOCA ORELHA DEDO JOELHO COSTAS COTOVELO OMBRO"],
    ],
  };
  const COLS = ["#ff4d5e", "#3d8bff", "#3ccf4e", "#ffc531", "#a45bff", "#ff8a1a", "#29d4d0", "#ff6fc1"];
  let A, L, raf, nivel, grilla, palabras, encontradas, sel, N, M, tema, fin, pistaT;

  function armar(n) {
    nivel = n;
    const lista = TEMAS[A.idioma] || TEMAS.es, t = lista[(n - 1) % lista.length];
    tema = t[0];
    const rnd = Util.semilla(n * 911 + 17);
    N = Math.min(8 + Math.floor(n / 3), 11); M = Math.min(N + 3, 13);
    const cant = Math.min(5 + Math.floor(n / 2), 10);
    const dirs = [[1, 0], [0, 1]];
    if (n >= 2) dirs.push([1, 1]);
    if (n >= 4) dirs.push([-1, 0], [0, -1]);
    if (n >= 6) dirs.push([1, -1], [-1, -1], [-1, 1]);
    const cand = Util.mezclar(t[1].split(" ").filter((w) => w.length <= N), rnd);
    for (let intento = 0; intento < 40; intento++) {
      grilla = Array.from({ length: M }, () => new Array(N).fill(""));
      palabras = [];
      for (const w of cand) {
        if (palabras.length >= cant) break;
        for (let k = 0; k < 80; k++) {
          const [dx, dy] = dirs[Math.floor(rnd() * dirs.length)];
          const x = Math.floor(rnd() * N), y = Math.floor(rnd() * M), ex = x + dx * (w.length - 1), ey = y + dy * (w.length - 1);
          if (ex < 0 || ey < 0 || ex >= N || ey >= M) continue;
          let ok = true;
          for (let i = 0; i < w.length; i++) { const c = grilla[y + dy * i][x + dx * i]; if (c && c !== w[i]) { ok = false; break; } }
          if (!ok) continue;
          for (let i = 0; i < w.length; i++) grilla[y + dy * i][x + dx * i] = w[i];
          palabras.push({ w, x, y, dx, dy, col: COLS[palabras.length % COLS.length] });
          break;
        }
      }
      if (palabras.length >= Math.min(cant, cand.length) - 1) break;
    }
    const letras = A.idioma === "es" ? "ABCDEFGHIJLMNOPRSTUVZ" : "ABCDEFGHIJLMNOPRSTUVWY";
    for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) if (!grilla[y][x]) grilla[y][x] = letras[Math.floor(rnd() * letras.length)];
    encontradas = new Set(); sel = null; fin = false; pistaT = null;
    A.sub(A.t("nivel") + " " + nivel + "  ·  " + tema);
    A.acciones([{ texto: ({ es: "PISTA", en: "HINT", pt: "DICA" })[A.idioma], clase: "verde", accion: pista }]);
  }

  function pista() {
    const p = palabras.find((p) => !encontradas.has(p.w));
    if (p) { pistaT = { p, t: performance.now() }; A.sonido("ok"); }
  }

  function medidas() {
    const listaH = 26 * Math.ceil(palabras.length / 3) + 16;
    const c = Math.floor(Math.min((L.w - 20) / N, (L.h - listaH - 20) / M));
    return { c, x0: Math.floor((L.w - c * N) / 2), y0: 10, listaY: 10 + c * M + 14 };
  }

  function dibujar() {
    if (!L) return;
    const { ctx } = L, { c, x0, y0, listaY } = medidas(), ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.fillStyle = "#fffdf6"; Util.redondeado(ctx, x0 - 6, y0 - 6, c * N + 12, c * M + 12, 14); ctx.fill();
    const raya = (x1, y1, x2, y2, col, alfa) => {
      ctx.strokeStyle = col; ctx.globalAlpha = alfa; ctx.lineWidth = c * 0.78; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(x0 + x1 * c + c / 2, y0 + y1 * c + c / 2); ctx.lineTo(x0 + x2 * c + c / 2, y0 + y2 * c + c / 2); ctx.stroke(); ctx.globalAlpha = 1;
    };
    for (const p of palabras) if (encontradas.has(p.w)) raya(p.x, p.y, p.x + p.dx * (p.w.length - 1), p.y + p.dy * (p.w.length - 1), p.col, 0.45);
    if (pistaT && ahora - pistaT.t < 1500 && Math.floor(ahora / 200) % 2) { const p = pistaT.p; raya(p.x, p.y, p.x, p.y, "#ffd43b", 0.8); }
    if (sel && sel.fin) raya(sel.x, sel.y, sel.fin[0], sel.fin[1], "#a45bff", 0.35);
    ctx.fillStyle = "#2a1a5a"; ctx.font = `700 ${Math.round(c * 0.58)}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    for (let y = 0; y < M; y++) for (let x = 0; x < N; x++) ctx.fillText(grilla[y][x], x0 + x * c + c / 2, y0 + y * c + c / 2 + 1);
    // lista de palabras
    const cw = (L.w - 20) / 3;
    palabras.forEach((p, i) => {
      const x = 10 + (i % 3) * cw + cw / 2, y = listaY + Math.floor(i / 3) * 26 + 10, ok = encontradas.has(p.w);
      ctx.font = "700 15px Fredoka, sans-serif"; ctx.fillStyle = ok ? "rgba(255,255,255,.4)" : "#fff";
      ctx.fillText(p.w, x, y);
      if (ok) { const w = ctx.measureText(p.w).width; ctx.strokeStyle = p.col; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - w / 2 - 3, y); ctx.lineTo(x + w / 2 + 3, y); ctx.stroke(); }
    });
    raf = requestAnimationFrame(dibujar);
  }

  function celda(e) { const r = L.cv.getBoundingClientRect(), { c, x0, y0 } = medidas(); return [Math.floor((e.clientX - r.left - x0) / c), Math.floor((e.clientY - r.top - y0) / c)]; }
  function abajo(e) {
    if (fin) return;
    const [x, y] = celda(e);
    if (x < 0 || y < 0 || x >= N || y >= M) return;
    sel = { x, y, fin: [x, y] }; L.cv.setPointerCapture(e.pointerId);
  }
  function mueve(e) {
    if (!sel) return;
    let [x, y] = celda(e);
    let dx = x - sel.x, dy = y - sel.y;
    // ajustar a una de las 8 direcciones
    const ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * (Math.PI / 4), len = Math.round(Math.max(Math.abs(dx), Math.abs(dy)));
    let ex = sel.x + Math.round(Math.cos(ang)) * len, ey = sel.y + Math.round(Math.sin(ang)) * len;
    ex = Math.max(0, Math.min(N - 1, ex)); ey = Math.max(0, Math.min(M - 1, ey));
    sel.fin = [ex, ey];
  }
  function arriba() {
    if (!sel) return;
    const [ex, ey] = sel.fin;
    const p = palabras.find((p) => !encontradas.has(p.w) && ((p.x === sel.x && p.y === sel.y && p.x + p.dx * (p.w.length - 1) === ex && p.y + p.dy * (p.w.length - 1) === ey) || (p.x === ex && p.y === ey && p.x + p.dx * (p.w.length - 1) === sel.x && p.y + p.dy * (p.w.length - 1) === sel.y)));
    sel = null;
    if (p) {
      encontradas.add(p.w); A.sonido("estrella");
      if (encontradas.size === palabras.length) { fin = true; A.sonido("gana"); A.guardar("nivel", nivel + 1); setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: tema, estrellas: 3, botones: [{ texto: A.t("siguiente"), accion: () => armar(nivel + 1) }] }), 500); }
    } else if (ex !== undefined) A.sonido("toque");
  }

  App.registrar({
    id: "sopa",
    nombre: { es: "Sopa de letras", en: "Word Search", pt: "Caça-palavras" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      armar(A.leer("nivel", 1));
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { armar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
