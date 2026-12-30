/* Adhani — horarios de oración, Qibla, registro de rezos y tasbih.
   Todo queda guardado en el teléfono (localStorage). Sin cuenta. */
(() => {
"use strict";
const A = window.adhan;
const $ = s => document.querySelector(s);
const KEY = "adhani.v1";
/* TEMPORAL: botón para grabar el video que pide Google Play (servicio en primer plano). Poner en false y compilar de nuevo después. */
const VIDEO_GOOGLE = false;
const PR = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const FIVE = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

/* ---------- estado guardado ---------- */
const DEF = {
  lang: null, lat: null, lon: null, place: "", cc: "", tz: "", method: "auto", madhab: null,
  azan: { fajr: "azan", dhuhr: "azan", asr: "azan", maghrib: "azan", isha: "azan", sunrise: "silent" },
  fmt: "auto", ram: "auto", log: {}, exc: {}, fast: {}, excOn: false,
  tas: { n: 0, d: 0, goal: 33 }, done: false, ramOff: 0, tara: {}, juz: {}, suhAl: true, qLast: null, qBm: [], qFs: 30, qGoal: 10, qTime: {}, duaN: {}, qTrOn: true, qTr: {}, qRec: 0, azLen: "full"
};
let S;
try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { S = Object.assign({}, DEF); }
window.__adhaniResched = () => { try { if (S.done && window.AdhaniNative && AdhaniNative.schedule) AdhaniNative.schedule(S, times, FIVE); } catch (e) {} };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} if (S.done && window.AdhaniNative && AdhaniNative.schedule) AdhaniNative.schedule(S, times, FIVE); };

/* ---------- idioma ---------- */
const guessLang = () => {
  const l = (navigator.language || "en").slice(0, 2).toLowerCase();
  return T[l] ? l : "en";
};
const t = k => { const l = S.lang || guessLang(); return (T[l] && T[l][k]) || T.en[k] || k; };
window.__t = t;
function applyLang() {
  const l = S.lang || guessLang();
  document.documentElement.lang = l;
  document.documentElement.dir = RTL.includes(l) ? "rtl" : "ltr";
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
}

/* ---------- país y método de cálculo ---------- */
const TZ_CC = {
  "Europe/Istanbul":"TR","Asia/Karachi":"PK","Asia/Kolkata":"IN","Asia/Calcutta":"IN","Asia/Dhaka":"BD","Asia/Jakarta":"ID","Asia/Makassar":"ID","Asia/Jayapura":"ID","Asia/Pontianak":"ID",
  "Asia/Kuala_Lumpur":"MY","Asia/Kuching":"MY","Asia/Singapore":"SG","Asia/Brunei":"BN","Asia/Riyadh":"SA","Asia/Aden":"YE","Asia/Muscat":"OM","Asia/Bahrain":"BH","Asia/Dubai":"AE",
  "Asia/Qatar":"QA","Asia/Kuwait":"KW","Africa/Cairo":"EG","Asia/Tehran":"IR","Asia/Kabul":"AF","Asia/Amman":"JO","Asia/Baghdad":"IQ","Asia/Damascus":"SY","Asia/Beirut":"LB",
  "Asia/Gaza":"PS","Asia/Hebron":"PS","Africa/Khartoum":"SD","Africa/Tripoli":"LY","Africa/Casablanca":"MA","Africa/Algiers":"DZ","Africa/Tunis":"TN","Europe/London":"GB",
  "Asia/Tashkent":"UZ","Asia/Almaty":"KZ","Asia/Dushanbe":"TJ","Asia/Bishkek":"KG","Asia/Ashgabat":"TM","Europe/Sarajevo":"BA","Europe/Tirane":"AL","Asia/Baku":"AZ"
};
const ccGuess = () => {
  if (S.cc) return S.cc;
  const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "");
  if (TZ_CC[tz]) return TZ_CC[tz];
  if (/^America\/(New_York|Chicago|Denver|Los_Angeles|Phoenix|Detroit|Anchorage)/.test(tz)) return "US";
  if (/^America\/(Toronto|Vancouver|Edmonton|Winnipeg|Halifax)/.test(tz)) return "CA";
  return "";
};
const METHODS = {
  MuslimWorldLeague: "Muslim World League", UmmAlQura: "Umm al-Qura (Makkah)", Egyptian: "Egyptian General Authority",
  Karachi: "University of Islamic Sciences, Karachi", Dubai: "Dubai", Qatar: "Qatar", Kuwait: "Kuwait",
  MoonsightingCommittee: "Moonsighting Committee", NorthAmerica: "ISNA (North America)", Singapore: "Singapore · Malaysia · Indonesia",
  Turkey: "Diyanet (Turkey)", Tehran: "Tehran", Morocco: "Morocco (19° / 17°)"
};
const CC_METHOD = {
  SA:"UmmAlQura",YE:"UmmAlQura",OM:"UmmAlQura",BH:"UmmAlQura",AE:"Dubai",QA:"Qatar",KW:"Kuwait",
  EG:"Egyptian",SY:"Egyptian",LB:"Egyptian",JO:"Egyptian",PS:"Egyptian",SD:"Egyptian",LY:"Egyptian",IQ:"Egyptian",
  TR:"Turkey",AZ:"Turkey",PK:"Karachi",IN:"Karachi",BD:"Karachi",AF:"Karachi",
  MY:"Singapore",SG:"Singapore",ID:"Singapore",BN:"Singapore",IR:"Tehran",MA:"Morocco",
  US:"MoonsightingCommittee",CA:"MoonsightingCommittee",GB:"MoonsightingCommittee"
};
const HANAFI_CC = ["PK","IN","BD","AF","KZ","UZ","TJ","KG","TM","BA","AL","XK","MK"];
const methodName = () => S.method === "auto" ? (CC_METHOD[ccGuess()] || "MuslimWorldLeague") : S.method;
function params(date) {
  const m = methodName();
  let p;
  if (m === "Morocco") { p = A.CalculationMethod.Other(); p.fajrAngle = 19; p.ishaAngle = 17; }
  else p = (A.CalculationMethod[m] || A.CalculationMethod.MuslimWorldLeague)();
  p.madhab = S.madhab === "hanafi" ? A.Madhab.Hanafi : A.Madhab.Shafi;
  if (Math.abs(S.lat) > 48) p.highLatitudeRule = A.HighLatitudeRule.SeventhOfTheNight;
  p.polarCircleResolution = A.PolarCircleResolution.AqrabYaum;
  // Umm al-Qura: en Ramadán el Isha es 30 minutos más tarde (2 horas después del Maghrib)
  if (m === "UmmAlQura" && hijriMonth(date) === 9) p.adjustments.isha = 30;
  return p;
}
function times(date) {
  if (S.lat == null) return null;
  const pt = new A.PrayerTimes(new A.Coordinates(S.lat, S.lon), date, params(date));
  const o = {}; PR.forEach(k => o[k] = pt[k]); return o;
}

/* ---------- fechas ---------- */
const dkey = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
// El ajuste de luna corre la fecha hijri: +1 = Ramadán empieza un día después en tu país
const hShift = d => addDays(d, -(S.ramOff || 0));
function hijriParts(d) {
  try {
    const p = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { day: "numeric", month: "numeric" }).formatToParts(hShift(d));
    const g = k => +((p.find(x => x.type === k) || {}).value || "0").replace(/\D/g, "");
    return { m: g("month"), d: g("day") };
  } catch (e) { return { m: 0, d: 0 }; }
}
const hijriMonth = d => hijriParts(d).m;
function hijriText(d) {
  try { return new Intl.DateTimeFormat((S.lang || "en") + "-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }).format(hShift(d)); } catch (e) { return ""; }
}
// Datos del Ramadán actual o del próximo
function ramInfo(now) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12);
  const h = hijriParts(today);
  let start, daysTo = 0;
  if (h.m === 9) start = addDays(today, -(h.d - 1));
  else {
    for (let i = 1; i < 400; i++) { const x = addDays(today, i), q = hijriParts(x); if (q.m === 9 && q.d === 1) { start = x; daysTo = i; break; } }
  }
  // "Modo Ramadán: Activado" fuera de Ramadán: se muestra como si hoy fuera el día 1
  if (S.ram === "on" && h.m !== 9) return { inR: true, day: 1, start: today, len: 30, daysTo: 0, eid: false };
  if (!start) return { inR: false, daysTo: 999, len: 30, day: 0, start: today, eid: false };
  let len = 29; while (len < 31 && hijriParts(addDays(start, len)).m === 9) len++;
  return { inR: h.m === 9, day: h.m === 9 ? h.d : 0, start, len, daysTo, eid: h.m === 10 && h.d <= 3 };
}
const gregText = d => new Intl.DateTimeFormat(S.lang || "en", { weekday: "long", day: "numeric", month: "long" }).format(d);
function hm(d) {
  const o = { hour: "2-digit", minute: "2-digit" };
  if (S.fmt !== "auto") o.hour12 = S.fmt === "12";
  if (S.tz) o.timeZone = S.tz;
  return new Intl.DateTimeFormat(S.lang || "en", o).format(d);
}
const isRamadan = d => S.ram === "on" || (S.ram === "auto" && hijriMonth(d) === 9);
window.__isRamadan = d => isRamadan(d);
const fmtN = (k, o) => t(k).replace("{n}", o.n).replace("{m}", o.m);

