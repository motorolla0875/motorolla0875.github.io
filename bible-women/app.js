/* Biblia Ilustrada: Estudio y IA — app web (sirve igual dentro de Android/iPhone) */
(function () {
'use strict';
const $ = (s, r) => (r || document).querySelector(s);
const esc = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const API = 'https://dmith.app/api/uma/';
const SH = (/github\.io$/.test(location.hostname) || location.port) ? '../biblia-estudio/' : '';
const CHAT_FREE = 5, INTER_GAP = 120000;

/* ---------- estado guardado ---------- */
const KEY = 'bwm1';
let S = {};
try { S = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { S = {}; }
const def = { lang: '', rs: 1, night: 0, last: null, hl: {}, notes: {}, fav: [], plans: {}, chat: { d: '', used: 0, bonus: 0 }, premium: 0, ach: {}, days: { d: '', n: 0 }, asked: 0, shares: 0, seen: [], bgOpen: [], readCh: {}, interT: 0, hist: [], name: '', tsel: [], prayers: [], grats: [], onb: 0, remind: '08:00', devoRead: {} };
for (const k in def) if (S[k] == null) S[k] = def[k];
if (!S.lang) { const n = (navigator.language || 'es').slice(0, 2).toLowerCase(); S.lang = (window.LANGS.includes(n) ? n : (n === 'fi' ? 'tl' : 'en')); }
let saveT = 0;
(function streak() { const t = new Date(), d = t.getFullYear() + '-' + (t.getMonth() + 1) + '-' + t.getDate(); if (S.days.d === d) return; const y = new Date(t - 864e5), yd = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate(); S.days = { d, n: S.days.d === yd ? S.days.n + 1 : 1 }; S.dn = (S.dn || 0) + 1; })();
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { achCheck(); } catch (e) {} try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 200); };
const T = (k, o) => { let s = (window.UI[S.lang] || window.UI.en)[k]; if (s == null) s = window.UI.en[k] || k; if (o && typeof s === 'string') for (const p in o) s = s.replace('{' + p + '}', o[p]); return s; };
const BN = (b) => (window.BOOKS[S.lang] || window.BOOKS.en)[b];
const refTxt = (r) => BN(r[0]) + ' ' + r[1] + ':' + r[2];
const premium = () => !!S.premium;
window.BIE = { get S() { return S; }, save, setPremium(v) { S.premium = v ? 1 : 0; save(); render(); }, lang: () => S.lang };

/* ---------- datos por idioma ---------- */
const BIB = {}, CON = {};
const loadBible = (l) => BIB[l] ? Promise.resolve(BIB[l]) : fetch(SH + 'data/' + l + '.json').then((r) => r.json()).then((d) => (BIB[l] = d));
const loadContent = (l) => CON[l] ? Promise.resolve(CON[l]) : fetch(SH + 'content/' + l + '.json').then((r) => r.json()).then((d) => (CON[l] = d));
const verse = (r) => { const B = BIB[S.lang]; try { return B[r[0]][r[1] - 1][r[2] - 1] || ''; } catch (e) { return ''; } };
const C = () => CON[S.lang] || CON.es || {};
const WC = {};
const loadW = (l) => WC[l] ? Promise.resolve(WC[l]) : fetch('w/' + l + '.json').then((r) => r.json()).then((d) => { WC[l] = d; Object.assign(window.UI[l] = window.UI[l] || {}, d.ui); return d; });
const W = () => WC[S.lang] || WC.en || { ui: {}, topics: {}, women: {}, plans: {}, devo: [] };
window.PLANS = window.WPLANS.concat(window.PLANS.filter((p) => ['psalms', 'gospels', 'nt'].includes(p.id)));
const planName = (id) => W().plans[id] || (C().plans || {})[id] || ['', ''];
const dayIdx = () => { const d = new Date(); return Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(2026, 0, 1)) / 864e5); };
const mod = (a, n) => ((a % n) + n) % n;
const img = (k) => k[0] === 'f' && k.length === 3 ? SH + 'img/fondos/' + k + '.webp' : SH + 'img/libros/' + k + '.webp';
const bookImg = (b) => SH + 'img/libros/b' + String(b + 1).padStart(2, '0') + '.webp';

/* ---------- íconos ---------- */
const P = {
  home: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
  read: '<path d="M2 5c3-1 7-1 10 1 3-2 7-2 10-1v14c-3-1-7-1-10 1-3-2-7-2-10-1z"/><path d="M12 6v14"/>',
  study: '<path d="M12 3l10 5-10 5L2 8z"/><path d="M6 10v5c3 2.5 9 2.5 12 0v-5"/><path d="M22 8v6"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
  create: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  back: '<path d="M15 5l-7 7 7 7"/>', gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/>',
  share: '<path d="M4 12v8h16v-8"/><path d="M12 3v13"/><path d="M7 8l5-5 5 5"/>', image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  spark: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  chev: '<path d="M9 5l7 7-7 7"/>', down: '<path d="M6 9l6 6 6-6"/>', search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M4 16V4h12"/>', note: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
  heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10z"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>',
  send: '<path d="M4 12l16-8-6 16-2-7z"/>', flag: '<path d="M5 21V4h11l-2 4 2 4H5"/>', lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  play: '<path d="M7 4l13 8-13 8z"/>',
  foryou: '<path d="M12 21s-7.5-4.6-7.5-10.3A4.2 4.2 0 0112 8a4.2 4.2 0 017.5 2.7C19.5 16.4 12 21 12 21z"/><path d="M12 3v2.5M8.5 4.2l1 2M15.5 4.2l-1 2"/>',
  prayer: '<path d="M12 3c-1.2 2.2-2.2 5-2.2 8.4L7 14.3V20h3.2l1.8-2.1L13.8 20H17v-5.7l-2.8-2.9C14.2 8 13.2 5.2 12 3z"/><path d="M12 11v7"/>',
  vol: '<path d="M4 10v4h4l5 4V6L8 10z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/>',
  pause: '<path d="M8 5v14M16 5v14"/>', plus: '<path d="M12 5v14M5 12h14"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', dl: '<path d="M12 4v12"/><path d="M7 11l5 5 5-5"/><path d="M4 20h16"/>', book: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11"/>', check: '<path d="M5 12l5 5 9-10"/>'
};
const I = (n, cls) => '<svg class="i ' + (cls || '') + '" viewBox="0 0 24 24" aria-hidden="true">' + P[n] + '</svg>';

/* ---------- navegación ---------- */
let tab = 'home', stack = [];
const main = () => $('#main');
function go(view, arg, push) {
  if (push !== false) stack.push({ view, arg });
  maybeInter();
  render();
}
function setTab(t) { tab = t; stack = []; maybeInter(); render(); main().scrollTop = 0; }
function back() { stack.pop(); render(); }
window.addEventListener('popstate', () => {});
document.addEventListener('backbutton', (e) => { if (stack.length) { e.preventDefault(); back(); } });
window.BIE.back = () => { if (closeSheet()) return true; if (stack.length) { back(); return true; } if (tab !== 'home') { setTab('home'); return true; } return false; };

function top(title, sub) {
  const t = $('#top'); t.classList.toggle('sub', !!sub);
  $('#ttl').textContent = title;
}
function render() {
  document.body.classList.toggle('night', !!S.night);
  document.documentElement.style.setProperty('--rs', S.rs);
  document.documentElement.lang = S.lang;
  [...document.querySelectorAll('#tabs button')].forEach((b) => { b.classList.toggle('on', b.dataset.t === tab); b.querySelector('span').textContent = T(b.dataset.t); });
  const m = main(); m.className = ''; m.onscroll = null;
  const cur = stack[stack.length - 1];
  if (!BIB[S.lang] || !CON[S.lang] || !WC[S.lang]) { m.innerHTML = '<div class="loading">' + T('loading') + '</div>'; Promise.all([loadBible(S.lang), loadContent(S.lang).catch(() => loadContent('es')), loadW(S.lang).catch(() => loadW('en'))]).then(render); return; }
  if (!S.onb && !stack.length && tab === 'home') setTimeout(onboarding, 400);
  if (cur) return VIEWS[cur.view](m, cur.arg);
  return VIEWS[tab](m);
}

/* ---------- anuncios (los conecta app.js nativo) ---------- */
function maybeInter() {
  if (premium() || typeof window.showInter !== 'function') return;
  const now = Date.now();
  if (!S.interT) { S.interT = now; save(); return; }
  if (now - S.interT < INTER_GAP) return;
  S.interT = now; save();
  try { window.showInter(); } catch (e) {}
}
function reward(done) {
  if (typeof window.rewardVideo !== 'function') { toast(T('adNotReady')); return; }
  Promise.resolve(window.rewardVideo()).then((ok) => { if (ok) done(); else toast(T('adNotReady')); }).catch(() => toast(T('adNotReady')));
}
window.BIE.setAdHeight = (px) => document.documentElement.style.setProperty('--ad', (px || 0) + 'px');

/* ---------- utilidades ---------- */
let toastT = 0;
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2200); }
function greet() { const h = new Date().getHours(); return h < 12 ? T('goodMorning') : h < 19 ? T('goodAfternoon') : T('goodEvening'); }
async function copyText(t) { try { await navigator.clipboard.writeText(t); } catch (e) { const a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); document.execCommand('copy'); a.remove(); } toast(T('copied')); }
async function shareText(t) {
  S.shares++; save();
  if (window.nativeShare) return window.nativeShare({ text: t });
  if (navigator.share) { try { await navigator.share({ text: t }); return; } catch (e) { return; } }
  copyText(t);
}
const vKey = (r) => r[0] + ':' + r[1] + ':' + r[2];
const VODW = window.TOPICS.flatMap((t) => t[2]).filter((r, i, a) => a.findIndex((x) => x.join() === r.join()) === i);
const vodRef = () => VODW[mod(dayIdx() * 7 + 3, VODW.length)];

/* ---------- hoja inferior ---------- */
function sheet(html, onOpen) {
  closeSheet(true);
  const bg = document.createElement('div'); bg.className = 'sheet-bg'; bg.onclick = () => closeSheet();
  const sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.innerHTML = '<div class="grab"></div>' + html;
  document.body.append(bg, sh); requestAnimationFrame(() => { bg.classList.add('on'); sh.classList.add('on'); });
  if (onOpen) onOpen(sh);
  return sh;
}
function closeSheet(fast) {
  const sh = $('.sheet'), bg = $('.sheet-bg'); if (!sh) return false;
  if (fast) { sh.remove(); bg.remove(); return true; }
  sh.classList.remove('on'); bg.classList.remove('on'); setTimeout(() => { sh.remove(); bg.remove(); }, 250); return true;
}

/* ================= VISTAS ================= */
const VIEWS = {};

