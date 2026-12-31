// Radios en vivo de Mi Tele: las mismas de la app Audiolibros (directorio público Radio Browser,
// a través del servidor audiolibros.dmith.app). Por país, con favoritos, para escuchar o pasar a la tele.
"use strict";
const Radios = (() => {
  const API = "https://audiolibros.dmith.app/api";
  const aud = $("aud");
  let pais = guardado.get("rpais", "ar");
  let favR = guardado.get("radiosFav", []);          // radios completas (sirven aunque cambies de país)
  let listaActual = [];                               // para pasar a la anterior / siguiente
  let sonando = null;                                 // radio que suena en el celular
  let elegida = null;                                 // radio de la hoja abierta
  let temas = [];
  let paises = null;
  let pintada = false;

  const nombrePais = (() => {
    let dn = null; try { dn = new Intl.DisplayNames(["es"], { type: "region" }); } catch (e) {}
    return id => id === "mundo" ? "Todo el mundo" : (dn ? dn.of(id.toUpperCase()) : id.toUpperCase());
  })();
  const bandera = id => id === "mundo" ? "🌎" : id.toUpperCase().replace(/./g, ch => String.fromCodePoint(127397 + ch.charCodeAt(0)));
  const tipoAudio = r => /aac/i.test(r.codec || "") ? "audio/aac" : "audio/mpeg";
  const esFav = r => favR.some(x => x.id === r.id);
  const api = q => fetch(API + q + (q.includes("?") ? "&" : "?") + "idioma=es").then(r => { if (!r.ok) throw r.status; return r.json(); });

  // ---------- dibujo ----------
  function tarjeta(r, lista) {
    const b = document.createElement("button");
    b.className = "rad" + (sonando && sonando.id === r.id ? " suena" : "") + (enTele && enTele.id === "radio:" + r.id ? " ontv" : "");
    b.dataset.rid = r.id;
    const ini = r.titulo.slice(0, 18);
    b.innerHTML = `<span class="rbox">${r.portada ? `<img loading="lazy" alt="" src="${esc(r.portada)}">` : `<span class="ini">${esc(ini)}</span>`}<span class="rvivo">EN VIVO</span></span>
      <span class="nom">${esc(r.titulo)}</span><span class="sub">${esc(r.autor || "")}</span>`;
    const img = b.querySelector("img");
    if (img) img.onerror = () => img.replaceWith(Object.assign(document.createElement("span"), { className: "ini", textContent: ini }));
    b.onclick = () => tocarRadio(r, lista);
    return b;
  }
  function fila(titulo, lista, id) {
    const s = document.createElement("section");
    s.className = "fila"; if (id) s.id = id;
    s.innerHTML = `<h3>${titulo}<small>${lista ? lista.length : ""}</small></h3><div class="carril"></div>`;
    const car = s.querySelector(".carril");
    if (!lista) car.innerHTML = '<span class="cargando">Cargando…</span>';
    else if (!lista.length) car.innerHTML = '<span class="cargando">No hay radios acá</span>';
    else lista.forEach(r => car.appendChild(tarjeta(r, lista)));
    return s;
  }
  function llenarFila(id, titulo, lista) { const v = $(id); if (v) v.replaceWith(fila(titulo, lista, id)); }

  async function pintar() {
    pintada = true;
    const cont = $("radios");
    cont.innerHTML = `<div class="rhead"><h2>Radios en vivo</h2><button id="rPais">${bandera(pais)} ${esc(nombrePais(pais))} <span>▾</span></button></div><div id="rFilas"></div>`;
    $("rPais").onclick = elegirPais;
    const f = $("rFilas");
    if (favR.length) f.appendChild(fila("Mis radios", favR, "rfFav"));
    f.appendChild(fila("Las más escuchadas", null, "rfTop"));
    try {
      const d = await api("/radios?rpais=" + pais);
      temas = d.temas || [];
      llenarFila("rfTop", "Las más escuchadas", d.radios);
      for (const t of temas) {
        f.appendChild(fila(t.nombre, null, "rf_" + t.id));
        api("/radios?rpais=" + pais + "&tema=" + t.id).then(x => llenarFila("rf_" + t.id, t.nombre, x.radios)).catch(() => llenarFila("rf_" + t.id, t.nombre, []));
      }
    } catch (e) { llenarFila("rfTop", "Las más escuchadas", []); aviso("No pude cargar las radios. Revisá internet."); }
  }

  // ---------- elegir país ----------
  async function elegirPais() {
    const h = $("paisSheet");
    $("velo").hidden = false; h.hidden = false;
    $("pLista").innerHTML = '<p class="cargando">Cargando países…</p>';
    if (!paises) {
      try { paises = (await api("/radios/paises")).paises.map(p => p.id); } catch (e) { paises = ["ar", "uy", "cl", "py", "bo", "pe", "co", "mx", "es", "us", "br"]; }
      paises = paises.map(id => ({ id, n: nombrePais(id) })).sort((a, b) => a.n.localeCompare(b.n, "es"));
      const ar = paises.findIndex(p => p.id === "ar"); if (ar > 0) paises.unshift(paises.splice(ar, 1)[0]);
      paises.splice(1, 0, { id: "mundo", n: "Todo el mundo" });
    }
    $("pBuscar").value = ""; listaPaises("");
    $("pBuscar").oninput = e => listaPaises(e.target.value);
  }
  function listaPaises(t) {
    const norm = s => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    t = norm(t.trim());
    const l = paises.filter(p => !t || norm(p.n).includes(t));
    $("pLista").innerHTML = l.map(p => `<button data-p="${p.id}" class="${p.id === pais ? "on" : ""}">${bandera(p.id)} ${esc(p.n)}</button>`).join("") || '<p class="cargando">No encontré ese país</p>';
    $("pLista").querySelectorAll("button").forEach(b => b.onclick = () => {
      pais = b.dataset.p; guardado.set("rpais", pais); cerrar(); pintar();
    });
  }
  function cerrar() { $("velo").hidden = true; $("paisSheet").hidden = true; $("hojaR").hidden = true; }

  // ---------- tocar una radio ----------
  function tocarRadio(r, lista) {
    listaActual = lista || listaActual;
    if (Cast.conectado()) { transmitirRadio(r); return; }   // con la tele conectada, cambia directo
    elegida = r;
    const box = $("hrLogo");
    box.innerHTML = r.portada ? `<img alt="" src="${esc(r.portada)}">` : `<span class="ini">${esc(r.titulo)}</span>`;
    const im = box.querySelector("img"); if (im) im.onerror = () => box.innerHTML = `<span class="ini">${esc(r.titulo)}</span>`;
    $("hrNom").textContent = r.titulo;
    $("hrSub").textContent = [r.autor, nombrePais(r.pais || pais)].filter(Boolean).join(" · ");
    $("hrFav").textContent = esFav(r) ? "★ Quitar de Mis radios" : "☆ Agregar a Mis radios";
    $("velo").hidden = false; $("hojaR").hidden = false;
  }
  $("hrEsc").onclick = () => { cerrar(); escuchar(elegida); };
  $("hrCast").onclick = () => { cerrar(); transmitirRadio(elegida); };
  $("hrFav").onclick = () => {
    const r = elegida;
    if (esFav(r)) favR = favR.filter(x => x.id !== r.id); else favR.unshift(r);
    guardado.set("radiosFav", favR); cerrar();
    aviso(esFav(r) ? `Guardaste ${r.titulo} en Mis radios` : `Sacaste ${r.titulo} de Mis radios`);
    if (pintada) pintar();
  };
  $("velo").addEventListener("click", cerrar);

  // ---------- escuchar en el celular ----------
  function escuchar(r) {
    sonando = r;
    aud.src = r.url; aud.play().catch(() => aviso("Tocá ▶ para escuchar"));
    $("miniR").hidden = false;
    $("mrImg").src = r.portada || ""; $("mrImg").hidden = !r.portada;
    $("mrNom").textContent = r.titulo; $("mrEst").textContent = "Conectando…";
    marcar();
    try { fetch(API + "/radio/" + encodeURIComponent(r.id) + "/escuchar", { method: "POST" }).catch(() => {}); } catch (e) {}
    if ("mediaSession" in navigator) {
      try {
        navigator.mediaSession.metadata = new MediaMetadata({ title: r.titulo, artist: "Radio en vivo", artwork: r.portada ? [{ src: r.portada, sizes: "512x512" }] : [] });
        navigator.mediaSession.setActionHandler("previoustrack", () => zap(-1));
        navigator.mediaSession.setActionHandler("nexttrack", () => zap(1));
      } catch (e) {}
    }
  }
  aud.addEventListener("playing", () => { $("mrEst").textContent = "En vivo"; $("mrPlay").textContent = "❚❚"; });
  aud.addEventListener("pause", () => { $("mrPlay").textContent = "▶"; });
  aud.addEventListener("waiting", () => { $("mrEst").textContent = "Cargando…"; });
  aud.addEventListener("error", () => { if (sonando) { $("mrEst").textContent = "No responde"; aviso("Esta radio no responde ahora. Probá otra."); } });
  $("mrPlay").onclick = () => { if (aud.paused) aud.play().catch(() => {}); else aud.pause(); };
  $("mrStop").onclick = () => { aud.pause(); aud.removeAttribute("src"); aud.load(); sonando = null; $("miniR").hidden = true; marcar(); };
  $("mrCast").onclick = () => { if (sonando) transmitirRadio(sonando); };

  // ---------- pasar a la tele ----------
  async function transmitirRadio(r) {
    if (!Cast.disponible()) {
      aviso(esIOS() ? "En la web del iPhone no se puede usar Chromecast. Probalo en la app Mi Tele." : "No encuentro el Chromecast. Abrí esto en Chrome y fijate que la tele esté en el mismo wifi.", 5000);
      return;
    }
    const tipo = tipoAudio(r);
    const meta = { id: "radio:" + r.id, n: r.titulo, l: r.portada, sub: "Radio en vivo", tipo, radio: r };
    aviso("Pasando " + r.titulo + " a la tele…", 4000);
    try {
      await Cast.cargar(meta, NATIVO ? [{ url: r.url, tipo }] : [r.url]);
      if (sonando) { aud.pause(); $("miniR").hidden = true; sonando = null; }
      enTele = meta; barraTele(); marcarTele(); marcar(); aviso(r.titulo + " en la tele");
      try { fetch(API + "/radio/" + encodeURIComponent(r.id) + "/escuchar", { method: "POST" }).catch(() => {}); } catch (e) {}
    } catch (e) { if (e !== "cancel") aviso("No se pudo pasar esta radio a la tele. Probá otra."); }
  }
  // ▲▼ en la barra de la tele (o en la pantalla bloqueada): radio anterior / siguiente
  function zap(paso) {
    const actualId = enTele && enTele.radio ? enTele.radio.id : sonando && sonando.id;
    const l = listaActual.length ? listaActual : favR;
    if (!l.length) return;
    const i = l.findIndex(r => r.id === actualId);
    const r = l[(i + paso + l.length) % l.length];
    aviso("Cambiando a " + r.titulo);
    if (enTele && enTele.radio) transmitirRadio(r); else escuchar(r);
  }
  function marcar() {
    document.querySelectorAll(".rad").forEach(b => {
      b.classList.toggle("suena", !!(sonando && b.dataset.rid === sonando.id));
      b.classList.toggle("ontv", !!(enTele && enTele.id === "radio:" + b.dataset.rid));
    });
  }

  // ---------- buscar ----------
  let tb;
  function buscar(t, cont) {
    clearTimeout(tb);
    tb = setTimeout(async () => {
      cont.innerHTML = '<p class="vacio">Buscando radios…</p>';
      try {
        const d = await api("/radios?q=" + encodeURIComponent(t));
        cont.innerHTML = "";
        if (!d.radios.length) cont.innerHTML = '<p class="vacio">No encontré radios con ese nombre</p>';
        d.radios.forEach(r => cont.appendChild(tarjeta(r, d.radios)));
      } catch (e) { cont.innerHTML = '<p class="vacio">No pude buscar. Revisá internet.</p>'; }
    }, 350);
  }

  return { pintar, zap, buscar, marcar, get pintada() { return pintada; } };
})();

// ---------- pestañas TV / Radios ----------
let modo = "tv";
function cambiarModo(m) {
  modo = m;
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.m === m));
  $("hero").hidden = $("filas").hidden = m !== "tv";
  $("radios").hidden = m !== "radio";
  $("resultados").hidden = true; $("buscar").hidden = true; $("q").value = "";
  $("q").placeholder = m === "tv" ? "Buscar canal…" : "Buscar radio de cualquier país…";
  if (m === "radio" && !Radios.pintada) Radios.pintar();
  scrollTo(0, 0);
  guardado.set("modo", m);
}
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => cambiarModo(b.dataset.m));
if (guardado.get("modo", "tv") === "radio") cambiarModo("radio");