/* ---------- pequeños dibujos ---------- */
const ICO = {
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12l4 4 10-10"/></svg>',
  azan: '<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
  beep: '<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
  silent: '<svg viewBox="0 0 24 24"><path d="M11 5L6 9H3v6h3l5 4z"/><path d="M16 9l5 6M21 9l-5 6"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="4"/><path d="M12 4v3M4.9 7.9l2 2M19.1 7.9l-2 2M2 18h20"/></svg>'
};
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

/* ---------- INICIO ---------- */
function nextPrayer(now) {
  const tt = times(now);
  for (const k of FIVE) if (tt[k] > now) return { k, at: tt[k] };
  const tm = times(addDays(now, 1));
  return { k: "fajr", at: tm.fajr };
}
function currentPrayer(now, tt) {
  let cur = null;
  for (const k of FIVE) if (tt[k] <= now) cur = k;
  return cur;
}
function heroTarget(now) {
  if (!isRamadan(now)) { const nx = nextPrayer(now); return { lbl: "next", k: nx.k, at: nx.at }; }
  const tt = times(now);
  if (now < tt.fajr) return { lbl: "suhoorIn", k: "fajr", at: tt.fajr };
  if (now < tt.maghrib) return { lbl: "iftarIn", k: "maghrib", at: tt.maghrib };
  return { lbl: "suhoorIn", k: "fajr", at: times(addDays(now, 1)).fajr };
}
let viewOff = 0; // 0 = hoy; otros días con la tira de arriba
function dayStrip(now) {
  let h = "";
  for (let i = -3; i <= 3; i++) {
    const d = addDays(now, i);
    h += `<button class="dchip ${i === viewOff ? "on" : ""} ${i === 0 ? "tdy" : ""}" data-off="${i}"><small>${new Intl.DateTimeFormat(S.lang || "en", { weekday: "short" }).format(d)}</small><b>${d.getDate()}</b></button>`;
  }
  return `<div class="dstrip">${h}</div>`;
}
function renderHome() {
  const now = new Date(), nx = heroTarget(now), ram = isRamadan(now), ri = ramInfo(now);
  const vd = addDays(now, viewOff), tt = times(viewOff ? new Date(vd.getFullYear(), vd.getMonth(), vd.getDate(), 12) : now);
  const cur = viewOff ? null : currentPrayer(now, tt);
  const day = S.log[dkey(now)] || {};
  const rows = PR.map(k => {
    const past = !viewOff && tt[k] <= now && k !== cur;
    if (k === "sunrise") return `<div class="row sun"><span class="ico">${ICO.sun}</span><span class="n">${t(k)}</span><span class="t">${hm(tt[k])}</span></div>`;
    const on = day[k];
    return `<div class="row ${k === cur ? "now" : ""} ${past ? "past" : ""}">
      ${viewOff ? `<span class="chk" style="visibility:hidden"></span>` : `<button class="chk ${on ? "on" : ""}" data-mark="${k}" aria-label="${t("prayed")}">${ICO.check}</button>`}
      <span class="n">${t(k)}</span>
      <button class="ico bell" data-bell="${k}">${ICO[S.azan[k] || "azan"]}</button>
      <span class="t">${hm(tt[k])}</span></div>`;
  }).join("");
  let ramHtml = "";
  if (ram) {
    const tom = times(addDays(now, 1));
    const suh = tt.fajr > now ? tt.fajr : tom.fajr;
    ramHtml = `<div class="ramrow"><div><small>${t("suhoor")}</small><b>${hm(suh)}</b></div><div><small>${t("iftar")}</small><b>${hm(tt.maghrib)}</b></div></div>`;
  }
  $("#s-home").innerHTML = `
    <div class="hero ${ram ? "ram" : ""}">
      <div class="place">${ICO.pin}<span>${esc(S.place || (S.lat.toFixed(2) + ", " + S.lon.toFixed(2)))}</span></div>
      <div class="dates">${esc(gregText(now))} · ${esc(hijriText(now))}</div>
      ${ram && ri.day ? `<div class="rday">${fmtN("rDay", { n: ri.day })}</div>` : ""}
      <div class="nextl">${t(nx.lbl)}</div>
      <div class="nextn">${nx.lbl === "next" ? t(nx.k) : t(nx.lbl === "iftarIn" ? "iftar" : "suhoor")}</div>
      <div class="nextt">${hm(nx.at)}</div>
      <div class="count" id="cd"></div>
      ${ramHtml}
    </div>
    ${(ram || ri.eid || ri.daysTo <= 60) ? `<button class="rcard" id="openR">
      <span>${ri.eid ? t("eid") : ri.inR || ram ? t("rTitle") + " · " + fmtN("rProg", { n: fastCount(ri), m: ri.len }) : fmtN("daysTo", { n: ri.daysTo })}</span><b>${t("rOpen")} ›</b></button>` : ""}
    ${dayStrip(now)}
    ${viewOff ? `<div class="sub" style="margin:0 4px 8px">${esc(gregText(vd))} · ${esc(hijriText(vd))}</div>` : ""}
    <div class="list">${rows}</div>
    <button class="linkrow" id="toMonth">${t("monthT")} ›</button>
    <div class="vod" id="vod"></div>
    <p class="promise">${t("adsPromise")}</p>`;
  const o = $("#openR"); if (o) o.onclick = () => show("ramadan");
  $("#toMonth").onclick = () => show("month");
  renderVod();
  tick();
}
let lastNext = "";
function tick() {
  if (S.lat == null || $("#s-home").hidden) return;
  const now = new Date(), nx = heroTarget(now);
  const id = nx.lbl + nx.at.getTime();
  if (lastNext && id !== lastNext) { lastNext = id; renderHome(); return; }
  lastNext = id;
  let s = Math.max(0, Math.round((nx.at - now) / 1000));
  const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
  const el = $("#cd"); if (el) el.textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
setInterval(tick, 1000);

$("#s-home").addEventListener("click", e => {
  const m = e.target.closest("[data-mark]"), b = e.target.closest("[data-bell]"), dc = e.target.closest("[data-off]");
  if (dc) { viewOff = +dc.dataset.off; renderHome(); return; }
  if (m) {
    const k = dkey(new Date()); S.log[k] = S.log[k] || {};
    S.log[k][m.dataset.mark] = !S.log[k][m.dataset.mark];
    if (navigator.vibrate) navigator.vibrate(15);
    save(); renderHome();
  } else if (b) {
    const order = ["azan", "beep", "silent"], k = b.dataset.bell;
    S.azan[k] = order[(order.indexOf(S.azan[k] || "azan") + 1) % 3];
    save(); renderHome();
  }
});

/* ---------- QIBLA ---------- */
let heading = null, qOn = false, aligned = false;
function qiblaDeg() { return A.Qibla(new A.Coordinates(S.lat, S.lon)); }
function dialSvg(q) {
  let ticks = "";
  for (let i = 0; i < 72; i++) {
    const a = i * 5, big = a % 30 === 0;
    ticks += `<line x1="150" y1="${big ? 14 : 18}" x2="150" y2="${big ? 30 : 26}" stroke="${big ? "#f4efe4" : "#5d7f7d"}" stroke-width="${big ? 2.5 : 1.5}" transform="rotate(${a} 150 150)"/>`;
  }
  const L = (txt, a, col) => `<text x="150" y="52" fill="${col}" font-size="18" font-weight="700" text-anchor="middle" transform="rotate(${a} 150 150)">${txt}</text>`;
  return `<svg viewBox="0 0 300 300" id="dialSvg">
    <defs><radialGradient id="g" cx="50%" cy="45%"><stop offset="0" stop-color="#16484e"/><stop offset="1" stop-color="#0b2a2f"/></radialGradient></defs>
    <circle cx="150" cy="150" r="146" fill="url(#g)" stroke="#e3b866" stroke-opacity=".5" stroke-width="2"/>
    ${ticks}${L("N", 0, "#e07a6b")}${L("E", 90, "#9fb6b4")}${L("S", 180, "#9fb6b4")}${L("W", 270, "#9fb6b4")}
    <g transform="rotate(${q} 150 150)">
      <path d="M150 36 L162 150 L150 140 L138 150 Z" fill="#e3b866"/>
      <path d="M150 264 L162 150 L150 160 L138 150 Z" fill="#e3b866" fill-opacity=".25"/>
      <rect x="138" y="4" width="24" height="24" rx="3" fill="#111" stroke="#e3b866" stroke-width="2"/><rect x="138" y="10" width="24" height="3" fill="#e3b866"/>
    </g>
    <circle cx="150" cy="150" r="7" fill="#f4efe4"/>
  </svg>`;
}
function renderQibla() {
  const q = qiblaDeg();
  $("#s-qibla").innerHTML = `<h1 class="ttl">${t("qibla")}</h1>
    <div class="qwrap">
      <div class="dial" id="dial">${dialSvg(q)}</div>
      <div class="qmsg" id="qmsg"></div>
      <div class="qdeg">${t("qiblaDeg")}: ${Math.round(q)}° · N</div>
      <p class="sub" style="margin-top:14px" id="qhelp">${t("calib")}</p>
      <button class="btn ghost" id="qperm" hidden>${t("compassPerm")}</button>
    </div>`;
  startCompass();
  updateQibla();
}
function onOrient(e) {
  let h = null;
  if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading;
  else if (e.absolute && typeof e.alpha === "number") h = 360 - e.alpha;
  if (h == null) return;
  const so = (screen.orientation && screen.orientation.angle) || 0;
  heading = (h + so + 360) % 360;
  updateQibla();
}
let nativeQ = false, lowAcc = false;
function startCompass() {
  const NC = window.AdhaniNative && AdhaniNative.compass;
  if (NC && NC.ok()) { // Android: brújula del teléfono (la del navegador interno falla en muchos equipos)
    NC.start((h, acc) => {
      heading = h; lowAcc = acc < 2;
      const hp = $("#qhelp"); if (hp && hp.textContent !== t("calib")) hp.textContent = t("calib");
      updateQibla();
    }).then(ok => { nativeQ = ok; if (!ok) webCompass(); });
    setTimeout(() => { if (heading == null && $("#qhelp")) $("#qhelp").textContent = t("noCompass"); }, 2500);
    return;
  }
  webCompass();
}
function stopCompass() { if (nativeQ && window.AdhaniNative) { AdhaniNative.compass.stop(); nativeQ = false; } }
function webCompass() {
  if (qOn) return;
  const go = () => {
    qOn = true;
    if ("ondeviceorientationabsolute" in window) window.addEventListener("deviceorientationabsolute", onOrient);
    else window.addEventListener("deviceorientation", onOrient);
  };
  if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === "function") {
    const b = $("#qperm"); b.hidden = false;
    b.onclick = () => DeviceOrientationEvent.requestPermission().then(r => { if (r === "granted") { b.hidden = true; go(); } }).catch(() => {});
  } else go();
  setTimeout(() => { if (heading == null && $("#qhelp")) $("#qhelp").textContent = t("noCompass"); }, 2500);
}
function updateQibla() {
  const svg = $("#dialSvg"), msg = $("#qmsg");
  if (!svg || !msg) return;
  if (heading == null) { msg.textContent = ""; return; }
  svg.style.transform = `rotate(${-heading}deg)`;
  const diff = ((qiblaDeg() - heading + 540) % 360) - 180;
  const ok = Math.abs(diff) < 5;
  msg.className = "qmsg" + (ok ? " ok" : "");
  msg.textContent = ok ? t("facing") : (diff < 0 ? t("turnL") : t("turnR"));
  if (ok && !aligned && navigator.vibrate) navigator.vibrate(60);
  aligned = ok;
}

