// Mi Tele — app personal para ver canales gratis y pasarlos a la tele (Chromecast).
"use strict";
const PASADOR = "https://dmith.app/api/tv"; // servidor de Diego que hace andar los canales difíciles
const GRUPOS = [
  ["aire", "Canales de aire"], ["noti", "Noticias"], ["dep", "Deportes"], ["doc", "Documentales"],
  ["cine", "Cine y series"], ["chicos", "Chicos"], ["musica", "Música"], ["estilo", "Cocina, autos y estilo"],
  ["interior", "Canales del interior"]
];
const NOMBRE_GRUPO = Object.fromEntries(GRUPOS);
const $ = id => document.getElementById(id);
const NATIVO = !!(window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform());

const guardado = {
  get(k, d) { try { return JSON.parse(localStorage.getItem("mitele_" + k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("mitele_" + k, JSON.stringify(v)); } catch (e) {} }
};
let CANALES = [], POR_ID = {};
let favs = new Set(guardado.get("favs", []));
let malos = guardado.get("malos", {});            // id -> fecha en que no anduvo
let pasadorOK = false;
let enTele = null;                                  // canal que se está viendo en la tele
let elegido = null;                                 // canal de la hoja abierta

// ---------- arranque ----------
(NATIVO ? fetch("https://motorolla0875.github.io/tv/canales.json?t=" + Date.now()).then(r => { if (!r.ok) throw 0; return r.json(); }).catch(() => fetch("canales.json").then(r => r.json()))
        : fetch("canales.json?v=4").then(r => r.json())).then(d => {
  CANALES = d; d.forEach(c => POR_ID[c.id] = c);
  pintar();
});

// ---------- dibujo ----------
function tarjeta(c) {
  const b = document.createElement("button");
  b.className = "can" + (malos[c.id] ? " malo" : "") + (enTele && enTele.id === c.id ? " ontv" : "");
  b.dataset.id = c.id;
  const ini = c.n.replace(/\(.*?\)/g, "").trim();
  b.innerHTML = `<span class="cbox">${c.l ? `<img loading="lazy" alt="" src="${c.l}">` : `<span class="ini">${esc(ini)}</span>`}
    ${enTele && enTele.id === c.id ? '<span class="tag">EN LA TELE</span>' : ""}</span><span class="nom">${esc(c.n)}</span>`;
  const img = b.querySelector("img");
  if (img) img.onerror = () => { img.replaceWith(Object.assign(document.createElement("span"), { className: "ini", textContent: ini })); };
  b.onclick = () => tocar(c);
  return b;
}
function esc(s) { return s.replace(/[&<>"]/g, m => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[m])); }

function ordenGrupo(g) {
  return CANALES.filter(c => c.g === g).sort((a, b) => (!!malos[a.id]) - (!!malos[b.id]));
}

function pintar() {
  const filas = $("filas"); filas.innerHTML = "";
  const f = [...favs].map(id => POR_ID[id]).filter(Boolean);
  if (f.length) filas.appendChild(fila("Mis favoritos", f, true));
  for (const [g, nom] of GRUPOS) {
    const lista = ordenGrupo(g);
    if (lista.length) filas.appendChild(fila(nom, lista, g === "aire" && !f.length));
  }
  heroe();
}
function fila(titulo, lista, grande) {
  const s = document.createElement("section");
  s.className = "fila" + (grande ? " big" : "");
  s.innerHTML = `<h3>${titulo}<small>${lista.length}</small></h3><div class="carril"></div>`;
  const car = s.querySelector(".carril");
  lista.forEach(c => car.appendChild(tarjeta(c)));
  return s;
}
function heroe() {
  const c = POR_ID[guardado.get("ultimo", "Telefe.ar")] || CANALES[0];
  if (!c) return;
  $("hero").innerHTML = `<div class="hbg"></div>${c.l ? `<div class="hlog"><img alt="" src="${c.l}"></div>` : ""}
   <div class="hcont"><span class="live">● EN VIVO</span><h1>${esc(c.n)}</h1><p>${NOMBRE_GRUPO[c.g] || ""}</p>
   <div class="hbtns"><button class="v"><svg viewBox="0 0 24 24"><path d="M7 4v16l13-8z"/></svg>Ver</button>
   <button class="c"><svg viewBox="0 0 24 24"><path d="M2 16a5 5 0 0 1 5 5M2 12a9 9 0 0 1 9 9M2 8.5V6a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-6"/></svg>Transmitir</button></div></div>`;
  $("hero").querySelector(".v").onclick = () => ver(c);
  $("hero").querySelector(".c").onclick = () => transmitir(c);
}
function marcarTele() {
  document.querySelectorAll(".can").forEach(b => {
    const on = enTele && b.dataset.id === enTele.id;
    b.classList.toggle("ontv", !!on);
    const t = b.querySelector(".tag"); if (t) t.remove();
    if (on) b.querySelector(".cbox").insertAdjacentHTML("beforeend", '<span class="tag">EN LA TELE</span>');
  });
}

addEventListener("scroll", () => $("top").classList.toggle("solid", scrollY > 40), { passive: true });

// ---------- tocar un canal ----------
function tocar(c) {
  if (Cast.conectado()) { transmitir(c); return; }   // ya hay tele conectada: cambia de canal directo
  elegido = c;
  const box = document.querySelector(".hlogo");
  box.innerHTML = c.l ? `<img alt="" src="${c.l}">` : `<span class="ini">${esc(c.n)}</span>`;
  const im = box.querySelector("img"); if (im) im.onerror = () => box.innerHTML = `<span class="ini">${esc(c.n)}</span>`;
  $("hNom").textContent = c.n;
  $("hCat").textContent = (NOMBRE_GRUPO[c.g] || "") + (c.web ? " · página oficial en vivo" : ` · ${c.u.length} ${c.u.length > 1 ? "señales" : "señal"}`) + (malos[c.id] ? " · la última vez no anduvo" : "");
  $("hFav").textContent = favs.has(c.id) ? "★ Quitar de favoritos" : "☆ Agregar a favoritos";
  $("velo").hidden = $("hoja").hidden = false;
}
function cerrarHoja() { $("velo").hidden = $("hoja").hidden = true; }
$("velo").onclick = cerrarHoja;
$("hVer").onclick = () => { cerrarHoja(); ver(elegido); };
$("hCast").onclick = () => { cerrarHoja(); transmitir(elegido); };
$("hFav").onclick = () => {
  favs.has(elegido.id) ? favs.delete(elegido.id) : favs.add(elegido.id);
  guardado.set("favs", [...favs]); cerrarHoja(); pintar();
  aviso(favs.has(elegido.id) ? "Agregado a favoritos" : "Quitado de favoritos");
};

// ---------- señales de cada canal ----------
// El servidor prueba todas las señales cada 30 min (estado). La app arma la lista en este orden:
// 1) la última que te anduvo en este canal, 2) las que el servidor vio andando, de la más rápida a la más lenta,
// 3) las que no se probaron, 4) las caídas. Si una señal tiene un video que el iPhone no muestra (pantalla negra),
// se usa la versión convertida por el servidor.
let ESTADO = {};
let buenas = guardado.get("buenas2", {});         // id -> link|tipo de la señal que anduvo            // id -> clave de la señal que anduvo
let sinVideo = guardado.get("sinvideo2", {});        // "id|i" -> true si dio pantalla negra
let estadoListo = null;
function cargarEstado() { return estadoListo = fetch(PASADOR + "/estado", { cache: "no-store" }).then(r => r.json()).then(j => { ESTADO = j; pasadorOK = true; }).catch(() => {}); }
cargarEstado(); setInterval(cargarEstado, 5 * 60e3);
const VIDEO_OK = /^(h264|\?|audio)$/;

function fuentes(c, paraTele) {
  const est = ESTADO[c.id] || [], cand = [];
  c.u.forEach((u, i) => {
    const e = est[i];                                  // [ok, ms, codec, ancho, fecha]
    const prox = `${PASADOR}/c?id=${encodeURIComponent(c.id)}&i=${i}`;
    const conv = `${PASADOR}/t?id=${encodeURIComponent(c.id)}&i=${i}`;
    const malVideo = (e && e[0] && !VIDEO_OK.test(e[2])) || sinVideo[c.id + "|" + u.u];
    let base = !e ? 2 : e[0] ? 0 : 3;                  // 0 anda, 2 sin probar, 3 caída
    const ms = e && e[0] ? e[1] : 9e9;
    const add = (url, tipo, extra) => cand.push({ url, key: u.u + "|" + tipo, src: u.u, i, tipo, orden: base + extra, ms, n: u.n });
    if (malVideo) { if (pasadorOK) add(conv, "conv", 0.5); return; }
    // en la app del iPhone también se abren directo las señales http (y las que solo andan desde Argentina)
    const directo = u.t !== "yt" && !u.r && !u.a && (u.u.startsWith("https://") || (NATIVO && u.u.startsWith("http://")));
    if (paraTele) { if (pasadorOK) add(prox, "prox", 0); else if (directo) add(u.u, "dir", 0); if (pasadorOK) add(conv, "conv", 4); }
    else { if (directo) add(u.u, "dir", 0); if (pasadorOK) add(prox, "prox", 0.1); if (pasadorOK && e && e[0]) add(conv, "conv", 4); }
  });
  const buena = buenas[c.id];
  cand.sort((a, b) => (b.key === buena) - (a.key === buena) || a.orden - b.orden || a.ms - b.ms);
  return cand;
}

// Lista para la tele en la app del iPhone: primero la señal que te anduvo en el celu pasada por el propio celular
// (así el Chromecast ve lo mismo que vos, desde Argentina), después las del servidor, después el resto por el celular.
function fuentesTeleNativo(c) {
  // El Chromecast solo acepta links seguros: el celular baja el canal (desde Argentina) y lo sube a dmith.app.
  const est = ESTADO[c.id] || [], out = [], buena = buenas[c.id];
  const srcBuena = buena ? buena.replace(/\|[a-z]+$/, "") : "";
  const servidorOK = i => est[i] && est[i][0];
  c.u.forEach((u, i) => {
    const prox = `${PASADOR}/c?id=${encodeURIComponent(c.id)}&i=${i}`;
    const conv = `${PASADOR}/t?id=${encodeURIComponent(c.id)}&i=${i}`;
    const malVideo = (est[i] && est[i][0] && !VIDEO_OK.test(est[i][2])) || sinVideo[c.id + "|" + u.u];
    const sube = u.t !== "yt" ? { subir: u.u, ref: u.r || "", ua: u.a || "" } : null;
    if (u.u === srcBuena && sube) out.push({ ...sube, prio: 0 });
    if (servidorOK(i)) out.push({ url: malVideo ? conv : prox, prio: malVideo ? 2 : 1 });
    if (sube && u.u !== srcBuena && !servidorOK(i)) out.push({ ...sube, prio: 3 });
  });
  out.sort((a, b) => a.prio - b.prio);
  return out.slice(0, 6);
}

// ---------- ver en el celular ----------
let hls = null, intento = 0, lista = [], vigia = null, actual = null, chequeoNegro = null, recordar = null;
const vid = $("vid");
// Canales cuya señal oficial solo se ve dentro de su propia página (Telefe): se abre la página oficial.
async function abrirWeb(c) {
  const T = NATIVO && Capacitor.Plugins && Capacitor.Plugins.TeleCast;
  const B = NATIVO && Capacitor.Plugins && Capacitor.Plugins.Browser;
  guardado.set("ultimo", c.id);
  if (T && T.abrirPagina) { try { await T.abrirPagina({ url: c.web, titulo: c.n }); return; } catch (e) { } }
  if (B) { try { await B.open({ url: c.web, presentationStyle: "fullscreen", toolbarColor: "#0d0f14" }); return; } catch (e) { } }
  window.open(c.web, "_blank", "noopener");
}
async function ver(c) {
  if (c.web) return abrirWeb(c);
  if (!pasadorOK && estadoListo) await Promise.race([estadoListo, new Promise(r => setTimeout(r, 3000))]);
  actual = c; guardado.set("ultimo", c.id);
  $("player").hidden = false; $("pNom").textContent = c.n; $("pMsg").hidden = true;
  lista = fuentes(c, false); intento = 0;
  probar();
}
// Algunas señales oficiales (Telefe) no son el video: son una página que devuelve el link del video.
// En la app del iPhone se pide desde el celular (Argentina), sin el bloqueo del navegador.
async function resolverOficial(url) {
  if (!NATIVO || !/\/Api\/|GetSourceUrl/i.test(url)) return url;
  try {
    const H = Capacitor.Plugins.CapacitorHttp;
    const r = await H.request({ url, method: "GET", responseType: "text", headers: { "User-Agent": navigator.userAgent, "Referer": "https://mitelefe.com/" } });
    const txt = typeof r.data === "string" ? r.data : JSON.stringify(r.data);
    if (txt.trim().startsWith("#EXTM3U")) return r.url || url;
    const m = txt.replace(/\\\//g, "/").match(/https?:\/\/[^"'\s<>]+?\.m3u8[^"'\s<>]*/);
    return m ? m[0] : url;
  } catch (e) { return url; }
}
async function probar() {
  pararVideo();
  if (intento >= lista.length) return fallo();
  const f = lista[intento];
  if (f.tipo === "dir" && !f.resuelto) { f.url = await resolverOficial(f.url); f.resuelto = true; if (lista[intento] !== f) return; }
  $("pSenal").textContent = `Señal ${intento + 1}/${lista.length}`;
  $("pNom").textContent = actual.n + (f.n ? " · " + f.n : "");
  $("pCargando").hidden = false; $("pNegro").hidden = true;
  clearTimeout(vigia); vigia = setTimeout(siguiente, f.tipo === "conv" ? 35000 : 15000);
  if (vid.canPlayType("application/vnd.apple.mpegurl")) { vid.src = f.url; vid.play().catch(() => {}); }
  else if (window.Hls && Hls.isSupported()) {
    hls = new Hls({ liveDurationInfinity: true, manifestLoadingTimeOut: 30000 });
    hls.on(Hls.Events.ERROR, (e, d) => { if (d.fatal) siguiente(); });
    hls.loadSource(f.url); hls.attachMedia(vid); vid.play().catch(() => {});
  } else { vid.src = f.url; }
}
function siguiente() { if ($("player").hidden) return; intento++; probar(); }
vid.addEventListener("playing", () => {
  clearTimeout(vigia); $("pCargando").hidden = true;
  const f = lista[intento]; if (!f || !actual) return;
  if (f.tipo !== "conv" && !negroCerrado) { $("pNegro").hidden = false; clearTimeout(tNegro); tNegro = setTimeout(() => $("pNegro").hidden = true, 10000); }
  // ¿se escucha pero se ve negro? el iPhone no puede mostrar ese video: pasar a la versión convertida
  clearTimeout(chequeoNegro);
  chequeoNegro = setTimeout(() => {
    if (!vid.paused && vid.videoWidth === 0 && f.tipo !== "conv") {
      pasarAConvertida("Se veía negro, lo arreglo…");
    }
  }, 4000);
  // si anda bien un rato, la recordamos para la próxima
  clearTimeout(recordar);
  recordar = setTimeout(() => {
    if (!vid.paused && (vid.videoWidth > 0 || f.tipo === "conv")) {
      buenas[actual.id] = f.key; guardado.set("buenas2", buenas);
      if (malos[actual.id]) { delete malos[actual.id]; guardado.set("malos", malos); }
    }
  }, 8000);
});
vid.addEventListener("error", () => siguiente());
vid.addEventListener("waiting", () => { $("pCargando").hidden = false; });
vid.addEventListener("stalled", () => { clearTimeout(vigia); vigia = setTimeout(siguiente, 15000); });
function fallo() {
  clearTimeout(vigia); $("pCargando").hidden = true;
  malos[actual.id] = Date.now(); guardado.set("malos", malos);
  if (buenas[actual.id]) { delete buenas[actual.id]; guardado.set("buenas2", buenas); }
  $("pMsg").innerHTML = `<b>Este canal no anda ahora</b>Probé las ${lista.length} señales que tengo. A veces se cortan un rato: probá otro canal o volvé más tarde.<br><button id="pOtro">Volver a los canales</button>`;
  $("pMsg").hidden = false;
  $("pOtro").onclick = cerrarPlayer;
}
function pararVideo() { clearTimeout(chequeoNegro); clearTimeout(recordar); if (hls) { hls.destroy(); hls = null; } vid.removeAttribute("src"); vid.load(); }
function cerrarPlayer() { clearTimeout(vigia); pararVideo(); $("player").hidden = true; pintar(); }
$("pCerrar").onclick = cerrarPlayer;
$("pCast").onclick = () => { const c = actual; cerrarPlayer(); transmitir(c); };
// botón "¿Se ve negro?": usa la versión convertida de esta misma señal
function pasarAConvertida(msg) {
  const f = lista[intento]; if (!f || !actual) return;
  if (f.tipo === "conv") { aviso("Pruebo otra señal…"); return siguiente(); }
  sinVideo[actual.id + "|" + f.src] = true; guardado.set("sinvideo2", sinVideo);
  if (buenas[actual.id] === f.key) { delete buenas[actual.id]; guardado.set("buenas2", buenas); }
  lista.splice(intento + 1, 0, { url: `${PASADOR}/t?id=${encodeURIComponent(actual.id)}&i=${f.i}`, key: f.src + "|conv", src: f.src, i: f.i, tipo: "conv" });
  aviso(msg || "Arreglando la imagen… tarda unos segundos"); siguiente();
}
let tNegro = null, negroCerrado = false;
$("pNegro").onclick = e => { if (e.target.id === "pNegroX") { negroCerrado = true; $("pNegro").hidden = true; return; } $("pNegro").hidden = true; pasarAConvertida(); };
$("pSenal").onclick = () => { if (lista.length > 1) { aviso("Cambiando de señal…"); siguiente(); } };

// ---------- transmitir a la tele ----------
async function transmitir(c) {
  if (c.web) { if (NATIVO) { aviso("Abrí " + c.n + " y tocá «A la tele» arriba a la derecha", 4000); return abrirWeb(c); } aviso(c.n + " solo se ve en su página oficial. Desde la app del iPhone podés mandarlo a la tele.", 5000); return; }
  if (!pasadorOK && estadoListo) await Promise.race([estadoListo, new Promise(r => setTimeout(r, 3000))]);
  if (!Cast.disponible()) {
    aviso(esIOS() ? "En el iPhone, Chromecast va a andar en la app (cuando la compilemos). En la web probalo desde Chrome en la compu o en Android."
                  : "No encuentro el Chromecast. Abrí esto en Chrome y fijate que la tele esté en el mismo wifi.", 5000);
    return;
  }
  const urls = NATIVO ? fuentesTeleNativo(c) : fuentes(c, true).map(f => f.url);
  if (!urls.length) { aviso("Este canal todavía no se puede mandar a la tele"); return; }
  guardado.set("ultimo", c.id);
  aviso("Pasando " + c.n + " a la tele… (tarda unos segundos)", 6000);
  Cast.cargar(c, urls).then(() => {
    enTele = c; barraTele(); marcarTele(); aviso(c.n + " en la tele");
  }).catch(e => { if (e !== "cancel") aviso("No se pudo pasar a la tele. Probá otro canal."); });
}
function barraTele() {
  const on = Cast.conectado() && enTele;
  $("enTele").hidden = !on; $("btnCast").classList.toggle("on", Cast.conectado());
  if (!on) return;
  $("tImg").src = enTele.l || ""; $("tNom").textContent = enTele.n;
  $("tDisp").textContent = "En " + (Cast.nombreTele() || "tu tele");
}
function zapping(paso) {
  if (!enTele) return;
  if (enTele.radio) return Radios.zap(paso);
  const g = ordenGrupo(enTele.g), i = g.findIndex(c => c.id === enTele.id);
  const c = g[(i + paso + g.length) % g.length];
  aviso("Cambiando a " + c.n); transmitir(c);
}
$("tAnt").onclick = () => zapping(-1);
$("tSig").onclick = () => zapping(1);
$("tStop").onclick = () => { Cast.cortar(); enTele = null; barraTele(); marcarTele(); if (window.Radios) Radios.marcar(); };
$("btnCast").onclick = () => {
  if (!Cast.disponible()) return transmitir(POR_ID[guardado.get("ultimo", "Telefe.ar")] || CANALES[0]);
  Cast.elegirTele().then(() => barraTele()).catch(() => {});
};

// Chromecast en la app del iPhone (plugin propio TeleCast)
const CastNativo = (() => {
  const P = NATIVO && Capacitor.Plugins.TeleCast;
  let est = { conectado: false, nombre: "" };
  if (P) {
    P.addListener("sesion", e => { est = e; if (!e.conectado) { enTele = null; marcarTele(); } barraTele(); });
    P.estado().then(e => { est = e; if (e.conectado) { const ult = POR_ID[guardado.get("ultimo")]; if (ult) enTele = ult; } barraTele(); }).catch(() => {});
  }
  let turno = 0; // si cambiás de canal mientras prueba señales, deja de probar las del canal anterior
  function mandar(c, urls, i, t) {
    if (t !== turno) return Promise.reject("cancel");
    if (i >= urls.length) return Promise.reject("fallo");
    const f = urls[i];
    if (i > 0) aviso(`Probando otra señal en la tele (${i + 1}/${urls.length})…`, 4000);
    const link = f.subir ? resolverOficial(f.subir).then(u2 => P.subir({ url: u2, ref: f.ref, ua: f.ua })).then(r => r.url)
               : f.relevo ? P.relevo({ url: f.relevo, ref: f.ref, ua: f.ua }).then(r => r.url) : Promise.resolve(f.url);
    return link.catch(() => null).then(u => u ? P.cargar({ url: u, titulo: c.n, sub: c.sub || NOMBRE_GRUPO[c.g] || "En vivo", imagen: c.l || "", tipo: f.tipo || c.tipo || "" })
      .then(e => { est = e; })
      .catch(err => (String(err && err.message || err).includes("cancel") ? Promise.reject("cancel") : mandar(c, urls, i + 1, t))) : mandar(c, urls, i + 1, t));
  }
  return {
    disponible: () => !!P,
    conectado: () => est.conectado,
    nombreTele: () => est.nombre,
    elegirTele: () => P.elegir(),
    cargar: (c, urls) => mandar(c, urls, 0, ++turno),
    cortar: () => { P.cortar(); est = { conectado: false, nombre: "" }; }
  };
})();

// Chromecast en el navegador (Chrome en la compu o en Android).
const CastWeb = (() => {
  let ctx = null;
  window.__onGCastApiAvailable = ok => {
    if (!ok || !window.cast) return;
    ctx = cast.framework.CastContext.getInstance();
    ctx.setOptions({ receiverApplicationId: chrome.cast.media.DEFAULT_MEDIA_RECEIVER_APP_ID, autoJoinPolicy: chrome.cast.AutoJoinPolicy.ORIGIN_SCOPED });
    ctx.addEventListener(cast.framework.CastContextEventType.SESSION_STATE_CHANGED, e => {
      if (e.sessionState === "SESSION_ENDED") { enTele = null; marcarTele(); }
      if (e.sessionState === "SESSION_RESUMED") { const ult = POR_ID[guardado.get("ultimo")]; if (ult) enTele = ult; marcarTele(); }
      barraTele();
    });
  };
  const sesion = () => ctx && ctx.getCurrentSession();
  function mandar(c, urls, i) {
    if (i >= urls.length) return Promise.reject("fallo");
    const info = new chrome.cast.media.MediaInfo(urls[i], c.tipo || "application/x-mpegurl");
    info.streamType = chrome.cast.media.StreamType.LIVE;
    if (!c.tipo) info.hlsSegmentFormat = chrome.cast.media.HlsSegmentFormat.TS;
    const md = new chrome.cast.media.GenericMediaMetadata();
    md.title = c.n; md.subtitle = c.sub || NOMBRE_GRUPO[c.g] || "En vivo";
    if (c.l) md.images = [new chrome.cast.Image(c.l)];
    info.metadata = md;
    const req = new chrome.cast.media.LoadRequest(info); req.autoplay = true;
    return sesion().loadMedia(req).catch(() => mandar(c, urls, i + 1));
  }
  return {
    disponible: () => !!ctx,
    conectado: () => !!sesion(),
    nombreTele: () => { const s = sesion(); return s && s.getCastDevice().friendlyName; },
    elegirTele: () => ctx.requestSession().catch(e => Promise.reject(e === "cancel" ? "cancel" : e)),
    cargar(c, urls) {
      const p = sesion() ? Promise.resolve() : ctx.requestSession().catch(e => Promise.reject("cancel"));
      return p.then(() => mandar(c, urls, 0));
    },
    cortar: () => { if (ctx) ctx.endCurrentSession(true); }
  };
})();
const Cast = NATIVO ? CastNativo : CastWeb;

// ---------- buscar ----------
$("btnBuscar").onclick = () => { $("buscar").hidden = false; $("q").focus(); };
$("qx").onclick = () => { $("buscar").hidden = true; $("q").value = ""; mostrarBusqueda(""); };
$("q").oninput = e => mostrarBusqueda(e.target.value);
function mostrarBusqueda(t) {
  if (typeof modo !== "undefined" && modo === "radio") {
    const r = $("resultados"), q = t.trim();
    $("radios").hidden = q.length >= 2; r.hidden = q.length < 2;
    if (q.length >= 2) Radios.buscar(q, r);
    return;
  }
  const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  t = norm(t.trim());
  const r = $("resultados");
  $("hero").hidden = $("filas").hidden = !!t; r.hidden = !t;
  if (!t) return;
  r.innerHTML = "";
  const hits = CANALES.filter(c => norm(c.n).includes(t) || norm(NOMBRE_GRUPO[c.g] || "").includes(t)).slice(0, 120);
  if (!hits.length) r.innerHTML = '<p class="vacio">No encontré canales con ese nombre</p>';
  hits.forEach(c => r.appendChild(tarjeta(c)));
}

// ---------- varios ----------
let tAviso;
function aviso(t, ms = 2600) { const el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(tAviso); tAviso = setTimeout(() => el.hidden = true, ms); }
function esIOS() { return /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
