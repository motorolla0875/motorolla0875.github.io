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
  es: { gemOfferT: '¡Conseguí gemas!', gemOfferTx: 'Necesitás {n} gemas. Elegí un paquete:', freeGems: 'Gemas gratis', boMore: '¿Querés más {x}?', boPack: 'Pack de ayudas', boPackTx: '+3 de cada ayuda', best: '¡Mejor precio!', popular: 'Popular', level: 'Nivel {n}', moves: 'Movimientos', play: 'Jugar', goals: 'Objetivos', win: '¡Nivel superado!', lose: '¡Sin movimientos!', loseTx: '¡Te falta muy poco! ¿Seguís?',
    plus5: '+5 movimientos', giveUp: 'Rendirse', next: 'Siguiente nivel', agency: 'Ir a la agencia', retry: 'Reintentar', failT: 'Nivel perdido', failTx: 'Perdiste una vida. ¡Probá de nuevo!',
    noLives: 'Sin vidas', livesTx: 'Las vidas se recargan 1 cada 20 minutos.', nextLife: 'Próxima vida en {t}', lifeAd: '+1 vida', lifeGems: '+5 vidas',
    starsGot: '+{n} estrellas para la historia', canUnlock: '¡Ya podés desbloquear un look nuevo!', ice: 'Rompé el cristal', box: 'Abrí las cajas',
    hint0: 'Deslizá una pieza para juntar 3 iguales', boosters: 'Ayudas', boW: 'Varita: rompe una pieza', boS: 'Tijeras: corta una fila', boB: 'Brocha: borra un color',
    tapTarget: 'Tocá una pieza del tablero', getMore: '¿Querés más?', watch: 'Ver video', gems: 'gemas', notEnough: 'No tenés suficientes gemas', shuffle: '¡Mezclando!', great: ['¡Genial!', '¡Divino!', '¡Fabuloso!', '¡Súper estrella!'] },
  en: { gemOfferT: 'Get gems!', gemOfferTx: 'You need {n} gems. Pick a pack:', freeGems: 'Free gems', boMore: 'Want more {x}?', boPack: 'Booster pack', boPackTx: '+3 of every booster', best: 'Best value!', popular: 'Popular', level: 'Level {n}', moves: 'Moves', play: 'Play', goals: 'Goals', win: 'Level complete!', lose: 'Out of moves!', loseTx: "You're so close! Keep going?",
    plus5: '+5 moves', giveUp: 'Give up', next: 'Next level', agency: 'Go to the agency', retry: 'Try again', failT: 'Level failed', failTx: 'You lost a life. Try again!',
    noLives: 'No lives', livesTx: 'Lives refill 1 every 20 minutes.', nextLife: 'Next life in {t}', lifeAd: '+1 life', lifeGems: '+5 lives',
    starsGot: '+{n} stars for the story', canUnlock: 'You can unlock a new look!', ice: 'Break the crystal', box: 'Open the boxes',
    hint0: 'Swipe a piece to match 3 of the same', boosters: 'Boosters', boW: 'Wand: breaks one piece', boS: 'Scissors: cuts a row', boB: 'Brush: clears a color',
    tapTarget: 'Tap a piece on the board', getMore: 'Want more?', watch: 'Watch video', gems: 'gems', notEnough: 'Not enough gems', shuffle: 'Shuffling!', great: ['Great!', 'Gorgeous!', 'Fabulous!', 'Superstar!'] },
  pt: { gemOfferT: 'Pegue gemas!', gemOfferTx: 'Você precisa de {n} gemas. Escolha um pacote:', freeGems: 'Gemas grátis', boMore: 'Quer mais {x}?', boPack: 'Pacote de ajudas', boPackTx: '+3 de cada ajuda', best: 'Melhor preço!', popular: 'Popular', level: 'Nível {n}', moves: 'Movimentos', play: 'Jogar', goals: 'Objetivos', win: 'Nível concluído!', lose: 'Sem movimentos!', loseTx: 'Falta muito pouco! Continuar?',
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

/* ---------- partículas (canvas) ---------- */
const FX = { cv: null, ctx: null, ps: [], run: false, im: {} };
['fx_spark', 'fx_heart', 'fx_heart2', 'fx_diam', 'fx_bfly', 'u_star'].forEach(n => { const i = new Image(); i.src = `img/${n}.webp`; FX.im[n] = i; });
const PCOL = ['#ff7ac4', '#ff3b5c', '#7fd8ff', '#b77bff', '#ffffff', '#ffc93c'];
function fxInit() { const cv = $('#m3Fx'); if (!cv) return; FX.cv = cv; FX.ctx = cv.getContext('2d'); fxSize(); }
function fxSize() { if (!FX.cv) return; const r = FX.cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1); FX.cv.width = r.width * d; FX.cv.height = r.height * d; FX.ctx.setTransform(d, 0, 0, d, 0, 0); }
function fxAt(i) { const [r, c] = rc(i); const b = bd().getBoundingClientRect(), a = FX.cv.getBoundingClientRect(); return { x: b.left - a.left + (c + .5) * cs, y: b.top - a.top + (r + .5) * cs }; }
function fxAdd(p) { FX.ps.push(p); if (!FX.run) { FX.run = true; requestAnimationFrame(fxLoop); } }
function fxLoop(t) {
  const g = FX.ctx; if (!g) return; const W = FX.cv.width, H = FX.cv.height; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.restore();
  FX.ps = FX.ps.filter(p => p.life > 0);
  FX.ps.forEach(p => {
    p.life -= 1 / 60; p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= p.dr; p.vy *= p.dr; p.rot += p.vr;
    const k = Math.max(0, p.life / p.max); const a = p.fade ? Math.min(1, k * 2.2) : 1; const sc = p.grow ? p.s * (1 + (1 - k) * p.grow) : p.s * (p.shrink ? k : 1);
    g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(p.rot);
    if (p.img) { const im = FX.im[p.img]; if (im.complete && im.naturalWidth) g.drawImage(im, -sc / 2, -sc / 2 * (p.flap ? Math.abs(Math.sin(p.life * 14)) + .25 : 1), sc, sc * (p.flap ? Math.abs(Math.sin(p.life * 14)) + .25 : 1)); }
    else { g.globalCompositeOperation = 'lighter'; const gr = g.createRadialGradient(0, 0, 0, 0, 0, sc); gr.addColorStop(0, '#fff'); gr.addColorStop(.35, p.col); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, sc, 0, 7); g.fill(); }
    g.restore();
  });
  if (FX.ps.length) requestAnimationFrame(fxLoop); else { FX.run = false; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.restore(); }
}
function popFx(i, k, big) {
  if (!FX.cv) return; const p = fxAt(i), col = PCOL[k] || '#fff', n = big ? 14 : 7;
  for (let j = 0; j < n; j++) { const a = Math.random() * 6.28, v = (1.5 + Math.random() * 3.5) * (big ? 1.4 : 1); fxAdd({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, g: .12, dr: .96, rot: 0, vr: 0, s: cs * (.07 + Math.random() * .07), col, life: .55, max: .55, fade: 1, shrink: 1 }); }
  fxAdd({ x: p.x, y: p.y, vx: 0, vy: 0, g: 0, dr: 1, rot: Math.random(), vr: .05, s: cs * .9, img: 'fx_spark', life: .3, max: .3, fade: 1, shrink: 1 });
}
function confetti(n, fromTop) {
  if (!FX.cv) return; const W = FX.cv.clientWidth, H = FX.cv.clientHeight; const kinds = ['fx_heart', 'fx_heart2', 'fx_diam', 'fx_spark', 'fx_bfly'];
  for (let j = 0; j < n; j++) { const im = kinds[j % kinds.length]; const life = 2.4 + Math.random() * 1.6;
    fxAdd(fromTop ? { x: Math.random() * W, y: -30 - Math.random() * H * .4, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 3, g: .04, dr: .995, rot: Math.random() * 6, vr: (Math.random() - .5) * .15, s: 16 + Math.random() * 18, img: im, flap: im === 'fx_bfly', life, max: life, fade: 1 }
      : { x: W / 2, y: H * .45, vx: (Math.random() - .5) * 16, vy: -6 - Math.random() * 10, g: .3, dr: .985, rot: Math.random() * 6, vr: (Math.random() - .5) * .3, s: 16 + Math.random() * 18, img: im, flap: im === 'fx_bfly', life, max: life, fade: 1 }); }
}
function trail(from, to, cb) {
  const steps = 26; let k = 0; const t = setInterval(() => { k++; const f = k / steps, x = from.x + (to.x - from.x) * f, y = from.y + (to.y - from.y) * f - Math.sin(f * Math.PI) * 60;
    fxAdd({ x, y, vx: 0, vy: 0, g: 0, dr: 1, rot: 0, vr: .1, s: 26, img: 'fx_spark', life: .35, max: .35, fade: 1, shrink: 1 });
    if (k >= steps) { clearInterval(t); cb && cb(); } }, 16);
}
function word(key, big) {
  const L3 = ['es', 'en', 'pt'].includes(A.lang()) ? A.lang() : 'en';
  const e = document.createElement('img'); e.className = 'm3word' + (big ? ' big' : ''); e.src = `img/w_${L3}_${key}.webp`; $('#m3').appendChild(e);
  setTimeout(() => e.remove(), big ? 2000 : 1900);
  if (FX.cv) { const W = FX.cv.clientWidth, H = FX.cv.clientHeight; for (let j = 0; j < 10; j++) { const a = Math.random() * 6.28; fxAdd({ x: W / 2 + Math.cos(a) * W * .3, y: H * .44 + Math.sin(a) * 40, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, g: 0, dr: .97, rot: 0, vr: .08, s: 22 + Math.random() * 16, img: 'fx_spark', life: .8, max: .8, fade: 1, shrink: 1 }); } }
}
function pts(i, n, k) { const p = cellCenter(i); const e = document.createElement('div'); e.className = 'pts'; e.textContent = n; e.style.cssText = `left:${p.x}px;top:${p.y}px;--pc:${['#e0338c', '#d4142c', '#2a8fd0', '#8a46d8', '#9a7ab0', '#d48a00'][k] || '#e0338c'}`; $('#fx').appendChild(e); setTimeout(() => e.remove(), 900); }
function shake() { const b = bd(); b.classList.remove('shake'); b.offsetWidth; b.classList.add('shake'); }
function flash() { const e = document.createElement('div'); e.className = 'flash'; $('#m3').appendChild(e); setTimeout(() => e.remove(), 400); }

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
let score = 0, TH = [1, 2, 3];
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
  const top = $('#m3Top').offsetHeight + 14, bot = $('#m3Boost').offsetHeight + 26;
  cs = Math.floor(Math.min((W - 28) / C, (H - top - bot) / R));
  const b = bd(); b.style.width = cs * C + 'px'; b.style.height = cs * R + 'px';
  b.style.setProperty('--cs', cs + 'px');
  $('#m3Wrap').style.top = top + 'px'; $('#m3Wrap').style.bottom = bot + 'px';
  fxSize();
}
function drawStatic(anim) {
  const b = bd(); b.innerHTML = '<div class="tlbg"></div>';
  for (let i = 0; i < N; i++) {
    const [r, c] = rc(i); if (BOX[i] && L.hole && L.hole[i]) continue; const t = document.createElement('div');
    t.className = 'tl' + ((r + c) % 2 ? ' alt' : ''); t.style.transform = `translate(${c * cs}px,${r * cs}px)`; t.dataset.i = i;
    if (anim) t.style.animationDelay = (r * .045 + c * .02) + 's'; else t.style.animation = 'none';
    const rad = Math.round(cs * .22); t.style.borderRadius = `${r === 0 && c === 0 ? rad : 0}px ${r === 0 && c === C - 1 ? rad : 0}px ${r === R - 1 && c === C - 1 ? rad : 0}px ${r === R - 1 && c === 0 ? rad : 0}px`;
    b.appendChild(t);
    if (ICE[i]) { const e = document.createElement('img'); e.className = 'ice'; e.src = 'img/b_ice.webp'; e.dataset.ice = i; e.style.transform = `translate(${c * cs}px,${r * cs}px)`; e.style.setProperty('--t', `translate(${c * cs}px,${r * cs}px)`); b.appendChild(e); }
    if (BOX[i]) { const e = document.createElement('img'); e.className = 'box'; e.src = BOX[i] === 2 ? 'img/b_box.webp' : 'img/b_gift.webp'; e.dataset.box = i; e.style.transform = `translate(${c * cs}px,${r * cs}px)`; e.style.setProperty('--t', `translate(${c * cs}px,${r * cs}px)`); b.appendChild(e); }
  }
  if (!anim) b.querySelector('.tlbg').style.animation = 'none';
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
  const mv = $('#m3Mv'); if (mv.textContent !== String(moves) && mv.textContent !== '') { const bx = $('#m3MvBox'); bx.classList.remove('tick'); bx.offsetWidth; bx.classList.add('tick'); }
  mv.textContent = moves; $('#m3MvBox').classList.toggle('low', moves <= 5 && moves > 0);
  document.querySelectorAll('[data-t3]').forEach(e => e.textContent = T(e.dataset.t3));
  $('#m3Goals').innerHTML = goals.map(g => `<div class="gl${goalLeft(g) ? '' : ' ok'}"><img src="${goalIcon(g)}" alt=""><b>${goalLeft(g)}</b></div>`).join('');
  const bo = S().bo;
  $('#m3Boost').innerHTML = ['w', 's', 'b'].map(k => `<button class="bo${boMode === k ? ' on' : ''}" data-bo="${k}"><b class="${bo[k] ? '' : 'add'}">${bo[k] || '+'}</b></button>`).join('');
  document.querySelectorAll('.bo').forEach(b => b.onclick = () => useBooster(b.dataset.bo));
  scoreHud();
}
function scoreHud() {
  $('#m3Sc').textContent = score.toLocaleString();
  const max = TH[2] * 1.08; $('#m3Fill').style.width = Math.min(93, score / max * 93) + '%';
  document.querySelectorAll('#m3Bar .mk').forEach((m, k) => { m.style.left = (3.5 + TH[k] / max * 93) + '%'; const on = score >= TH[k]; if (on && !m.classList.contains('on')) { m.classList.add('on'); A.snd('brillo', .35); } if (!on) m.classList.remove('on'); });
}
function addScore(n, i, k) { score += n; if (i != null) pts(i, n, k); }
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
let lastK = 0;
async function blast(cells, makes, adj) {
  const f0 = cells.find(i => P[i] && P[i].k >= 0); if (f0 != null) lastK = P[f0].k;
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
    popFx(i, p.k, !!p.s); score += 60 + 40 * combo;
    const el = p.el; P[i] = null; if (el) { el.classList.add('pop'); setTimeout(() => el.remove(), 300); }
  });
  boxHit.forEach(i => hitBox(i));
  if (n >= 3) { const mid = [...done].filter(i => !BOX[i])[Math.floor(done.size / 2)]; if (mid != null) pts(mid, (60 + 40 * combo) * n, lastK); }
  if (n >= 12) shake();
  (makes || []).forEach(m => { const p = P[m.at]; if (p) { p.s = m.s; if (m.s === 'x') p.k = -1; p.fired = 0; setSp(p); p.el.classList.add('born'); setTimeout(() => p.el && p.el.classList.remove('born'), 550); ring(m.at, 2); score += m.s === 'x' ? 400 : 200; if (m.s === 'x') { setTimeout(() => word(3), 200); A.ach('crown'); } } });
  if (n) { A.snd(['tic1', 'tic2', 'tic3'][Math.min(combo, 2)], .45); A.ting(combo); }
  hud(); await wait(260);
}
function breakIce(i) { ICE[i] = 0; score += 100; const e = bd().querySelector(`[data-ice="${i}"]`); if (e) { e.classList.add('crack'); setTimeout(() => e.remove(), 400); } const g = goals.find(x => x.t === 'ice'); if (g) { g.have++; bump(g); } }
function hitBox(i) {
  if (!BOX[i]) return; BOX[i]--; const e = bd().querySelector(`[data-box="${i}"]`);
  A.burst(cellCenter(i), 'fx_sparkle', cs * 1.6);
  if (BOX[i] === 1 && e) { e.src = 'img/b_gift.webp'; e.classList.remove('hit'); e.offsetWidth; e.classList.add('hit'); }
  score += 150; if (!BOX[i]) { if (e) { e.classList.add('open'); setTimeout(() => e.remove(), 400); } const g = goals.find(x => x.t === 'box'); if (g) { g.have++; bump(g); } A.snd('cofre', .35); }
}
function beam(i, d) { const [r, c] = rc(i); const e = document.createElement('div'); e.className = 'beam ' + d; e.style.transform = d === 'h' ? `translate(0,${r * cs}px)` : `translate(${c * cs}px,0)`; bd().appendChild(e); setTimeout(() => e.remove(), 500); A.snd('whoosh', .45);
  if (FX.cv) { const p = fxAt(i); for (let j = 0; j < 16; j++) { const s = (Math.random() < .5 ? -1 : 1) * (4 + Math.random() * 8); fxAdd({ x: p.x, y: p.y, vx: d === 'h' ? s : (Math.random() - .5), vy: d === 'v' ? s : (Math.random() - .5), g: 0, dr: .97, rot: 0, vr: .1, s: cs * .45, img: 'fx_spark', life: .5, max: .5, fade: 1, shrink: 1 }); } } }