/* ---------- MIS REZOS ---------- */
function dayState(k) {
  if (S.exc[k]) return "exc";
  const d = S.log[k] || {}, n = FIVE.filter(p => d[p]).length;
  return n === 5 ? "full" : n ? "part" : "";
}
function streak() {
  let d = new Date(), n = 0;
  if (dayState(dkey(d)) !== "full" && !S.exc[dkey(d)]) d = addDays(d, -1);
  for (let i = 0; i < 3650; i++) {
    const st = dayState(dkey(d));
    if (st === "full") n++; else if (st !== "exc") break;
    d = addDays(d, -1);
  }
  return n;
}
function renderPrayers() {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth();
  const first = new Date(y, m, 1), days = new Date(y, m + 1, 0).getDate();
  const startDow = (first.getDay() + 6) % 7; // lunes primero
  let cal = "";
  for (let i = 0; i < startDow; i++) cal += "<div style='background:none'></div>";
  for (let d = 1; d <= days; d++) {
    const k = dkey(new Date(y, m, d));
    cal += `<div class="${dayState(k)} ${d === now.getDate() ? "tod" : ""}">${d}</div>`;
  }
  const tk = dkey(now);
  const fastN = Object.keys(S.fast).filter(k => S.fast[k] === 1 || S.fast[k] === true).length;
  $("#s-prayers").innerHTML = `<h1 class="ttl">${t("prayers")}</h1>
    <div class="streak"><b>${streak()}</b><div><div>${t("streak")}</div><small class="sub">${esc(hijriText(now))}</small></div></div>
    <div class="sec">${t("month")}</div>
    <div class="cal">${cal}</div>
    <div class="sec">${t("today")}</div>
    <button class="toggle" id="excT"><span class="tx">${t("excused")}<small>${t("excusedD")}</small></span><span class="sw ${S.exc[tk] ? "on" : ""}"></span></button>
    ${isRamadan(now) ? `<div class="sec">${t("fasting")}</div>
    <button class="toggle" id="fastT"><span class="tx">${t("fastDay")}<small>${fastN} ${t("fasted")}</small></span><span class="sw ${S.fast[tk] === 1 ? "on" : ""}"></span></button>` : ""}`;
  $("#excT").onclick = () => { S.exc[tk] = !S.exc[tk]; save(); renderPrayers(); };
  const f = $("#fastT"); if (f) f.onclick = () => { S.fast[tk] = S.fast[tk] === 1 ? 0 : 1; save(); renderPrayers(); };
}