/* ----- INICIO ----- */
const devoIdx = () => mod(dayIdx(), window.DEVOREF.length);
function streakTx() { const n = S.days.n || 1; return n > 1 ? T('streak', { n }) : T('streak1'); }
VIEWS.home = (m) => {
  top(T('app')); m.classList.add('fade');
  const r = vodRef(), di = dayIdx(), bg = window.BG[mod(di, window.BG.length)];
  const k = devoIdx(), dr = window.DEVOREF[k], d = W().devo[k] || ['', '', ''];
  const last = S.last;
  const tsel = (S.tsel && S.tsel.length ? S.tsel : ['anxiety', 'worth', 'strength']).map((id) => window.TOPICS.find((t) => t[0] === id)).filter(Boolean);
  const wi = mod(di, window.WOMEN.length), w = window.WOMEN[wi], pi = window.PEOPLE.findIndex((p) => p[0] === w[0]), pc = (C().people || [])[pi] || [];
  const open = S.prayers.filter((x) => !x.ans).length;
  m.innerHTML = `
    <div class="hello"><span>${esc(S.name ? T('hi', { n: S.name }) : greet())}</span><span class="stk">${I('spark')}${esc(streakTx())}</span></div>
    <div class="vod rose"><img src="${SH}img/fondos/${bg}.webp" alt=""><div class="in">
      <div class="tag">${esc(T('verseOfDay'))}</div>
      <blockquote>${esc(verse(r))}</blockquote><cite>${esc(refTxt(r))}</cite>
      <div class="acts"><button id="vL">${I('vol')}${esc(T('listen'))}</button><button id="vS">${I('share')}${esc(T('share'))}</button><button id="vI">${I('image')}${esc(T('makeImage'))}</button></div>
    </div></div>
    <div class="lbl">${esc(T('devo'))}</div>
    <div class="card devo"><div class="b">
      <h3>${esc(d[0])}</h3>
      <button class="dref" id="dR"><q>${esc(verse(dr))}</q><small>${esc(refTxt(dr))}</small></button>
      <p>${esc(d[1])}</p>
      <div class="pray"><b>${esc(T('pray'))}</b>${esc(d[2])}</div>
      <div class="btns"><button class="btn" id="dL">${I('vol')}${esc(T('listen'))}</button><button class="btn ghost" id="dS">${I('share')}${esc(T('share'))}</button></div>
    </div></div>
    <button class="card row cont" id="cont">
      <img src="${bookImg(last ? last.b : 7)}" alt=""><div class="t"><b>${esc(last ? BN(last.b) + ' ' + last.c : BN(7) + ' 1')}</b><span>${esc(last ? T('continueReading') : T('startReading'))}</span></div>${I('chev', 'chev')}
    </button>
    <div class="lbl">${esc(T('topics'))}</div>
    <div class="chips">${tsel.map((t) => `<button class="chip" data-t="${t[0]}">${esc((W().topics[t[0]] || [])[0] || '')}</button>`).join('')}<button class="chip more" id="mt">${esc(T('moreTopics'))}</button></div>
    <div class="lbl">${esc(T('women'))}</div>
    <button class="woman-card" id="wc"><img src="${SH}img/pers/${w[0]}.webp" alt=""><div class="tt"><small>${esc(T('lesson'))}</small><b>${esc(pc[0] || '')}</b><span>${esc(W().women[w[0]] || '')}</span></div></button>
    <button class="card row" id="pj" style="width:100%;text-align:left;margin-top:16px"><div class="ic">${I('prayer')}</div><div class="t"><b>${esc(T('journal'))}</b><span>${esc(open ? T('praying') + ' · ' + open : T('journalTx'))}</span></div>${I('chev', 'chev')}</button>`;
  $('#vL').onclick = () => speak([{ t: verse(r) + '. ' + refTxt(r) }]);
  $('#vS').onclick = () => shareText('"' + verse(r) + '" — ' + refTxt(r) + '\n' + T('verseCopiedApp'));
  $('#vI').onclick = () => { CR.ref = r; CR.bg = bg; goCreate(); };
  $('#dR').onclick = () => openChapter(dr[0], dr[1]);
  $('#dL').onclick = () => { S.devoRead[di] = 1; save(); speak([{ t: d[0] }, { t: verse(dr) + '. ' + refTxt(dr) }, { t: d[1] }, { t: T('pray') + '. ' + d[2] }]); };
  $('#dS').onclick = () => shareText(d[0] + '\n\n"' + verse(dr) + '" — ' + refTxt(dr) + '\n\n' + d[1] + '\n\n' + T('verseCopiedApp'));
  $('#cont').onclick = () => openChapter(last ? last.b : 7, last ? last.c : 1);
  m.querySelectorAll('.chip[data-t]').forEach((b) => b.onclick = () => { tab = 'foryou'; stack = []; go('topic', b.dataset.t); });
  $('#mt').onclick = () => setTab('foryou');
  $('#wc').onclick = () => { tab = 'foryou'; stack = []; go('woman', wi); };
  $('#pj').onclick = () => setTab('prayer');
};

/* ----- PARA TI ----- */
VIEWS.foryou = (m) => {
  top(T('foryou')); m.classList.add('fade');
  const pc = C().people || [];
  m.innerHTML = `<div class="lbl" style="margin-top:4px">${esc(T('topics'))}</div><p class="sub2" style="margin:-4px 2px 12px">${esc(T('topicsTx'))}</p>
    <div class="topics">${window.TOPICS.map((t) => `<button class="tp" data-t="${t[0]}"><img loading="lazy" src="${SH}img/fondos/${t[1]}.webp" alt=""><b>${esc((W().topics[t[0]] || [])[0] || '')}</b></button>`).join('')}</div>
    <div class="lbl">${esc(T('women'))}</div><p class="sub2" style="margin:-4px 2px 12px">${esc(T('womenTx'))}</p>
    <div class="hscroll">${window.WOMEN.map((w, i) => { const pi = window.PEOPLE.findIndex((p) => p[0] === w[0]); return `<button class="wm" data-i="${i}"><img loading="lazy" src="${SH}img/pers/${w[0]}.webp" alt=""><b>${esc((pc[pi] || [])[0] || '')}</b></button>`; }).join('')}</div>
    <div class="lbl">${esc(T('plansW'))}</div>
    ${window.PLANS.slice(0, 5).map((p) => { const st = S.plans[p.id], n = p.days.length, dn = st ? st.done.length : 0, t = planName(p.id); return `<button class="card row" style="width:100%;text-align:left" data-p="${p.id}"><img src="${img(p.img)}" alt=""><div class="t"><b>${esc(t[0])}</b><span>${esc(t[1])}</span>${st ? `<div class="bar"><i style="width:${Math.round(dn / n * 100)}%"></i></div>` : ''}</div>${I('chev', 'chev')}</button>`; }).join('')}
    <button class="btn ghost full" id="ap" style="margin-bottom:8px">${esc(T('plans'))} · ${window.PLANS.length}</button>
    <div class="tiles" style="margin-top:14px">
      <button class="tile" id="cr"><img src="${SH}img/fondos/f11.webp" alt=""><div class="tt"><b>${esc(T('createTitle'))}</b><span>${esc(T('makeImage'))}</span></div></button>
      <button class="tile" id="fv"><img src="${SH}img/fondos/f19.webp" alt=""><div class="tt"><b>${esc(T('favorites'))}</b><span>${S.fav.length + Object.keys(S.notes).length}</span></div></button>
      <button class="tile wide" id="ac"><img src="${SH}img/fondos/f15.webp" alt=""><div class="tt"><b>${esc(AT('title'))}</b><span>${Object.keys(S.ach).length} / ${ACH.length}</span></div></button>
    </div>`;
  m.querySelectorAll('.tp').forEach((b) => b.onclick = () => go('topic', b.dataset.t));
  m.querySelectorAll('.wm').forEach((b) => b.onclick = () => go('woman', +b.dataset.i));
  m.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => go('plan', b.dataset.p));
  $('#ap').onclick = () => go('plans'); $('#cr').onclick = () => go('create'); $('#fv').onclick = () => go('favs'); $('#ac').onclick = () => go('ach');
};
VIEWS.topic = (m, id) => {
  const t = window.TOPICS.find((x) => x[0] === id), n = W().topics[id] || ['', ''];
  seen('t' + id);
  top(n[0], 1); m.classList.add('flush', 'fade');
  m.innerHTML = `<div class="hero"><img src="${SH}img/fondos/${t[1]}.webp" alt=""><div class="ht"><h2>${esc(n[0])}</h2><span>${esc(n[1])}</span></div></div>
    <div style="padding:0 16px">${t[2].map((r, k) => `<div class="tv"><q>${esc(verse(r))}</q><small>${esc(refTxt(r))}</small>
      <div class="tva"><button data-a="l" data-k="${k}" aria-label="${esc(T('listen'))}">${I('vol')}</button><button data-a="f" data-k="${k}" aria-label="${esc(T('favorite'))}">${I('heart')}</button><button data-a="i" data-k="${k}" aria-label="${esc(T('makeImage'))}">${I('image')}</button><button data-a="s" data-k="${k}" aria-label="${esc(T('share'))}">${I('share')}</button><button data-a="r" data-k="${k}" aria-label="${esc(T('read'))}">${I('book')}</button></div></div>`).join('')}
    <button class="btn ghost full" id="lt" style="margin:4px 0 14px">${I('vol')}${esc(T('listen'))}</button></div>`;
  m.querySelectorAll('.tva button').forEach((b) => b.onclick = () => {
    const r = t[2][+b.dataset.k], k = vKey(r);
    if (b.dataset.a === 'l') speak([{ t: verse(r) + '. ' + refTxt(r) }]);
    if (b.dataset.a === 'f') { if (!S.fav.includes(k)) S.fav.push(k); save(); toast(T('saved')); }
    if (b.dataset.a === 'i') { CR.ref = r; CR.bg = t[1]; go('create'); }
    if (b.dataset.a === 's') shareText('"' + verse(r) + '" — ' + refTxt(r) + '\n' + T('verseCopiedApp'));
    if (b.dataset.a === 'r') openChapter(r[0], r[1]);
  });
  $('#lt').onclick = () => speak(t[2].map((r) => ({ t: verse(r) + '. ' + refTxt(r) })));
};
VIEWS.woman = (m, i) => {
  const w = window.WOMEN[i], pi = window.PEOPLE.findIndex((p) => p[0] === w[0]), p = window.PEOPLE[pi], d = (C().people || [])[pi] || ['', '', ''];
  seen('w' + i);
  top(d[0], 1); m.classList.add('fade');
  const ls = W().women[w[0]] || '';
  m.innerHTML = `<div class="center"><img class="portrait" src="${SH}img/pers/${w[0]}.webp" alt=""><h2 style="margin:0;font-size:32px">${esc(d[0])}</h2><div class="sub2">${esc(d[1])}</div></div>
    <div class="detail"><p>${esc(d[2])}</p>
    <div class="lesson"><small>${esc(T('lesson'))}</small>${esc(ls)}</div>
    <div class="lbl">${esc(T('keyVerses'))}</div>
    ${p[1].map((r, k) => `<button class="kv" data-k="${k}"><q>${esc(verse(r))}</q><small>${esc(refTxt(r))}</small></button>`).join('')}
    <div class="btns"><button class="btn" id="rs">${I('book')}${esc(T('readStory'))}</button><button class="btn ghost" id="ls">${I('vol')}${esc(T('listen'))}</button></div>
    <div class="btns"><button class="btn ghost full" id="ap">${I('spark')}${esc(T('askAI'))}</button></div></div>`;
  m.querySelectorAll('.kv').forEach((b) => b.onclick = () => { const r = p[1][+b.dataset.k]; openChapter(r[0], r[1]); });
  $('#rs').onclick = () => openChapter(w[1][0], w[1][1]);
  $('#ls').onclick = () => speak([{ t: d[0] }, { t: d[2] }, { t: T('lesson') + '. ' + ls }]);
  $('#ap').onclick = () => askAI(null, d[0]);
};