function ring(i, n) { if (n >= 3) { shake(); if (n >= 5) flash(); } const [r, c] = rc(i); const e = document.createElement('div'); e.className = 'ring'; e.style.cssText = `width:${cs * n}px;height:${cs * n}px;transform:translate(${(c - (n - 1) / 2) * cs}px,${(r - (n - 1) / 2) * cs}px)`; bd().appendChild(e); setTimeout(() => e.remove(), 500); A.snd('wow', .4); }
function zap(a, b) { const [r1, c1] = rc(a), [r2, c2] = rc(b); const e = document.createElement('div'); e.className = 'zap'; const dx = (c2 - c1) * cs, dy = (r2 - r1) * cs; e.style.cssText = `width:${Math.hypot(dx, dy)}px;transform:translate(${(c1 + .5) * cs}px,${(r1 + .5) * cs}px) rotate(${Math.atan2(dy, dx)}rad)`; bd().appendChild(e); setTimeout(() => e.remove(), 450); }

async function gravity() {
  let moved = false, maxd = 0; const landed = [];
  for (let c = 0; c < C; c++) {
    let r = R - 1;
    while (r >= 0) {
      if (BOX[idx(r, c)]) { r--; continue; }
      let bot = r; while (r >= 0 && !BOX[idx(r, c)]) r--; const top = r + 1;
      const list = []; for (let y = bot; y >= top; y--) if (P[idx(y, c)]) list.push(P[idx(y, c)]);
      let y = bot; list.forEach(p => { P[idx(y, c)] = p; y--; });
      const missing = y - top + 1; for (let k = 0; k < missing; k++) { const p = np(Math.floor(Math.random() * L.colors)); P[idx(y, c)] = p; place(p, top - 1 - k, c, true); p.el.style.opacity = 0; y--; }
      for (let yy = top; yy <= bot; yy++) { const p = P[idx(yy, c)]; const [pr] = curRow(p); const d = yy - pr; if (d) { moved = true; maxd = Math.max(maxd, d); landed.push(p); p.el.classList.add('fall'); p.el.style.transitionDuration = (0.12 + 0.055 * d) + 's'; p.el.style.opacity = ''; } place(p, yy, c); }
    }
  }
  if (moved) {
    await wait((0.12 + 0.055 * maxd) * 1000);
    landed.forEach(p => { if (!p.el) return; p.el.classList.remove('fall'); p.el.classList.remove('land'); p.el.offsetWidth; p.el.classList.add('land'); setTimeout(() => p.el && p.el.classList.remove('land'), 330); });
    A.snd('toque', .15); await wait(90);
  }
  P.forEach(p => { if (p && p.el) p.el.style.transitionDuration = ''; });
}
function curRow(p) { const m = /translate\(([-\d.]+)px,\s*([-\d.]+)px\)/.exec(p.el.style.transform); return m ? [Math.round(+m[2] / cs)] : [0]; }