/* ---------- RAMADÁN ---------- */
function fastCount(ri) {
  let n = 0; for (let i = 0; i < ri.len; i++) if (S.fast[dkey(addDays(ri.start, i))] === 1) n++; return n;
}
function shareText(txt) {
  if (navigator.share) navigator.share({ text: txt }).catch(() => {});
  else if (navigator.clipboard) navigator.clipboard.writeText(txt);
}
function renderRamadan() {
  const now = new Date(), ri = ramInfo(now), tk = dkey(now);
  const dayN = ri.inR ? ri.day : 0;
  let rows = "";
  for (let i = 0; i < ri.len; i++) {
    const d = addDays(ri.start, i), k = dkey(d), tt = times(d), st = S.fast[k];
    const past = d <= now;
    rows += `<div class="rrow ${k === tk ? "tod" : ""} ${i >= 20 ? "l10" : ""}" ${past ? `data-f="${k}"` : ""}>
      <span class="rn">${i + 1}</span><span class="rd">${new Intl.DateTimeFormat(S.lang || "en", { day: "numeric", month: "short" }).format(d)}</span>
      <span class="rt">${hm(tt.fajr)}</span><span class="rt">${hm(tt.maghrib)}</span>
      <span class="rs ${st === 1 ? "ok" : st === 2 ? "miss" : ""}"></span></div>`;
  }
  const duas = DUAS.map(d => `<div class="dua"><div class="dk">${t(d.k)}</div><div class="arabic">${d.ar}</div>
      <div class="dtl">${d.tl}</div>${t(d.t) ? `<div class="dtx">${t(d.t)}</div>` : ""}${d.src ? `<small class="sub">${d.src}</small>` : ""}
      <button class="pill" data-share="${d.k}">${t("share")}</button></div>`).join("");
  const top = ri.eid
    ? `<div class="rhero"><div class="rbig">${t("eid")}</div><div class="sub">${t("eidSub")}</div><button class="btn" id="shEid">${t("share")}</button></div>`
    : ri.inR
      ? `<div class="rhero"><div class="rbig">${fmtN("rDay", { n: dayN })}</div>
          <div class="bar"><i style="width:${Math.round(dayN / ri.len * 100)}%"></i></div>
          <div class="sub">${fmtN("rProg", { n: fastCount(ri), m: ri.len })}</div>
          ${dayN > 20 ? `<div class="l10t">${t("last10")}</div>` : ""}</div>`
      : `<div class="rhero"><div class="rbig">${fmtN("daysTo", { n: ri.daysTo })}</div>
          <div class="sub">${new Intl.DateTimeFormat(S.lang || "en", { day: "numeric", month: "long", year: "numeric" }).format(ri.start)}</div></div>`;
  const todayBox = ri.inR ? `<div class="sec">${t("today")}</div>
    <button class="toggle" id="rFast"><span class="tx">${t("rFast")}<small>${S.fast[tk] === 2 ? t("fastMiss") : S.fast[tk] === 1 ? t("fastOk") : "—"}</small></span>
      <span class="seg"><b class="${S.fast[tk] === 1 ? "on" : ""}">✓</b><b class="${S.fast[tk] === 2 ? "on" : ""}">↺</b></span></button>
    <button class="toggle" id="rTara" style="margin-top:8px"><span class="tx">${t("tarawih")}</span><span class="sw ${S.tara[tk] ? "on" : ""}"></span></button>
    <button class="toggle" id="rJuz" style="margin-top:8px"><span class="tx">${t("qRead")}<small>${fmtN("qJuz", { n: Math.min(dayN, 30) })} · ${fmtN("qProg", { n: Object.keys(S.juz).filter(j => S.juz[j]).length })}</small></span><span class="sw ${S.juz[Math.min(dayN, 30)] ? "on" : ""}"></span></button>
    <button class="btn ghost" id="rOpenJuz">${t("openJuz")} (${fmtN("juzN", { n: Math.min(dayN, 30) })})</button>` : "";
  $("#s-ramadan").innerHTML = `<button class="backb" id="rBack">‹ ${t("back")}</button>
    <div class="hero ram rmini"><h1 class="ttl" style="margin:0">${t("rTitle")}</h1>${top}</div>
    ${todayBox}
    <div class="sec">${t("duas")}</div>${duas}
    <div class="sec" style="display:flex;align-items:center"><span style="flex:1">${t("rCal")}</span><button class="pill" id="shCal">${t("share")}</button></div>
    <div class="rtable"><div class="rrow rh"><span class="rn">#</span><span class="rd"></span><span class="rt">${t("suhoor").split(" (")[0]}</span><span class="rt">${t("iftar")}</span><span class="rs"></span></div>${rows}</div>
    <div class="sec">${t("settings")}</div>
    <div class="set">
      <div><span class="k">${t("rOffset")}</span></div>
      <div>${seg("ramOff", [["-1", t("offMinus")], ["0", t("offZero")], ["1", t("offPlus")]], String(S.ramOff || 0))}</div>
      <button id="rAl"><span class="k">${t("suhoorAlarm")}</span><span class="sw ${S.suhAl ? "on" : ""}"></span></button>
    </div>`;
  $("#rBack").onclick = () => show("home");
  const f = $("#rFast"); if (f) f.onclick = () => { S.fast[tk] = ((S.fast[tk] || 0) + 1) % 3; save(); renderRamadan(); };
  const ta = $("#rTara"); if (ta) ta.onclick = () => { S.tara[tk] = !S.tara[tk]; save(); renderRamadan(); };
  const jz = $("#rJuz"); if (jz) jz.onclick = () => { const n = Math.min(dayN, 30); S.juz[n] = !S.juz[n]; save(); renderRamadan(); };
  $("#rAl").onclick = () => { S.suhAl = !S.suhAl; save(); renderRamadan(); };
  const oj = $("#rOpenJuz"); if (oj) oj.onclick = () => openJuz(Math.min(dayN, 30));
  const e = $("#shEid"); if (e) e.onclick = () => shareText(`${t("eid")} ${t("eidSub")} — Adhani`);
  $("#shCal").onclick = () => {
    let txt = `${t("rCal")} · ${S.place}\n${t("suhoor")} / ${t("iftar")}\n`;
    for (let i = 0; i < ri.len; i++) { const d = addDays(ri.start, i), tt = times(d); txt += `${i + 1}. ${dkey(d)}  ${hm(tt.fajr)}  ${hm(tt.maghrib)}\n`; }
    shareText(txt + "— Adhani");
  };
}
$("#s-ramadan").addEventListener("click", e => {
  const r = e.target.closest("[data-f]"), sh = e.target.closest("[data-share]"), sg = e.target.closest("[data-set=ramOff]");
  if (r) { const k = r.dataset.f; S.fast[k] = ((S.fast[k] || 0) + 1) % 3; save(); renderRamadan(); }
  else if (sh) { const d = DUAS.find(x => x.k === sh.dataset.share); shareText(`${t(d.k)}\n\n${d.ar}\n${d.tl}\n${t(d.t)}\n— Adhani`); }
  else if (sg) { S.ramOff = +sg.dataset.v; save(); renderRamadan(); }
});

