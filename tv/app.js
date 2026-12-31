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
fetch("canales.json?v=1").then(r => r.json()).then(d => {
  CANALES = d; d.forEach(c => POR_ID[c.id] = c);
  pintar();
});
fetch(PASADOR + "/salud", { cache: "no-store" }).then(r => r.json()).then(j => { pasadorOK = !!j.ok; }).catch(() => {});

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
  $("hCat").textContent = (NOMBRE_GRUPO[c.g] || "") + (malos[c.id] ? " · la última vez no anduvo" : "");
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

// ---------- fuentes de cada canal ----------
// Primero el link directo (si anda sin ayuda) y después el pasador de dmith.app.
function fuentes(c, paraTele) {
  const out = [];
  c.u.forEach((u, i) => {
    const prox = `${PASADOR}/c?id=${encodeURIComponent(c.id)}&i=${i}`;
    if (paraTele) { if (pasadorOK) out.push(prox); else if (!u.p) out.push(u.u); }
    else { if (!u.p) out.push(u.u); if (pasadorOK) out.push(prox); }
  });
  return out;
}

// ---------- ver en el celular ----------
let hls = null, intento = 0, lista = [], vigia = null, actual = null;
const vid = $("vid");
function ver(c) {
  actual = c; guardado.set("ultimo", c.id);
  $("player").hidden = false; $("pNom").textContent = c.n; $("pMsg").hidden = true;
  lista = fuentes(c, false); intento = 0;
  probar();
}
function probar() {
  pararVideo();
  if (intento >= lista.length) return fallo();
  const url = lista[intento];
  clearTimeout(vigia); vigia = setTimeout(siguiente, 15000);
  if (vid.canPlayType("application/vnd.apple.mpegurl")) { vid.src = url; vid.play().catch(() => {}); }
  else if (window.Hls && Hls.isSupported()) {
    hls = new Hls({ liveDurationInfinity: true });
    hls.on(Hls.Events.ERROR, (e, d) => { if (d.fatal) siguiente(); });
    hls.loadSource(url); hls.attachMedia(vid); vid.play().catch(() => {});
  } else { vid.src = url; }
}
function siguiente() { intento++; probar(); }
vid.addEventListener("playing", () => {
  clearTimeout(vigia);
  if (actual && malos[actual.id]) { delete malos[actual.id]; guardado.set("malos", malos); }
});
vid.addEventListener("error", () => { if (!$("player").hidden) siguiente(); });
function fallo() {
  clearTimeout(vigia);
  malos[actual.id] = Date.now(); guardado.set("malos", malos);
  $("pMsg").innerHTML = `<b>Este canal no anda ahora</b>A veces los canales se cortan un rato. Probá otro o volvé más tarde.<br><button id="pOtro">Volver a los canales</button>`;
  $("pMsg").hidden = false;
  $("pOtro").onclick = cerrarPlayer;
}
function pararVideo() { if (hls) { hls.destroy(); hls = null; } vid.removeAttribute("src"); vid.load(); }
function cerrarPlayer() { clearTimeout(vigia); pararVideo(); $("player").hidden = true; pintar(); }
$("pCerrar").onclick = cerrarPlayer;
$("pCast").onclick = () => { const c = actual; cerrarPlayer(); transmitir(c); };

// ---------- transmitir a la tele ----------
function transmitir(c) {
  if (!Cast.disponible()) {
    aviso(esIOS() ? "En el iPhone, Chromecast va a andar en la app (cuando la compilemos). En la web probalo desde Chrome en la compu o en Android."
                  : "No encuentro el Chromecast. Abrí esto en Chrome y fijate que la tele esté en el mismo wifi.", 5000);
    return;
  }
  const urls = fuentes(c, true);
  if (!urls.length) { aviso("Este canal todavía no se puede mandar a la tele"); return; }
  guardado.set("ultimo", c.id);
  Cast.cargar(c, urls).then(() => {
    enTele = c; barraTele(); marcarTele();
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
  const g = ordenGrupo(enTele.g), i = g.findIndex(c => c.id === enTele.id);
  const c = g[(i + paso + g.length) % g.length];
  aviso("Cambiando a " + c.n); transmitir(c);
}
$("tAnt").onclick = () => zapping(-1);
$("tSig").onclick = () => zapping(1);
$("tStop").onclick = () => { Cast.cortar(); enTele = null; barraTele(); marcarTele(); };
$("btnCast").onclick = () => {
  if (!Cast.disponible()) return transmitir(POR_ID[guardado.get("ultimo", "Telefe.ar")] || CANALES[0]);
  Cast.elegirTele().then(() => barraTele()).catch(() => {});
};

// Chromecast en el navegador (Chrome en la compu o en Android).
const Cast = (() => {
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
    const info = new chrome.cast.media.MediaInfo(urls[i], "application/x-mpegurl");
    info.streamType = chrome.cast.media.StreamType.LIVE;
    info.hlsSegmentFormat = chrome.cast.media.HlsSegmentFormat.TS;
    const md = new chrome.cast.media.GenericMediaMetadata();
    md.title = c.n; md.subtitle = NOMBRE_GRUPO[c.g] || "En vivo";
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

// ---------- buscar ----------
$("btnBuscar").onclick = () => { $("buscar").hidden = false; $("q").focus(); };
$("qx").onclick = () => { $("buscar").hidden = true; $("q").value = ""; mostrarBusqueda(""); };
$("q").oninput = e => mostrarBusqueda(e.target.value);
function mostrarBusqueda(t) {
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