/* ----- ORACIÓN ----- */
let pseg = 0;
const fdate = (t) => new Date(t).toLocaleDateString(S.lang, { day: 'numeric', month: 'short' });
VIEWS.prayer = (m) => {
  top(T('journal')); m.classList.add('fade');
  const segs = [T('praying'), T('answered'), T('gratitude')];
  let h = `<div class="seg three">${segs.map((x, i) => `<button data-s="${i}" class="${pseg === i ? 'on' : ''}">${esc(x)}</button>`).join('')}</div>`;
  if (pseg < 2) {
    const list = S.prayers.filter((x) => !!x.ans === (pseg === 1)).sort((a, b) => (b.ans || b.t) - (a.ans || a.t));
    if (pseg === 0) h += `<button class="btn full" id="np" style="margin-bottom:14px">${I('plus')}${esc(T('addPrayer'))}</button>`;
    h += list.length ? list.map((x) => `<div class="pr${x.ans ? ' ok' : ''}" data-id="${x.id}">
        ${x.who ? `<small class="who">${esc(x.who)}</small>` : ''}<p>${esc(x.tx)}</p>
        <div class="pf"><span>${esc(x.ans ? T('answeredOn', { d: fdate(x.ans) }) : fdate(x.t))}</span>
        ${x.ans ? '' : `<button class="ans" data-a="ok">${I('check')}${esc(T('markAnswered'))}</button>`}<button class="del" data-a="del" aria-label="${esc(T('del'))}">${I('trash')}</button></div></div>`).join('')
      : `<div class="empty">${I('prayer')}<p>${esc(pseg === 0 ? T('noPrayers') : T('noAnswered'))}</p></div>`;
  } else {
    h += `<div class="grat"><textarea id="gt" rows="2" placeholder="${esc(T('gratitudePh'))}"></textarea><button class="btn" id="gs">${esc(T('addGrat'))}</button></div>`;
    h += S.grats.length ? S.grats.slice().reverse().map((g) => `<div class="pr g"><p>${esc(g.tx)}</p><div class="pf"><span>${esc(fdate(g.t))}</span><button class="del" data-g="${g.t}" aria-label="${esc(T('del'))}">${I('trash')}</button></div></div>`).join('') : `<div class="empty">${I('heart')}<p>${esc(T('noGrat'))}</p></div>`;
  }
  m.innerHTML = h;
  m.querySelectorAll('.seg button').forEach((b) => b.onclick = () => { pseg = +b.dataset.s; render(); });
  if ($('#np')) $('#np').onclick = prayerSheet;
  m.querySelectorAll('.pr [data-a]').forEach((b) => b.onclick = () => {
    const id = +b.closest('.pr').dataset.id, x = S.prayers.find((y) => y.id === id);
    if (b.dataset.a === 'ok') { x.ans = Date.now(); save(); toast('🙏 ' + T('markAnswered')); render(); }
    if (b.dataset.a === 'del') { S.prayers = S.prayers.filter((y) => y.id !== id); save(); render(); }
  });
  m.querySelectorAll('[data-g]').forEach((b) => b.onclick = () => { S.grats = S.grats.filter((g) => g.t !== +b.dataset.g); save(); render(); });
  if ($('#gs')) $('#gs').onclick = () => { const v = $('#gt').value.trim(); if (!v) return; S.grats.push({ t: Date.now(), tx: v }); save(); render(); };
};
function prayerSheet() {
  const sh = sheet(`<h3>${esc(T('addPrayer'))}</h3><input id="pw" placeholder="${esc(T('forWhom'))}" style="margin-bottom:10px"><textarea id="pt" rows="5" placeholder="${esc(T('prayerPh'))}"></textarea>
    <div class="btns"><button class="btn" id="ps">${esc(T('saveBtn'))}</button></div>`);
  setTimeout(() => $('#pt', sh).focus(), 300);
  $('#ps').onclick = () => { const v = $('#pt').value.trim(); if (!v) return; S.prayers.push({ id: Date.now(), t: Date.now(), tx: v, who: $('#pw').value.trim() }); save(); closeSheet(); pseg = 0; render(); askRate(2500); };
}

/* ----- BIENVENIDA (primera vez) ----- */
function onboarding() {
  if (S.onb || $('.sheet')) return;
  let step = 0; const pick = new Set(S.tsel || []);
  const draw = () => {
    let h = '';
    if (step === 0) h = `<div class="onb"><img src="img/icon.png" alt="" class="onb-ic"><h2>${esc(T('welcome'))}</h2><p>${esc(T('welcomeTx'))}</p>
      <label>${esc(T('yourName'))}</label><input id="on" value="${esc(S.name)}" placeholder="${esc(T('namePh'))}" autocomplete="given-name">
      <label>${esc(T('language'))}</label><select id="ol">${window.LANGS.map((l) => `<option value="${l}" ${l === S.lang ? 'selected' : ''}>${window.LANG_NAME[l]}</option>`).join('')}</select>
      <button class="btn full" id="ox">${esc(T('next'))}</button></div>`;
    if (step === 1) h = `<div class="onb"><h2>${esc(T('interests'))}</h2><p>${esc(T('interestsTx'))}</p>
      <div class="chips">${window.TOPICS.map((t) => `<button class="chip ${pick.has(t[0]) ? 'on' : ''}" data-t="${t[0]}">${esc((W().topics[t[0]] || [])[0] || '')}</button>`).join('')}</div>
      <button class="btn full" id="ox">${esc(T('next'))}</button></div>`;
    if (step === 2) h = `<div class="onb"><h2>${esc(T('reminder'))}</h2><p>${esc(T('reminderTx'))}</p>
      <input type="time" id="ot" value="${esc(S.remind || '08:00')}">
      <button class="btn full" id="ox">${esc(T('start'))}</button><button class="btn ghost full" id="oz" style="margin-top:8px">${esc(T('noReminder'))}</button></div>`;
    const sh = sheet(h);
    sh.classList.add('tall');
    sh.querySelectorAll('.chip').forEach((b) => b.onclick = () => { const k = b.dataset.t; if (pick.has(k)) pick.delete(k); else pick.add(k); b.classList.toggle('on'); });
    if ($('#ol', sh)) $('#ol', sh).onchange = (e) => { S.name = $('#on', sh).value.trim(); S.lang = e.target.value; save(); loadW(S.lang).then(() => Promise.all([loadBible(S.lang), loadContent(S.lang)])).then(() => { render(); draw(); }); };
    $('#ox', sh).onclick = () => {
      if (step === 0) S.name = $('#on', sh).value.trim().slice(0, 30);
      if (step === 1) S.tsel = [...pick];
      if (step === 2) { S.remind = $('#ot', sh).value || '08:00'; S.onb = 1; save(); closeSheet(); render(); if (window.setReminder) window.setReminder(S.remind, T('notifTitle'), T('notifBody')); return; }
      save(); step++; draw();
    };
    if ($('#oz', sh)) $('#oz', sh).onclick = () => { S.remind = ''; S.onb = 1; save(); closeSheet(); render(); if (window.setReminder) window.setReminder('', '', ''); };
  };
  draw();
}

/* ----- ESCUCHAR (voz del teléfono, marca cada versículo mientras lo lee) ----- */
const VOICE = { es: 'es-ES', en: 'en-US', pt: 'pt-BR', fr: 'fr-FR', de: 'de-DE', tl: 'fil-PH' };
let TTS = { on: false, q: [], i: 0, el: null, rate: 1 };
function ttsOk() { return !!(window.nativeTTS || ('speechSynthesis' in window)); }
function speakOne(text) {
  const lang = VOICE[S.lang] || 'en-US';
  if (window.nativeTTS) return window.nativeTTS.speak(text, lang, TTS.rate);
  return new Promise((ok) => { const u = new SpeechSynthesisUtterance(text); u.lang = lang; u.rate = TTS.rate; u.onend = ok; u.onerror = ok; speechSynthesis.speak(u); });
}
async function speak(items, onItem) {
  if (!ttsOk()) { toast(T('noTTS')); return; }
  stopTTS(); TTS = { on: true, q: items, i: 0, rate: TTS.rate || 1, onItem };
  playerBar();
  const run = TTS;
  for (; run.i < run.q.length && run.on; run.i++) {
    if (run.onItem) run.onItem(run.i);
    try { await speakOne(run.q[run.i].t); } catch (e) { break; }
  }
  if (run === TTS) { TTS.on = false; playerBar(); if (run.onItem) run.onItem(-1); if (run.done && run.i >= run.q.length) run.done(); }
}
function stopTTS() { TTS.on = false; try { if (window.nativeTTS) window.nativeTTS.stop(); else speechSynthesis.cancel(); } catch (e) {} playerBar(); document.querySelectorAll('.v.rd-now').forEach((x) => x.classList.remove('rd-now')); }
function playerBar() {
  let el = $('#player');
  if (!TTS.on) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'player'; document.body.appendChild(el); }
  el.innerHTML = `<span class="pl-t">${I('vol')}${esc(T('listening'))}</span><button id="plr">${TTS.rate}×</button><button id="pls" aria-label="${esc(T('stop'))}">${I('pause')}</button>`;
  $('#pls').onclick = stopTTS;
  $('#plr').onclick = () => { const r = [0.8, 1, 1.2, 1.5]; TTS.rate = r[(r.indexOf(TTS.rate) + 1) % r.length]; $('#plr').textContent = TTS.rate + '×'; };
}
function listenChapter(b, c) {
  const vs = BIB[S.lang][b][c - 1];
  const items = [{ t: BN(b) + ' ' + c }].concat(vs.map((t) => ({ t })));
  const st = { b, c };
  speak(items, (i) => {
    document.querySelectorAll('.v.rd-now').forEach((x) => x.classList.remove('rd-now'));
    if (i > 0) { const el = document.querySelector('.v[data-v="' + i + '"]'); if (el) { el.classList.add('rd-now'); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } }
  });
  TTS.done = () => { const B = BIB[S.lang]; const nx = c < B[b].length ? [b, c + 1] : b < 65 ? [b + 1, 1] : null; if (nx && S.autoNext !== 0) { openChapter(nx[0], nx[1]); setTimeout(() => listenChapter(nx[0], nx[1]), 600); } };
  void st;
}