/* ---------- TASBIH ---------- */
const DHIKR = [
  { ar: "سُبْحَانَ ٱللَّٰهِ", tr: "SubhanAllah" },
  { ar: "ٱلْحَمْدُ لِلَّٰهِ", tr: "Alhamdulillah" },
  { ar: "ٱللَّٰهُ أَكْبَرُ", tr: "Allahu Akbar" },
  { ar: "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ", tr: "La ilaha illallah" },
  { ar: "أَسْتَغْفِرُ ٱللَّٰهَ", tr: "Astaghfirullah" }
];
function beadsSvg(n) {
  // collar de 33 cuentas en círculo; las ya contadas en dorado
  const k = n % 33 === 0 && n > 0 ? 33 : n % 33; let c = "";
  for (let i = 0; i < 33; i++) {
    const a = (i / 33) * Math.PI * 2 - Math.PI / 2, x = 150 + 122 * Math.cos(a), y = 150 + 122 * Math.sin(a);
    const on = i < k;
    c += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${i === 0 ? 12 : 10}" fill="url(#${on ? "bg" : "bd"})"/>`;
  }
  return `<svg viewBox="0 0 300 300"><defs>
    <radialGradient id="bg" cx="35%" cy="30%"><stop offset="0" stop-color="#fff1c9"/><stop offset=".55" stop-color="#e3b866"/><stop offset="1" stop-color="#7a5520"/></radialGradient>
    <radialGradient id="bd" cx="35%" cy="30%"><stop offset="0" stop-color="#4f7c7a"/><stop offset="1" stop-color="#173b3f"/></radialGradient></defs>
    <circle cx="150" cy="150" r="122" fill="none" stroke="#9fb6b4" stroke-opacity=".35" stroke-width="2"/>${c}</svg>`;
}
function renderTasbih() {
  const d = DHIKR[S.tas.d] || DHIKR[0];
  $("#s-tasbih").innerHTML = back("more") + `<h1 class="ttl">${t("tasbih")}</h1>
    <div class="tas">
      <div class="dhikr">${DHIKR.map((x, i) => `<button class="pill ${i === S.tas.d ? "on" : ""}" data-d="${i}">${x.tr}</button>`).join("")}</div>
      <div class="arabic">${d.ar}</div>
      <div class="beadwrap" id="bead">${beadsSvg(S.tas.n)}<div class="bcount">${S.tas.n}<small>/ ${S.tas.goal}</small></div></div>
      <div class="sub">${t("target")}: <span class="seg" style="display:inline-flex;vertical-align:middle">${[33, 99, 100].map(g => `<button data-g="${g}" class="${S.tas.goal === g ? "on" : ""}">${g}</button>`).join("")}</span></div>
      <button class="btn ghost" id="treset" style="max-width:240px">${t("reset")}</button>
    </div>`;
}
$("#s-tasbih").addEventListener("click", e => {
  const d = e.target.closest("[data-d]"), g = e.target.closest("[data-g]");
  if (e.target.closest("#bead")) {
    S.tas.n++;
    const hit = S.tas.n % S.tas.goal === 0;
    if (navigator.vibrate) navigator.vibrate(hit ? [80, 60, 80] : 12);
    save(); $("#bead").innerHTML = beadsSvg(S.tas.n) + `<div class="bcount">${S.tas.n}<small>/ ${S.tas.goal}</small></div>`;
    $("#bead").classList.remove("pulse"); void $("#bead").offsetWidth; $("#bead").classList.add("pulse"); return;
  }
  if (d) { S.tas.d = +d.dataset.d; S.tas.n = 0; }
  else if (g) S.tas.goal = +g.dataset.g;
  else if (e.target.closest("#treset")) S.tas.n = 0;
  else return;
  save(); renderTasbih();
});

/* ---------- AJUSTES ---------- */
function seg(name, opts, cur) {
  return `<span class="seg">${opts.map(([v, l]) => `<button data-set="${name}" data-v="${v}" class="${cur === v ? "on" : ""}">${l}</button>`).join("")}</span>`;
}
function renderSettings() {
  const mOpts = `<option value="auto">${t("methodAuto")} (${METHODS[CC_METHOD[ccGuess()] || "MuslimWorldLeague"]})</option>` +
    Object.entries(METHODS).map(([k, v]) => `<option value="${k}" ${S.method === k ? "selected" : ""}>${v}</option>`).join("");
  $("#s-settings").innerHTML = back("more") + `<h1 class="ttl">${t("settings")}</h1>
    <div class="set">
      <div><span class="k">${t("language")}</span><select id="selLang">${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${S.lang === k ? "selected" : ""}>${v}</option>`).join("")}</select></div>
      <button id="chgLoc"><span class="k">${t("location")}</span><span class="v">${esc(S.place || "")} ›</span></button>
      <div><span class="k">${t("method")}</span><select id="selMethod">${mOpts}</select></div>
      <div><span class="k">${t("madhab")}</span>${seg("madhab", [["shafi", t("shafi").split(" (")[0]], ["hanafi", t("hanafi")]], S.madhab)}</div>
      <div><span class="k">${t("timeFmt")}</span>${seg("fmt", [["auto", t("auto")], ["24", "24h"], ["12", "12h"]], S.fmt)}</div>
      <div><span class="k">${t("ramadan")}</span>${seg("ram", [["auto", t("auto")], ["on", t("on")], ["off", t("off")]], S.ram)}</div>
    </div>
    <div class="sec">${t("azanPer")}</div>
    <div class="set">${FIVE.map(k => `<div><span class="k">${t(k)}</span>${seg("az:" + k, [["azan", t("azanOn")], ["beep", t("beep")], ["silent", t("silent")]], S.azan[k])}</div>`).join("")}
      <div><span class="k">${t("azLen")}</span>${seg("azLen", [["full", t("azFull")], ["short", t("azShort")]], S.azLen || "full")}</div>
      <button id="testAz"><span class="k">${t("testAzan")}</span><span class="v">▶</span></button>
      ${VIDEO_GOOGLE && window.AdhaniNative && AdhaniNative.azanAhora ? `<button id="vidAz"><span class="k">🎬 Azan con notificación (video para Google)</span><span class="v">▶</span></button>` : ""}
    </div>
    <button class="buy" id="buy">${t("removeAds")}<small>${t("removeAdsD")}</small></button>
    <p class="promise">${t("adsPromise")}</p>
    <p class="promise"><a href="privacy.html" style="color:var(--mute)">${t("privacy")}</a> · Adhani 1.0</p>`;
  $("#selLang").onchange = e => { S.lang = e.target.value; save(); applyLang(); renderAll(); };
  $("#selMethod").value = S.method;
  $("#selMethod").onchange = e => { S.method = e.target.value; save(); renderSettings(); };
  $("#chgLoc").onclick = () => pickLocation();
  $("#testAz").onclick = () => playAzan();
  if ($("#vidAz")) $("#vidAz").onclick = () => AdhaniNative.azanAhora(S, nextPrayer(new Date()).k);
  $("#buy").onclick = () => { if (window.AdhaniAds) AdhaniAds.buy(); };
}
$("#s-settings").addEventListener("click", e => {
  const b = e.target.closest("[data-set]"); if (!b) return;
  const n = b.dataset.set, v = b.dataset.v;
  if (n.startsWith("az:")) S.azan[n.slice(3)] = v; else S[n] = v;
  save(); renderSettings();
});

/* ---------- AZAN (sonido de prueba) ---------- */
let azAudio = null;
function playAzan() {
  if (azAudio && !azAudio.paused) { azAudio.pause(); azAudio.currentTime = 0; return false; }
  const f = S.azLen === "short" ? "azan-corto.mp3" : "azan.mp3";
  if (!azAudio || !azAudio.src.endsWith(f)) azAudio = new Audio(f);
  azAudio.play().catch(() => chime());
  return true;
}
function chime() { // si todavía no está el archivo del Azan, suena un aviso suave
  try {
    const c = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = c.createOscillator(), g = c.createGain(); o.frequency.value = f; o.type = "sine";
      g.gain.setValueAtTime(0, c.currentTime + i * .35); g.gain.linearRampToValueAtTime(.25, c.currentTime + i * .35 + .05);
      g.gain.exponentialRampToValueAtTime(.001, c.currentTime + i * .35 + 1.4);
      o.connect(g); g.connect(c.destination); o.start(c.currentTime + i * .35); o.stop(c.currentTime + i * .35 + 1.5);
    });
  } catch (e) {}
}

/* ---------- UBICACIÓN ---------- */
function locate() {
  return new Promise((ok, no) => {
    if (!navigator.geolocation) return no();
    navigator.geolocation.getCurrentPosition(p => {
      S.lat = +p.coords.latitude.toFixed(5); S.lon = +p.coords.longitude.toFixed(5); S.tz = ""; save();
      placeName().finally(ok);
    }, no, { enableHighAccuracy: true, timeout: 15000, maximumAge: 600000 });
  });
}
function placeName() {
  const u = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${S.lat}&longitude=${S.lon}&localityLanguage=${S.lang || "en"}`;
  return fetch(u).then(r => r.json()).then(j => {
    S.place = [j.city || j.locality, j.countryName].filter(Boolean).join(", ");
    if (j.countryCode) S.cc = j.countryCode;
    if (!S.madhab) S.madhab = HANAFI_CC.includes(S.cc) ? "hanafi" : "shafi";
    save();
  }).catch(() => { S.place = S.lat.toFixed(2) + ", " + S.lon.toFixed(2); save(); });
}

/* ---------- BUSCAR CIUDAD (cuando no hay GPS, por ejemplo en la computadora) ---------- */
function cityBox() {
  return `<p class="sub" style="text-align:center;margin:22px 0 10px">${t("orCity")}</p>
    <input id="city" class="inp" type="search" autocomplete="off" placeholder="${t("cityPh")}">
    <div id="cres"></div>`;
}
function bindCity(done) {
  const inp = $("#city"), out = $("#cres"); let tm = null, seq = 0;
  inp.oninput = () => {
    clearTimeout(tm);
    const q = inp.value.trim(); if (q.length < 2) { out.innerHTML = ""; return; }
    tm = setTimeout(() => {
      const my = ++seq;
      fetch(`https://geocoding-api.open-meteo.com/v1/search?count=8&language=${S.lang || "en"}&name=${encodeURIComponent(q)}`)
        .then(r => r.json()).then(j => {
          if (my !== seq) return;
          const rs = j.results || [];
          out.innerHTML = rs.length ? rs.map((r, i) => `<button class="opt" data-i="${i}">${esc(r.name)}<small>${esc([r.admin1, r.country].filter(Boolean).join(", "))}</small></button>`).join("")
            : `<p class="sub" style="text-align:center">${t("noRes")}</p>`;
          out.querySelectorAll("[data-i]").forEach(b => b.onclick = () => {
            const r = rs[+b.dataset.i];
            S.lat = +r.latitude.toFixed(5); S.lon = +r.longitude.toFixed(5);
            S.place = [r.name, r.country].filter(Boolean).join(", ");
            S.cc = (r.country_code || "").toUpperCase(); S.tz = r.timezone || "";
            if (!S.madhab) S.madhab = HANAFI_CC.includes(S.cc) ? "hanafi" : "shafi";
            save(); done();
          });
        }).catch(() => { out.innerHTML = `<p class="err">${t("noRes")}</p>`; });
    }, 350);
  };
}
function pickLocation() {
  const o = $("#onb"); o.hidden = false;
  o.innerHTML = `<div class="logo"></div><h2>${t("locTitle")}</h2>
    <div class="body"><button class="btn" id="gps">${t("useGps")}</button><div class="err" id="er"></div>${cityBox()}</div>
    <button class="btn ghost" id="cancel">✕</button>`;
  const close = () => { o.hidden = true; renderAll(); };
  $("#gps").onclick = () => { $("#gps").textContent = t("locating"); locate().then(close).catch(() => { $("#gps").textContent = t("useGps"); $("#er").textContent = t("locError"); }); };
  $("#cancel").onclick = () => { o.hidden = true; };
  bindCity(close);
}