let wordT = 0, wordDone = 0;
async function cascade(pref) {
  combo = 0; wordDone = 0; let g = groups(pref);
  while (g.length) {
    const cells = [], makes = [];
    g.forEach(x => { cells.push(...x.cells); if (x.make) makes.push({ at: x.at, s: x.make }); });
    const big = g.reduce((s, x) => s + x.cells.length, 0);
    let wk = combo - 2; if (big >= 9) wk = Math.max(wk, 0) + 1; if (wk >= 0 && !wordDone && Date.now() - wordT > 7000) { wordDone = 1; wordT = Date.now(); word(Math.min(wk, 3)); }
    await blast(cells, makes, cells); await gravity(); combo++; g = groups(null);
  }
  if (!hasMoves()) { word('shuf'); await wait(700); shuffle(); P.forEach(p => { if (p && p.el) { p.el.classList.remove('born'); p.el.offsetWidth; p.el.classList.add('born'); } }); await wait(500); }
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
    swapP(a, b); render(); A.snd('pierde', .15); await wait(200); [pa, pb].forEach(p => { if (p.el) { p.el.classList.add('nope'); setTimeout(() => p.el && p.el.classList.remove('nope'), 300); } }); busy = false; armHint(); return;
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
  const name = { w: T('boW'), s: T('boS'), b: T('boB') }[k], im = { w: 'u_wand', s: 'u_scis', b: 'u_brush' }[k];
  const done = (n, all) => { const bo = S().bo; if (all) ['w', 's', 'b'].forEach(x => bo[x] += n); else bo[k] += n; A.save(); A.closePop(); hud(); A.snd('premio'); confetti(14, false); };
  A.popup(T('boosters'), `<img class="bigimg" src="img/${im}.webp" style="width:34%"><p><b>${name}</b></p>
    <div class="row"><button class="ubtn big go" id="boAd">▶ ${T('watch')} +1</button></div>
    <div class="row"><button class="ubtn gold" id="boGem">+3 · 15 <img src="img/ic_gem.webp"></button></div>
    <button class="bpack" id="boPack"><span class="bpi"><img src="img/u_wand.webp"><img src="img/u_scis.webp"><img src="img/u_brush.webp"></span><span class="bpt"><b>${T('boPack')}</b><small>${T('boPackTx')}</small></span><span class="ubtn lila">40 <img src="img/ic_gem.webp"></span></button>
    <p class="muted">${S().gems} <img src="img/ic_gem.webp" style="width:16px;vertical-align:middle"></p>`, 'm3card');
  $('#boAd').onclick = () => A.adReward(() => done(1));
  $('#boGem').onclick = () => spend(15, () => done(3));
  $('#boPack').onclick = () => spend(40, () => done(3, true));
}