/* ----- LEER ----- */
let testament = 0;
VIEWS.read = (m) => {
  top(T('read')); m.classList.add('fade');
  const NB = window.BOOKS[S.lang] || window.BOOKS.en, B = BIB[S.lang];
  const from = testament ? 39 : 0, to = testament ? 66 : 39;
  let h = `<div class="srch"><input type="search" id="q" placeholder="${esc(T('searchPh'))}" enterkeyhint="search"></div>
    <div class="seg"><button data-t="0" class="${testament ? '' : 'on'}">${esc(T('oldT'))}</button><button data-t="1" class="${testament ? 'on' : ''}">${esc(T('newT'))}</button></div><div class="books">`;
  for (let b = from; b < to; b++) h += `<button class="bk" data-b="${b}"><img loading="lazy" src="${bookImg(b)}" alt=""><b>${esc(NB[b])}</b><span>${B[b].length} ${esc(T('chapters'))}</span></button>`;
  m.innerHTML = h + '</div>';
  m.querySelectorAll('.seg button').forEach((b) => b.onclick = () => { testament = +b.dataset.t; render(); });
  m.querySelectorAll('.bk').forEach((b) => b.onclick = () => go('chapters', +b.dataset.b));
  $('#q').onkeydown = (e) => { if (e.key === 'Enter' && e.target.value.trim().length > 2) go('search', e.target.value.trim()); };
};
VIEWS.chapters = (m, b) => {
  top(BN(b), 1); m.classList.add('flush', 'fade');
  const n = BIB[S.lang][b].length, intro = (C().books || [])[b] || [];
  let h = `<div class="hero"><img src="${bookImg(b)}" alt=""><div class="ht"><h2>${esc(BN(b))}</h2><span>${esc(intro[2] || '')}</span></div></div><div class="chs">`;
  for (let c = 1; c <= n; c++) h += `<button data-c="${c}" class="${S.readCh[b + ':' + c] ? 'rd' : ''}">${c}</button>`;
  h += `</div><div style="padding:18px 16px 0"><button class="btn ghost full" id="ib">${I('book')}${esc(T('books'))}: ${esc(BN(b))}</button></div>`;
  m.innerHTML = h;
  m.querySelectorAll('.chs button').forEach((x) => x.onclick = () => openChapter(b, +x.dataset.c));
  $('#ib').onclick = () => go('book', b);
};
function openChapter(b, c) {
  const cur = stack[stack.length - 1];
  if (tab !== 'read') { tab = 'read'; stack = [{ view: 'chapters', arg: b }]; }
  if (cur && cur.view === 'chapter') { cur.arg = { b, c }; maybeInter(); render(); return; }
  go('chapter', { b, c });
}
let selV = null;
VIEWS.chapter = (m, a) => {
  const { b, c } = a, B = BIB[S.lang];
  S.last = { b, c }; S.readCh[b + ':' + c] = 1; save();
  top(BN(b) + ' ' + c, 1); m.classList.add('flush');
  const vs = B[b][c - 1];
  let h = `<div class="reader" id="rd"><div class="rhead"><h2>${esc(T('chapter'))} ${c}</h2><button class="lsn" id="lc">${I('vol')}${esc(T('listen'))}</button></div>`;
  vs.forEach((t, i) => {
    const k = b + ':' + c + ':' + (i + 1), hl = S.hl[k], nt = S.notes[k];
    h += `<span class="v${hl ? ' h' + hl : ''}" data-v="${i + 1}"><sup>${i + 1}</sup>${esc(t)}${nt ? '<i class="nt"></i>' : ''} </span>`;
  });
  h += '</div><div class="chnav">';
  const prev = c > 1 ? [b, c - 1] : b > 0 ? [b - 1, B[b - 1].length] : null;
  const next = c < B[b].length ? [b, c + 1] : b < 65 ? [b + 1, 1] : null;
  h += prev ? `<button id="pv">‹ ${esc(BN(prev[0]) + ' ' + prev[1])}</button>` : '<span style="flex:1"></span>';
  h += next ? `<button id="nx">${esc(BN(next[0]) + ' ' + next[1])} ›</button>` : '<span style="flex:1"></span>';
  m.innerHTML = h + '</div>';
  m.scrollTop = 0;
  if (prev) $('#pv').onclick = () => openChapter(prev[0], prev[1]);
  if (next) $('#nx').onclick = () => openChapter(next[0], next[1]);
  m.querySelectorAll('.v').forEach((el) => el.onclick = () => verseSheet([b, c, +el.dataset.v], el));
  $('#lc').onclick = () => { if (TTS.on) stopTTS(); else listenChapter(b, c); };
  if (a.v) { const el = m.querySelector('.v[data-v="' + a.v + '"]'); if (el) { el.classList.add('sel'); setTimeout(() => el.scrollIntoView({ block: 'center' }), 50); } }
};
function verseSheet(r, el) {
  document.querySelectorAll('.v.sel').forEach((x) => x.classList.remove('sel')); if (el) el.classList.add('sel');
  const k = vKey(r), t = verse(r), fav = S.fav.includes(k);
  const sh = sheet(`<h3>${esc(refTxt(r))}</h3><div class="q">${esc(t)}</div>
    <div class="hls">${['y', 'g', 'b', 'p'].map((c) => `<button data-h="${c}" class="${S.hl[k] === c ? 'on' : ''}" style="background:var(--hl-${c})" aria-label="${esc(T('highlight'))}"></button>`).join('')}<button class="x" data-h="" aria-label="${esc(T('del'))}">${I('x')}</button></div>
    <div class="grid4">
      <button id="aN">${I('note')}${esc(T('note'))}</button><button id="aF">${I('heart')}${esc(T('favorite'))}${fav ? ' ✓' : ''}</button>
      <button id="aC">${I('copy')}${esc(T('copy'))}</button><button id="aS">${I('share')}${esc(T('share'))}</button>
      <button id="aI">${I('image')}${esc(T('makeImage'))}</button><button id="aA">${I('spark')}${esc(T('askAI'))}</button><button id="aL">${I('vol')}${esc(T('listen'))}</button><button id="aR">${I('prayer')}${esc(T('addPrayer'))}</button>
    </div>${S.notes[k] ? `<div class="kv" style="margin-top:12px"><small>${esc(T('note'))}</small>${esc(S.notes[k])}</div>` : ''}`);
  sh.querySelectorAll('[data-h]').forEach((x) => x.onclick = () => { if (x.dataset.h) S.hl[k] = x.dataset.h; else delete S.hl[k]; save(); closeSheet(); if (el) { el.className = 'v' + (S.hl[k] ? ' h' + S.hl[k] : ''); } });
  $('#aN').onclick = () => noteSheet(r, el);
  $('#aF').onclick = () => { if (fav) S.fav = S.fav.filter((x) => x !== k); else S.fav.push(k); save(); closeSheet(); toast(T('saved')); };
  $('#aC').onclick = () => { copyText('"' + t + '" — ' + refTxt(r)); closeSheet(); };
  $('#aS').onclick = () => { shareText('"' + t + '" — ' + refTxt(r) + '\n' + T('verseCopiedApp')); closeSheet(); };
  $('#aI').onclick = () => { closeSheet(true); CR.ref = r; goCreate(); };
  $('#aA').onclick = () => { closeSheet(true); askAI(r); };
  $('#aL').onclick = () => { closeSheet(); speak([{ t: t + '. ' + refTxt(r) }]); };
  $('#aR').onclick = () => { closeSheet(true); prayerSheet(); setTimeout(() => { const x = $('#pt'); if (x) x.value = '"' + t + '" — ' + refTxt(r) + '\n'; }, 50); };
}
function noteSheet(r, el) {
  const k = vKey(r);
  const sh = sheet(`<h3>${esc(T('note'))} · ${esc(refTxt(r))}</h3><textarea id="nt" placeholder="${esc(T('addNote'))}">${esc(S.notes[k] || '')}</textarea>
    <div class="btns">${S.notes[k] ? `<button class="btn ghost" id="nd">${esc(T('del'))}</button>` : ''}<button class="btn" id="ns">${esc(T('saveBtn'))}</button></div>`);
  setTimeout(() => $('#nt', sh).focus(), 300);
  $('#ns').onclick = () => { const v = $('#nt').value.trim(); if (v) S.notes[k] = v; else delete S.notes[k]; save(); closeSheet(); render(); };
  if ($('#nd')) $('#nd').onclick = () => { delete S.notes[k]; save(); closeSheet(); render(); };
}
VIEWS.search = (m, q) => {
  top(T('search'), 1); m.classList.add('fade');
  const B = BIB[S.lang], ql = q.toLowerCase(), out = [];
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const qn = norm(q);
  for (let b = 0; b < 66 && out.length < 150; b++) for (let c = 0; c < B[b].length && out.length < 150; c++) B[b][c].forEach((t, v) => { if (out.length < 150 && norm(t).includes(qn)) out.push([b, c + 1, v + 1, t]); });
  const mark = (t) => { const i = norm(t).indexOf(qn); return i < 0 ? esc(t) : esc(t.slice(0, i)) + '<mark>' + esc(t.slice(i, i + q.length)) + '</mark>' + esc(t.slice(i + q.length)); };
  m.innerHTML = `<div class="srch"><input type="search" id="q" value="${esc(q)}" enterkeyhint="search"></div>` + (out.length ? out.map((o, i) => `<button class="res" data-i="${i}"><small>${esc(refTxt(o))}</small>${mark(o[3])}</button>`).join('') : `<div class="loading">${esc(T('noResults'))}</div>`);
  m.querySelectorAll('.res').forEach((x) => x.onclick = () => { const o = out[+x.dataset.i]; tab = 'read'; stack = [{ view: 'chapters', arg: o[0] }]; go('chapter', { b: o[0], c: o[1], v: o[2] }); });
  $('#q').onkeydown = (e) => { if (e.key === 'Enter' && e.target.value.trim().length > 2) { stack[stack.length - 1].arg = e.target.value.trim(); render(); } };
  void ql;
};