/* ---------- PRIMERA VEZ ---------- */
let step = 0;
function renderOnb() {
  const o = $("#onb"); o.hidden = false;
  const dots = `<div class="dots">${[0, 1, 2, 3].map(i => `<i class="${i === step ? "on" : ""}"></i>`).join("")}</div>`;
  if (step === 0) {
    const cur = S.lang || guessLang();
    o.innerHTML = `${dots}<div class="logo"></div><h2>Adhani</h2><p>${t("welcomeSub")}</p>
      <div class="body"><p style="margin-bottom:12px">${t("chooseLang")}</p>
      <div class="langs">${Object.entries(LANGS).map(([k, v]) => `<button class="opt ${cur === k ? "on" : ""}" data-l="${k}">${v}</button>`).join("")}</div></div>
      <button class="btn" id="nx">${t("cont")}</button>`;
    o.querySelectorAll("[data-l]").forEach(b => b.onclick = () => { S.lang = b.dataset.l; save(); applyLang(); renderOnb(); });
    $("#nx").onclick = () => { S.lang = S.lang || cur; save(); step = 1; renderOnb(); };
  } else if (step === 1) {
    o.innerHTML = `${dots}<div class="logo"></div><h2>${t("locTitle")}</h2><p>${t("locSub")}</p>
      <div class="body"><button class="btn" id="nx">${t("useGps")}</button><div class="err" id="er"></div>${cityBox()}</div>`;
    $("#nx").onclick = () => {
      const b = $("#nx"); b.disabled = true; b.textContent = t("locating"); $("#er").textContent = "";
      locate().then(() => { step = 2; renderOnb(); }).catch(() => { b.disabled = false; b.textContent = t("useGps"); $("#er").textContent = t("locError"); });
    };
    bindCity(() => { step = 2; renderOnb(); });
  } else if (step === 2) {
    if (!S.madhab) S.madhab = HANAFI_CC.includes(ccGuess()) ? "hanafi" : "shafi";
    o.innerHTML = `${dots}<div class="logo"></div><h2>${t("asrTitle")}</h2><p>${t("asrSub")}</p>
      <div class="body">
        <button class="opt ${S.madhab === "shafi" ? "on" : ""}" data-m="shafi">${t("shafi")}<small>${t("shafiD")}</small></button>
        <button class="opt ${S.madhab === "hanafi" ? "on" : ""}" data-m="hanafi">${t("hanafi")}<small>${t("hanafiD")}</small></button>
      </div><button class="btn" id="nx">${t("cont")}</button>`;
    o.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { S.madhab = b.dataset.m; save(); renderOnb(); });
    $("#nx").onclick = () => { step = 3; renderOnb(); };
  } else {
    o.innerHTML = `${dots}<div class="logo"></div><h2>${t("azanTitle")}</h2><p>${t("azanSub")}</p>
      <div class="body"><button class="btn ghost" id="pl">▶ ${t("testAzan")}</button></div>
      <button class="btn" id="nx">${t("start")}</button>`;
    $("#pl").onclick = () => { const on = playAzan(); $("#pl").textContent = on ? "■ " + t("stop") : "▶ " + t("testAzan"); };
    $("#nx").onclick = () => {
      if (azAudio) azAudio.pause();
      if (window.AdhaniNative && AdhaniNative.requestNotifications) AdhaniNative.requestNotifications();
      S.done = true; save(); o.hidden = true; start();
    };
  }
}

/* ---------- MÁS ---------- */
const back = to => `<button class="backb" data-back="${to}">‹ ${t("back")}</button>`;
document.addEventListener("click", e => { const b = e.target.closest("[data-back]"); if (b) show(b.dataset.back); });
function renderMore() {
  const items = [["tasbih", "tasbih"], ["duas", "duasT"], ["month", "monthT"], ["fix", "fixT"], ["settings", "settings"]];
  $("#s-more").innerHTML = `<h1 class="ttl">${t("more")}</h1><div class="set">${items.map(([k, l]) => `<button data-go="${k}"><span class="k">${t(l)}</span><span class="v">›</span></button>`).join("")}</div>
    <div id="adsMore">${window.AdhaniAds ? AdhaniAds.moreHTML() : ""}</div>
    <p class="promise">${t("adsPromise")}</p>`;
}
$("#s-more").addEventListener("click", e => { const g = e.target.closest("[data-go]"); if (g) show(g.dataset.go); });

/* ---------- SÚPLICAS ---------- */
function renderDuas() {
  $("#s-duas").innerHTML = back("more") + `<h1 class="ttl">${t("duasT")}</h1>` + DAILY_DUAS.map(d => {
    const c = S.duaN[d.k] || 0;
    return `<div class="dua"><div class="dk">${t(d.k)}${d.n > 1 ? ` · ${t("times3")}` : ""}</div><div class="arabic">${d.ar}</div>
      <div class="dtl">${d.tl}</div>${t(d.t) ? `<div class="dtx">${t(d.t)}</div>` : ""}<small class="sub">${d.src}</small>
      <div style="display:flex;gap:8px;margin-top:8px"><button class="pill" data-cnt="${d.k}">${c}${d.n > 1 ? " / " + d.n : ""} ✓</button><button class="pill" data-sh="${d.k}">${t("share")}</button></div></div>`;
  }).join("");
}
$("#s-duas").addEventListener("click", e => {
  const c = e.target.closest("[data-cnt]"), sh = e.target.closest("[data-sh]");
  if (c) { const d = DAILY_DUAS.find(x => x.k === c.dataset.cnt); S.duaN[d.k] = ((S.duaN[d.k] || 0) + 1) % (d.n + 1); if (navigator.vibrate) navigator.vibrate(12); save(); renderDuas(); }
  else if (sh) { const d = DAILY_DUAS.find(x => x.k === sh.dataset.sh); shareText(`${t(d.k)}\n\n${d.ar}\n${d.tl}\n${t(d.t)}\n(${d.src})\n— Adhani`); }
});

/* ---------- HORARIO DEL MES ---------- */
let monthOff = 0;
function renderMonth() {
  const now = new Date(), m0 = new Date(now.getFullYear(), now.getMonth() + monthOff, 1), days = new Date(m0.getFullYear(), m0.getMonth() + 1, 0).getDate();
  let rows = "";
  for (let d = 1; d <= days; d++) {
    const dt = new Date(m0.getFullYear(), m0.getMonth(), d, 12), tt = times(dt);
    rows += `<tr class="${dkey(dt) === dkey(now) ? "tod" : ""}"><td>${d}</td>${PR.map(k => `<td>${hm(tt[k])}</td>`).join("")}</tr>`;
  }
  let mName = new Intl.DateTimeFormat(S.lang || "en", { month: "long", year: "numeric" }).format(m0); mName = mName.charAt(0).toUpperCase() + mName.slice(1);
  $("#s-month").innerHTML = back("more") + `<h1 class="ttl">${t("monthT")}</h1>
    <div class="mnav"><button class="pill" id="mPrev">‹</button><b>${esc(mName)}</b><button class="pill" id="mNext">›</button></div>
    <p class="sub" style="margin:6px 2px 10px">${esc(S.place)} · ${METHODS[methodName()] || ""}</p>
    <div class="mtable"><table><thead><tr><th></th>${PR.map(k => `<th>${t(k)}</th>`).join("")}</tr></thead><tbody>${rows}</tbody></table></div>
    <button class="btn ghost" id="mPrint">${t("printT")}</button>`;
  $("#mPrev").onclick = () => { monthOff--; renderMonth(); };
  $("#mNext").onclick = () => { monthOff++; renderMonth(); };
  $("#mPrint").onclick = () => {
    let txt = `${t("monthT")} · ${mName} · ${S.place}\n${PR.map(k => t(k)).join(" | ")}\n`;
    for (let d = 1; d <= days; d++) { const tt = times(new Date(m0.getFullYear(), m0.getMonth(), d, 12)); txt += `${d}: ${PR.map(k => hm(tt[k])).join(" | ")}\n`; }
    if (navigator.share) shareText(txt + "— Adhani"); else window.print();
  };
}

/* ---------- MI AZAN NO SUENA ---------- */
function renderFix() {
  const steps = [1, 2, 3, 4, 5].map(i => `<div class="step"><b>${i}</b><div><div class="stt">${t("fix" + i + "T")}</div><div class="sub">${t("fix" + i + "D")}</div>
    ${i === 1 ? `<button class="btn" id="fixPlay" style="margin-top:10px">▶ ${t("testAzan")}</button>` : ""}
    ${i === 2 && window.AdhaniNative && AdhaniNative.openSettings ? `<button class="btn ghost" data-ns="app">${t("change")}</button>` : ""}
    ${i === 3 && window.AdhaniNative && AdhaniNative.openSettings ? `<button class="btn ghost" data-ns="battery">${t("change")}</button>` : ""}</div></div>`).join("");
  $("#s-fix").innerHTML = back("more") + `<h1 class="ttl">${t("fixT")}</h1>${steps}`;
  $("#fixPlay").onclick = () => { const on = playAzan(); $("#fixPlay").textContent = on ? "■ " + t("stop") : "▶ " + t("testAzan"); };
  document.querySelectorAll("[data-ns]").forEach(b => b.onclick = () => AdhaniNative.openSettings(b.dataset.ns));
}

