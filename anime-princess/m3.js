/* Anime Princess — juego de combinar 3 (niveles).
   Hooks nativos opcionales (los pone app.js en la app):
   window.showInter() -> Promise   anuncio intersticial (AdMob) entre niveles, como mínimo cada 2 minutos
   window.rewardVideo() -> Promise<bool>   video con premio (lo usa adReward del juego)
*/
(() => {
'use strict';
const A = window.AP; if (!A) return;
const $ = s => document.querySelector(s);
const S = () => A.S;
const R = 8, C = 8, N = R * C;
const MAXL = 5, LREG = 20 * 60000, INTER_GAP = 120000;
const COSTS = [3, 3, 4, 4, 5, 5, 6, 6, 7, 8];

const TX3 = {
  es: { level: 'Nivel {n}', moves: 'Movimientos', play: 'Jugar', goals: 'Objetivos', win: '¡Nivel superado!', lose: '¡Sin movimientos!', loseTx: '¡Te falta muy poco! ¿Seguís?',
    plus5: '+5 movimientos', giveUp: 'Rendirse', next: 'Siguiente nivel', agency: 'Ir a la agencia', retry: 'Reintentar', failT: 'Nivel perdido', failTx: 'Perdiste una vida. ¡Probá de nuevo!',
    noLives: 'Sin vidas', livesTx: 'Las vidas se recargan 1 cada 20 minutos.', nextLife: 'Próxima vida en {t}', lifeAd: '+1 vida', lifeGems: '+5 vidas',
    starsGot: '+{n} estrellas para la historia', canUnlock: '¡Ya podés desbloquear un look nuevo!', ice: 'Rompé el cristal', box: 'Abrí las cajas',
    hint0: 'Deslizá una pieza para juntar 3 iguales', boosters: 'Ayudas', boW: 'Varita: rompe una pieza', boS: 'Tijeras: corta una fila', boB: 'Brocha: borra un color',
    tapTarget: 'Tocá una pieza del tablero', getMore: '¿Querés más?', watch: 'Ver video', gems: 'gemas', notEnough: 'No tenés suficientes gemas', shuffle: '¡Mezclando!', great: ['¡Genial!', '¡Divino!', '¡Fabuloso!', '¡Súper estrella!'] },
  en: { level: 'Level {n}', moves: 'Moves', play: 'Play', goals: 'Goals', win: 'Level complete!', lose: 'Out of moves!', loseTx: "You're so close! Keep going?",
    plus5: '+5 moves', giveUp: 'Give up', next: 'Next level', agency: 'Go to the agency', retry: 'Try again', failT: 'Level failed', failTx: 'You lost a life. Try again!',
    noLives: 'No lives', livesTx: 'Lives refill 1 every 20 minutes.', nextLife: 'Next life in {t}', lifeAd: '+1 life', lifeGems: '+5 lives',
    starsGot: '+{n} stars for the story', canUnlock: 'You can unlock a new look!', ice: 'Break the crystal', box: 'Open the boxes',
    hint0: 'Swipe a piece to match 3 of the same', boosters: 'Boosters', boW: 'Wand: breaks one piece', boS: 'Scissors: cuts a row', boB: 'Brush: clears a color',
    tapTarget: 'Tap a piece on the board', getMore: 'Want more?', watch: 'Watch video', gems: 'gems', notEnough: 'Not enough gems', shuffle: 'Shuffling!', great: ['Great!', 'Gorgeous!', 'Fabulous!', 'Superstar!'] },
  pt: { level: 'Nível {n}', moves: 'Movimentos', play: 'Jogar', goals: 'Objetivos', win: 'Nível concluído!', lose: 'Sem movimentos!', loseTx: 'Falta muito pouco! Continuar?',
    plus5: '+5 movimentos', giveUp: 'Desistir', next: 'Próximo nível', agency: 'Ir para a agência', retry: 'Tentar de novo', failT: 'Nível perdido', failTx: 'Você perdeu uma vida. Tente de novo!',
    noLives: 'Sem vidas', livesTx: 'As vidas recarregam 1 a cada 20 minutos.', nextLife: 'Próxima vida em {t}', lifeAd: '+1 vida', lifeGems: '+5 vidas',
    starsGot: '+{n} estrelas para a história', canUnlock: 'Você já pode desbloquear um look novo!', ice: 'Quebre o cristal', box: 'Abra as caixas',
    hint0: 'Deslize uma peça para juntar 3 iguais', boosters: 'Ajudas', boW: 'Varinha: quebra uma peça', boS: 'Tesoura: corta uma fileira', boB: 'Pincel: apaga uma cor',
    tapTarget: 'Toque numa peça do tabuleiro', getMore: 'Quer mais?', watch: 'Ver vídeo', gems: 'gemas', notEnough: 'Gemas insuficientes', shuffle: 'Misturando!', great: ['Ótimo!', 'Divino!', 'Fabuloso!', 'Superestrela!'] }
};
const T = (k, o) => { const L = TX3[A.lang()] || TX3.en; let s = L[k] != null ? L[k] : TX3.en[k]; if (o && typeof s === 'string') for (const p in o) s = s.replace('{' + p + '}', o[p]); return s; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const rc = i => [Math.floor(i / C), i % C];
const idx = (r, c) => r * C + c;
const fmt = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/* ---------- vidas ---------- */
function livesTick() {
  const s = S(); if (s.lives == null) { s.lives = MAXL; s.livT = Date.now(); }
  if (s.lives >= MAXL) { s.livT = Date.now(); return; }
  const n = Math.floor((Date.now() - s.livT) / LREG);
  if (n > 0) { s.lives = Math.min(MAXL, s.lives + n); s.livT += n * LREG; if (s.lives >= MAXL) s.livT = Date.now(); A.save(); }
}
setInterval(() => { livesTick(); const p = document.querySelectorAll('[data-k="en"]'); p.forEach(e => { e.innerHTML = livesPill(); }); }, 1000);
function livesPill() { const s = S(); return `<img src="img/ic_heart.webp">${s.lives}${s.lives < MAXL ? `<small>${fmt(LREG - (Date.now() - s.livT))}</small>` : ''}<span class="plus">+</span>`; }
A.livesPill = livesPill;
livesTick();
if (!S().bo) S().bo = { w: 3, s: 2, b: 1 };
if (!S().m3) S().m3 = 1;

/* ---------- niveles ---------- */
function rng(seed) { let s = (seed * 2654435761) % 4294967296; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }
function levelDef(n) {
  const r = rng(n * 7 + 11), k = Math.min(n, 80);
  const colors = n <= 4 ? 5 : 6;
  const moves = Math.max(16, 25 - Math.floor(n / 6));
  const kinds = ['c1', 'c2', 'ice', 'c2', 'box', 'ice', 'mix'];
  const kind = n <= 2 ? 'c1' : n === 3 ? 'c2' : n === 4 ? 'ice' : kinds[n % 7];
  const goals = [], ice = Array(N).fill(0), box = Array(N).fill(0);
  const pc = () => Math.floor(r() * colors);
  if (kind === 'c1') goals.push({ t: 'c', c: pc(), n: 14 + Math.floor(k * 0.9) });
  if (kind === 'c2') { const a = pc(); let b = pc(); while (b === a) b = pc(); const m = 10 + Math.floor(k * 0.55); goals.push({ t: 'c', c: a, n: m }, { t: 'c', c: b, n: m }); }
  if (kind === 'box' || kind === 'mix') {
    const cnt = Math.min(kind === 'mix' ? 8 : 14, 4 + Math.floor(k / (kind === 'mix' ? 6 : 4))); let placed = 0, guard = 0;
    while (placed < cnt && guard++ < 200) {
      const rr = 2 + Math.floor(r() * 5), cc = Math.floor(r() * 4), i1 = idx(rr, cc), i2 = idx(rr, C - 1 - cc);
      if (box[i1]) continue; const hp = n >= 12 && r() < 0.45 ? 2 : 1; box[i1] = box[i2] = hp; placed += 2;
    }
    goals.push({ t: 'box' });
  }
  if (kind === 'ice' || kind === 'mix') {
    const cnt = Math.min(44, kind === 'mix' ? 6 + Math.floor(k * 0.35) : 10 + Math.floor(k * 0.6)); let placed = 0, guard = 0;
    while (placed < cnt && guard++ < 400) {
      const rr = Math.floor(r() * R), cc = Math.floor(r() * 4), i1 = idx(rr, cc), i2 = idx(rr, C - 1 - cc);
      if (ice[i1] || box[i1]) continue; ice[i1] = ice[i2] = 1; placed += 2;
    }
    goals.push({ t: 'ice' });
  }
  return { n, colors, moves, goals, ice, box };
}

/* ---------- estado ---------- */
let L, P, ICE, BOX, moves, goals, busy = false, sel = -1, uid = 0, cs = 44, boMode = null, hintT = 0, combo = 0, startT = 0;
const bd = () => $('#m3Bd');
function np(k, s) { return { k, s: s || null, id: ++uid, el: null }; }
function sameK(a, b) { return a && b && a.k >= 0 && a.k === b.k; }

function fillStart() {
  P = Array(N).fill(null);
  for (let i = 0; i < N; i++) {
    if (BOX[i]) continue; const [r, c] = rc(i); let k, g = 0;
    do { k = Math.floor(Math.random() * L.colors); g++; } while (g < 30 && ((c >= 2 && P[i - 1] && P[i - 2] && P[i - 1].k === k && P[i - 2].k === k) || (r >= 2 && P[i - C] && P[i - 2 * C] && P[i - C].k === k && P[i - 2 * C].k === k)));
    P[i] = np(k);
  }
  if (!hasMoves()) shuffle(true);
}

/* ---------- dibujo ---------- */
function layout() {
  const scr = $('#m3'); if (!scr) return;
  const W = scr.clientWidth, H = scr.clientHeight;
  const top = $('#m3Top').offsetHeight + 12, bot = $('#m3Boost').offsetHeight + 18;
  cs = Math.floor(Math.min((W - 16) / C, (H - top - bot) / R));
  const b = bd(); b.style.width = cs * C + 'px'; b.style.height = cs * R + 'px';
  b.style.setProperty('--cs', cs + 'px');
  $('#m3Wrap').style.top = top + 'px'; $('#m3Wrap').style.bottom = bot + 'px';
}
function drawStatic() {
  const b = bd(); b.innerHTML = '';
  for (let i = 0; i < N; i++) {
    const [r, c] = rc(i); const t = document.createElement('div');
    t.className = 'tl' + ((r + c) % 2 ? ' alt' : ''); t.style.transform = `translate(${c * cs}px,${r * cs}px)`; t.dataset.i = i; b.appendChild(t);
    if (ICE[i]) { const e = document.createElement('img'); e.className = 'ice'; e.src = 'img/b_ice.webp'; e.dataset.ice = i; e.style.transform = `translate(${c * cs}px,${r * cs}px)`; b.appendChild(e); }
    if (BOX[i]) { const e = document.createElement('img'); e.className = 'box'; e.src = BOX[i] === 2 ? 'img/b_box.webp' : 'img/b_gift.webp'; e.dataset.box = i; e.style.transform = `translate(${c * cs}px,${r * cs}px)`; b.appendChild(e); }
  }
  P.forEach(p => { if (p) p.el = null; });
  render(true);
}
function pieceEl(p) {
  const d = document.createElement('div'); d.className = 'pc';
  d.innerHTML = `<img src="img/${p.s === 'x' ? 'p_crown' : 'p' + p.k}.webp" alt="">`;
  if (p.s && p.s !== 'x') d.classList.add('s' + p.s);
  bd().appendChild(d); return d;
}
function setSp(p) { if (!p.el) return; p.el.classList.remove('sh', 'sv', 'sb'); if (p.s && p.s !== 'x') p.el.classList.add('s' + p.s); p.el.querySelector('img').src = `img/${p.s === 'x' ? 'p_crown' : 'p' + p.k}.webp`; }
function place(p, r, c, instant) {
  if (!p.el) p.el = pieceEl(p);
  if (instant) p.el.style.transition = 'none';
  p.el.style.transform = `translate(${c * cs}px,${r * cs}px)`;
  if (instant) { p.el.offsetWidth; p.el.style.transition = ''; }
}
function render(instant) { for (let i = 0; i < N; i++) { const p = P[i]; if (p) { const [r, c] = rc(i); place(p, r, c, instant); p.el.classList.toggle('sel', i === sel); } } }
function cellCenter(i) { const [r, c] = rc(i); const b = bd().getBoundingClientRect(), a = $('#app').getBoundingClientRect(); return { x: b.left - a.left + (c + .5) * cs, y: b.top - a.top + (r + .5) * cs }; }

/* ---------- HUD ---------- */
function goalIcon(g) { return g.t === 'c' ? `img/p${g.c}.webp` : g.t === 'ice' ? 'img/b_ice.webp' : 'img/b_gift.webp'; }
function goalLeft(g) { return Math.max(0, g.n - g.have); }
function hud() {
  $('#m3Lv').textContent = T('level', { n: L.n });
  $('#m3Mv').textContent = moves;
  $('#m3Mv').parentElement.classList.toggle('low', moves <= 5);
  $('#m3Goals').innerHTML = goals.map(g => `<div class="gl${goalLeft(g) ? '' : ' ok'}"><img src="${goalIcon(g)}" alt=""><b>${goalLeft(g) || '✓'}</b></div>`).join('');
  const bo = S().bo;
  $('#m3Boost').innerHTML = [['w', 'bo_wand'], ['s', 'bo_scissors'], ['b', 'bo_brush']].map(([k, im]) =>
    `<button class="bo${boMode === k ? ' on' : ''}" data-bo="${k}"><img src="img/${im}.webp" alt=""><b>${bo[k] || '+'}</b></button>`).join('');
  document.querySelectorAll('.bo').forEach(b => b.onclick = () => useBooster(b.dataset.bo));
}
function bump(g) { const k = goals.indexOf(g); const el = $('#m3Goals').children[k]; if (el) { el.classList.remove('bump'); el.offsetWidth; el.classList.add('bump'); } }

/* ---------- combinaciones ---------- */
function runs() {
  const out = [];
  for (let r = 0; r < R; r++) { let c = 0; while (c < C) { const p = P[idx(r, c)]; let e = c + 1; if (p && p.k >= 0) while (e < C && sameK(P[idx(r, e)], p)) e++; if (p && p.k >= 0 && e - c >= 3) { const cells = []; for (let x = c; x < e; x++) cells.push(idx(r, x)); out.push({ d: 'h', cells }); } c = e; } }
  for (let c = 0; c < C; c++) { let r = 0; while (r < R) { const p = P[idx(r, c)]; let e = r + 1; if (p && p.k >= 0) while (e < R && sameK(P[idx(e, c)], p)) e++; if (p && p.k >= 0 && e - r >= 3) { const cells = []; for (let y = r; y < e; y++) cells.push(idx(y, c)); out.push({ d: 'v', cells }); } r = e; } }
  return out;
}
function groups(pref) {
  const rs = runs(); if (!rs.length) return [];
  const par = rs.map((_, i) => i); const f = i => par[i] === i ? i : (par[i] = f(par[i]));
  for (let i = 0; i < rs.length; i++) for (let j = i + 1; j < rs.length; j++) if (rs[i].cells.some(x => rs[j].cells.includes(x))) par[f(i)] = f(j);
  const gm = {}; rs.forEach((r, i) => { (gm[f(i)] = gm[f(i)] || []).push(r); });
  return Object.values(gm).map(g => {
    const cells = [...new Set(g.flatMap(r => r.cells))]; const k = P[cells[0]].k;
    const long = Math.max(...g.map(r => r.cells.length)); const hv = g.some(r => r.d === 'h') && g.some(r => r.d === 'v');
    let make = null; if (long >= 5) make = 'x'; else if (hv) make = 'b'; else if (long === 4) make = g[0].d === 'h' ? 'h' : 'v';
    let at = -1; if (make) { at = (pref || []).find(i => cells.includes(i)); if (at == null || at < 0) { const lr = g.find(r => r.cells.length === long); at = lr.cells[Math.floor(lr.cells.length / 2)]; } }
    return { cells, k, make, at };
  });
}
function effect(i, p) {
  const [r, c] = rc(i); const out = [];
  if (p.s === 'h') { for (let x = 0; x < C; x++) out.push(idx(r, x)); beam(i, 'h'); }
  if (p.s === 'v') { for (let y = 0; y < R; y++) out.push(idx(y, c)); beam(i, 'v'); }
  if (p.s === 'b') { for (let y = r - 1; y <= r + 1; y++) for (let x = c - 1; x <= c + 1; x++) if (y >= 0 && y < R && x >= 0 && x < C) out.push(idx(y, x)); ring(i, 3); }
  if (p.s === 'x') { const cnt = {}; P.forEach(q => { if (q && q.k >= 0) cnt[q.k] = (cnt[q.k] || 0) + 1; }); const best = +Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0]; P.forEach((q, j) => { if (q && q.k === best) { out.push(j); zap(i, j); } }); }
  return out;
}
/* clear: cells a romper; makes: [{at,k,s}] especiales a crear; adj: celdas que golpean cajas vecinas */
async function blast(cells, makes, adj) {
  const keep = new Set((makes || []).map(m => m.at));
  const todo = [...cells], done = new Set(), boxHit = new Set();
  while (todo.length) {
    const i = todo.pop(); if (done.has(i)) continue; done.add(i);
    if (BOX[i]) { boxHit.add(i); continue; }
    const p = P[i]; if (p && p.s && !keep.has(i) && !p.fired) { p.fired = 1; effect(i, p).forEach(j => todo.push(j)); }
  }
  (adj || cells).forEach(i => { const [r, c] = rc(i); [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].forEach(([y, x]) => { if (y >= 0 && y < R && x >= 0 && x < C && BOX[idx(y, x)]) boxHit.add(idx(y, x)); }); });
  let n = 0;
  done.forEach(i => {
    if (BOX[i]) return; const p = P[i]; if (!p || keep.has(i)) { if (ICE[i] && keep.has(i)) breakIce(i); return; }
    n++; goals.forEach(g => { if (g.t === 'c' && g.c === p.k && g.have < g.n) { g.have++; bump(g); } });
    if (ICE[i]) breakIce(i);
    const el = p.el; P[i] = null; if (el) { el.classList.add('pop'); setTimeout(() => el.remove(), 260); }
  });
  boxHit.forEach(i => hitBox(i));
  (makes || []).forEach(m => { const p = P[m.at]; if (p) { p.s = m.s; if (m.s === 'x') p.k = -1; p.fired = 0; setSp(p); p.el.classList.add('born'); setTimeout(() => p.el && p.el.classList.remove('born'), 500); A.burst(cellCenter(m.at), 'fx_stars', cs * 2); } });
  if (n) { A.snd(['tic1', 'tic2', 'tic3'][Math.min(combo, 2)], .45); A.ting(combo); }
  hud(); await wait(240);
}
function breakIce(i) { ICE[i] = 0; const e = bd().querySelector(`[data-ice="${i}"]`); if (e) { e.classList.add('crack'); setTimeout(() => e.remove(), 400); } const g = goals.find(x => x.t === 'ice'); if (g) { g.have++; bump(g); } }
function hitBox(i) {
  if (!BOX[i]) return; BOX[i]--; const e = bd().querySelector(`[data-box="${i}"]`);
  A.burst(cellCenter(i), 'fx_sparkle', cs * 1.6);
  if (BOX[i] === 1 && e) { e.src = 'img/b_gift.webp'; e.classList.remove('hit'); e.offsetWidth; e.classList.add('hit'); }
  if (!BOX[i]) { if (e) { e.classList.add('open'); setTimeout(() => e.remove(), 400); } const g = goals.find(x => x.t === 'box'); if (g) { g.have++; bump(g); } A.snd('cofre', .35); }
}
function beam(i, d) { const [r, c] = rc(i); const e = document.createElement('div'); e.className = 'beam ' + d; e.style.transform = d === 'h' ? `translate(0,${r * cs}px)` : `translate(${c * cs}px,0)`; bd().appendChild(e); setTimeout(() => e.remove(), 450); A.snd('whoosh', .45); }
function ring(i, n) { const [r, c] = rc(i); const e = document.createElement('div'); e.className = 'ring'; e.style.cssText = `width:${cs * n}px;height:${cs * n}px;transform:translate(${(c - (n - 1) / 2) * cs}px,${(r - (n - 1) / 2) * cs}px)`; bd().appendChild(e); setTimeout(() => e.remove(), 500); A.snd('wow', .4); }
function zap(a, b) { const [r1, c1] = rc(a), [r2, c2] = rc(b); const e = document.createElement('div'); e.className = 'zap'; const dx = (c2 - c1) * cs, dy = (r2 - r1) * cs; e.style.cssText = `width:${Math.hypot(dx, dy)}px;transform:translate(${(c1 + .5) * cs}px,${(r1 + .5) * cs}px) rotate(${Math.atan2(dy, dx)}rad)`; bd().appendChild(e); setTimeout(() => e.remove(), 450); }

async function gravity() {
  let moved = false;
  for (let c = 0; c < C; c++) {
    let r = R - 1;
    while (r >= 0) {
      if (BOX[idx(r, c)]) { r--; continue; }
      let bot = r; while (r >= 0 && !BOX[idx(r, c)]) r--; const top = r + 1; // segmento [top..bot]
      const list = []; for (let y = bot; y >= top; y--) if (P[idx(y, c)]) list.push(P[idx(y, c)]);
      let y = bot; list.forEach(p => { P[idx(y, c)] = p; y--; });
      const missing = y - top + 1; for (let k = 0; k < missing; k++) { const p = np(Math.floor(Math.random() * L.colors)); P[idx(y, c)] = p; place(p, top - 1 - k, c, true); y--; }
      for (let yy = top; yy <= bot; yy++) { const p = P[idx(yy, c)]; const [pr] = p.el ? curRow(p) : [yy]; if (pr !== yy) moved = true; p.el.style.transitionDuration = (0.1 + 0.05 * Math.abs(yy - pr)) + 's'; place(p, yy, c); }
    }
  }
  if (moved) { await wait(330); A.snd('toque', .15); }
  P.forEach(p => { if (p && p.el) p.el.style.transitionDuration = ''; });
}
function curRow(p) { const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(p.el.style.transform); return m ? [Math.round(+m[2] / cs)] : [0]; }

async function cascade(pref) {
  combo = 0; let g = groups(pref);
  while (g.length) {
    const cells = [], makes = [];
    g.forEach(x => { cells.push(...x.cells); if (x.make) makes.push({ at: x.at, s: x.make }); });
    if (combo >= 1) { const w = T('great'); floatBig(w[Math.min(combo - 1, w.length - 1)]); }
    await blast(cells, makes, cells); await gravity(); combo++; g = groups(null);
  }
  if (!hasMoves()) { floatBig(T('shuffle')); await wait(500); shuffle(); }
}
function floatBig(txt) { const e = document.createElement('div'); e.className = 'm3big'; e.textContent = txt; $('#m3').appendChild(e); setTimeout(() => e.remove(), 1100); }

/* ---------- jugadas ---------- */
function adj(a, b) { const [r1, c1] = rc(a), [r2, c2] = rc(b); return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1; }
function swapP(a, b) { const t = P[a]; P[a] = P[b]; P[b] = t; }
function wouldMatch(a, b) { swapP(a, b); const ok = runs().length > 0; swapP(a, b); return ok; }
function hasMoves() { return !!findMove(); }
function findMove() {
  for (let i = 0; i < N; i++) { if (!P[i]) continue; if (P[i].s === 'x') { const [r, c] = rc(i); const j = c < C - 1 && P[i + 1] ? i + 1 : r < R - 1 && P[i + C] ? i + C : -1; if (j >= 0) return [i, j]; }
    const [r, c] = rc(i); for (const j of [c < C - 1 ? i + 1 : -1, r < R - 1 ? i + C : -1]) if (j >= 0 && P[j] && wouldMatch(i, j)) return [i, j]; }
  return null;
}
function shuffle(silent) {
  const cells = P.map((p, i) => p && !p.s ? i : -1).filter(i => i >= 0);
  for (let t = 0; t < 60; t++) {
    const ks = cells.map(i => P[i].k).sort(() => Math.random() - .5); cells.forEach((i, j) => P[i].k = ks[j]);
    if (!runs().length && hasMoves()) break;
  }
  if (!silent) P.forEach(p => { if (p && p.el) p.el.querySelector('img').src = `img/${p.s === 'x' ? 'p_crown' : 'p' + p.k}.webp`; });
}
async function trySwap(a, b) {
  if (busy || !P[a] || !P[b] || !adj(a, b)) return;
  busy = true; clearHint(); sel = -1; const pa = P[a], pb = P[b];
  swapP(a, b); render(); A.snd('whoosh', .25); await wait(190);
  const sa = pa.s, sb = pb.s;
  if (sa === 'x' || sb === 'x') {
    moves--; hud();
    if (sa === 'x' && sb === 'x') { const all = P.map((p, i) => p ? i : -1).filter(i => i >= 0); ring(b, 8); pa.fired = pb.fired = 1; await blast(all, [], []); }
    else {
      const crown = sa === 'x' ? pa : pb, other = sa === 'x' ? pb : pa, ci = P.indexOf(crown), k = other.k; crown.fired = 1;
      const cells = [ci]; P.forEach((p, i) => { if (p && p.k === k) { cells.push(i); zap(ci, i); if (other.s && p !== other) { p.s = other.s === 'b' ? 'b' : (Math.random() < .5 ? 'h' : 'v'); setSp(p); } } });
      A.snd('jackpot', .35); await wait(250); await blast(cells, [], []);
    }
    await gravity(); await cascade(null);
  } else if (sa && sb) {
    moves--; hud(); pa.fired = pb.fired = 1;
    const [r, c] = rc(b); const cells = [];
    const rows = (sa === 'b' || sb === 'b') && sa !== sb ? [r - 1, r, r + 1] : sa === 'b' && sb === 'b' ? [] : [r];
    const cols = (sa === 'b' || sb === 'b') && sa !== sb ? [c - 1, c, c + 1] : sa === 'b' && sb === 'b' ? [] : [c];
    if (sa === 'b' && sb === 'b') { for (let y = r - 2; y <= r + 2; y++) for (let x = c - 2; x <= c + 2; x++) if (y >= 0 && y < R && x >= 0 && x < C) cells.push(idx(y, x)); ring(b, 5); }
    rows.forEach(y => { if (y >= 0 && y < R) { for (let x = 0; x < C; x++) cells.push(idx(y, x)); beam(idx(y, c), 'h'); } });
    cols.forEach(x => { if (x >= 0 && x < C) { for (let y = 0; y < R; y++) cells.push(idx(y, x)); beam(idx(r, x), 'v'); } });
    cells.push(a, b); await blast(cells, [], []); await gravity(); await cascade(null);
  } else if (runs().length) {
    moves--; hud(); await cascade([b, a]);
  } else {
    swapP(a, b); render(); A.snd('pierde', .15); await wait(200); busy = false; armHint(); return;
  }
  busy = false; hud(); checkEnd();
}

/* ---------- entrada ---------- */
let down = null;
function cellAt(e) { const b = bd().getBoundingClientRect(); const c = Math.floor((e.clientX - b.left) / cs), r = Math.floor((e.clientY - b.top) / cs); return r >= 0 && r < R && c >= 0 && c < C ? idx(r, c) : -1; }
function onDown(e) { if (busy) return; const i = cellAt(e); if (i < 0) return; down = { i, x: e.clientX, y: e.clientY, moved: false }; e.preventDefault(); }
function onMove(e) {
  if (!down || down.moved || busy) return; const dx = e.clientX - down.x, dy = e.clientY - down.y;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < cs * .35 || boMode) return;
  down.moved = true; const [r, c] = rc(down.i); let j = -1;
  if (Math.abs(dx) > Math.abs(dy)) j = dx > 0 && c < C - 1 ? down.i + 1 : dx < 0 && c > 0 ? down.i - 1 : -1;
  else j = dy > 0 && r < R - 1 ? down.i + C : dy < 0 && r > 0 ? down.i - C : -1;
  if (j >= 0) trySwap(down.i, j);
}
function onUp() {
  if (!down) return; const i = down.i, moved = down.moved; down = null; if (moved || busy) return;
  if (boMode) { applyBooster(i); return; }
  if (sel >= 0 && adj(sel, i)) { const s = sel; sel = -1; trySwap(s, i); return; }
  sel = sel === i ? -1 : i; A.snd('tic1', .25); render();
}

/* ---------- pista ---------- */
function clearHint() { clearTimeout(hintT); document.querySelectorAll('.pc.hint').forEach(e => e.classList.remove('hint')); }
function armHint() { clearHint(); hintT = setTimeout(() => { if (busy || !P) return; const m = findMove(); if (m) m.forEach(i => P[i] && P[i].el && P[i].el.classList.add('hint')); }, 5000); }

/* ---------- ayudas ---------- */
function useBooster(k) {
  if (busy) return; const bo = S().bo;
  if (!bo[k]) { boosterShop(k); return; }
  boMode = boMode === k ? null : k; A.snd('tic1', .35); hud();
  if (boMode) A.toast(T('tapTarget'));
}
async function applyBooster(i) {
  const k = boMode; boMode = null; if (!P[i] && !BOX[i]) { hud(); return; }
  busy = true; clearHint(); S().bo[k]--; A.save(); hud();
  const [r] = rc(i); let cells = [i];
  if (k === 's') { cells = []; for (let x = 0; x < C; x++) cells.push(idx(r, x)); beam(i, 'h'); }
  if (k === 'b' && P[i] && P[i].k >= 0) { const kk = P[i].k; cells = []; P.forEach((p, j) => { if (p && p.k === kk) { cells.push(j); zap(i, j); } }); }
  if (k === 'w') ring(i, 1);
  A.snd('brillo', .6); await wait(150);
  await blast(cells, [], cells); await gravity(); await cascade(null);
  busy = false; hud(); checkEnd();
}
function boosterShop(k) {
  const name = { w: T('boW'), s: T('boS'), b: T('boB') }[k], im = { w: 'bo_wand', s: 'bo_scissors', b: 'bo_brush' }[k];
  A.popup(T('boosters'), `<img class="bigimg" src="img/${im}.webp" style="width:40%"><p>${name}</p><p class="muted">${T('getMore')}</p>
    <div class="row"><button class="btn pink" id="boAd">${T('watch')} +1</button><button class="btn org" id="boGem">+3 · 15 <img src="img/ic_gem.webp"></button></div>`);
  $('#boAd').onclick = () => A.adReward(() => { S().bo[k]++; A.save(); A.closePop(); hud(); A.snd('premio'); });
  $('#boGem').onclick = () => { if (S().gems < 15) { A.toast(T('notEnough')); return; } S().gems -= 15; S().bo[k] += 3; A.save(); A.renderPills(); A.closePop(); hud(); A.snd('premio'); };
}

/* ---------- fin de nivel ---------- */
function allDone() { return goals.every(g => g.have >= g.n); }
function checkEnd() {
  if (allDone()) { busy = true; setTimeout(win, 500); return; }
  if (moves <= 0) { busy = true; setTimeout(outOfMoves, 500); return; }
  armHint();
}
function starsFor() { const r = moves / L.moves; return r >= .3 ? 3 : r >= .12 ? 2 : 1; }
function maybeInter(cb) {
  const s = S();
  if (typeof window.showInter === 'function' && L.n >= 3 && Date.now() - (s.interT || 0) > INTER_GAP) {
    s.interT = Date.now(); A.save(); Promise.resolve(window.showInter()).catch(() => {}).then(() => cb());
  } else cb();
}
function win() {
  clearHint(); const st = starsFor(), s = S();
  if (L.n >= s.m3) s.m3 = L.n + 1;
  const best = (s.m3st = s.m3st || {}); const gain = Math.max(0, st - (best[L.n] || 0)); best[L.n] = Math.max(best[L.n] || 0, st);
  const earn = Math.max(1, st); s.stars += earn; s.coins += 5 * st; A.save(); A.renderPills();
  A.playMusic('win'); A.snd('victoria', .8); A.chime();
  const canU = A.canUnlock();
  A.popup(T('win'), `<div class="m3stars">${[1, 2, 3].map(k => `<img src="img/ic_star3.webp" class="${k <= st ? 'on' : ''}" style="animation-delay:${k * .25}s">`).join('')}</div>
    <p><b>${T('starsGot', { n: earn })}</b> <img src="img/ic_star.webp" style="width:22px;vertical-align:middle"></p>
    <p class="muted">+${5 * st} <img src="img/ic_coin.webp" style="width:18px;vertical-align:middle"></p>${canU ? `<p class="m3can">${T('canUnlock')}</p>` : ''}
    <div class="row"><button class="btn" id="wNext">${T('next')}</button><button class="btn pink" id="wAg">${T('agency')}</button></div>`, 'm3card', () => A.show('cafe'));
  $('#wNext').onclick = () => { A.closePop(); maybeInter(() => intro(s.m3)); };
  $('#wAg').onclick = () => { A.closePop(); maybeInter(() => { A.show('cafe'); }); };
}
function outOfMoves() {
  A.snd('pierde', .3);
  A.popup(T('lose'), `<p>${T('loseTx')}</p><div class="m3goalsP">${goals.map(g => `<div class="gl${goalLeft(g) ? '' : ' ok'}"><img src="${goalIcon(g)}"><b>${goalLeft(g) || '✓'}</b></div>`).join('')}</div>
    <div class="row"><button class="btn pink" id="oAd">${T('watch')} · ${T('plus5')}</button></div>
    <div class="row"><button class="btn org" id="oGem">${T('plus5')} · 10 <img src="img/ic_gem.webp"></button><button class="btn gray" id="oQuit">${T('giveUp')}</button></div>`, 'm3card', () => fail());
  const cont = () => { A.closePop(); moves += 5; busy = false; hud(); armHint(); A.snd('premio'); };
  $('#oAd').onclick = () => A.adReward(cont);
  $('#oGem').onclick = () => { if (S().gems < 10) { A.toast(T('notEnough')); return; } S().gems -= 10; A.save(); A.renderPills(); cont(); };
  $('#oQuit').onclick = () => { A.closePop(); fail(); };
}
function fail() {
  const s = S(); livesTick(); if (s.lives >= MAXL) s.livT = Date.now(); s.lives = Math.max(0, s.lives - 1); A.save(); A.renderPills();
  A.popup(T('failT'), `<img class="bigimg" src="img/ic_heart.webp" style="width:30%;filter:grayscale(.6)"><p>${T('failTx')}</p>
    <div class="row"><button class="btn" id="fRe">${T('retry')}</button><button class="btn pink" id="fAg">${T('agency')}</button></div>`, 'm3card', () => A.show('cafe'));
  $('#fRe').onclick = () => { A.closePop(); maybeInter(() => intro(L.n)); };
  $('#fAg').onclick = () => { A.closePop(); maybeInter(() => A.show('cafe')); };
}
function noLives() {
  const s = S();
  A.popup(T('noLives'), `<img class="bigimg" src="img/ic_heart.webp" style="width:34%"><p>${T('livesTx')}</p><p class="muted">${T('nextLife', { t: fmt(LREG - (Date.now() - s.livT)) })}</p>
    <div class="row"><button class="btn pink" id="lAd">${T('watch')} · ${T('lifeAd')}</button><button class="btn org" id="lGem">${T('lifeGems')} · 20 <img src="img/ic_gem.webp"></button></div>`);
  $('#lAd').onclick = () => A.adReward(() => { s.lives++; A.save(); A.renderPills(); A.closePop(); A.snd('premio'); intro(s.m3); });
  $('#lGem').onclick = () => { if (s.gems < 20) { A.toast(T('notEnough')); return; } s.gems -= 20; s.lives += 5; A.save(); A.renderPills(); A.closePop(); A.snd('premio'); intro(s.m3); };
}

/* ---------- inicio de nivel ---------- */
function intro(n) {
  livesTick(); const s = S(); if (s.lives <= 0) { noLives(); return; }
  const d = levelDef(n);
  const gl = d.goals.map(g => { const cnt = g.t === 'c' ? g.n : g.t === 'ice' ? d.ice.filter(Boolean).length : d.box.filter(Boolean).length; return `<div class="gl"><img src="${g.t === 'c' ? `img/p${g.c}.webp` : g.t === 'ice' ? 'img/b_ice.webp' : 'img/b_gift.webp'}"><b>${cnt}</b></div>`; }).join('');
  A.popup(T('level', { n }), `<p class="muted">${T('goals')}</p><div class="m3goalsP">${gl}</div><p>${T('moves')}: <b>${d.moves}</b></p>
    <p class="hearts">${'<img src="img/ic_heart.webp">'.repeat(Math.min(s.lives, MAXL))}</p><div class="row"><button class="btn play" id="iGo">${T('play')}</button></div>`, 'm3card');
  $('#iGo').onclick = () => { A.closePop(); start(n); };
}
function start(n) {
  L = levelDef(n); ICE = L.ice.slice(); BOX = L.box.slice(); moves = L.moves; boMode = null; sel = -1; busy = false;
  goals = L.goals.map(g => ({ ...g, have: 0, n: g.t === 'c' ? g.n : g.t === 'ice' ? ICE.filter(Boolean).length : BOX.filter(Boolean).length }));
  A.show('m3'); hud(); layout(); fillStart(); drawStatic(); startT = Date.now();
  P.forEach((p, i) => { if (!p) return; const [r, c] = rc(i); place(p, r - R - 1, c, true); });
  requestAnimationFrame(() => { P.forEach((p, i) => { if (!p) return; const [r, c] = rc(i); p.el.style.transitionDuration = (0.35 + r * 0.04 + c * 0.02) + 's'; place(p, r, c); }); setTimeout(() => P.forEach(p => p && p.el && (p.el.style.transitionDuration = '')), 900); });
  A.snd('whoosh', .5);
  if (n === 1) setTimeout(() => A.toast(T('hint0'), 3500), 900);
  armHint();
}

/* ---------- conexión con el juego ---------- */
const b0 = bd();
b0.addEventListener('pointerdown', onDown);
window.addEventListener('pointermove', onMove);
window.addEventListener('pointerup', onUp);
window.addEventListener('resize', () => { if (A.cur() === 'm3' && P) { layout(); drawStatic(); } });
$('#m3Back').onclick = () => { if (busy) return; A.snd('tic1', .35); clearHint(); A.show('cafe'); };
$('#cPlay').onclick = () => { A.snd('tic1', .35); intro(S().m3 || 1); };
A.m3Costs = COSTS;
window.__m3dbg = { findMove: () => findMove(), cs: () => cs, moves: () => moves, goals: () => goals };
})();