/* ----- ESTUDIAR ----- */
VIEWS.study = (m) => {
  top(T('study')); m.classList.add('fade');
  m.innerHTML = `<div class="tiles">
    <button class="tile wide" data-go="books"><img src="${SH}img/libros/b01.webp" alt=""><div class="tt"><b>${esc(T('books'))}</b><span>${esc(T('booksTx'))}</span></div></button>
    <button class="tile" data-go="people"><img src="${SH}img/pers/moises.webp" alt=""><div class="tt"><b>${esc(T('characters'))}</b><span>${esc(T('charactersTx'))}</span></div></button>
    <button class="tile" data-go="maps"><img src="${SH}img/mapas/exodo.webp" alt=""><div class="tt"><b>${esc(T('maps'))}</b><span>${esc(T('mapsTx'))}</span></div></button>
    <button class="tile" data-go="timeline"><img src="${SH}img/libros/b02.webp" alt=""><div class="tt"><b>${esc(T('timeline'))}</b><span>${esc(T('timelineTx'))}</span></div></button>
    <button class="tile" data-go="plans"><img src="${SH}img/fondos/f03.webp" alt=""><div class="tt"><b>${esc(T('plans'))}</b><span>${esc(T('plansTx'))}</span></div></button>
    <button class="tile wide" data-go="ach"><img src="${SH}img/fondos/f15.webp" alt=""><div class="tt"><b>${esc(AT('title'))}</b><span>${Object.keys(S.ach).length} / ${ACH.length}</span></div></button>
    <button class="tile wide" data-go="favs"><img src="${SH}img/fondos/f19.webp" alt=""><div class="tt"><b>${esc(T('favorites'))} · ${esc(T('notes'))}</b><span>${S.fav.length + Object.keys(S.notes).length}</span></div></button>
  </div>`;
  m.querySelectorAll('[data-go]').forEach((b) => b.onclick = () => go(b.dataset.go));
};
VIEWS.books = (m) => {
  top(T('books'), 1); m.classList.add('fade');
  const bk = C().books || [];
  let h = `<div class="seg"><button data-t="0" class="${testament ? '' : 'on'}">${esc(T('oldT'))}</button><button data-t="1" class="${testament ? 'on' : ''}">${esc(T('newT'))}</button></div>`;
  for (let b = testament ? 39 : 0; b < (testament ? 66 : 39); b++) h += `<button class="card row" style="width:100%;text-align:left;margin-bottom:10px" data-b="${b}"><img loading="lazy" src="${bookImg(b)}" alt=""><div class="t"><b>${esc(BN(b))}</b><span>${esc((bk[b] || [])[2] || '')}</span></div>${I('chev', 'chev')}</button>`;
  m.innerHTML = h;
  m.querySelectorAll('.seg button').forEach((b) => b.onclick = () => { testament = +b.dataset.t; render(); });
  m.querySelectorAll('[data-b]').forEach((b) => b.onclick = () => go('book', +b.dataset.b));
};
VIEWS.book = (m, b) => {
  top(BN(b), 1); m.classList.add('flush', 'fade');
  const d = (C().books || [])[b] || ['', '', '', ''], kr = window.KEYREF[b];
  m.innerHTML = `<div class="hero"><img src="${bookImg(b)}" alt=""><div class="ht"><h2>${esc(BN(b))}</h2><span>${esc(d[2])}</span></div></div>
    <div class="detail" style="padding:0 16px">
      <div class="facts"><div><small>${esc(T('author'))}</small><span>${esc(d[0])}</span></div><div><small>${esc(T('date'))}</small><span>${esc(d[1])}</span></div><div class="w"><small>${esc(T('theme'))}</small><span>${esc(d[2])}</span></div></div>
      <p>${esc(d[3])}</p>
      <div class="lbl">${esc(T('keyVerse'))}</div>
      <button class="kv" id="kv"><q>${esc(verse(kr))}</q><small>${esc(refTxt(kr))}</small></button>
      <div class="btns"><button class="btn" id="rb">${I('read')}${esc(T('readBook'))}</button><button class="btn ghost" id="ab">${I('spark')}${esc(T('askAI'))}</button></div>
    </div>`;
  $('#rb').onclick = () => openChapter(b, 1);
  $('#kv').onclick = () => openChapter(kr[0], kr[1]);
  $('#ab').onclick = () => askAI(null, BN(b));
};
VIEWS.people = (m) => {
  top(T('characters'), 1); m.classList.add('fade');
  const pc = C().people || [];
  m.innerHTML = '<div class="people">' + window.PEOPLE.map((p, i) => `<button class="pp" data-i="${i}"><img loading="lazy" src="${SH}img/pers/${p[0]}.webp" alt=""><b>${esc((pc[i] || [])[0] || '')}</b></button>`).join('') + '</div>';
  m.querySelectorAll('.pp').forEach((b) => b.onclick = () => go('person', +b.dataset.i));
};
VIEWS.person = (m, i) => {
  seen('p' + i);
  const p = window.PEOPLE[i], d = (C().people || [])[i] || ['', '', ''];
  top(d[0], 1); m.classList.add('fade');
  m.innerHTML = `<div class="center"><img class="portrait" src="${SH}img/pers/${p[0]}.webp" alt=""><h2 style="margin:0;font-size:32px">${esc(d[0])}</h2><div class="sub2">${esc(d[1])}</div></div>
    <div class="detail"><p>${esc(d[2])}</p><div class="lbl">${esc(T('keyVerses'))}</div>
    ${p[1].map((r, k) => `<button class="kv" data-k="${k}"><q>${esc(verse(r))}</q><small>${esc(refTxt(r))}</small></button>`).join('')}
    <div class="btns"><button class="btn ghost full" id="ap">${I('spark')}${esc(T('askAI'))}</button></div></div>`;
  m.querySelectorAll('.kv').forEach((b) => b.onclick = () => { const r = p[1][+b.dataset.k]; openChapter(r[0], r[1]); });
  $('#ap').onclick = () => askAI(null, d[0]);
};
VIEWS.maps = (m) => {
  top(T('maps'), 1); m.classList.add('fade');
  m.innerHTML = window.MAPS.map((mp, i) => `<button class="card row" style="width:100%;text-align:left" data-i="${i}"><img src="${SH}img/mapas/${mp.id}.webp" alt=""><div class="t"><b>${esc(T(mp.key))}</b></div>${I('chev', 'chev')}</button>`).join('');
  m.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => go('map', +b.dataset.i));
};
VIEWS.map = (m, i) => {
  seen('m' + i);
  const mp = window.MAPS[i], pl = C().places || {};
  top(T(mp.key), 1); m.classList.add('fade');
  m.innerHTML = `<div class="mapbox"><img src="${SH}img/mapas/${mp.id}.webp" alt="">${mp.pins.map((p) => `<span class="pin" style="left:${p[0] * 100}%;top:${p[1] * 100}%">${esc(pl[p[2]] || '')}</span>`).join('')}</div><div class="detail"><p>${esc((C().mapsTx || {})[mp.id] || '')}</p></div>`;
};
VIEWS.timeline = (m) => {
  top(T('timeline'), 1); m.classList.add('fade');
  const tl = C().timeline || [];
  m.innerHTML = '<div class="tl">' + window.TIMELINE.map((e, i) => `<button class="ev" data-i="${i}"><img loading="lazy" src="${img(e[2])}" alt=""><div><small>${esc(e[0] || refTxt(e[1]))}</small><b>${esc((tl[i] || [])[0] || '')}</b><span>${esc((tl[i] || [])[1] || '')}</span></div></button>`).join('') + '</div>';
  m.querySelectorAll('.ev').forEach((b) => b.onclick = () => { const r = window.TIMELINE[+b.dataset.i][1]; openChapter(r[0], r[1]); });
};
VIEWS.plans = (m) => {
  top(T('plans'), 1); m.classList.add('fade');
  const pt = new Proxy({}, { get: (o, id) => planName(id) });
  m.innerHTML = window.PLANS.map((p) => { const st = S.plans[p.id], n = p.days.length, dn = st ? st.done.length : 0; return `<button class="card row" style="width:100%;text-align:left" data-id="${p.id}"><img src="${img(p.img)}" alt=""><div class="t"><b>${esc((pt[p.id] || [])[0] || '')}</b><span>${esc((pt[p.id] || [])[1] || '')} · ${n} ${esc(T('days'))}</span>${st ? `<div class="bar"><i style="width:${Math.round(dn / n * 100)}%"></i></div>` : ''}</div>${I('chev', 'chev')}</button>`; }).join('');
  m.querySelectorAll('[data-id]').forEach((b) => b.onclick = () => go('plan', b.dataset.id));
};
VIEWS.plan = (m, id) => {
  const p = window.PLANS.find((x) => x.id === id), t = planName(id);
  top(t[0], 1); m.classList.add('fade');
  const st = S.plans[id];
  if (!st) {
    m.innerHTML = `<div class="card"><img src="${img(p.img)}" alt="" style="width:100%;height:180px;object-fit:cover"><div style="padding:16px"><h2 style="margin:0 0 4px">${esc(t[0])}</h2><p class="sub2" style="margin:0 0 14px">${esc(t[1])} · ${p.days.length} ${esc(T('days'))}</p><button class="btn full" id="ps">${esc(T('start'))}</button></div></div>`;
    $('#ps').onclick = () => { S.plans[id] = { done: [], cur: 0 }; save(); render(); };
    return;
  }
  const cur = st.cur || 0, day = p.days[cur] || [], n = p.days.length;
  m.innerHTML = `<div class="lbl" style="margin-top:4px">${esc(T('progress'))} · ${st.done.length}/${n}</div><div class="bar"><i style="width:${Math.round(st.done.length / n * 100)}%"></i></div>
    <h2 style="margin:6px 0 10px">${esc(T('planDay', { n: cur + 1 }))}${st.done.includes(cur) ? ' ✓' : ''}</h2>
    <div class="readlist">${day.map((r, k) => `<button data-k="${k}">${esc(BN(r[0]) + ' ' + r[1])}${S.readCh[r[0] + ':' + r[1]] ? I('check') : I('chev', 'chev')}</button>`).join('')}</div>
    <button class="btn gold full" id="pd" style="margin:6px 0 18px">${st.done.includes(cur) ? esc(T('planDone')) : esc(T('markRead'))}</button>
    <div class="days">${p.days.map((_, k) => `<button data-d="${k}" class="${st.done.includes(k) ? 'dn' : ''}${k === cur ? ' cur' : ''}">${k + 1}</button>`).join('')}</div>`;
  m.querySelectorAll('.readlist button').forEach((b) => b.onclick = () => { const r = day[+b.dataset.k]; openChapter(r[0], r[1]); });
  $('#pd').onclick = () => { if (!st.done.includes(cur)) st.done.push(cur); if (cur < n - 1) st.cur = cur + 1; save(); toast(T('planDone')); render(); };
  m.querySelectorAll('.days button').forEach((b) => b.onclick = () => { st.cur = +b.dataset.d; save(); render(); });
};
VIEWS.favs = (m) => {
  top(T('favorites'), 1); m.classList.add('fade');
  const keys = [...new Set(S.fav.concat(Object.keys(S.notes)))];
  if (!keys.length) { m.innerHTML = `<div class="loading">—</div>`; return; }
  m.innerHTML = keys.map((k, i) => { const r = k.split(':').map(Number); return `<button class="res" data-i="${i}"><small>${esc(refTxt(r))}${S.fav.includes(k) ? ' ♥' : ''}</small>${esc(verse(r))}${S.notes[k] ? `<div style="margin-top:6px;color:var(--ink2)">✎ ${esc(S.notes[k])}</div>` : ''}</button>`; }).join('');
  m.querySelectorAll('.res').forEach((b) => b.onclick = () => { const r = keys[+b.dataset.i].split(':').map(Number); openChapter(r[0], r[1]); stack[stack.length - 1].arg.v = r[2]; render(); });
};