/* ---------- gemas: compra directa ---------- */
function spend(n, then) {
  if (S().gems >= n) { S().gems -= n; A.save(); A.renderPills(); then(); return; }
  gemOffer(n, then);
}
function gemOffer(need, then) {
  const tags = ['', T('popular'), T('best')];
  A.popup(T('gemOfferT'), `<p>${T('gemOfferTx', { n: need })}</p><div class="gpacks">${A.SHOP.gems.map((g, k) => `<button class="gpk" data-g="${g.id}">${tags[k] ? `<i>${tags[k]}</i>` : ''}<img src="img/${g.img}.webp"><b>${g.n} <img src="img/ic_gem.webp"></b><span class="ubtn${k === 2 ? ' gold' : ''}">${A.gemPrice(g.id)}</span></button>`).join('')}</div>
    <div class="row"><button class="ubtn pink" id="gFree">▶ ${T('freeGems')} +5 <img src="img/ic_gem.webp"></button></div>`, 'm3card');
  document.querySelectorAll('.gpk').forEach(b => b.onclick = () => {
    const it = A.SHOP.gems.find(x => x.id === b.dataset.g);
    window.__afterGrant = () => { if (S().gems >= need) { A.closePop(); spend(need, then); } };
    A.buyItem(it, b);
  });
  $('#gFree').onclick = () => A.adReward(() => { S().gems += 5; A.save(); A.renderPills(); A.snd('premio'); if (S().gems >= need) { A.closePop(); spend(need, then); } else gemOffer(need, then); });
}

