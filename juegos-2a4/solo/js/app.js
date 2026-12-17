// ── Juegos sin conexión a internet ──
// La app: pantalla de inicio con la grilla de juegos y lo que comparten todos los juegos
// (barra de arriba, ventana de ganar/perder, sonidos, guardar el progreso e idiomas).
// Cada juego se registra con App.registrar({...}) desde su propio archivo en js/juegos/.

const App = (() => {
  // idioma de la pantalla: el del teléfono (o el elegido en Configuración), cualquiera de los de js/i18n.js
  // idioma de contenido (palabras de los juegos de palabras, etc.): español, inglés o portugués; si no, inglés
  const I18N = window.I18N || {};
  const codigo = (l) => {
    l = String(l || "").toLowerCase().replace("_", "-");
    if (/^zh-(tw|hk|mo|hant)/.test(l)) return "zh-Hant";
    if (l.startsWith("zh")) return "zh-Hans";
    const b = l.split("-")[0];
    return { iw: "he", tl: "fil", nb: "no", nn: "no", in: "id" }[b] || b;
  };
  const existe = (c) => ["es", "en", "pt"].includes(c) || !!I18N[c];
  const ui = (() => {
    try { const g = (localStorage.getItem("j24_lang") || localStorage.getItem("idioma")); if (g && existe(g)) return g; } catch (e) {}
    for (const l of navigator.languages || [navigator.language]) { const c = codigo(l); if (existe(c)) return c; }
    return "en";
  })();
  const idioma = ["es", "en", "pt"].includes(ui) ? ui : "en";

  const TEXTOS = {
    titulo1: { es: "Juegos", en: "Games", pt: "Jogos" },
    titulo2: { es: "sin conexión a internet", en: "offline, no internet", pt: "sem conexão à internet" },
    nivel: { es: "Nivel", en: "Level", pt: "Nível" },
    record: { es: "Récord", en: "Best", pt: "Recorde" },
    puntos: { es: "Puntos", en: "Score", pt: "Pontos" },
    ganaste: { es: "¡Muy bien!", en: "Well done!", pt: "Muito bem!" },
    perdiste: { es: "¡Uy!", en: "Oops!", pt: "Ops!" },
    siguiente: { es: "SIGUIENTE", en: "NEXT", pt: "PRÓXIMO" },
    otra_vez: { es: "OTRA VEZ", en: "PLAY AGAIN", pt: "DE NOVO" },
    inicio: { es: "INICIO", en: "HOME", pt: "INÍCIO" },
    deshacer: { es: "DESHACER", en: "UNDO", pt: "DESFAZER" },
    nuevo_record: { es: "¡Nuevo récord!", en: "New record!", pt: "Novo recorde!" },
    sin_lugar: { es: "No hay más lugar", en: "No more room", pt: "Não há mais espaço" },
    jugar: { es: "JUGAR", en: "PLAY", pt: "JOGAR" },
    buscar: { es: "Buscar juego…", en: "Search game…", pt: "Buscar jogo…" },
    favoritos: { es: "★ Favoritos", en: "★ Favorites", pt: "★ Favoritos" },
    todos: { es: "Todos los juegos", en: "All games", pt: "Todos os jogos" },
    nada: { es: "No encontré ese juego", en: "No game found", pt: "Nenhum jogo encontrado" },
    agregado: { es: "♥ Agregado a favoritos", en: "♥ Added to favorites", pt: "♥ Adicionado aos favoritos" },
    quitado: { es: "Quitado de favoritos", en: "Removed from favorites", pt: "Removido dos favoritos" },
    cargando: { es: "Cargando más de 10001 niveles…", en: "Loading over 10001 levels…", pt: "Carregando mais de 10001 níveis…" },
    sin_anuncios: { es: "Quitar anuncios", en: "Remove ads", pt: "Remover anúncios" },
    sin_anuncios_txt: { es: "Juega sin publicidad, para siempre. Un solo pago.", en: "Play with no ads, forever. One-time payment.", pt: "Jogue sem anúncios, para sempre. Pagamento único." },
    comprar: { es: "COMPRAR", en: "BUY", pt: "COMPRAR" },
    restaurar: { es: "Restaurar compra", en: "Restore purchase", pt: "Restaurar compra" },
    ya_sin_anuncios: { es: "✓ Ya no tienes anuncios. ¡Gracias!", en: "✓ Ads removed. Thank you!", pt: "✓ Anúncios removidos. Obrigado!" },
    saltar: { es: "▶ VER VIDEO Y PASAR NIVEL", en: "▶ WATCH VIDEO & SKIP LEVEL", pt: "▶ VER VÍDEO E PULAR NÍVEL" },
    privacidad: { es: "Política de privacidad", en: "Privacy policy", pt: "Política de privacidade" },
    terminos: { es: "Términos del servicio", en: "Terms of service", pt: "Termos de serviço" },
    logros: { es: "🏆 Logros", en: "🏆 Achievements", pt: "🏆 Conquistas" },
    calificar: { es: "⭐ Calificar la app", en: "⭐ Rate the app", pt: "⭐ Avaliar o app" },
  };
  const tx = (obj) => {
    if (typeof obj === "string") return obj;
    if (obj[ui]) return obj[ui];
    const tr = I18N[ui] && obj.en && I18N[ui][obj.en];
    return tr || obj.en || obj.es;
  };
  const t = (k) => (TEXTOS[k] ? tx(TEXTOS[k]) : k);

  // ── guardar ──
  const leer = (k, def) => {
    try { const v = localStorage.getItem("jsc_" + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; }
  };
  const guardar = (k, v) => { try { localStorage.setItem("jsc_" + k, JSON.stringify(v)); } catch (e) {} };

  // ── sonidos y música (los mismos de Snake Out) ──
  let sonidoOn = leer("sonido", true);
  let musicaOn = leer("musica", true);
  // sonidos con Web Audio (suenan al instante y se pueden superponer, también en iPhone)
  const VARIANTES = { madera: 3, maderaf: 2, bola: 3, blando: 2, plato: 2, golpe: 2, patada: 2, metal: 2, paso: 2, carta: 3, dados: 2, ficha: 1, fichas: 2, cuchillo: 1, corte: 2, aire: 2, hacha: 1, salto: 2, explosion: 1 };
  const ARCH = ["tap", "bump", "pop", "ding", "win", "lose", "coin", "combo", "star", "chest"];
  const AC = window.AudioContext || window.webkitAudioContext;
  let actx = null;
  const buffers = {}, cargando = {}, SFX = {};
  function audio() {
    if (!actx && AC) { try { actx = new AC(); } catch (e) { actx = null; } }
    if (actx && actx.state === "suspended") actx.resume().catch(() => {});
    return actx;
  }
  function cargar(n) {
    if (buffers[n] || cargando[n]) return;
    const c = audio();
    if (!c) return;
    cargando[n] = fetch("snd/" + n + ".mp3").then((r) => r.arrayBuffer())
      .then((b) => new Promise((ok, no) => c.decodeAudioData(b, ok, no)))
      .then((buf) => { buffers[n] = buf; }).catch(() => { cargando[n] = null; });
  }
  function todosLosArchivos() { const l = ARCH.slice(); for (const [k, n] of Object.entries(VARIANTES)) for (let i = 1; i <= n; i++) l.push(k + i); return l; }
  // el primer toque destraba el audio y carga todo
  window.addEventListener("pointerdown", () => { audio(); todosLosArchivos().forEach(cargar); }, { once: true });
  const ultimoSfx = {};
  function sfx(n, vol = 0.8, pausa = 40) {
    if (!sonidoOn) return;
    const t = performance.now();
    if (t - (ultimoSfx[n] || 0) < pausa) return;
    ultimoSfx[n] = t;
    const arch = VARIANTES[n] ? n + (1 + Math.floor(Math.random() * VARIANTES[n])) : n;
    const c = audio();
    if (c && buffers[arch]) {
      try {
        const s = c.createBufferSource(), g = c.createGain();
        s.buffer = buffers[arch]; g.gain.value = vol;
        if (VARIANTES[n]) s.playbackRate.value = 0.94 + Math.random() * 0.12;
        s.connect(g); g.connect(c.destination); s.start();
      } catch (e) {}
      return;
    }
    cargar(arch);
    try { if (!SFX[arch]) { SFX[arch] = new Audio("snd/" + arch + ".mp3"); } const a = SFX[arch].cloneNode(); a.volume = vol; a.play().catch(() => {}); } catch (e) {}
  }
  const musica = new Audio("snd/music1.mp3");
  musica.loop = true;
  musica.volume = 0.3;
  musica.preload = "auto";
  function tocarMusica() {
    if (musicaOn && !document.hidden) musica.play().catch(() => {});
    else musica.pause();
  }
  // la música arranca con el primer toque (los navegadores no dejan antes)
  window.addEventListener("pointerdown", tocarMusica, { once: true });
  document.addEventListener("visibilitychange", tocarMusica);
  const SONIDOS = {
    toque: () => sfx("tap", 0.6),
    pop: () => sfx("pop", 0.8),
    caer: () => sfx("tap", 0.5),
    agua: () => sfx("pop", 0.6),
    ok: () => sfx("ding", 0.6),
    error: () => sfx("bump", 0.8),
    limpiar: () => sfx("combo", 0.8),
    gana: () => sfx("win", 0.8),
    pierde: () => sfx("lose", 0.8),
    estrella: () => sfx("star", 0.7, 0),
    moneda: () => sfx("coin", 0.7),
    premio: () => sfx("chest", 0.8),
  };
  // cada juego puede tener sus propios sonidos para cada evento
  const S = (n, v = 0.8, p = 40) => () => sfx(n, v, p);
  const madera = { toque: S("madera", 0.9), caer: S("madera", 0.8, 30), pop: S("maderaf", 1) };
  const POR_JUEGO = {
    ajedrez: madera, damas: madera, desbloquear: { caer: S("madera", 0.9) },
    parchis: { toque: S("dados", 0.9), caer: S("madera", 0.7, 30), pop: S("maderaf", 1) },
    domino: { caer: S("plato", 0.9), toque: S("carta", 0.8) },
    solitario: { toque: S("carta", 0.9, 30) },
    pool: { caer: S("bola", 0.9, 25), toque: S("madera", 0.8), pop: S("blando", 1) },
    cuchillos: { toque: S("cuchillo", 1), caer: S("maderaf", 1), error: S("metal", 1) },
    cortar: { pop: S("corte", 0.9, 30) },
    aventura: { toque: S("salto", 0.6), caer: S("aire", 0.9), pop: S("patada", 0.9) },
    calle: { toque: S("paso", 0.9), error: S("patada", 1) },
    cabezones: { toque: S("salto", 0.5), caer: S("blando", 0.8, 60), pop: S("patada", 1) },
    hockey: { toque: S("plato", 0.9, 30), caer: S("golpe", 0.8, 30) },
    ladrillos: { toque: S("golpe", 0.9), caer: S("golpe", 0.6, 30), pop: S("plato", 0.9, 30) },
    golf: { toque: S("golpe", 1), caer: S("madera", 0.8) },
    helix: { caer: S("blando", 0.9) },
    dino: { toque: S("salto", 0.6) },
    cubo: { toque: S("salto", 0.5) },
    colorswitch: { toque: S("salto", 0.5, 80) },
    pajaro: { toque: S("aire", 0.9, 60) },
    mahjong: { toque: S("ficha", 0.9), pop: S("fichas", 0.9) },
    hexa: { toque: S("fichas", 0.9), caer: S("ficha", 0.9) },
    tuercas: { toque: S("metal", 0.7), pop: S("metal", 0.9) },
    buscaminas: { pierde: () => { sfx("explosion", 1); setTimeout(() => sfx("lose", 0.8), 500); } },
    pines: { toque: S("metal", 0.8), pierde: () => { sfx("explosion", 1); setTimeout(() => sfx("lose", 0.8), 400); } },
    perrito: {},
    aro: { toque: S("aire", 0.8), caer: S("golpe", 0.9) },
    soga: { pop: S("corte", 0.8) },
    caminos: {},
    bombas: { explosion: S("explosion", 0.6, 80) },
    helado: { toque: S("metal", 0.5) },
    toro: { toque: S("aire", 0.7), error: S("patada", 1) },
    gladiador: { pop: S("patada", 1), toque: S("metal", 0.9) },
    pizzeria: { caer: S("blando", 0.6) },
    parkour: { toque: S("salto", 0.5) },
  };
  const sonido = (n) => { const m = actual && POR_JUEGO[actual.id]; if (m && m[n]) return m[n](); if (SONIDOS[n]) SONIDOS[n](); };


  // ── juegos registrados ──
  const juegos = [];
  let actual = null;
  let alCambiarTam = null;
  const registrar = (j) => juegos.push(j);

  const $ = (s) => document.querySelector(s);

  let favoritos = leer("favoritos", []);
  const sinAcentos = (x) => x.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  // el nombre de cada juego va siempre en inglés, en cualquier idioma
  const nomEn = (j) => j.nombre.en || tx(j.nombre);
  function tarjeta(j, conNombre) {
    const b = document.createElement("button");
    b.className = "tarjeta";
    const nv = j.insignia ? j.insignia(api(j)) : "";
    const fav = favoritos.includes(j.id);
    b.innerHTML = `<div class="icono"><img src="img/iconos/${j.id}.svg" alt="">${nv ? `<span class="nivel">${nv}</span>` : ""}${fav ? `<span class="fav">♥</span>` : ""}</div>` + `<div class="nombre-busca">${nomEn(j)}</div>`;
    b.setAttribute("aria-label", nomEn(j));
    b.addEventListener("click", () => { sonido("toque"); abrir(j); });
    return b;
  }
  function seccion(g, texto) { const d = document.createElement("div"); d.className = "seccion"; d.textContent = texto; g.appendChild(d); }
  function armarGrilla() {
    const g = $("#grilla");
    g.innerHTML = "";
    const q = sinAcentos(($("#buscar") && $("#buscar").value) || "").trim();
    if (q) {
      const hallados = juegos.filter((j) => Object.values(j.nombre).some((n) => sinAcentos(n).includes(q)) || j.id.includes(q));
      hallados.forEach((j) => g.appendChild(tarjeta(j, true)));
      if (!hallados.length) { const d = document.createElement("div"); d.className = "vacio"; d.textContent = t("nada"); g.appendChild(d); }
      return;
    }
    const favs = favoritos.map((id) => juegos.find((j) => j.id === id)).filter(Boolean);
    if (favs.length) { seccion(g, t("favoritos")); favs.forEach((j) => g.appendChild(tarjeta(j))); seccion(g, t("todos")); }
    juegos.forEach((j) => g.appendChild(tarjeta(j)));
  }
  function pintarFav() { const b = $("#btn-fav"); if (b && actual) b.classList.toggle("activo", favoritos.includes(actual.id)); }
  function alternarFav() {
    if (!actual) return;
    const i = favoritos.indexOf(actual.id);
    if (i >= 0) { favoritos.splice(i, 1); aviso(t("quitado")); }
    else { favoritos.unshift(actual.id); aviso(t("agregado")); sfx("star", 0.7, 0); logro("favorito"); }
    guardar("favoritos", favoritos);
    const b = $("#btn-fav"); b.classList.remove("late"); void b.offsetWidth; b.classList.add("late");
    pintarFav();
  }

  // lo que cada juego puede usar
  function api(j) {
    return {
      t, tx, idioma, sonido, sonidoActivo: () => sonidoOn,
      area: $("#area"),
      leer: (k, d) => leer(j.id + "_" + k, d),
      guardar: (k, v) => guardar(j.id + "_" + k, v),
      sub: (s) => { $("#juego-sub").textContent = s; },
      aviso,
      ventana,
      acciones: (lista) => {
        const a = $("#acciones");
        a.innerHTML = "";
        (lista || []).forEach((x) => {
          let b;
          if (x.img) {
            b = document.createElement("button");
            b.className = "boton-icono";
            b.innerHTML = `<img src="img/${x.img}.png" alt="">`;
          } else {
            b = document.createElement("button");
            b.className = "boton chico " + (x.clase || "azul");
            b.textContent = x.texto;
          }
          b.addEventListener("click", (e) => { e.stopPropagation(); x.accion(); });
          a.appendChild(b);
        });
      },
      // lienzo que ocupa toda el área y se ajusta solo al tamaño de la pantalla
      lienzo: (dibujar) => {
        const area = $("#area");
        const cv = document.createElement("canvas");
        area.appendChild(cv);
        const ctx = cv.getContext("2d");
        const l = { cv, ctx, w: 0, h: 0, dpr: 1 };
        const ajustar = () => {
          const r = area.getBoundingClientRect();
          l.dpr = Math.min(window.devicePixelRatio || 1, 2.5);
          l.w = r.width; l.h = r.height;
          cv.width = Math.round(r.width * l.dpr);
          cv.height = Math.round(r.height * l.dpr);
          ctx.setTransform(l.dpr, 0, 0, l.dpr, 0, 0);
          dibujar && dibujar();
        };
        alCambiarTam = ajustar;
        ajustar();
        // si el área cambia de tamaño (por ejemplo al aparecer los botones de abajo), reajustar
        if (window.ResizeObserver) {
          let ultimo = area.clientWidth + "x" + area.clientHeight;
          const ro = new ResizeObserver(() => {
            if (!cv.isConnected) { ro.disconnect(); return; }
            const k = area.clientWidth + "x" + area.clientHeight;
            if (k !== ultimo) { ultimo = k; ajustar(); }
          });
          ro.observe(area);
        }
        return l;
      },
    };
  }

  // ── modo captura (para grabar videos limpios): ?captura=1 lo prende, ?captura=0 lo apaga ──
  const PLANOS = ["#5b3a9e", "#7a4a2a", "#efe2c4", "#36b39e", "#2f5d9e", "#c4507e", "#2a2d3a", "#4a8a3a", "#d9773a", "#1f7a8c"];
  function enCaptura() { try { const q = new URLSearchParams(location.search).get("captura"); if (q === "1") localStorage.setItem("captura", "1"); if (q === "0") localStorage.removeItem("captura"); return localStorage.getItem("captura") === "1"; } catch (e) { return false; } }
  const FIJOS = { cuatro: "#7a4a2a", nonograma: "#5b3a9e", canos: "#7a4a2a", luces: "#36b39e", girar: "#5b3a9e", jetpack: "#2a2d3a" };
  function colorPlano(id) { if (FIJOS[id]) return FIJOS[id]; let h = 0; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PLANOS[h % PLANOS.length]; }
  function claro(c) { if (!c || c[0] !== "#" || c.length < 7) return false; const n = parseInt(c.slice(1, 7), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) > 170; }
  function ponerFondo(c) { document.body.style.background = c || ""; document.body.classList.toggle("fondo-claro", claro(c)); }
  function leerAjuste(k) { try { return localStorage.getItem(k) || ""; } catch (e) { return ""; } }
  function guardarAjuste(k, v) { try { if (v) localStorage.setItem(k, v); else localStorage.removeItem(k); } catch (e) {} }
  // ── configuración: idioma y colores de fondo ──
  const COLORES_FONDO = ["", "#5b3a9e", "#2f5d9e", "#1f7a8c", "#36b39e", "#4a8a3a", "#7a4a2a", "#d9773a", "#c4507e", "#b8323e", "#efe2c4", "#2a2d3a", "#111318"];

  // ── anuncios, compra "quitar anuncios", logros y calificación ──
  // window.NW existe solo en la app instalada (js/nativo.js). En la web no hay anuncios.
  const NW = () => window.NW || null;
  const premium = () => !!leer("sin_anuncios", false);
  const ESPERA_ANUNCIO = 4 * 60 * 1000;
  let ultimoAnuncio = 0, ultimaPromo = 0;
  function anuncioAlEntrar() {
    const n = NW(); if (!n || premium()) return;
    const ahora = Date.now();
    if (ultimoAnuncio && ahora - ultimoAnuncio < ESPERA_ANUNCIO) return;
    n.inter().then((ok) => { if (ok) ultimoAnuncio = Date.now(); });
  }
  function bannerJuego(on) { const n = NW(); if (n) n.banner(on && !premium()); }
  window.nwPremium = (v) => {
    guardar("sin_anuncios", !!v);
    if (v) { bannerJuego(false); document.body.classList.remove("con-banner"); }
    pintarSinAds();
  };
  window.nwAudio = (on) => { if (on) tocarMusica(); else musica.pause(); };
  function pintarSinAds() {
    const b = $("#btn-sinads"); if (b) b.style.display = NW() && !premium() ? "" : "none";
    const l = $("#btn-logros"); if (l) l.style.display = NW() ? "" : "none";
    const c = document.querySelector(".botones-cab"); if (c) c.classList.toggle("cinco", !!NW());
  }
  function ventanaSinAds() {
    const n = NW(); if (!n) return;
    let v = document.getElementById("sinads"); if (v) v.remove();
    v = document.createElement("div"); v.id = "sinads"; v.className = "ventana";
    v.innerHTML = '<div class="ventana-caja"><div class="sa-icono">🚫</div><h3>' + t("sin_anuncios") + '</h3><p>' + t("sin_anuncios_txt") + '</p>' +
      '<div class="ventana-botones"><button class="boton verde" id="sa-comprar">' + t("comprar") + (n.precio() ? " · " + n.precio() : "") + '</button></div>' +
      '<button class="sa-link" id="sa-restaurar">' + t("restaurar") + '</button><button class="sa-cerrar" id="sa-x">✕</button></div>';
    document.getElementById("app").appendChild(v);
    v.querySelector("#sa-comprar").addEventListener("click", async () => { sonido("toque"); const ok = await n.comprar(); if (ok) { window.nwPremium(true); v.remove(); aviso(t("ya_sin_anuncios")); } });
    v.querySelector("#sa-restaurar").addEventListener("click", async () => { sonido("toque"); const ok = await n.restaurar(); if (ok) { window.nwPremium(true); v.remove(); aviso(t("ya_sin_anuncios")); } });
    v.querySelector("#sa-x").addEventListener("click", () => v.remove());
    v.addEventListener("click", (e) => { if (e.target === v) v.remove(); });
  }
  // estadísticas para los logros
  const LOGROS_JUEGOS = [[1, "primer_juego"], [10, "juegos_10"], [25, "juegos_25"], [50, "juegos_50"], [101, "juegos_101"]];
  const LOGROS_VICT = [[1, "victoria_1"], [10, "victorias_10"], [50, "victorias_50"], [100, "victorias_100"], [500, "victorias_500"]];
  function logro(k) { const n = NW(); if (n) n.logro(k); }
  function logrosLista() {
    const l = []; const jug = leer("st_jugados", []).length, vic = leer("st_victorias", 0);
    for (const [m, k] of LOGROS_JUEGOS) if (jug >= m) l.push(k);
    for (const [m, k] of LOGROS_VICT) if (vic >= m) l.push(k);
    if (leer("favoritos", []).length) l.push("favorito");
    return l;
  }
  window.nwLogros = logrosLista;
  function contarJugado(id) {
    const jug = leer("st_jugados", []); if (jug.includes(id)) return;
    jug.push(id); guardar("st_jugados", jug);
    for (const [m, k] of LOGROS_JUEGOS) if (jug.length === m) logro(k);
  }
  function alTerminar(tipo, j, v) {
    if (tipo === "gana") {
      const n = leer("st_victorias", 0) + 1; guardar("st_victorias", n);
      for (const [m, k] of LOGROS_VICT) if (n === m) logro(k);
      // pedir calificación (el cartel oficial de la tienda; si no califica se vuelve a ofrecer más adelante)
      if ([5, 15, 40, 80, 150, 300].includes(n) && NW()) setTimeout(() => NW().calificar(), 900);
    }
    const nw = NW(); if (!nw || premium() || !j) return;
    // video con recompensa: pasar el nivel (solo en juegos con niveles)
    const nivel = leer(j.id + "_nivel", null);
    if (tipo === "pierde" && typeof nivel === "number") {
      const b = document.createElement("button"); b.className = "boton verde video"; b.textContent = t("saltar");
      b.addEventListener("click", async () => {
        sonido("toque"); b.disabled = true;
        const ok = await nw.recompensa(); b.disabled = false;
        if (!ok) return;
        cerrarVentana(); guardar(j.id + "_nivel", nivel + 1); ultimoAnuncio = Date.now(); abrir(j, true);
      });
      v.querySelector("#ventana-botones").prepend(b);
    }
    // cartel "quitar anuncios" (como mucho cada 3 minutos y nunca justo después de un anuncio)
    const ahora = Date.now();
    if ((tipo === "gana" || tipo === "pierde") && ahora - ultimaPromo > 3 * 60 * 1000 && ahora - ultimoAnuncio > 30 * 1000) {
      ultimaPromo = ahora;
      const p = document.createElement("button"); p.className = "promo-sinads";
      p.innerHTML = "🚫 <b>" + t("sin_anuncios") + "</b>" + (nw.precio() ? " · " + nw.precio() : "") + "<small>" + t("sin_anuncios_txt") + "</small>";
      p.addEventListener("click", () => { sonido("toque"); ventanaSinAds(); });
      v.querySelector(".ventana-caja").appendChild(p);
    }
  }
  function abrirAjustes() {
    let v = document.getElementById("ajustes"); if (v) v.remove();
    v = document.createElement("div"); v.id = "ajustes"; v.className = "ventana";
    const T = { idioma: { es: "Idioma", en: "Language", pt: "Idioma" }, menu: { es: "Fondo del menú", en: "Menu background", pt: "Fundo do menu" }, juego: { es: "Fondo de los juegos", en: "Game background", pt: "Fundo dos jogos" }, listo: { es: "Listo", en: "Done", pt: "Pronto" }, otro: { es: "Otro color", en: "Other color", pt: "Outra cor" } };
    const fila = (clave) => {
      const actual = leerAjuste(clave);
      return '<div class="aj-titulo">' + tx(T[clave === "fondoMenu" ? "menu" : "juego"]) + '</div><div class="aj-colores">' +
        COLORES_FONDO.map((c) => '<button class="aj-color' + (c === actual ? " sel" : "") + (c ? "" : " original") + '" data-k="' + clave + '" data-c="' + c + '" style="' + (c ? "background:" + c : "") + '"></button>').join("") +
        '<label class="aj-color aj-otro" title="' + tx(T.otro) + '">🎨<input type="color" data-k="' + clave + '" value="' + (actual || "#5b3a9e") + '"></label></div>';
    };
    v.innerHTML = '<div class="ventana-caja aj-caja"><h3>⚙️</h3><div class="aj-titulo">' + tx(T.idioma) + '</div><div class="aj-idiomas">' +
      ['<select id="aj-idioma" class="aj-select">'].concat(Object.entries(Object.assign({ es: "Español", en: "English", pt: "Português" }, window.I18N_NOMBRES || {})).filter(([c]) => existe(c)).sort((a, b) => a[1].localeCompare(b[1])).map(([c, n]) => '<option value="' + c + '"' + (c === ui ? " selected" : "") + ">" + n + "</option>"), ["</select>"]).join("") +
      "</div>" + fila("fondoMenu") + fila("fondoJuego") +
      '<div class="aj-links">' + (NW() ? '<button class="aj-link" id="aj-logros">' + t("logros") + '</button><button class="aj-link" id="aj-calif">' + t("calificar") + '</button>' + (premium() ? "" : '<button class="aj-link" id="aj-sinads">🚫 ' + t("sin_anuncios") + '</button>') + '<button class="aj-link" id="aj-rest">' + t("restaurar") + '</button>' : "") +
      '<a class="aj-link" href="https://motorolla0875.github.io/juegos-offline/privacidad.html?l=' + idioma + '" target="_blank" rel="noopener">' + t("privacidad") + '</a>' +
      '<a class="aj-link" href="https://dmith.app/terminos/" target="_blank" rel="noopener">' + t("terminos") + '</a></div>' +
      '<div class="ventana-botones"><button class="boton naranja" id="aj-listo">' + tx(T.listo) + "</button></div></div>";
    document.getElementById("app").appendChild(v);
    const aplicar = (k, c) => { guardarAjuste(k, c); if (k === "fondoMenu" && !actual) ponerFondo(c); sonido("toque"); v.querySelectorAll('.aj-color[data-k="' + k + '"]').forEach((b) => b.classList.toggle("sel", b.dataset.c === c)); };
    v.querySelectorAll("button.aj-color").forEach((b) => b.addEventListener("click", () => aplicar(b.dataset.k, b.dataset.c)));
    v.querySelectorAll("input[type=color]").forEach((inp) => inp.addEventListener("input", () => aplicar(inp.dataset.k, inp.value)));
    { const sel = v.querySelector("#aj-idioma"); if (sel) sel.addEventListener("change", () => { if (sel.value === ui) return; guardarAjuste("idioma", sel.value); location.reload(); }); }
    v.querySelector("#aj-listo").addEventListener("click", () => { sonido("toque"); v.remove(); });
    const on = (id, f) => { const b = v.querySelector(id); if (b) b.addEventListener("click", () => { sonido("toque"); f(); }); };
    on("#aj-logros", () => NW().verLogros());
    on("#aj-calif", () => NW().abrirTienda());
    on("#aj-sinads", () => { v.remove(); ventanaSinAds(); });
    on("#aj-rest", async () => { const ok = await NW().restaurar(); if (ok) { window.nwPremium(true); aviso(t("ya_sin_anuncios")); v.remove(); } });
    v.addEventListener("click", (e) => { if (e.target === v) v.remove(); });
  }
  function abrir(j, sinAnuncio) {
    if (actual && actual.salir) actual.salir();
    actual = j;
    contarJugado(j.id);
    document.body.classList.toggle("con-banner", !!NW() && !premium());
    bannerJuego(true);
    if (!sinAnuncio) anuncioAlEntrar();
    $("#inicio").classList.remove("activa");
    $("#juego").classList.add("activa");
    $("#juego-titulo").textContent = nomEn(j);
    pintarFav();
    $("#juego-sub").textContent = "";
    $("#area").innerHTML = "";
    $("#acciones").innerHTML = "";
    alCambiarTam = null;
    cerrarVentana();
    document.body.classList.toggle("captura", enCaptura());
    ponerFondo(leerAjuste("fondoJuego") || (enCaptura() ? colorPlano(j.id) : ""));
    requestAnimationFrame(() => j.iniciar(api(j)));
  }

  function volver() {
    try { if (window.parent !== window && new URLSearchParams(location.search).get("desde") === "2a4") { window.parent.postMessage("cerrar-solo", "*"); return; } } catch (e) {}
    bannerJuego(false); document.body.classList.remove("con-banner");
    if (actual && actual.salir) actual.salir();
    actual = null;
    alCambiarTam = null;
    cerrarVentana();
    $("#juego").classList.remove("activa");
    $("#inicio").classList.add("activa");
    document.body.classList.remove("captura"); ponerFondo(leerAjuste("fondoMenu"));
    armarGrilla();
  }

  // ventana de ganar / perder
  function ventana({ titulo, texto = "", estrellas = -1, botones = [] }) {
    const v = $("#ventana");
    $("#ventana-titulo").textContent = titulo;
    $("#ventana-texto").textContent = texto;
    const e = $("#ventana-estrellas");
    e.innerHTML = "";
    if (estrellas >= 0) {
      for (let i = 0; i < 3; i++) {
        const im = document.createElement("img");
        im.src = "img/estrella.png";
        if (i >= estrellas) im.className = "vacia";
        im.style.animationDelay = 0.15 + i * 0.15 + "s";
        if (i < estrellas) setTimeout(() => sonido("estrella"), 300 + i * 180);
        e.appendChild(im);
      }
    }
    const bb = $("#ventana-botones");
    bb.innerHTML = "";
    botones.forEach((x) => {
      const b = document.createElement("button");
      b.className = "boton " + (x.clase || "");
      b.textContent = x.texto;
      b.addEventListener("click", () => { sonido("toque"); cerrarVentana(); x.accion(); if (actual) anuncioAlEntrar(); });
      bb.appendChild(b);
    });
    v.querySelectorAll(".promo-sinads").forEach((x) => x.remove());
    v.classList.remove("oculta");
    const tipo = titulo === t("ganaste") ? "gana" : titulo === t("perdiste") ? "pierde" : "fin";
    try { alTerminar(tipo, actual, v); } catch (e) {}
  }
  const cerrarVentana = () => $("#ventana").classList.add("oculta");

  let avisoT = 0;
  function aviso(s) {
    const a = $("#aviso");
    a.textContent = s;
    a.classList.add("ver");
    clearTimeout(avisoT);
    avisoT = setTimeout(() => a.classList.remove("ver"), 1600);
  }

  function arrancar() {
    enCaptura();
    ponerFondo(leerAjuste("fondoMenu"));
    { const b = document.getElementById("btn-ajustes"); if (b) b.addEventListener("click", () => { sonido("toque"); abrirAjustes(); }); }
    { const b = document.getElementById("btn-sinads"); if (b) b.addEventListener("click", () => { sonido("toque"); ventanaSinAds(); }); }
    { const b = document.getElementById("btn-logros"); if (b) b.addEventListener("click", () => { sonido("toque"); const n = NW(); if (n) n.verLogros(); }); }
    pintarSinAds(); setTimeout(pintarSinAds, 1500);
    { const c = document.getElementById("carga"); if (c) { const tx2 = c.querySelector("[data-t]"); if (tx2) tx2.textContent = t("cargando"); setTimeout(() => { c.classList.add("fuera"); setTimeout(() => c.remove(), 500); }, 1800); } }
    // mantener apretado el título "Juegos" prende o apaga el modo captura (sirve en la app instalada, sin link)
    { let tm = null; const h = document.querySelector(".marca h1");
      if (h) { h.addEventListener("pointerdown", () => { tm = setTimeout(() => { try { const on = localStorage.getItem("captura") === "1"; if (on) localStorage.removeItem("captura"); else localStorage.setItem("captura", "1"); aviso("📷 " + (on ? "OFF" : "ON")); } catch (e) {} }, 1500); });
        for (const ev of ["pointerup", "pointercancel", "pointerleave"]) h.addEventListener(ev, () => clearTimeout(tm)); } }
    document.documentElement.lang = ui;
    document.title = t("titulo1") + " " + t("titulo2");
    document.querySelectorAll("[data-t]").forEach((n) => (n.textContent = t(n.dataset.t)));
    const bs = $("#btn-sonido");
    const pintarSonido = () => {
      bs.querySelector("img").src = sonidoOn ? "img/sonido.png" : "img/mute.png";
    };
    pintarSonido();
    bs.addEventListener("click", () => { sonidoOn = !sonidoOn; guardar("sonido", sonidoOn); pintarSonido(); sonido("toque"); });
    const bm = $("#btn-musica");
    const pintarMusica = () => bm.classList.toggle("apagado", !musicaOn);
    pintarMusica();
    bm.addEventListener("click", () => { musicaOn = !musicaOn; guardar("musica", musicaOn); pintarMusica(); tocarMusica(); sonido("toque"); });
    $("#btn-atras").addEventListener("click", () => { sonido("toque"); volver(); });
    $("#btn-fav").addEventListener("click", alternarFav);
    const bq = $("#buscar"), caja = bq.parentElement;
    bq.placeholder = t("buscar");
    bq.addEventListener("input", () => { caja.classList.toggle("con-texto", !!bq.value); armarGrilla(); $("#grilla").scrollTop = 0; });
    bq.addEventListener("keydown", (e) => { if (e.key === "Enter") bq.blur(); });
    $("#buscar-x").addEventListener("click", () => { bq.value = ""; caja.classList.remove("con-texto"); armarGrilla(); });
    $("#btn-reiniciar").addEventListener("click", () => { sonido("toque"); if (actual && actual.reiniciar) { cerrarVentana(); actual.reiniciar(); anuncioAlEntrar(); } });
    window.addEventListener("resize", () => alCambiarTam && alCambiarTam());
    armarGrilla();
    { let tm = null; const z = document.createElement("div"); z.id = "salida-captura"; document.body.appendChild(z);
      z.addEventListener("pointerdown", () => { tm = setTimeout(() => volver(), 700); });
      for (const ev of ["pointerup", "pointercancel", "pointerleave"]) z.addEventListener(ev, () => clearTimeout(tm)); }
    // en la web: ?juego=agua abre directo ese juego (para probar)
    const q = new URLSearchParams(location.search).get("juego");
    if (q) { const j = juegos.find((x) => x.id === q); if (j) abrir(j); }
  }

  return { registrar, arrancar, t, tx, sonido, volver, idioma, ui };
})();

// ── herramientas que usan varios juegos ──
const Util = {
  azar: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
  mezclar(arr, rnd = Math.random) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
    return arr;
  },
  // números al azar que se repiten con la misma semilla (cada nivel sale siempre igual)
  semilla(s) {
    let x = (s * 2654435761) >>> 0 || 1;
    return () => { x ^= x << 13; x >>>= 0; x ^= x >> 17; x ^= x << 5; x >>>= 0; return x / 4294967296; };
  },
  redondeado(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },
  // aclara u oscurece un color "#rrggbb"
  tono(hex, k) {
    const n = parseInt(hex.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    const f = (c) => Math.max(0, Math.min(255, Math.round(k >= 0 ? c + (255 - c) * k : c * (1 + k))));
    return "#" + ((1 << 24) | (f(r) << 16) | (f(g) << 8) | f(b)).toString(16).slice(1);
  },
  // bolita brillante (burbujas, bolitas en cadena)
  bola(ctx, x, y, r, color) {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    g.addColorStop(0, Util.tono(color, 0.55));
    g.addColorStop(0.55, color);
    g.addColorStop(1, Util.tono(color, -0.35));
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.08);
    ctx.strokeStyle = Util.tono(color, -0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(x - r * 0.35, y - r * 0.42, r * 0.28, r * 0.17, -0.6, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255,255,255,.7)";
    ctx.fill();
  },
  // bloque cuadrado con biselado (como el Block Blast original)
  bloque(ctx, x, y, w, h, color) {
    const b = Math.max(2, w * 0.13);
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
    const lado = (pts, col) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    lado([x, y, x + w, y, x + w - b, y + b, x + b, y + b], Util.tono(color, 0.42));
    lado([x, y, x + b, y + b, x + b, y + h - b, x, y + h], Util.tono(color, 0.2));
    lado([x + w, y, x + w, y + h, x + w - b, y + h - b, x + w - b, y + b], Util.tono(color, -0.22));
    lado([x, y + h, x + b, y + h - b, x + w - b, y + h - b, x + w, y + h], Util.tono(color, -0.38));
    const g = ctx.createLinearGradient(0, y + b, 0, y + h - b);
    g.addColorStop(0, Util.tono(color, 0.1));
    g.addColorStop(1, Util.tono(color, -0.06));
    ctx.fillStyle = g;
    ctx.fillRect(x + b, y + b, w - 2 * b, h - 2 * b);
  },
  // bloque tipo caramelo (los juegos de bloques y fichas lo usan)
  caramelo(ctx, x, y, w, h, r, color) {
    Util.redondeado(ctx, x, y, w, h, r);
    const g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, Util.tono(color, 0.25));
    g.addColorStop(1, Util.tono(color, -0.12));
    ctx.fillStyle = g;
    ctx.fill();
    ctx.lineWidth = Math.max(1.5, w * 0.06);
    ctx.strokeStyle = Util.tono(color, -0.38);
    ctx.stroke();
    Util.redondeado(ctx, x + w * 0.14, y + h * 0.1, w * 0.72, h * 0.3, r * 0.6);
    ctx.fillStyle = "rgba(255,255,255,.38)";
    ctx.fill();
  },
};

const COLORES = ["#ff4d5e", "#3d8bff", "#38c75a", "#ffc531", "#a45bff", "#ff8a2b", "#29d4d0", "#ff6fc1", "#8b5a3c", "#9be15d", "#f5f5f5", "#5a6b8c"];