/* ----- CHAT IA ----- */
let chatCtx = null, chatBusy = false;
function chatDay() { const d = new Date().toDateString(); if (S.chat.d !== d) { S.chat = { d, used: 0, bonus: 0 }; save(); } }
const chatLeft = () => { chatDay(); return premium() ? 999 : Math.max(0, CHAT_FREE + S.chat.bonus - S.chat.used); };
function askAI(r, topic) {
  chatCtx = r ? { ref: refTxt(r), text: verse(r) } : null;
  tab = 'chat'; stack = []; render();
  const ta = $('#cin');
  if (ta) { ta.value = r ? '' : (topic ? topic + ': ' : ''); ta.focus(); }
}
VIEWS.chat = (m) => {
  top(T('chat')); m.classList.add('chatv');
  const left = chatLeft();
  const msgs = S.hist.slice(-30);
  let h = `<div class="msgs" id="msgs"><div class="m a">${esc(T('chatHello'))}</div>`;
  msgs.forEach((x, i) => { h += `<div class="m ${x.role === 'user' ? 'u' : 'a'}">${fmt(x.content)}${x.role === 'assistant' ? `<div class="rp"><button data-r="${i}">${I('flag')}${esc(T('report'))}</button></div>` : ''}</div>`; });
  if (!msgs.length) h += `<div class="sugg">${T('sugg').map((s) => `<button>${esc(s)}</button>`).join('')}</div>`;
  h += `</div><div class="chatin">`;
  if (chatCtx) h += `<div class="ctxref"><span>${esc(chatCtx.ref)}</span><button id="cx" aria-label="${esc(T('close'))}">${I('x')}</button></div>`;
  if (left <= 0) h += `<div class="limit"><p>${esc(T('chatNone'))}</p><button class="btn gold" id="cv">${I('play')}${esc(T('chatVideo'))}</button><button class="btn" id="cp">${esc(T('chatPremium'))}</button></div>`;
  else h += `<div class="cnt"><span>${premium() ? '' : esc(T('chatLeft', { n: left }))}</span>${msgs.length ? `<button id="cn">${esc(T('deleteChat'))}</button>` : ''}</div>
    <form id="cf"><textarea id="cin" rows="1" placeholder="${esc(T('chatPh'))}"></textarea><button class="snd" aria-label="${esc(T('send'))}">${I('send')}</button></form>`;
  h += `<div class="cnt" style="margin-top:6px;justify-content:center;text-align:center"><span>${esc(T('chatAI'))}</span></div></div>`;
  m.innerHTML = h;
  setTimeout(() => { const b = $('#msgs'); if (b) b.scrollTop = b.scrollHeight; }, 30);
  m.querySelectorAll('.sugg button').forEach((b) => b.onclick = () => sendChat(b.textContent));
  m.querySelectorAll('[data-r]').forEach((b) => b.onclick = () => report(+b.dataset.r + Math.max(0, S.hist.length - 30)));
  if ($('#cx')) $('#cx').onclick = () => { chatCtx = null; render(); };
  if ($('#cv')) $('#cv').onclick = () => reward(() => { S.chat.bonus += 3; save(); toast(T('reward', { n: 3 })); render(); });
  if ($('#cp')) $('#cp').onclick = () => premiumSheet();
  if ($('#cn')) $('#cn').onclick = () => { S.hist = []; chatCtx = null; save(); render(); };
  const f = $('#cf');
  if (f) {
    const ta = $('#cin');
    ta.oninput = () => { ta.style.height = 'auto'; ta.style.height = Math.min(120, ta.scrollHeight) + 'px'; };
    ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey && !('ontouchstart' in window)) { e.preventDefault(); f.requestSubmit(); } };
    f.onsubmit = (e) => { e.preventDefault(); const v = ta.value.trim(); if (v) sendChat(v); };
  }
};
function fmt(t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
async function sendChat(text) {
  if (chatBusy || chatLeft() <= 0) return;
  if (!navigator.onLine) { toast(T('offline')); return; }
  chatBusy = true;
  const q = chatCtx ? `${text}\n\n(${chatCtx.ref}: "${chatCtx.text}")` : text;
  S.hist.push({ role: 'user', content: text }); S.asked++; if (!premium()) S.chat.used++; save();
  render();
  const box = $('#msgs'); const out = document.createElement('div'); out.className = 'm a'; out.innerHTML = '<span class="dots"></span>'; box.appendChild(out);
  const m = box; m.scrollTop = m.scrollHeight;
  const sendMsgs = S.hist.slice(-12).map((x, i, a) => i === a.length - 1 ? { role: 'user', content: q } : x);
  let got = '';
  try {
    const r = await fetch(API + 'biblia', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lang: S.lang, mensajes: sendMsgs, ref: chatCtx ? chatCtx.ref : '' }) });
    if (!r.ok || !r.body) throw new Error(r.status);
    const rd = r.body.getReader(), dec = new TextDecoder();
    for (;;) { const { done, value } = await rd.read(); if (done) break; got += dec.decode(value, { stream: true }); out.innerHTML = fmt(got); m.scrollTop = m.scrollHeight; }
    if (!got.trim()) throw new Error('vacío');
    S.hist.push({ role: 'assistant', content: got.trim() });
    if (S.asked === 3 || S.asked === 12) askRate(4000);
  } catch (e) {
    S.hist.pop(); if (!premium()) S.chat.used = Math.max(0, S.chat.used - 1);
    toast(T('chatError'));
  }
  chatCtx = null; chatBusy = false; save(); if (tab === 'chat' && !stack.length) render();
}
function report(i) {
  const a = S.hist[i], q = S.hist[i - 1];
  fetch(API + 'reporte', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ app: 'biblia-estudio', lang: S.lang, pregunta: q ? q.content : '', respuesta: a ? a.content : '' }) }).catch(() => {});
  toast(T('reported'));
}

/* ----- CREAR IMAGEN ----- */
const CR = { ref: null, bg: 'f01', size: 1, font: 0, pos: 0 };
const FONTS = ['600 {s}px Cormorant, Georgia, serif', 'italic 400 {s}px Literata, Georgia, serif'];
function goCreate() { if (tab === 'home' || tab === 'prayer') { stack.push({ view: 'create' }); render(); } else go('create'); }
VIEWS.create = (m) => {
  top(T('createTitle'), 1); m.classList.add('fade');
  if (!CR.ref) CR.ref = vodRef();
  m.innerHTML = `<canvas class="cv" id="cv" width="1080" height="1350"></canvas>
    <div class="lbl">${esc(T('chooseBg'))}</div>
    <div class="bgs">${window.BG.map((b, i) => `<button data-b="${b}" class="${CR.bg === b ? 'on' : ''}"><img loading="lazy" src="${SH}img/fondos/${b}.webp" alt="">${(i >= window.BG_FREE && !premium() && !S.bgOpen.includes(b)) ? `<span class="lk">${I('lock')}</span>` : ''}</button>`).join('')}</div>
    <div class="ctrl"><span>${esc(T('size'))}</span><input type="range" id="sz" min="0.7" max="1.4" step="0.05" value="${CR.size}"></div>
    <div class="ctrl"><span>${esc(T('font'))}</span><div class="chips"><button data-f="0" class="${CR.font ? '' : 'on'}" style="font-family:Cormorant;font-weight:700">Aa</button><button data-f="1" class="${CR.font ? 'on' : ''}" style="font-family:Literata;font-style:italic">Aa</button></div>
      <div class="chips" style="margin-left:auto"><button data-p="0" class="${CR.pos ? '' : 'on'}">▣</button><button data-p="1" class="${CR.pos ? 'on' : ''}">▤</button></div></div>
    <div class="btns"><button class="btn ghost" id="rv">${esc(T('randomVerse'))}</button><button class="btn" id="dl">${I('share')}${esc(T('share'))}</button></div>`;
  draw();
  m.querySelectorAll('.bgs button').forEach((b) => b.onclick = () => {
    const k = b.dataset.b, i = window.BG.indexOf(k);
    if (i >= window.BG_FREE && !premium() && !S.bgOpen.includes(k)) {
      sheet(`<h3>${esc(T('premiumBg'))}</h3><img src="${SH}img/fondos/${k}.webp" alt="" style="width:100%;border-radius:14px;margin:8px 0 12px"><button class="btn gold full" id="uv">${I('play')}${esc(T('unlockVideo'))}</button><div style="height:8px"></div><button class="btn full" id="up">${esc(T('premium'))}</button>`);
      $('#uv').onclick = () => reward(() => { S.bgOpen.push(k); CR.bg = k; save(); closeSheet(); render(); });
      $('#up').onclick = () => { closeSheet(true); premiumSheet(); };
      return;
    }
    CR.bg = k; render();
  });
  $('#sz').oninput = (e) => { CR.size = +e.target.value; draw(); };
  m.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { CR.font = +b.dataset.f; render(); });
  m.querySelectorAll('[data-p]').forEach((b) => b.onclick = () => { CR.pos = +b.dataset.p; render(); });
  $('#rv').onclick = () => { CR.ref = window.VOD[Math.floor(Math.random() * window.VOD.length)]; draw(); };
  $('#dl').onclick = shareImage;
};
function draw() {
  const cv = $('#cv'); if (!cv) return;
  const x = cv.getContext('2d'), W = cv.width, H = cv.height;
  const im = new Image(); im.onload = () => {
    const s = Math.max(W / im.width, H / im.height), w = im.width * s, h = im.height * s;
    x.drawImage(im, (W - w) / 2, (H - h) / 2, w, h);
    const g = x.createLinearGradient(0, 0, 0, H);
    if (CR.pos) { g.addColorStop(0, 'rgba(8,12,24,0)'); g.addColorStop(.35, 'rgba(8,12,24,.15)'); g.addColorStop(1, 'rgba(8,12,24,.85)'); }
    else { g.addColorStop(0, 'rgba(8,12,24,.35)'); g.addColorStop(.5, 'rgba(8,12,24,.55)'); g.addColorStop(1, 'rgba(8,12,24,.45)'); }
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    const txt = verse(CR.ref), ref = refTxt(CR.ref);
    let fs = Math.round((txt.length > 220 ? 50 : txt.length > 140 ? 58 : txt.length > 80 ? 68 : 78) * CR.size);
    x.font = FONTS[CR.font].replace('{s}', fs);
    const lines = wrap(x, '“' + txt + '”', W - 170);
    const lh = fs * (CR.font ? 1.45 : 1.25), th = lines.length * lh;
    let y = CR.pos ? H - 260 - th : (H - th) / 2 - 30;
    x.textAlign = 'center'; x.textBaseline = 'top'; x.fillStyle = '#fff'; x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 18;
    lines.forEach((l) => { x.fillText(l, W / 2, y); y += lh; });
    x.shadowBlur = 10; x.font = '600 40px Cormorant, Georgia, serif'; x.fillStyle = '#f1d68f';
    x.fillText('— ' + ref + ' —', W / 2, y + 26);
    x.shadowBlur = 0; x.font = '400 26px Literata, Georgia, serif'; x.fillStyle = 'rgba(255,255,255,.7)';
    x.fillText(T('app'), W / 2, H - 70);
  };
  im.src = SH + 'img/fondos/' + CR.bg + '.webp';
}
function wrap(x, t, max) { const w = t.split(' '), out = []; let l = ''; for (const p of w) { const s = l ? l + ' ' + p : p; if (x.measureText(s).width > max && l) { out.push(l); l = p; } else l = s; } if (l) out.push(l); return out; }
function shareImage() {
  S.shares++; save();
  const cv = $('#cv'); const url = cv.toDataURL('image/jpeg', .92);
  if (window.nativeShareImage) return window.nativeShareImage(url);
  cv.toBlob(async (b) => {
    const f = new File([b], 'versiculo.jpg', { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], text: refTxt(CR.ref) }); return; } catch (e) { return; } }
    const a = document.createElement('a'); a.href = url; a.download = 'versiculo.jpg'; a.click();
  }, 'image/jpeg', .92);
}