/* ---------- fin de nivel ---------- */
function allDone() { return goals.every(g => g.have >= g.n); }
function checkEnd() {
  if (allDone()) { busy = true; setTimeout(win, 500); return; }
  if (moves <= 0) { busy = true; setTimeout(outOfMoves, 500); return; }
  armHint();
}
function starsFor() { return score >= TH[2] ? 3 : score >= TH[1] ? 2 : 1; }
function thresholds(d) { const r = x => Math.round(x / 100) * 100; return [r(d.moves * 200), r(d.moves * 400), r(d.moves * 580)]; }
function maybeInter(cb) {
  const s = S();
  if (typeof window.showInter === 'function' && Date.now() - (s.interT || 0) > INTER_GAP) {
    s.interT = Date.now(); A.save(); Promise.resolve(window.showInter()).catch(() => {}).then(() => cb());
  } else cb();
}
async function win() {
  clearHint(); window.__m3log = { pre: score, left: moves, mv: L.moves }; word('win', true); A.snd('victoria', .7); confetti(40, false); await wait(1500);
  // final: los movimientos que sobran se vuelven rayos de brillo
  const mvp = (() => { const r = $('#m3MvBox').getBoundingClientRect(), a = FX.cv.getBoundingClientRect(); return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2 }; })();
  while (moves > 0) {
    const cand = P.map((p, i) => p && !p.s && p.k >= 0 ? i : -1).filter(i => i >= 0); if (!cand.length) break;
    const i = cand[Math.floor(Math.random() * cand.length)]; moves--; hud(); score += 250;
    await new Promise(res => trail(mvp, fxAt(i), res)); const p = P[i]; if (p) { p.s = Math.random() < .5 ? 'h' : 'v'; setSp(p); p.el.classList.add('born'); A.snd('tic2', .3); }
    scoreHud(); await wait(60);
  }
  for (let t = 0; t < 6; t++) { const sp = P.map((p, i) => p && p.s && p.s !== 'x' ? i : -1).filter(i => i >= 0); if (!sp.length) break; await blast(sp.slice(0, 4), [], []); await gravity(); scoreHud(); }
  combo = 0; await cascade(null).catch(() => {}); scoreHud(); await wait(400);
  const st = starsFor(), s = S();
  if (L.n >= s.m3) s.m3 = L.n + 1;
  const best = (s.m3st = s.m3st || {}); best[L.n] = Math.max(best[L.n] || 0, st); if (st >= 3) A.ach('star3'); A.achCheck();
  const earn = Math.max(1, st); s.stars += earn; s.coins += 5 * st; A.save(); A.renderPills();
  A.playMusic('win'); A.chime(); confetti(70, true);
  const canU = A.canUnlock(); const L3 = ['es', 'en', 'pt'].includes(A.lang()) ? A.lang() : 'en';
  A.popup(`<img src="img/w_${L3}_win.webp" alt="${T('win')}">`, `<div class="m3stars">${[1, 2, 3].map(k => `<div class="st"><img src="img/u_star0.webp">${k <= st ? `<img class="on" src="img/u_star.webp" style="animation-delay:${.25 + k * .35}s">` : ''}</div>`).join('')}</div>
    <div class="m3score">${score.toLocaleString()}</div>
    <p><b>${T('starsGot', { n: earn })}</b> <img src="img/ic_star.webp" style="width:22px;vertical-align:middle"> &nbsp; +${5 * st} <img src="img/ic_coin.webp" style="width:20px;vertical-align:middle"></p>${canU ? `<p class="m3can">${T('canUnlock')}</p>` : ''}
    <div class="row"><button class="ubtn big go" id="wNext">${T('next')}</button></div><div class="row"><button class="ubtn pink" id="wAg">${T('agency')}</button></div>`, 'm3card', () => A.show('cafe'));
  for (let k = 1; k <= st; k++) setTimeout(() => { A.snd('brillo', .6); confetti(10, false); }, (.25 + k * .35) * 1000 + 300);
  $('#wNext').onclick = () => { A.closePop(); maybeInter(() => intro(s.m3)); };
  $('#wAg').onclick = () => { A.closePop(); maybeInter(() => { A.show('cafe'); }); };
}
function outOfMoves() {
  A.snd('pierde', .3);
  const L3 = ['es', 'en', 'pt'].includes(A.lang()) ? A.lang() : 'en';
  A.popup(`<img src="img/w_${L3}_lose.webp" alt="${T('lose')}">`, `<p>${T('loseTx')}</p><div class="m3goalsP">${goals.map(g => `<div class="gl${goalLeft(g) ? '' : ' ok'}"><img src="${goalIcon(g)}"><b>${goalLeft(g) || '✓'}</b></div>`).join('')}</div>
    <div class="row"><button class="ubtn big go" id="oAd">▶ ${T('plus5')}</button></div>
    <div class="row"><button class="ubtn gold" id="oGem">${T('plus5')} · 10 <img src="img/ic_gem.webp"></button></div><div class="row"><button class="ubtn lila" id="oQuit">${T('giveUp')}</button></div>`, 'm3card', () => fail());
  const cont = () => { A.closePop(); moves += 5; busy = false; hud(); armHint(); A.snd('premio'); confetti(16, false); };
  $('#oAd').onclick = () => A.adReward(cont);
  $('#oGem').onclick = () => spend(10, cont);
  $('#oQuit').onclick = () => { A.closePop(); fail(); };
}
function fail() {
  const s = S(); livesTick(); if (s.lives >= MAXL) s.livT = Date.now(); s.lives = Math.max(0, s.lives - 1); A.save(); A.renderPills();
  A.popup(T('failT'), `<img class="bigimg" src="img/u_heart.webp" style="width:30%;filter:grayscale(.6)"><p>${T('failTx')}</p>
    <div class="row"><button class="ubtn big go" id="fRe">${T('retry')}</button></div><div class="row"><button class="ubtn pink" id="fAg">${T('agency')}</button></div>`, 'm3card', () => A.show('cafe'));
  $('#fRe').onclick = () => { A.closePop(); maybeInter(() => intro(L.n)); };
  $('#fAg').onclick = () => { A.closePop(); maybeInter(() => A.show('cafe')); };
}
function noLives() {
  const s = S();
  A.popup(T('noLives'), `<img class="bigimg" src="img/u_heart.webp" style="width:34%"><p>${T('livesTx')}</p><p class="muted">${T('nextLife', { t: fmt(LREG - (Date.now() - s.livT)) })}</p>
    <div class="row"><button class="ubtn big" id="lAd">▶ ${T('lifeAd')}</button></div><div class="row"><button class="ubtn gold" id="lGem">${T('lifeGems')} · 20 <img src="img/ic_gem.webp"></button></div>`, 'm3card');
  $('#lAd').onclick = () => A.adReward(() => { s.lives++; A.save(); A.renderPills(); A.closePop(); A.snd('premio'); intro(s.m3); });
  $('#lGem').onclick = () => spend(20, () => { s.lives += 5; A.save(); A.renderPills(); A.closePop(); A.snd('premio'); intro(s.m3); });
}