/* ---------- CORÁN ---------- */
// Texto: Tanzil Project (tanzil.net), Uthmani, vía AlQuran Cloud. Se guarda en el teléfono después de la primera descarga.
const Q_URL = "https://api.alquran.cloud/v1/quran/quran-uthmani";
let QD = null, qLoading = null;
function loadQuran() {
  if (QD) return Promise.resolve(QD);
  if (qLoading) return qLoading;
  const get = async () => {
    let r = null;
    try { if (window.caches) { const c = await caches.open("adhani-quran-v1"); r = await c.match(Q_URL); if (!r) { await c.add(Q_URL); r = await c.match(Q_URL); } } } catch (e) { r = null; }
    if (!r) r = await fetch(Q_URL);
    const j = await r.json();
    QD = j.data.surahs; return QD;
  };
  qLoading = get().finally(() => { qLoading = null; });
  return qLoading;
}
const arNum = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const BASM = "بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ";
let qView = { s: 0, a: 0 }, qq = "";
function todayGoal() { return Math.floor((S.qTime[dkey(new Date())] || 0) / 60); }
function renderQuran() {
  const el = $("#s-quran");
  if (qView.s) return renderReader();
  el.innerHTML = `<h1 class="ttl">${t("quran")}</h1><p class="sub" style="text-align:center;margin-top:40px">${t("loadingQ")}</p>`;
  loadQuran().then(sur => {
    if (qView.s || $("#s-quran").hidden) return;
    const last = S.qLast && sur[S.qLast.s - 1];
    const gp = Math.min(100, Math.round(todayGoal() / S.qGoal * 100));
    const list = sur.filter(x => !qq || (x.englishName + " " + x.name + " " + x.number).toLowerCase().includes(qq.toLowerCase()));
    el.innerHTML = `<h1 class="ttl">${t("quran")}</h1>
      ${last ? `<button class="rcard" data-open="${S.qLast.s}:${S.qLast.a}"><span>${t("lastRead")}<br><small class="sub">${esc(last.englishName)} · ${S.qLast.s}:${S.qLast.a}</small></span><b class="qar">${last.name}</b></button>` : ""}
      <div class="goal"><div style="display:flex;align-items:center"><span style="flex:1">${t("goal")}</span>${seg("qGoal", [["5", "5"], ["10", "10"], ["20", "20"], ["30", "30"]], String(S.qGoal))}</div>
        <div class="bar"><i style="width:${gp}%"></i></div><small class="sub">${fmtN("todayRead", { n: todayGoal(), m: S.qGoal })}</small></div>
      ${S.qBm.length ? `<div class="sec">${t("bookmarks")}</div><div class="bms">${S.qBm.map(b => `<button class="pill" data-open="${b}">${esc(sur[+b.split(":")[0] - 1].englishName)} ${b}</button>`).join("")}</div>` : ""}
      <input class="inp" id="qs" type="search" placeholder="${t("searchSurah")}" value="${esc(qq)}" style="margin-top:16px">
      <div class="list">${list.map(x => `<button class="row srow" data-open="${x.number}:1"><span class="snum">${x.number}</span>
        <span class="n">${esc(x.englishName)}<small class="sub" style="display:block">${fmtN("verses", { n: x.ayahs.length })} · ${t(x.revelationType === "Meccan" ? "meccan" : "medinan")}</small></span><span class="qar">${x.name}</span></button>`).join("")}</div>
      <p class="promise">${t("credits")}: Tanzil Project — tanzil.net · AlQuran Cloud · Quran Foundation</p>`;
    const qs = $("#qs"); qs.oninput = () => { qq = qs.value; const pos = qs.selectionStart; renderQuran(); setTimeout(() => { const n = $("#qs"); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }, 0); };
  }).catch(() => { el.innerHTML = `<h1 class="ttl">${t("quran")}</h1><p class="err" style="margin-top:40px">${t("qError")}</p><button class="btn ghost" id="qRetry">↻</button>`; $("#qRetry").onclick = renderQuran; });
}
$("#s-quran").addEventListener("click", e => {
  const o = e.target.closest("[data-open]"), g = e.target.closest("[data-set=qGoal]"), bm = e.target.closest("[data-bm]");
  if (o) { const [s2, a] = o.dataset.open.split(":").map(Number); openQuran(s2, a); }
  else if (g) { S.qGoal = +g.dataset.v; save(); renderQuran(); }
  else if (bm) {
    const k = bm.dataset.bm, i = S.qBm.indexOf(k);
    if (i >= 0) S.qBm.splice(i, 1); else S.qBm.unshift(k);
    save(); bm.classList.toggle("on", i < 0); if (navigator.vibrate) navigator.vibrate(15);
  }
});
function openQuran(s2, a) { qView = { s: s2, a: a || 1 }; show("quran"); }
function openJuz(n) {
  loadQuran().then(sur => { for (const x of sur) for (const y of x.ayahs) if (y.juz === n) return openQuran(x.number, y.numberInSurah); });
}
// Traducción y audio: vienen de Quran Foundation a través del servidor de dmith.app (la clave no va en la app)
const QAPI = "https://dmith.app/api/quran";
const QF_LANG = { en: "english", es: "spanish", tr: "turkish", id: "indonesian", ms: "malay", ur: "urdu", fr: "french", de: "german", bn: "bengali" };
let trList = null, recList = null;
const jget = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
function myTrList() {
  if (!QF_LANG[S.lang]) return Promise.resolve([]);
  return (trList ? Promise.resolve(trList) : jget(QAPI + "/translations").then(l => trList = l)).then(l => l.filter(x => (x.lang || "").toLowerCase() === QF_LANG[S.lang]));
}
function recs() { return recList ? Promise.resolve(recList) : jget(QAPI + "/reciters").then(l => recList = l); }
const qAudio = new Audio(); let qAudioCh = 0;
function renderPlayer(ch) {
  const el = $("#qplayer"); if (!el) return;
  recs().then(rl => {
    if (!rl.length) { el.hidden = true; return; }
    if (!S.qRec || !rl.find(r => r.id === S.qRec)) S.qRec = (rl.find(r => /afasy/i.test(r.name)) || rl[0]).id;
    const playing = qAudioCh === ch && !qAudio.paused;
    el.hidden = false;
    el.innerHTML = `<button class="pbtn" id="qPlay">${playing ? "❚❚" : "▶"}</button>
      <select id="qRecSel">${rl.map(r => `<option value="${r.id}" ${r.id === S.qRec ? "selected" : ""}>${esc(r.name)}${r.style ? " · " + esc(r.style) : ""}</option>`).join("")}</select>`;
    $("#qPlay").onclick = () => {
      if (qAudioCh === ch && !qAudio.paused) { qAudio.pause(); renderPlayer(ch); return; }
      if (qAudioCh === ch && qAudio.src) { qAudio.play(); renderPlayer(ch); return; }
      qLoadAudio(ch).then(() => { qAudio.play().catch(() => {}); renderPlayer(ch); });
    };
    $("#qRecSel").onchange = e => { S.qRec = +e.target.value; save(); qAudio.pause(); qAudioCh = 0; qTs = []; qMark(0); renderPlayer(ch); };
  }).catch(() => { el.hidden = true; });
}
qAudio.onended = () => { qMark(0); renderPlayer(qAudioCh); };
/* seguir la recitación: resalta el versículo que se está escuchando y baja solo */
let qTs = [], qCur = 0, qTouch = 0;
function qLoadAudio(ch) {
  return jget(`${QAPI}/audio/${S.qRec}/${ch}`).then(a => { if (!a.url) throw 0; qAudio.src = a.url; qAudioCh = ch; qTs = a.ts || []; qCur = 0; });
}
function qMark(n) {
  if (n === qCur) return;
  const old = document.querySelector(".ayah.play"); if (old) old.classList.remove("play");
  qCur = n;
  if (!n || qView.s !== qAudioCh || tab !== "quran") return;
  const a = $("#ay-" + n); if (!a) return;
  a.classList.add("play");
  // si la persona está moviendo la pantalla, no se la mueve sola
  if (Date.now() - qTouch > 4000) a.scrollIntoView({ block: "center", behavior: "smooth" });
}
qAudio.ontimeupdate = () => {
  if (!qTs.length) return;
  const ms = qAudio.currentTime * 1000, v = qTs.find(x => ms >= x[1] && ms < x[2]);
  if (v) qMark(v[0]);
};
["touchmove", "wheel"].forEach(ev => addEventListener(ev, () => { qTouch = Date.now(); }, { passive: true }));
// tocar un versículo mientras suena la recitación de esa sura: el audio salta ahí
document.addEventListener("click", e => {
  const a = e.target.closest(".ayah"); if (!a || e.target.closest(".amark") || qAudioCh !== qView.s || !qTs.length) return;
  const v = qTs.find(x => x[0] === +a.dataset.n); if (!v) return;
  qAudio.currentTime = v[1] / 1000 + 0.01; qTouch = 0; qMark(+a.dataset.n);
  if (qAudio.paused) { qAudio.play().catch(() => {}); renderPlayer(qView.s); }
});
function loadTranslation(ch) {
  const box = $("#qtrbar"); if (!box) return;
  if (!QF_LANG[S.lang]) { box.hidden = true; return; }
  myTrList().then(list => {
    if (!list.length) { box.hidden = true; return; }
    let id = S.qTr[S.lang]; if (!list.find(x => x.id === id)) id = list[0].id;
    box.hidden = false;
    box.innerHTML = `<button class="toggle" id="trT" style="padding:10px 14px"><span class="tx">${t("trT")}</span><span class="sw ${S.qTrOn ? "on" : ""}"></span></button>
      ${S.qTrOn ? `<select id="trSel" style="max-width:100%;width:100%;margin-top:8px">${list.map(x => `<option value="${x.id}" ${x.id === id ? "selected" : ""}>${esc(x.author && x.author !== x.name ? x.author + " — " + x.name : x.name)}</option>`).join("")}</select>` : ""}`;
    $("#trT").onclick = () => { S.qTrOn = !S.qTrOn; save(); renderReader(); };
    const sel = $("#trSel"); if (sel) sel.onchange = e => { S.qTr[S.lang] = +e.target.value; save(); renderReader(); };
    if (!S.qTrOn) return;
    const tr = list.find(x => x.id === id);
    jget(`${QAPI}/tr/${id}/${ch}`).then(vs => {
      vs.forEach(v => { const n = +v.k.split(":")[1], a = $("#ay-" + n); if (a && !a.querySelector(".atr")) a.insertAdjacentHTML("beforeend", `<span class="atr">${esc(v.t)}</span>`); });
      $(".qtext").classList.add("withtr");
      const c = $("#qcredit"); if (c) c.textContent = `${t("trT")}: ${tr.author || tr.name} · Quran Foundation`;
    }).catch(() => {});
  }).catch(() => { box.hidden = true; });
}
let qObs = null;
function renderReader() {
  const el = $("#s-quran");
  loadQuran().then(sur => {
    const x = sur[qView.s - 1], B = sur[0].ayahs[0].text.replace(/^\uFEFF/, ""); // la Basmala tal como viene en el texto (Al-Fatiha 1:1)
    const ay = x.ayahs.map(y => {
      let txt = y.text.replace(/^\uFEFF/, "");
      if (y.numberInSurah === 1 && x.number !== 1 && txt.startsWith(B)) txt = txt.slice(B.length).trim();
      const k = x.number + ":" + y.numberInSurah;
      return `<span class="ayah" id="ay-${y.numberInSurah}" data-n="${y.numberInSurah}">${txt} <button class="amark ${S.qBm.includes(k) ? "on" : ""}" data-bm="${k}">﴿${arNum(y.numberInSurah)}﴾</button></span> `;
    }).join("");
    el.innerHTML = `<div class="rtop"><button class="backb" id="qBack">‹ ${t("surahs")}</button><span style="flex:1"></span>
        <button class="pill" id="fsm">A−</button><button class="pill" id="fsp">A+</button></div>
      <div class="shead"><div class="qar" style="font-size:30px">${x.name}</div><div class="sub">${esc(x.englishName)} · ${fmtN("verses", { n: x.ayahs.length })}</div></div>
      ${x.number !== 1 && x.number !== 9 ? `<div class="basm">${B}</div>` : ""}
      <div id="qtrbar" hidden></div>
      <div class="qtext" style="font-size:${S.qFs}px">${ay}</div>
      <p class="promise" id="qcredit"></p>
      <div class="qnav">${x.number > 1 ? `<button class="pill" data-open="${x.number - 1}:1">‹ ${esc(sur[x.number - 2].englishName)}</button>` : "<span></span>"}
        ${x.number < 114 ? `<button class="pill" data-open="${x.number + 1}:1">${esc(sur[x.number].englishName)} ›</button>` : ""}</div>
      <div id="qplayer" class="qplayer" hidden></div>`;
    loadTranslation(x.number); renderPlayer(x.number); { const c = qCur; qCur = 0; if (qAudioCh === x.number) qMark(c); }
    $("#qBack").onclick = () => { qView = { s: 0, a: 0 }; renderQuran(); window.scrollTo(0, 0); };
    $("#fsm").onclick = () => { S.qFs = Math.max(20, S.qFs - 2); save(); $(".qtext").style.fontSize = S.qFs + "px"; };
    $("#fsp").onclick = () => { S.qFs = Math.min(48, S.qFs + 2); save(); $(".qtext").style.fontSize = S.qFs + "px"; };
    const target = $("#ay-" + qView.a);
    if (target && qView.a > 1) target.scrollIntoView({ block: "center" }); else window.scrollTo(0, 0);
    if (qObs) qObs.disconnect();
    qObs = new IntersectionObserver(es => { es.forEach(en => { if (en.isIntersecting) { S.qLast = { s: x.number, a: +en.target.dataset.n }; save(); } }); }, { rootMargin: "-40% 0px -55% 0px" });
    document.querySelectorAll(".ayah").forEach(a => qObs.observe(a));
  }).catch(() => { el.innerHTML = `<p class="err" style="margin-top:40px">${t("qError")}</p>`; });
}
// cuenta el tiempo de lectura mientras el lector está abierto
setInterval(() => {
  if (tab === "quran" && qView.s && !document.hidden) { const k = dkey(new Date()); S.qTime[k] = (S.qTime[k] || 0) + 5; if (S.qTime[k] % 60 === 0) save(); }
}, 5000);