/* ----- AJUSTES / PREMIUM ----- */
function settings() {
  const sh = sheet(`<h3>${esc(T('settings'))}</h3>
    <div class="prem"><h3>${esc(T('premium'))}</h3><p>${esc(T('premiumTx'))}</p><button class="btn gold full" id="sp">${premium() ? '✓ ' + esc(T('thanks')) : esc(T('premium'))}</button></div>
    <div class="set">
      <label class="it"><span>${esc(T('settingsName'))}</span><input id="snm" value="${esc(S.name)}" placeholder="${esc(T('namePh'))}" style="width:45%;text-align:right"></label>
      <label class="it"><span>${esc(T('reminderTime'))}</span><input type="time" id="srm" value="${esc(S.remind || '')}" style="width:auto"></label>
      <label class="it"><span>${esc(T('language'))}</span><select id="sl" style="width:auto">${window.LANGS.map((l) => `<option value="${l}" ${l === S.lang ? 'selected' : ''}>${window.LANG_NAME[l]}</option>`).join('')}</select></label>
      <div class="it"><span>${esc(T('fontSize'))}</span><input type="range" id="sr" min="0.85" max="1.5" step="0.05" value="${S.rs}" style="width:45%;accent-color:var(--gold)"></div>
      <button class="it" id="sn"><span>${esc(T('darkMode'))}</span><span class="switch ${S.night ? 'on' : ''}"></span></button>
      ${window.manageSubs && S.premiumSub ? `<button class="it" id="sms"><span>${esc(PTT('manage'))}</span>${I('chev', 'chev')}</button>` : ''}
      ${window.restorePurchases ? `<button class="it" id="sre"><span>${esc(T('restore'))}</span>${I('chev', 'chev')}</button>` : ''}
      ${window.rateApp ? `<button class="it" id="sra"><span>${esc(T('rate'))}</span>${I('chev', 'chev')}</button>` : ''}
      <a class="it" href="https://motorolla0875.github.io/bible-women/privacy/" target="_blank" rel="noopener" style="color:inherit;text-decoration:none"><span>${esc(T('privacy'))}</span>${I('chev', 'chev')}</a>
      <div class="it" style="font-size:12.5px;color:var(--ink2)"><span>${esc(window.VERSION_NAME[S.lang])}</span><span>${esc(T('version'))} 1.0</span></div>
    </div>`);
  $('#snm', sh).onchange = (e) => { S.name = e.target.value.trim().slice(0, 30); save(); };
  $('#srm', sh).onchange = (e) => { S.remind = e.target.value; save(); if (window.setReminder) window.setReminder(S.remind, T('notifTitle'), T('notifBody')); };
  $('#sl', sh).onchange = (e) => { S.lang = e.target.value; save(); closeSheet(true); render(); };
  $('#sr', sh).oninput = (e) => { S.rs = +e.target.value; save(); document.documentElement.style.setProperty('--rs', S.rs); };
  $('#sn', sh).onclick = () => { S.night = S.night ? 0 : 1; save(); render(); $('#sn .switch').classList.toggle('on', !!S.night); };
  $('#sp', sh).onclick = () => { if (!premium()) { closeSheet(true); premiumSheet(); } };
  if ($('#sre', sh)) $('#sre').onclick = () => window.restorePurchases();
  if ($('#sms', sh)) $('#sms').onclick = () => window.manageSubs();
  if ($('#sra', sh)) $('#sra').onclick = () => window.rateApp();
}
const PT = {
  es: { week: 'Semanal', perWeek: '/semana', year: 'Anual', month: 'Mensual', life: 'Para siempre', perYear: '/año', perMonth: '/mes', once: 'pago único', best: 'Más elegido', offer: 'Oferta de Año Nuevo: primer año {p}', legal: 'Las suscripciones se renuevan solas salvo que las canceles al menos 24 horas antes de que termine el período. Puedes cancelar cuando quieras en los ajustes de tu cuenta de App Store.', terms: 'Términos de uso', manage: 'Administrar suscripción', cont: 'Continuar' },
  en: { week: 'Weekly', perWeek: '/week', year: 'Yearly', month: 'Monthly', life: 'Lifetime', perYear: '/year', perMonth: '/month', once: 'one-time', best: 'Most popular', offer: 'New Year offer: first year {p}', legal: 'Subscriptions renew automatically unless canceled at least 24 hours before the end of the period. You can cancel anytime in your App Store account settings.', terms: 'Terms of Use', manage: 'Manage subscription', cont: 'Continue' },
  pt: { week: 'Semanal', perWeek: '/semana', year: 'Anual', month: 'Mensal', life: 'Vitalício', perYear: '/ano', perMonth: '/mês', once: 'pagamento único', best: 'Mais escolhido', offer: 'Oferta de Ano Novo: primeiro ano {p}', legal: 'As assinaturas são renovadas automaticamente, a menos que sejam canceladas pelo menos 24 horas antes do fim do período. Você pode cancelar quando quiser nos ajustes da sua conta da App Store.', terms: 'Termos de uso', manage: 'Gerenciar assinatura', cont: 'Continuar' },
  fr: { week: 'Hebdomadaire', perWeek: '/semaine', year: 'Annuel', month: 'Mensuel', life: 'À vie', perYear: '/an', perMonth: '/mois', once: 'achat unique', best: 'Le plus choisi', offer: 'Offre du Nouvel An : première année {p}', legal: "Les abonnements se renouvellent automatiquement sauf annulation au moins 24 heures avant la fin de la période. Vous pouvez annuler à tout moment dans les réglages de votre compte App Store.", terms: "Conditions d'utilisation", manage: "Gérer l'abonnement", cont: 'Continuer' },
  tl: { week: 'Lingguhan', perWeek: '/linggo', year: 'Taunan', month: 'Buwanan', life: 'Habambuhay', perYear: '/taon', perMonth: '/buwan', once: 'isang bayad', best: 'Pinakapinipili', offer: 'Alok sa Bagong Taon: unang taon {p}', legal: 'Awtomatikong nagre-renew ang subscription maliban kung kanselahin nang hindi bababa sa 24 oras bago matapos ang panahon. Puwede kang magkansela anumang oras sa settings ng iyong App Store account.', terms: 'Mga Tuntunin', manage: 'Pamahalaan ang subscription', cont: 'Magpatuloy' },
  de: { week: 'Wöchentlich', perWeek: '/Woche', year: 'Jährlich', month: 'Monatlich', life: 'Für immer', perYear: '/Jahr', perMonth: '/Monat', once: 'Einmalkauf', best: 'Am beliebtesten', offer: 'Neujahrsangebot: erstes Jahr {p}', legal: 'Abos verlängern sich automatisch, wenn sie nicht mindestens 24 Stunden vor Ende des Zeitraums gekündigt werden. Du kannst jederzeit in den Einstellungen deines App-Store-Kontos kündigen.', terms: 'Nutzungsbedingungen', manage: 'Abo verwalten', cont: 'Weiter' }
};
const AND = !!(window.Capacitor && window.Capacitor.getPlatform && window.Capacitor.getPlatform() === 'android');
const PTT = (k, o) => { let t = (PT[S.lang] || PT.en)[k]; if (AND && k === 'legal') t = t.replace(/App[- ]Store/g, 'Google Play'); if (o) for (const x in o) t = t.replace('{' + x + '}', o[x]); return t; };
const EULA = AND ? 'https://dmith.app/terminos/' : 'https://www.apple.com/legal/internet-services/itunes/dev/stdeula/';
function premiumSheet() {
  const plans = window.premiumPlans ? window.premiumPlans() : [];
  if (plans.length > 1) {
    let pick = plans[0].id;
    const row = (p) => `<button class="plan ${p.id === pick ? 'on' : ''}" data-p="${esc(p.id)}">
      ${p.kind === 'year' ? `<span class="tag">${esc(PTT('best'))}</span>` : ''}
      <b>${esc(PTT(p.kind))}</b>
      <span class="ppr">${esc(p.price)}<small>${esc(p.kind === 'year' ? PTT('perYear') : p.kind === 'week' ? PTT('perWeek') : p.kind === 'month' ? PTT('perMonth') : ' · ' + PTT('once'))}</small></span>
      ${p.intro ? `<span class="of">${esc(PTT('offer', { p: p.intro }))}</span>` : ''}</button>`;
    const sh = sheet(`<div class="prem" style="margin-top:0"><h3>${esc(T('premium'))}</h3><p>${esc(T('premiumTx'))}</p>
      <div class="plans">${plans.map(row).join('')}</div>
      <button class="btn gold full" id="pb">${esc(PTT('cont'))}</button>
      <p class="legal">${esc(PTT('legal'))}</p>
      <p class="legal"><a href="${EULA}" target="_blank" rel="noopener">${esc(PTT('terms'))}</a> · <a href="https://motorolla0875.github.io/bible-women/privacy/" target="_blank" rel="noopener">${esc(T('privacy'))}</a></p></div>`);
    sh.querySelectorAll('.plan').forEach((b) => b.onclick = () => { pick = b.dataset.p; sh.querySelectorAll('.plan').forEach((x) => x.classList.toggle('on', x === b)); });
    $('#pb', sh).onclick = () => window.buyPlan(pick);
    return;
  }
  const price = window.premiumPrice ? window.premiumPrice() : '';
  sheet(`<div class="prem" style="margin-top:0"><h3>${esc(T('premium'))}</h3><p>${esc(T('premiumTx'))}</p>
    <button class="btn gold full" id="pb">${esc(T('buy'))}${price ? ' · ' + esc(price) : ''}</button></div>`);
  $('#pb').onclick = () => { if (window.buyPremium) window.buyPremium(); else toast(T('adNotReady')); };
}
/* pedir calificación en buenos momentos (la tienda decide si muestra la ventanita) */
function askRate(delay) {
  if (!window.rateApp || (S.dn || 0) < 2) return;
  if (S.rateT && Date.now() - S.rateT < 45 * 864e5) return;
  S.rateT = Date.now(); save();
  setTimeout(() => { try { window.rateApp(); } catch (e) {} }, delay || 2500);
}
window.BIE.premiumBought = () => { S.premium = 1; save(); closeSheet(); toast(T('thanks')); render(); };

