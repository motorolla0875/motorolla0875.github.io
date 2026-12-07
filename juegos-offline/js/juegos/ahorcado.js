// ── AHORCADO ──
// Adiviná la palabra letra por letra antes de que se complete el dibujo (6 errores).
// Arriba dice la categoría. Las palabras están en español, inglés y portugués.

(() => {
  const PAL = {
    es: {
      "Animales": "PERRO GATO CABALLO ELEFANTE JIRAFA TIGRE LEON CONEJO TORTUGA DELFIN BALLENA PINGUINO CANGURO MONO OSO LOBO ZORRO AGUILA LECHUZA MARIPOSA ABEJA HORMIGA COCODRILO SERPIENTE CAMELLO HIPOPOTAMO RINOCERONTE CEBRA GALLINA OVEJA",
      "Frutas": "MANZANA BANANA NARANJA FRUTILLA SANDIA MELON DURAZNO CEREZA UVA PERA KIWI MANGO ANANA LIMON MANDARINA CIRUELA FRAMBUESA ARANDANO COCO PALTA HIGO DAMASCO POMELO MEMBRILLO",
      "Países": "ARGENTINA BRASIL URUGUAY CHILE PERU MEXICO ESPAÑA ITALIA FRANCIA ALEMANIA JAPON CHINA CANADA COLOMBIA VENEZUELA PARAGUAY BOLIVIA ECUADOR PORTUGAL INGLATERRA RUSIA EGIPTO AUSTRALIA GRECIA SUIZA",
      "En la casa": "MESA SILLA CAMA HELADERA TELEVISOR ESPEJO VENTANA PUERTA ALMOHADA LAMPARA SILLON ESCALERA COCINA HORNO CUCHARA TENEDOR CUCHILLO PLATO VASO TAZA RELOJ ALFOMBRA CORTINA LAVARROPAS ESTANTE",
      "Deportes": "FUTBOL TENIS BASQUET VOLEY NATACION BOXEO RUGBY HOCKEY CICLISMO ATLETISMO GOLF AJEDREZ KARATE JUDO ESQUI SURF PATINAJE BEISBOL REMO ESGRIMA",
      "Comidas": "PIZZA EMPANADA HAMBURGUESA MILANESA ASADO FIDEOS ENSALADA SOPA TORTA HELADO ALFAJOR CHOCOLATE GALLETITA QUESO JAMON TOSTADA MEDIALUNA PANQUEQUE TARTA GUISO LOCRO CHORIPAN",
    },
    en: {
      "Animals": "DOG CAT HORSE ELEPHANT GIRAFFE TIGER LION RABBIT TURTLE DOLPHIN WHALE PENGUIN KANGAROO MONKEY BEAR WOLF FOX EAGLE OWL BUTTERFLY BEE ANT CROCODILE SNAKE CAMEL HIPPO ZEBRA CHICKEN SHEEP SQUIRREL",
      "Fruits": "APPLE BANANA ORANGE STRAWBERRY WATERMELON MELON PEACH CHERRY GRAPE PEAR KIWI MANGO PINEAPPLE LEMON TANGERINE PLUM RASPBERRY BLUEBERRY COCONUT AVOCADO FIG APRICOT GRAPEFRUIT",
      "Countries": "ARGENTINA BRAZIL URUGUAY CHILE PERU MEXICO SPAIN ITALY FRANCE GERMANY JAPAN CHINA CANADA COLOMBIA VENEZUELA PORTUGAL ENGLAND RUSSIA EGYPT AUSTRALIA GREECE SWITZERLAND INDIA IRELAND",
      "At home": "TABLE CHAIR BED FRIDGE TELEVISION MIRROR WINDOW DOOR PILLOW LAMP SOFA STAIRS KITCHEN OVEN SPOON FORK KNIFE PLATE GLASS CUP CLOCK CARPET CURTAIN SHELF BLANKET",
      "Sports": "SOCCER TENNIS BASKETBALL VOLLEYBALL SWIMMING BOXING RUGBY HOCKEY CYCLING GOLF CHESS KARATE JUDO SKIING SURFING SKATING BASEBALL ROWING FENCING BOWLING",
      "Food": "PIZZA BURGER PASTA SALAD SOUP CAKE ICECREAM CHOCOLATE COOKIE CHEESE SANDWICH PANCAKE WAFFLE BREAD BUTTER SAUSAGE POPCORN DONUT TACO NOODLES",
    },
    pt: {
      "Animais": "CACHORRO GATO CAVALO ELEFANTE GIRAFA TIGRE LEAO COELHO TARTARUGA GOLFINHO BALEIA PINGUIM CANGURU MACACO URSO LOBO RAPOSA AGUIA CORUJA BORBOLETA ABELHA FORMIGA JACARE COBRA CAMELO ZEBRA GALINHA OVELHA",
      "Frutas": "MAÇA BANANA LARANJA MORANGO MELANCIA MELAO PESSEGO CEREJA UVA PERA KIWI MANGA ABACAXI LIMAO TANGERINA AMEIXA FRAMBOESA COCO ABACATE FIGO GOIABA MARACUJA CAJU",
      "Países": "ARGENTINA BRASIL URUGUAI CHILE PERU MEXICO ESPANHA ITALIA FRANÇA ALEMANHA JAPAO CHINA CANADA COLOMBIA VENEZUELA PORTUGAL INGLATERRA RUSSIA EGITO AUSTRALIA GRECIA SUIÇA",
      "Em casa": "MESA CADEIRA CAMA GELADEIRA TELEVISAO ESPELHO JANELA PORTA TRAVESSEIRO LAMPADA SOFA ESCADA COZINHA FORNO COLHER GARFO FACA PRATO COPO XICARA RELOGIO TAPETE CORTINA ESTANTE",
      "Esportes": "FUTEBOL TENIS BASQUETE VOLEI NATAÇAO BOXE RUGBY HOQUEI CICLISMO ATLETISMO GOLFE XADREZ CARATE JUDO SURFE PATINAÇAO BEISEBOL REMO ESGRIMA",
      "Comidas": "PIZZA HAMBURGUER MACARRAO SALADA SOPA BOLO SORVETE CHOCOLATE BISCOITO QUEIJO PRESUNTO TORRADA PANQUECA PAO FEIJOADA COXINHA PASTEL BRIGADEIRO PIPOCA LASANHA",
    },
  };
  const TECLAS = {
    es: ["QWERTYUIOP", "ASDFGHJKLÑ", "ZXCVBNM"],
    en: ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"],
    pt: ["QWERTYUIOP", "ASDFGHJKLÇ", "ZXCVBNM"],
  };
  const base = (l) => l.normalize("NFD").replace(/[̀-ͯ]/g, "") === l ? l : l.normalize("NFD").replace(/[̀-ͯ]/g, "");
  let A, cv, ctx, caja, palabra, categoria, usadas, errores, fin, racha, botones, raf, tam;

  function elegir() {
    const lista = PAL[A.idioma] || PAL.es;
    const cats = Object.keys(lista);
    categoria = cats[Math.floor(Math.random() * cats.length)];
    const ws = lista[categoria].split(" ");
    const vistas = A.leer("vistas", []);
    let w, intentos = 0;
    do { w = ws[Math.floor(Math.random() * ws.length)]; } while (vistas.includes(w) && intentos++ < 20);
    A.guardar("vistas", vistas.concat(w).slice(-40));
    palabra = w;
  }

  // ¿esta letra de la palabra coincide con la tecla? (las letras con tilde van con la misma tecla)
  const coincide = (letra, tecla) => letra === tecla || (tecla !== "Ñ" && tecla !== "Ç" && letra !== "Ñ" && letra !== "Ç" && base(letra) === tecla);

  function dibujar() {
    if (!ctx) return;
    const w = cv.clientWidth, h = cv.clientHeight;
    ctx.clearRect(0, 0, w, h);
    const s = Math.min(w, h) / 100;
    const ox = w / 2 - 50 * s, oy = 4 * s;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // horca (roja, como en el ícono)
    ctx.strokeStyle = "#ff5a3c";
    ctx.lineWidth = 6 * s;
    ctx.beginPath();
    ctx.moveTo(ox + 15 * s, oy + 92 * s); ctx.lineTo(ox + 60 * s, oy + 92 * s);
    ctx.moveTo(ox + 28 * s, oy + 92 * s); ctx.lineTo(ox + 28 * s, oy + 6 * s); ctx.lineTo(ox + 70 * s, oy + 6 * s); ctx.lineTo(ox + 70 * s, oy + 16 * s);
    ctx.moveTo(ox + 28 * s, oy + 24 * s); ctx.lineTo(ox + 44 * s, oy + 6 * s);
    ctx.stroke();
    // el muñequito
    ctx.strokeStyle = "#ffffff";
    ctx.fillStyle = "#ffe3b0";
    ctx.lineWidth = 3.5 * s;
    const cx = ox + 70 * s;
    if (errores > 0) {
      ctx.beginPath(); ctx.arc(cx, oy + 26 * s, 10 * s, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#2b1a2e";
      if (fin && errores >= 6) {
        ctx.lineWidth = 2 * s; ctx.strokeStyle = "#2b1a2e";
        for (const dx of [-4, 4]) { ctx.beginPath(); ctx.moveTo(cx + (dx - 2) * s, oy + 23 * s); ctx.lineTo(cx + (dx + 2) * s, oy + 27 * s); ctx.moveTo(cx + (dx + 2) * s, oy + 23 * s); ctx.lineTo(cx + (dx - 2) * s, oy + 27 * s); ctx.stroke(); }
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5 * s;
      } else {
        ctx.beginPath(); ctx.arc(cx - 4 * s, oy + 25 * s, 1.6 * s, 0, 7); ctx.arc(cx + 4 * s, oy + 25 * s, 1.6 * s, 0, 7); ctx.fill();
        ctx.lineWidth = 1.6 * s; ctx.strokeStyle = "#2b1a2e";
        ctx.beginPath();
        if (errores >= 4) ctx.arc(cx, oy + 33 * s, 4 * s, Math.PI + 0.4, -0.4); else ctx.arc(cx, oy + 28 * s, 4 * s, 0.4, Math.PI - 0.4);
        ctx.stroke();
        ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3.5 * s;
      }
    }
    ctx.beginPath();
    if (errores > 1) { ctx.moveTo(cx, oy + 36 * s); ctx.lineTo(cx, oy + 62 * s); }
    if (errores > 2) { ctx.moveTo(cx, oy + 42 * s); ctx.lineTo(cx - 13 * s, oy + 54 * s); }
    if (errores > 3) { ctx.moveTo(cx, oy + 42 * s); ctx.lineTo(cx + 13 * s, oy + 54 * s); }
    if (errores > 4) { ctx.moveTo(cx, oy + 62 * s); ctx.lineTo(cx - 11 * s, oy + 80 * s); }
    if (errores > 5) { ctx.moveTo(cx, oy + 62 * s); ctx.lineTo(cx + 11 * s, oy + 80 * s); }
    ctx.stroke();
    // corazones que quedan
    ctx.font = `700 ${7 * s}px Fredoka, sans-serif`;
    ctx.textAlign = "left";
    ctx.fillStyle = "#ffd84a";
    ctx.fillText((6 - errores) + " ♥", 4 * s, 10 * s);
  }

  function pintarPalabra() {
    caja.querySelector(".ahor-cat").textContent = categoria;
    const p = caja.querySelector(".ahor-palabra");
    p.innerHTML = "";
    const n = palabra.length;
    const ancho = Math.min(40, (caja.clientWidth - 20) / n - 6);
    for (const l of palabra) {
      const d = document.createElement("div");
      const vista = fin || [...usadas].some((t) => coincide(l, t));
      d.textContent = vista ? l : "";
      d.style.cssText = `width:${ancho}px;height:${ancho * 1.25}px;font-size:${ancho * 0.8}px;border-bottom:4px solid #fff;display:flex;align-items:center;justify-content:center;font-weight:700;
        color:${fin && !([...usadas].some((t) => coincide(l, t))) ? "#ff8a8a" : "#fff"}`;
      p.appendChild(d);
    }
  }

  function apretar(t, b) {
    if (fin || usadas.has(t)) return;
    usadas.add(t);
    const bien = [...palabra].some((l) => coincide(l, t));
    b.style.opacity = "0.35";
    b.style.background = bien ? "linear-gradient(180deg,#6fdc5f,#2fae38)" : "linear-gradient(180deg,#ff8a8a,#e0283c)";
    if (bien) {
      A.sonido("ok");
      if ([...palabra].every((l) => [...usadas].some((q) => coincide(l, q)))) {
        fin = true;
        racha++;
        A.guardar("racha", racha);
        if (racha > A.leer("mejor", 0)) A.guardar("mejor", racha);
        A.sonido("gana");
        setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: (({ es: "Racha", en: "Streak", pt: "Sequência" })[A.idioma]) + ": " + racha, estrellas: errores === 0 ? 3 : errores <= 2 ? 2 : 1,
          botones: [{ texto: A.t("siguiente"), accion: nueva }] }), 500);
      }
    } else {
      errores++;
      A.sonido("error");
      if (errores >= 6) {
        fin = true;
        racha = 0;
        A.guardar("racha", 0);
        A.sonido("pierde");
        setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: palabra, botones: [{ texto: A.t("otra_vez"), accion: nueva }] }), 900);
      }
    }
    sub();
    pintarPalabra();
    dibujar();
  }

  function sub() { A.sub((({ es: "Racha", en: "Streak", pt: "Sequência" })[A.idioma]) + ": " + racha + "  ·  " + A.t("record") + ": " + A.leer("mejor", 0)); }

  function armar() {
    if (tam) window.removeEventListener("resize", tam);
    A.area.innerHTML = "";
    caja = document.createElement("div");
    caja.style.cssText = "position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;padding:6px 8px 10px";
    caja.innerHTML = `<canvas style="position:relative;inset:auto;width:100%;height:auto;flex:1;min-height:120px"></canvas>
      <div class="ahor-cat" style="margin:4px 0 2px;padding:4px 16px;border-radius:14px;background:rgba(255,255,255,.18);font-size:18px;font-weight:700"></div>
      <div class="ahor-palabra" style="display:flex;gap:6px;justify-content:center;margin:10px 0 14px;flex-wrap:nowrap"></div>
      <div class="ahor-teclado" style="display:flex;flex-direction:column;gap:7px;width:100%;max-width:560px"></div>`;
    A.area.appendChild(caja);
    cv = caja.querySelector("canvas");
    ctx = cv.getContext("2d");
    tam = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2.5);
      cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dibujar();
      if (palabra) pintarPalabra();
    };
    const tec = caja.querySelector(".ahor-teclado");
    botones = {};
    for (const fila of TECLAS[A.idioma] || TECLAS.es) {
      const f = document.createElement("div");
      f.style.cssText = "display:flex;gap:5px;justify-content:center";
      for (const t of fila) {
        const b = document.createElement("button");
        b.textContent = t;
        b.style.cssText = "flex:1;max-width:46px;height:50px;border-radius:12px;font-size:22px;background:linear-gradient(180deg,#ffffff,#e4defa);color:#3a0a6e;border:2px solid #fff;box-shadow:0 4px 0 #2a0652";
        b.addEventListener("pointerdown", (e) => { e.preventDefault(); apretar(t, b); });
        botones[t] = b;
        f.appendChild(b);
      }
      tec.appendChild(f);
    }
    window.addEventListener("resize", tam);
  }

  function nueva() {
    usadas = new Set();
    errores = 0;
    fin = false;
    elegir();
    armar();
    sub();
    requestAnimationFrame(() => { tam(); pintarPalabra(); });
  }

  App.registrar({
    id: "ahorcado",
    nombre: { es: "Ahorcado", en: "Hangman", pt: "Forca" },
    iniciar(api) {
      A = api;
      racha = A.leer("racha", 0);
      nueva();
    },
    reiniciar() { racha = 0; A.guardar("racha", 0); nueva(); },
    salir() { window.removeEventListener("resize", tam); ctx = null; },
    insignia: (api) => { const r = api.leer("mejor", 0); return r ? r : ""; },
  });
})();