/* ---------- inicio de nivel ---------- */
function intro(n) {
  livesTick(); const s = S(); if (s.lives <= 0) { noLives(); return; }
  const d = levelDef(n);
  const gl = d.goals.map(g => { const cnt = g.t === 'c' ? g.n : g.t === 'ice' ? d.ice.filter(Boolean).length : d.box.filter(Boolean).length; return `<div class="gl"><img src="${g.t === 'c' ? `img/p${g.c}.webp` : g.t === 'ice' ? 'img/b_ice.webp' : 'img/b_gift.webp'}"><b>${cnt}</b></div>`; }).join('');
  const best = (s.m3st || {})[n] || 0;
  A.popup(`<span class="lvt">${T('level', { n })}</span>`, `<div class="m3stars">${[1, 2, 3].map(k => `<div class="st"><img src="img/u_star0.webp">${k <= best ? '<img class="on" src="img/u_star.webp">' : ''}</div>`).join('')}</div>
    <p><b>${T('goals')}</b></p><div class="m3goalsP">${gl}</div><p>${T('moves')}: <b>${d.moves}</b></p>
    <p class="hearts">${'<img src="img/u_heart.webp">'.repeat(Math.min(s.lives, MAXL))}</p><div class="row"><button class="ubtn big go" id="iGo">${T('play')}</button></div>`, 'm3card');
  $('#iGo').onclick = () => { A.snd('tic1', .4); A.closePop(); maybeInter(() => start(n)); };
}
function start(n) {
  L = levelDef(n); ICE = L.ice.slice(); BOX = L.box.slice(); moves = L.moves; boMode = null; sel = -1; busy = true; score = 0; TH = thresholds(L);
  goals = L.goals.map(g => ({ ...g, have: 0, n: g.t === 'c' ? g.n : g.t === 'ice' ? ICE.filter(Boolean).length : BOX.filter(Boolean).length }));
  $('#m3Mv').textContent = ''; A.show('m3'); fxInit(); hud(); layout(); fillStart(); drawStatic(true); startT = Date.now();
  document.querySelectorAll('#m3Bar .mk').forEach(m => m.classList.remove('on'));
  ['.m3hd', '.m3boost'].forEach(q => { const e = $(q); e.style.animation = 'none'; e.offsetWidth; e.style.animation = ''; });
  P.forEach((p, i) => { if (!p) return; const [r, c] = rc(i); place(p, r - R - 1, c, true); p.el.style.opacity = 0; });
  const gl = goals.map(g => `<div class="gl"><img src="${goalIcon(g)}"><b>${g.n}</b></div>`).join('');
  const ov = document.createElement('div'); ov.className = 'm3intro'; ov.innerHTML = `<span class="lvt">${T('level', { n })}</span><div class="m3goalsP">${gl}</div>`; $('#m3').appendChild(ov);
  A.snd('whoosh', .5); setTimeout(() => ov.remove(), 2100);
  setTimeout(() => {
    P.forEach((p, i) => { if (!p) return; const [r, c] = rc(i); p.el.style.opacity = ''; p.el.classList.add('fall'); p.el.style.transitionDuration = (0.45 + (R - r) * 0.03) + 's'; p.el.style.transitionDelay = (c * 0.035 + (R - r) * .02) + 's'; place(p, r, c); });
    A.snd('whoosh', .4);
    setTimeout(() => { P.forEach(p => { if (p && p.el) { p.el.style.transitionDuration = ''; p.el.style.transitionDelay = ''; p.el.classList.remove('fall'); p.el.classList.add('land'); setTimeout(() => p.el && p.el.classList.remove('land'), 330); } }); A.snd('toque', .2); busy = false; armHint(); }, 900);
  }, 2000);
  if (n === 1) setTimeout(() => A.toast(T('hint0'), 3500), 3000);
}
/* ---------- música del tablero: juega1 y cada ~10 min suena juega2 dos veces ---------- */
const MUS = { acc: 0, ph: 'a' };
window.__m3mus = 'board';
setInterval(() => {
  if (A.cur() !== 'm3' || document.hidden) return;
  MUS.acc++;
  if (MUS.ph === 'a' && MUS.acc >= 600) { MUS.ph = 'b'; MUS.acc = 0; window.__m3mus = 'board2'; A.playMusic('board2'); }
  else if (MUS.ph === 'b' && MUS.acc >= 275) { MUS.ph = 'a'; MUS.acc = 0; window.__m3mus = 'board'; A.playMusic('board'); }
}, 1000);

/* ---------- conexión con el juego ---------- */
const b0 = bd();
b0.addEventListener('pointerdown', onDown);
window.addEventListener('pointermove', onMove);
window.addEventListener('pointerup', onUp);
window.addEventListener('resize', () => { if (A.cur() === 'm3' && P) { layout(); drawStatic(false); } });
$('#m3Back').onclick = () => { if (busy) return; A.snd('tic1', .35); clearHint(); maybeInter(() => A.show('cafe')); };
$('#cPlay').onclick = () => { A.snd('tic1', .35); intro(S().m3 || 1); };
window.__m3play = () => intro(S().m3 || 1);
A.m3Costs = COSTS;
window.__m3dbg = { findMove: () => findMove(), cs: () => cs, moves: () => moves, goals: () => goals, score: () => score, th: () => TH, busy: () => busy, swap: (a, b) => trySwap(a, b), lv: () => L && L.n };
})();