/* ---------- logros (dentro de la app; también se envían a Google Play Juegos si existe window.bieAch) ---------- */
const ACH = ['ch1', 'ch10', 'ch100', 'book', 'st7', 'st30', 'plan1', 'plan2', 'ask1', 'hl10', 'share1', 'exp10'];
const ACH_TX = {
  es: { title: 'Logros', got: '¡Logro desbloqueado!', ch1: ['Primer capítulo', 'Lee tu primer capítulo'], ch10: ['Lector constante', 'Lee 10 capítulos'], ch100: ['Gran lector', 'Lee 100 capítulos'], book: ['Libro completo', 'Termina un libro entero de la Biblia'], st7: ['Racha de 7 días', 'Abre la Biblia 7 días seguidos'], st30: ['Racha de 30 días', 'Abre la Biblia 30 días seguidos'], plan1: ['Primer plan', 'Empieza un plan de lectura'], plan2: ['Plan terminado', 'Completa un plan de lectura'], ask1: ['Primera pregunta', 'Haz tu primera pregunta al chat de IA'], hl10: ['Subrayador', 'Resalta 10 versículos'], share1: ['Mensajero', 'Comparte un versículo o una imagen'], exp10: ['Explorador', 'Mira 10 personajes o mapas'] },
  en: { title: 'Achievements', got: 'Achievement unlocked!', ch1: ['First chapter', 'Read your first chapter'], ch10: ['Steady reader', 'Read 10 chapters'], ch100: ['Great reader', 'Read 100 chapters'], book: ['Whole book', 'Finish an entire book of the Bible'], st7: ['7-day streak', 'Open the Bible 7 days in a row'], st30: ['30-day streak', 'Open the Bible 30 days in a row'], plan1: ['First plan', 'Start a reading plan'], plan2: ['Plan completed', 'Finish a reading plan'], ask1: ['First question', 'Ask the AI chat your first question'], hl10: ['Highlighter', 'Highlight 10 verses'], share1: ['Messenger', 'Share a verse or an image'], exp10: ['Explorer', 'View 10 characters or maps'] },
  pt: { title: 'Conquistas', got: 'Conquista desbloqueada!', ch1: ['Primeiro capítulo', 'Leia seu primeiro capítulo'], ch10: ['Leitor constante', 'Leia 10 capítulos'], ch100: ['Grande leitor', 'Leia 100 capítulos'], book: ['Livro completo', 'Termine um livro inteiro da Bíblia'], st7: ['Sequência de 7 dias', 'Abra a Bíblia 7 dias seguidos'], st30: ['Sequência de 30 dias', 'Abra a Bíblia 30 dias seguidos'], plan1: ['Primeiro plano', 'Comece um plano de leitura'], plan2: ['Plano concluído', 'Complete um plano de leitura'], ask1: ['Primeira pergunta', 'Faça sua primeira pergunta ao chat de IA'], hl10: ['Marcador', 'Destaque 10 versículos'], share1: ['Mensageiro', 'Compartilhe um versículo ou uma imagem'], exp10: ['Explorador', 'Veja 10 personagens ou mapas'] },
  fr: { title: 'Succès', got: 'Succès débloqué !', ch1: ['Premier chapitre', 'Lisez votre premier chapitre'], ch10: ['Lecteur assidu', 'Lisez 10 chapitres'], ch100: ['Grand lecteur', 'Lisez 100 chapitres'], book: ['Livre complet', 'Terminez un livre entier de la Bible'], st7: ['Série de 7 jours', 'Ouvrez la Bible 7 jours de suite'], st30: ['Série de 30 jours', 'Ouvrez la Bible 30 jours de suite'], plan1: ['Premier plan', 'Commencez un plan de lecture'], plan2: ['Plan terminé', 'Terminez un plan de lecture'], ask1: ['Première question', 'Posez votre première question au chat IA'], hl10: ['Surligneur', 'Surlignez 10 versets'], share1: ['Messager', 'Partagez un verset ou une image'], exp10: ['Explorateur', 'Consultez 10 personnages ou cartes'] },
  tl: { title: 'Mga Tagumpay', got: 'Na-unlock ang tagumpay!', ch1: ['Unang kabanata', 'Basahin ang iyong unang kabanata'], ch10: ['Masipag na mambabasa', 'Magbasa ng 10 kabanata'], ch100: ['Dakilang mambabasa', 'Magbasa ng 100 kabanata'], book: ['Buong aklat', 'Tapusin ang isang buong aklat ng Biblia'], st7: ['7 araw na sunod', 'Buksan ang Biblia nang 7 araw na sunod-sunod'], st30: ['30 araw na sunod', 'Buksan ang Biblia nang 30 araw na sunod-sunod'], plan1: ['Unang plano', 'Magsimula ng plano sa pagbasa'], plan2: ['Tapos na plano', 'Tapusin ang isang plano sa pagbasa'], ask1: ['Unang tanong', 'Itanong ang una mong tanong sa AI chat'], hl10: ['Tagamarka', 'Markahan ang 10 talata'], share1: ['Mensahero', 'Magbahagi ng talata o larawan'], exp10: ['Manggagalugad', 'Tingnan ang 10 tauhan o mapa'] },
  de: { title: 'Erfolge', got: 'Erfolg freigeschaltet!', ch1: ['Erstes Kapitel', 'Lies dein erstes Kapitel'], ch10: ['Treuer Leser', 'Lies 10 Kapitel'], ch100: ['Großer Leser', 'Lies 100 Kapitel'], book: ['Ganzes Buch', 'Lies ein ganzes Buch der Bibel'], st7: ['7-Tage-Serie', 'Öffne die Bibel 7 Tage in Folge'], st30: ['30-Tage-Serie', 'Öffne die Bibel 30 Tage in Folge'], plan1: ['Erster Plan', 'Starte einen Leseplan'], plan2: ['Plan geschafft', 'Schließe einen Leseplan ab'], ask1: ['Erste Frage', 'Stelle dem KI-Chat deine erste Frage'], hl10: ['Markierer', 'Markiere 10 Verse'], share1: ['Bote', 'Teile einen Vers oder ein Bild'], exp10: ['Entdecker', 'Sieh dir 10 Personen oder Karten an'] }
};
const AT = (k) => (ACH_TX[S.lang] || ACH_TX.en)[k];
function seen(k) { if (!S.seen.includes(k)) { S.seen.push(k); save(); } }
function achDone(k) {
  const rc = Object.keys(S.readCh);
  switch (k) {
    case 'ch1': return rc.length >= 1;
    case 'ch10': return rc.length >= 10;
    case 'ch100': return rc.length >= 100;
    case 'book': { const B = BIB[S.lang] || BIB.es || Object.values(BIB)[0]; if (!B) return false; const per = {}; rc.forEach((x) => { const b = x.split(':')[0]; per[b] = (per[b] || 0) + 1; }); return Object.keys(per).some((b) => B[b] && per[b] >= B[b].length); }
    case 'st7': return S.days.n >= 7;
    case 'st30': return S.days.n >= 30;
    case 'plan1': return Object.keys(S.plans).length > 0;
    case 'plan2': return (window.PLANS || []).some((p) => S.plans[p.id] && S.plans[p.id].done.length >= p.days.length);
    case 'ask1': return S.asked >= 1;
    case 'hl10': return Object.keys(S.hl).length >= 10;
    case 'share1': return S.shares >= 1;
    case 'exp10': return S.seen.length >= 10;
  }
  return false;
}
function achCheck() {
  for (const k of ACH) {
    if (S.ach[k] || !achDone(k)) continue;
    S.ach[k] = Date.now();
    setTimeout(() => toast('🏆 ' + AT('got') + ' ' + AT(k)[0]), 300);
    if (window.bieAch) try { window.bieAch(k); } catch (e) {}
    if (['ch10', 'st7', 'plan1', 'book', 'share1', 'hl10'].includes(k)) askRate(3200);
  }
}
window.BIE.achList = () => Object.keys(S.ach);
VIEWS.ach = (m) => {
  top(AT('title'), 1); m.classList.add('fade');
  m.innerHTML = (window.bieShowAch ? `<button class="btn ghost full" id="gpa" style="margin:4px 0 14px">${I('play')}Google Play</button>` : '') +
    ACH.map((k) => `<div class="card row" style="width:100%;${S.ach[k] ? '' : 'opacity:.55;filter:grayscale(1)'}"><div style="font-size:30px;width:46px;text-align:center">${S.ach[k] ? '🏆' : '🔒'}</div><div class="t"><b>${esc(AT(k)[0])}</b><span>${esc(AT(k)[1])}</span></div></div>`).join('');
  if ($('#gpa')) $('#gpa').onclick = () => window.bieShowAch();
};

/* ---------- arranque ---------- */
function boot() {
  const tabs = $('#tabs');
  tabs.innerHTML = ['home', 'read', 'foryou', 'prayer', 'chat'].map((t) => `<button data-t="${t}">${I(t)}<span></span></button>`).join('');
  tabs.querySelectorAll('button').forEach((b) => b.onclick = () => setTab(b.dataset.t));
  $('#bk').innerHTML = I('back'); $('#bk').onclick = back;
  $('#st').innerHTML = I('gear'); $('#st').onclick = settings;
  render();
}
boot();
})();
