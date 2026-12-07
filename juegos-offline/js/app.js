// ── Juegos sin conexión a internet ──
// La app: pantalla de inicio con la grilla de juegos y lo que comparten todos los juegos
// (barra de arriba, ventana de ganar/perder, sonidos, guardar el progreso e idiomas).
// Cada juego se registra con App.registrar({...}) desde su propio archivo en js/juegos/.

const App = (() => {
  const idioma = (() => {
    const l = (navigator.language || "es").slice(0, 2).toLowerCase();
    return ["es", "en", "pt"].includes(l) ? l : "en";
  })();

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
  };
  const t = (k) => (TEXTOS[k] ? TEXTOS[k][idioma] || TEXTOS[k].es : k);
  const tx = (obj) => (typeof obj === "string" ? obj : obj[idioma] || obj.es);

  // ── guardar ──
  const leer = (k, def) => {
    try { const v = localStorage.getItem("jsc_" + k); return v === null ? def : JSON.parse(v); } catch (e) { return def; }
  };
  const guardar = (k, v) => { try { localStorage.setItem("jsc_" + k, JSON.stringify(v)); } catch (e) {} };

  // ── sonidos hechos con el navegador (no hace falta internet ni archivos) ──
  let sonidoOn = leer("sonido", true);
  let ac = null;
  function tono(frec, dur, tipo = "sine", vol = 0.18, desliza = 0, demora = 0) {
    if (!sonidoOn) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      const t0 = ac.currentTime + demora;
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = tipo;
      o.frequency.setValueAtTime(frec, t0);
      if (desliza) o.frequency.exponentialRampToValueAtTime(Math.max(40, frec + desliza), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g).connect(ac.destination);
      o.start(t0); o.stop(t0 + dur + 0.02);
    } catch (e) {}
  }
  const SONIDOS = {
    toque: () => tono(660, 0.07, "triangle", 0.12),
    pop: () => tono(520, 0.12, "sine", 0.2, 380),
    caer: () => tono(300, 0.1, "triangle", 0.16, -120),
    agua: () => { tono(420, 0.18, "sine", 0.12, 300); tono(560, 0.16, "sine", 0.08, 250, 0.06); },
    ok: () => { tono(660, 0.1, "triangle", 0.14); tono(880, 0.14, "triangle", 0.14, 0, 0.08); },
    error: () => tono(180, 0.18, "square", 0.08, -60),
    limpiar: () => { [523, 659, 784, 1046].forEach((f, i) => tono(f, 0.12, "triangle", 0.12, 0, i * 0.05)); },
    gana: () => { [523, 659, 784, 1046, 1318].forEach((f, i) => tono(f, 0.2, "triangle", 0.15, 0, i * 0.09)); },
    pierde: () => { [392, 330, 262].forEach((f, i) => tono(f, 0.25, "triangle", 0.14, 0, i * 0.14)); },
  };
  const sonido = (n) => SONIDOS[n] && SONIDOS[n]();

  // ── juegos registrados ──
  const juegos = [];
  let actual = null;
  let alCambiarTam = null;
  const registrar = (j) => juegos.push(j);

  const $ = (s) => document.querySelector(s);

  function armarGrilla() {
    const g = $("#grilla");
    g.innerHTML = "";
    juegos.forEach((j) => {
      const b = document.createElement("button");
      b.className = "tarjeta";
      const dato = j.dato ? j.dato(api(j)) : "";
      const nv = j.insignia ? j.insignia(api(j)) : "";
      b.innerHTML = `<div class="icono"><img src="img/iconos/${j.id}.svg" alt="">${nv ? `<span class="nivel">${nv}</span>` : ""}</div>`;
      b.setAttribute("aria-label", tx(j.nombre));
      b.addEventListener("click", () => { sonido("toque"); abrir(j); });
      g.appendChild(b);
    });
  }

  // lo que cada juego puede usar
  function api(j) {
    return {
      t, tx, idioma, sonido,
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
        return l;
      },
    };
  }

  function abrir(j) {
    if (actual && actual.salir) actual.salir();
    actual = j;
    $("#inicio").classList.remove("activa");
    $("#juego").classList.add("activa");
    $("#juego-titulo").textContent = tx(j.nombre);
    $("#juego-sub").textContent = "";
    $("#area").innerHTML = "";
    $("#acciones").innerHTML = "";
    alCambiarTam = null;
    cerrarVentana();
    requestAnimationFrame(() => j.iniciar(api(j)));
  }

  function volver() {
    if (actual && actual.salir) actual.salir();
    actual = null;
    alCambiarTam = null;
    cerrarVentana();
    $("#juego").classList.remove("activa");
    $("#inicio").classList.add("activa");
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
        e.appendChild(im);
      }
    }
    const bb = $("#ventana-botones");
    bb.innerHTML = "";
    botones.forEach((x) => {
      const b = document.createElement("button");
      b.className = "boton " + (x.clase || "");
      b.textContent = x.texto;
      b.addEventListener("click", () => { sonido("toque"); cerrarVentana(); x.accion(); });
      bb.appendChild(b);
    });
    v.classList.remove("oculta");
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
    document.documentElement.lang = idioma;
    document.title = t("titulo1") + " " + t("titulo2");
    document.querySelectorAll("[data-t]").forEach((n) => (n.textContent = t(n.dataset.t)));
    const bs = $("#btn-sonido");
    const pintarSonido = () => {
      bs.querySelector("img").src = sonidoOn ? "img/sonido.png" : "img/mute.png";
    };
    pintarSonido();
    bs.addEventListener("click", () => { sonidoOn = !sonidoOn; guardar("sonido", sonidoOn); pintarSonido(); sonido("toque"); });
    $("#btn-atras").addEventListener("click", () => { sonido("toque"); volver(); });
    $("#btn-reiniciar").addEventListener("click", () => { sonido("toque"); if (actual && actual.reiniciar) { cerrarVentana(); actual.reiniciar(); } });
    window.addEventListener("resize", () => alCambiarTam && alCambiarTam());
    armarGrilla();
    // en la web: ?juego=agua abre directo ese juego (para probar)
    const q = new URLSearchParams(location.search).get("juego");
    if (q) { const j = juegos.find((x) => x.id === q); if (j) abrir(j); }
  }

  return { registrar, arrancar, t, tx, sonido, volver, idioma };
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
    r = Math.min(r, w / 2, h / 2);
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