/* ---------- VERSÍCULO DEL DÍA ---------- */
function renderVod() {
  const el = $("#vod"); if (!el) return;
  const now = new Date(), doy = Math.floor((now - new Date(now.getFullYear(), 0, 0)) / 864e5), [su, ay] = VOD[doy % VOD.length];
  const key = "adhani.vod." + su + ":" + ay;
  const draw = v => {
    el.innerHTML = `<div class="dk">${t("vodT")}</div><div class="arabic qar" style="font-size:26px;line-height:1.9">${v.text}</div>
      <div style="display:flex;gap:8px;align-items:center;margin-top:8px"><small class="sub" style="flex:1">${esc(v.sn)} ${su}:${ay}</small>
      <button class="pill" id="vOpen">${t("quran")} ›</button><button class="pill" id="vSh">${t("share")}</button></div>`;
    $("#vOpen").onclick = () => openQuran(su, ay);
    $("#vSh").onclick = () => shareText(`${v.text}\n— ${v.sn} ${su}:${ay}\n\nAdhani`);
  };
  let c = null; try { c = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
  if (c) return draw(c);
  fetch(`https://api.alquran.cloud/v1/ayah/${su}:${ay}/quran-uthmani`).then(r => r.json()).then(j => {
    const v = { text: j.data.text.replace(/^\uFEFF/, ""), sn: j.data.surah.englishName };
    try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {}
    draw(v);
  }).catch(() => { el.hidden = true; });
}

/* ---------- navegación ---------- */
let tab = "home";
const R = { home: renderHome, quran: renderQuran, qibla: renderQibla, prayers: renderPrayers, more: renderMore, tasbih: renderTasbih, duas: renderDuas, month: renderMonth, fix: renderFix, settings: renderSettings, ramadan: renderRamadan };
const TAB_OF = { tasbih: "more", duas: "more", month: "more", fix: "more", settings: "more", ramadan: "home" };
function show(name) {
  if (name !== "qibla") stopCompass();
  tab = name;
  Object.keys(R).forEach(k => $("#s-" + k).hidden = k !== name);
  document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === (TAB_OF[name] || name)));
  if (name !== "home") viewOff = 0;
  R[name](); window.scrollTo(0, 0);
  if (window.AdhaniAds) AdhaniAds.onShow(name, { reader: name === "quran" && !!qView.s });
}
/* para los anuncios: no mostrar nada mientras suena una recitación o el Azan (o en los 4 min después de cada oración) */
window.__adhaniBusy = () => {
  if (!qAudio.paused || (azAudio && !azAudio.paused)) return true;
  try { const tm = times(new Date()), now = Date.now(); return FIVE.some(k => tm && tm[k] && now >= tm[k].getTime() && now - tm[k].getTime() < 240000); } catch (e) { return false; }
};
document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => { if (b.dataset.tab === "quran" && tab === "quran") qView = { s: 0, a: 0 }; show(b.dataset.tab); });
function renderAll() { show(tab); }
function start() {
  applyLang();
  $("#tabs").hidden = false;
  show("home");
  if (window.AdhaniNative && AdhaniNative.schedule) AdhaniNative.schedule(S, times, FIVE);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && S.done) R[tab](); });

applyLang();
if (S.done && S.lat != null) start(); else renderOnb();

// para pruebas desde la consola
window.__adhani = { S, times, save };
})();
