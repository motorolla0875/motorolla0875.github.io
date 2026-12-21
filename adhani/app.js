/* Adhani — horarios de oración, Qibla, registro de rezos y tasbih.
   Todo queda guardado en el teléfono (localStorage). Sin cuenta. */
(() => {
"use strict";
const A = window.adhan;
const $ = s => document.querySelector(s);
const KEY = "adhani.v1";
const PR = ["fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"];
const FIVE = ["fajr", "dhuhr", "asr", "maghrib", "isha"];

/* ---------- estado guardado ---------- */
const DEF = {
  lang: null, lat: null, lon: null, place: "", cc: "", tz: "", method: "auto", madhab: null,
  azan: { fajr: "azan", dhuhr: "azan", asr: "azan", maghrib: "azan", isha: "azan", sunrise: "silent" },
  fmt: "auto", ram: "auto", log: {}, exc: {}, fast: {}, excOn: false,
  tas: { n: 0, d: 0, goal: 33 }, done: false
};
let S;
try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { S = Object.assign({}, DEF); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- idioma ---------- */
const guessLang = () => {
  const l = (navigator.language || "en").slice(0, 2).toLowerCase();
  return T[l] ? l : "en";
};
const t = k => { const l = S.lang || guessLang(); return (T[l] && T[l][k]) || T.en[k] || k; };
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
function hijriMonth(d) {
  try { return +new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month: "numeric" }).format(d).replace(/\D/g, ""); } catch (e) { return 0; }
}
function hijriText(d) {
  try { return new Intl.DateTimeFormat((S.lang || "en") + "-u-ca-islamic-umalqura", { day: "numeric", month: "long", year: "numeric" }).format(d); } catch (e) { return ""; }
}
const gregText = d => new Intl.DateTimeFormat(S.lang || "en", { weekday: "long", day: "numeric", month: "long" }).format(d);
function hm(d) {
  const o = { hour: "2-digit", minute: "2-digit" };
  if (S.fmt !== "auto") o.hour12 = S.fmt === "12";
  if (S.tz) o.timeZone = S.tz;
  return new Intl.DateTimeFormat(S.lang || "en", o).format(d);
}
const isRamadan = d => S.ram === "on" || (S.ram === "auto" && hijriMonth(d) === 9);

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
function renderHome() {
  const now = new Date(), tt = times(now), nx = nextPrayer(now), cur = currentPrayer(now, tt), ram = isRamadan(now);
  const day = S.log[dkey(now)] || {};
  const rows = PR.map(k => {
    const past = tt[k] <= now && k !== cur;
    if (k === "sunrise") return `<div class="row sun"><span class="ico">${ICO.sun}</span><span class="n">${t(k)}</span><span class="t">${hm(tt[k])}</span></div>`;
    const on = day[k];
    return `<div class="row ${k === cur ? "now" : ""} ${past ? "past" : ""}">
      <button class="chk ${on ? "on" : ""}" data-mark="${k}" aria-label="${t("prayed")}">${ICO.check}</button>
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
      <div class="nextl">${t("next")}</div>
      <div class="nextn">${t(nx.k)}</div>
      <div class="nextt">${hm(nx.at)}</div>
      <div class="count" id="cd"></div>
      ${ramHtml}
    </div>
    <div class="list">${rows}</div>
    <p class="promise">${t("adsPromise")}</p>`;
  tick();
}
let lastNext = "";
function tick() {
  if (S.lat == null || $("#s-home").hidden) return;
  const now = new Date(), nx = nextPrayer(now);
  const id = nx.k + nx.at.getTime();
  if (lastNext && id !== lastNext) { lastNext = id; renderHome(); return; }
  lastNext = id;
  let s = Math.max(0, Math.round((nx.at - now) / 1000));
  const h = Math.floor(s / 3600); s %= 3600; const m = Math.floor(s / 60); s %= 60;
  const el = $("#cd"); if (el) el.textContent = `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}
setInterval(tick, 1000);

$("#s-home").addEventListener("click", e => {
  const m = e.target.closest("[data-mark]"), b = e.target.closest("[data-bell]");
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
function startCompass() {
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
  const fastN = Object.keys(S.fast).filter(k => S.fast[k]).length;
  $("#s-prayers").innerHTML = `<h1 class="ttl">${t("prayers")}</h1>
    <div class="streak"><b>${streak()}</b><div><div>${t("streak")}</div><small class="sub">${esc(hijriText(now))}</small></div></div>
    <div class="sec">${t("month")}</div>
    <div class="cal">${cal}</div>
    <div class="sec">${t("today")}</div>
    <button class="toggle" id="excT"><span class="tx">${t("excused")}<small>${t("excusedD")}</small></span><span class="sw ${S.exc[tk] ? "on" : ""}"></span></button>
    ${isRamadan(now) ? `<div class="sec">${t("fasting")}</div>
    <button class="toggle" id="fastT"><span class="tx">${t("fastDay")}<small>${fastN} ${t("fasted")}</small></span><span class="sw ${S.fast[tk] ? "on" : ""}"></span></button>` : ""}`;
  $("#excT").onclick = () => { S.exc[tk] = !S.exc[tk]; save(); renderPrayers(); };
  const f = $("#fastT"); if (f) f.onclick = () => { S.fast[tk] = !S.fast[tk]; save(); renderPrayers(); };
}

/* ---------- TASBIH ---------- */
const DHIKR = [
  { ar: "سُبْحَانَ ٱللَّٰهِ", tr: "SubhanAllah" },
  { ar: "ٱلْحَمْدُ لِلَّٰهِ", tr: "Alhamdulillah" },
  { ar: "ٱللَّٰهُ أَكْبَرُ", tr: "Allahu Akbar" },
  { ar: "لَا إِلَٰهَ إِلَّا ٱللَّٰهُ", tr: "La ilaha illallah" },
  { ar: "أَسْتَغْفِرُ ٱللَّٰهَ", tr: "Astaghfirullah" }
];
function renderTasbih() {
  const d = DHIKR[S.tas.d] || DHIKR[0];
  $("#s-tasbih").innerHTML = `<h1 class="ttl">${t("tasbih")}</h1>
    <div class="tas">
      <div class="dhikr">${DHIKR.map((x, i) => `<button class="pill ${i === S.tas.d ? "on" : ""}" data-d="${i}">${x.tr}</button>`).join("")}</div>
      <div class="arabic">${d.ar}</div>
      <button class="bead" id="bead">${S.tas.n}</button>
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
    save(); $("#bead").textContent = S.tas.n; return;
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
  $("#s-settings").innerHTML = `<h1 class="ttl">${t("settings")}</h1>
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
      <button id="testAz"><span class="k">${t("testAzan")}</span><span class="v">▶</span></button>
    </div>
    <button class="buy" id="buy">${t("removeAds")}<small>${t("removeAdsD")}</small></button>
    <p class="promise">${t("adsPromise")}</p>
    <p class="promise"><a href="privacy.html" style="color:var(--mute)">${t("privacy")}</a> · Adhani 1.0</p>`;
  $("#selLang").onchange = e => { S.lang = e.target.value; save(); applyLang(); renderAll(); };
  $("#selMethod").value = S.method;
  $("#selMethod").onchange = e => { S.method = e.target.value; save(); renderSettings(); };
  $("#chgLoc").onclick = () => pickLocation();
  $("#testAz").onclick = () => playAzan();
  $("#buy").onclick = () => { if (window.AdhaniNative && AdhaniNative.buy) AdhaniNative.buy(); };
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
  azAudio = azAudio || new Audio("azan.mp3");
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

/* ---------- navegación ---------- */
let tab = "home";
const R = { home: renderHome, qibla: renderQibla, prayers: renderPrayers, tasbih: renderTasbih, settings: renderSettings };
function show(name) {
  tab = name;
  Object.keys(R).forEach(k => $("#s-" + k).hidden = k !== name);
  document.querySelectorAll(".tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === name));
  R[name](); window.scrollTo(0, 0);
}
document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => show(b.dataset.tab));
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
