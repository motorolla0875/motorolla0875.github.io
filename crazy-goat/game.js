'use strict';
/* ═════════ CRAZY GOAT: Coin Spin & Raid ═════════
   Ruleta con timing, aldeas para construir, ataque a cabezazos, robo comiendo monedas,
   rivales simulados (después: jugadores reales del servidor), escudos, giros que se recargan. */

const $ = s => document.querySelector(s);
const LANG = (() => { const l = (navigator.language || 'en').slice(0, 2); return ['es', 'pt'].includes(l) ? l : 'en'; })();
const T = {
  es: { spin: 'GIRAR', stop: '¡STOP!', nSpin: 'Ruleta', nVill: 'Aldea', village: 'Aldea', of: 'de', build: 'Construir', repair: 'Reparar', max: 'Máximo', noCoins: 'Te faltan monedas', noSpins: 'Sin giros',
    tapStop: 'Tocá GIRAR para tirar. Mantené apretado para tiradas automáticas', perfect: '¡PERFECTO! x2', good: '¡BIEN! x1.5', attackT: '¡A LOS CABEZAZOS!', attackMsg: 'Tocá para lanzar a tu cabra', stealT: '¡A COMER MONEDAS!', stealMsg: 'Elegí 3 bolsas. ¡Una está vacía!',
    blocked: '¡Bloqueado por un escudo!', destroyed: '¡Destrozaste su {b}!', youGot: 'Ganaste', collect: 'Juntar', shieldWon: '¡Escudo!', shieldFull: 'Escudos llenos: monedas', spinsWon: '¡Giros gratis!',
    empty: '¡Vacía!', ate: 'Tu cabra se comió', newsT: 'Mientras no estabas…', attacked: '{n} te atacó y rompió tu {b}', robbed: '{n} te robó {c} monedas', defended: '{n} te atacó, ¡pero tu escudo lo frenó!',
    revenge: '¡Vengarse!', ok: 'OK', villDone: '¡ALDEA COMPLETA!', villDoneTx: 'Ganaste un cofre con giros y monedas', next: 'Siguiente aldea', watch: 'Mirar video', watchTx: 'Mirá un video corto y ganá 15 giros', freeSpins: 'Giros gratis',
    outT: '¡Te quedaste sin giros!', outTx: 'Se recargan solos (1 cada 3 minutos) o mirá un video para ganar 15 ya.', later: 'Más tarde', liveAtk: '¡{n} te está atacando!', settings: 'Ajustes', sound: 'Sonido', on: 'Sí', off: 'No', ad: 'Anuncio',
    bets: 'Apuesta: más giros por tirada, premios multiplicados', lvl: 'Nivel', from: 'de', hold: 'Mantené para automático', spinsIn: '+1 giro en {t}', soon: '¡Próximamente!', shopT: 'Tienda', wheelT: 'Rueda diaria', wheelTx: 'Una tirada gratis por día', wheelGo: '¡Girar la rueda!', wheelDone: 'Volvé mañana para otra tirada', mapT: 'Mapa de aldeas', rich: 'Rico de turno' },
  en: { spin: 'SPIN', stop: 'STOP!', nSpin: 'Spin', nVill: 'Village', village: 'Village', of: 'of', build: 'Build', repair: 'Repair', max: 'Max', noCoins: 'Not enough coins', noSpins: 'No spins',
    tapStop: 'Tap SPIN to roll. Hold it for auto spins', perfect: 'PERFECT! x2', good: 'GOOD! x1.5', attackT: 'HEADBUTT TIME!', attackMsg: 'Tap to launch your goat', stealT: 'EAT THEIR COINS!', stealMsg: 'Pick 3 bags. One is empty!',
    blocked: 'Blocked by a shield!', destroyed: 'You smashed their {b}!', youGot: 'You got', collect: 'Collect', shieldWon: 'Shield!', shieldFull: 'Shields full: coins', spinsWon: 'Free spins!',
    empty: 'Empty!', ate: 'Your goat ate', newsT: 'While you were away…', attacked: '{n} attacked and broke your {b}', robbed: '{n} stole {c} coins', defended: '{n} attacked you, but your shield stopped it!',
    revenge: 'Revenge!', ok: 'OK', villDone: 'VILLAGE COMPLETE!', villDoneTx: 'You won a chest with spins and coins', next: 'Next village', watch: 'Watch video', watchTx: 'Watch a short video and get 15 spins', freeSpins: 'Free spins',
    outT: 'Out of spins!', outTx: 'They refill by themselves (1 every 3 minutes) or watch a video to get 15 now.', later: 'Later', liveAtk: '{n} is attacking you!', settings: 'Settings', sound: 'Sound', on: 'On', off: 'Off', ad: 'Ad',
    bets: 'Bet: more spins per roll, multiplied prizes', lvl: 'Level', from: 'from', hold: 'Hold for auto spin', spinsIn: '+1 spin in {t}', soon: 'Coming soon!', shopT: 'Shop', wheelT: 'Daily wheel', wheelTx: 'One free spin every day', wheelGo: 'Spin the wheel!', wheelDone: 'Come back tomorrow for another spin', mapT: 'Village map', rich: 'Richest target' },
  pt: { spin: 'GIRAR', stop: 'PARE!', nSpin: 'Roleta', nVill: 'Vila', village: 'Vila', of: 'de', build: 'Construir', repair: 'Consertar', max: 'Máximo', noCoins: 'Faltam moedas', noSpins: 'Sem giros',
    tapStop: 'Toque GIRAR para jogar. Segure para giros automáticos', perfect: 'PERFEITO! x2', good: 'BOM! x1.5', attackT: 'HORA DA CABEÇADA!', attackMsg: 'Toque para lançar sua cabra', stealT: 'COMA AS MOEDAS!', stealMsg: 'Escolha 3 sacos. Um está vazio!',
    blocked: 'Bloqueado por um escudo!', destroyed: 'Você destruiu o {b}!', youGot: 'Você ganhou', collect: 'Pegar', shieldWon: 'Escudo!', shieldFull: 'Escudos cheios: moedas', spinsWon: 'Giros grátis!',
    empty: 'Vazio!', ate: 'Sua cabra comeu', newsT: 'Enquanto você estava fora…', attacked: '{n} atacou e quebrou seu {b}', robbed: '{n} roubou {c} moedas', defended: '{n} te atacou, mas seu escudo parou!',
    revenge: 'Vingança!', ok: 'OK', villDone: 'VILA COMPLETA!', villDoneTx: 'Você ganhou um baú com giros e moedas', next: 'Próxima vila', watch: 'Ver vídeo', watchTx: 'Veja um vídeo curto e ganhe 15 giros', freeSpins: 'Giros grátis',
    outT: 'Acabaram os giros!', outTx: 'Eles recarregam sozinhos (1 a cada 3 minutos) ou veja um vídeo para ganhar 15 agora.', later: 'Depois', liveAtk: '{n} está te atacando!', settings: 'Ajustes', sound: 'Som', on: 'Sim', off: 'Não', ad: 'Anúncio',
    bets: 'Aposta: mais giros por jogada, prêmios multiplicados', lvl: 'Nível', from: 'de', hold: 'Segure para automático', spinsIn: '+1 giro em {t}', soon: 'Em breve!', shopT: 'Loja', wheelT: 'Roda diária', wheelTx: 'Um giro grátis por dia', wheelGo: 'Girar a roda!', wheelDone: 'Volte amanhã para outro giro', mapT: 'Mapa de vilas', rich: 'Alvo mais rico' }
}[LANG];
const tr = (k, o) => (T[k] || k).replace(/\{(\w+)\}/g, (_, x) => o && o[x] != null ? o[x] : '');

/* ───── aldeas ───── */
const VILLS = [
  ['granja', 'Granja', 'Farm', 'Fazenda', 'granero,casa,molino,corral', [[50,40],[22,49],[78,48],[30,62],[73,62]]],
  ['montana', 'Montaña Nevada', 'Snowy Mountain', 'Montanha Nevada', 'cabana,iglu,telesilla,chocolate', [[52,48],[28,57],[73,57],[31,70],[69,70]]],
  ['mexico', 'Pueblito Mexicano', 'Mexican Town', 'Vila Mexicana', 'casa,tacos,iglesia,fuente', [[51,45],[28,54],[74,54],[28,68],[72,68]]],
  ['playa', 'Playa Tropical', 'Tropical Beach', 'Praia Tropical', 'choza,jugos,faro,surf', [[32,37],[60,38],[22,48],[52,47],[38,58]]],
  ['selva', 'Selva', 'Jungle', 'Selva', 'arbol,carpa,templo,torre', [[57,45],[30,56],[79,56],[56,68],[25,74]]],
  ['egipto', 'Egipto', 'Egypt', 'Egito', 'piramide,mercado,templo,obelisco', [[49,41],[81,44],[55,53],[25,60],[79,63]]],
  ['castillo', 'Castillo Medieval', 'Medieval Castle', 'Castelo Medieval', 'torre,herreria,taberna,carpa', [[50,41],[28,50],[64,52],[22,62],[56,68]]],
  ['japon', 'Japón', 'Japan', 'Japão', 'pagoda,ramen,torii,casa', [[50,38],[72,45],[33,46],[58,53],[27,70]]],
  ['piratas', 'Isla Pirata', 'Pirate Cove', 'Ilha Pirata', 'taberna,canon,vigia,cueva', [[50,46],[25,56],[72,57],[50,72],[22,72]]],
  ['oeste', 'Lejano Oeste', 'Wild West', 'Velho Oeste', 'saloon,sheriff,banco,establo', [[40,35],[72,35],[36,47],[67,47],[50,65]]],
  ['vikingos', 'Fiordo Vikingo', 'Viking Fjord', 'Fiorde Viking', 'casalarga,armas,torre,salon', [[50,45],[80,46],[28,64],[50,74],[78,68]]],
  ['grecia', 'Grecia', 'Greece', 'Grécia', 'templo,casa,anfiteatro,olivos', [[53,43],[72,47],[36,51],[61,57],[81,63]]],
  ['china', 'China Imperial', 'Imperial China', 'China Imperial', 'palacio,dumplings,te,puerta', [[56,53],[79,59],[36,62],[62,67],[42,75]]],
  ['brasil', 'Carnaval', 'Carnival', 'Carnaval', 'escenario,jugos,carroza,casas', [[49,43],[60,50],[36,57],[67,64],[50,77]]],
  ['ciudad', 'Gran Ciudad', 'Big City', 'Cidade Grande', 'rascacielos,cafe,pizzeria,cine', [[46,38],[72,43],[51,54],[25,61],[50,70]]],
  ['golosinas', 'Mundo Dulce', 'Candy Land', 'Mundo Doce', 'jengibre,cupcake,helados,molino', [[46,38],[72,42],[46,51],[78,57],[50,75]]],
  ['halloween', 'Halloween', 'Halloween', 'Halloween', 'embrujada,caldero,calabaza,torre', [[33,36],[71,36],[50,48],[17,50],[85,50]]],
  ['navidad', 'Navidad', 'Christmas', 'Natal', 'taller,arbol,panaderia,trineo', [[39,36],[75,38],[50,50],[30,66],[70,66]]],
  ['mar', 'Fondo del Mar', 'Under the Sea', 'Fundo do Mar', 'caracol,coral,burbuja,ancla', [[30,47],[70,47],[26,63],[76,62],[50,72]]],
  ['luna', 'La Luna', 'The Moon', 'A Lua', 'cohete,base,antena,garaje', [[46,36],[31,48],[75,48],[30,66],[76,68]]]
];
const BNAMES = { es: { granero: 'granero', casa: 'casa', molino: 'molino', corral: 'corral', estatua: 'estatua' }, en: { granero: 'barn', casa: 'house', molino: 'windmill', corral: 'pen', estatua: 'statue' }, pt: { granero: 'celeiro', casa: 'casa', molino: 'moinho', corral: 'curral', estatua: 'estátua' } }[LANG];
const vName = v => VILLS[v][LANG === 'es' ? 1 : LANG === 'pt' ? 3 : 2];
const vBlds = v => VILLS[v][4].split(',').concat('estatua');
const bName = (v, b) => { const n = vBlds(v)[b]; return BNAMES[n] || ({ es: 'edificio', en: 'building', pt: 'prédio' })[LANG]; };
const NV = VILLS.length, MAXL = 4;

/* ───── economía ───── */
const RB = v => Math.round(1000 * Math.pow(1.5, v));                 // premio base de la ruleta
const costOf = (v, b, L) => Math.round(4000 * Math.pow(1.5, v) * (1 + 0.3 * b) * (0.6 + 0.4 * L) / 100) * 100;
const SPIN_MAX = 50, SPIN_EVERY = 180e3, BETS = [1, 2, 3, 5];
const fmt = n => { n = Math.round(n); if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B'; if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M'; if (n >= 1e4) return Math.round(n / 1e3) + 'K'; return n.toLocaleString(); };

/* ───── estado guardado ───── */
const KEY = 'crazygoat1';
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } })();
if (!S) S = { v: 0, lv: [0, 0, 0, 0, 0], dmg: [0, 0, 0, 0, 0], coins: 2500, spins: SPIN_MAX, spinT: Date.now(), shields: 0, bet: 0, snd: 1, seen: Date.now(), spinsDone: 0, first: 1 };
const save = () => { S.seen = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ───── sonido ───── */
const SND = {}; ['girar', 'freno', 'fin', 'palanca', 'premio', 'premio_grande', 'jackpot', 'moneda', 'lluvia_monedas', 'boton', 'carta', 'tic1', 'tic2', 'tic3', 'tic4', 'tic5', 'tic6', 'golpe1', 'golpe2', 'rompe1', 'rompe2', 'escudo', 'martillo1', 'martillo2', 'cofre', 'toque'].forEach(n => { SND[n] = new Audio('snd/' + n + '.mp3?v=3'); SND[n].preload = 'auto'; });
let AC = null, CLIC = null;
function clic(vol = .5, rate = 1) { if (!S.snd) return; try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); fetch('snd/clic.mp3?v=2').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b, d => CLIC = d)); } if (AC.state === 'suspended') AC.resume(); rodLoad(); if (!CLIC) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = CLIC; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(AC.destination); s.start(); } catch (e) {} }
let lastClic = 0, ROD = null, rodSrc = null, rodGain = null;
function rodLoad() { if (ROD || !AC) return; ROD = 1; fetch('snd/rodillos.mp3?v=1').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b, d => ROD = d)); }
function rodStart() { if (!S.snd) return; clic(0); rodLoad(); if (!ROD || ROD === 1) return; rodStop(0); const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = ROD; s.loop = true; s.loopStart = .03; s.loopEnd = ROD.duration - .03; g.gain.setValueAtTime(0, AC.currentTime); g.gain.linearRampToValueAtTime(.22, AC.currentTime + .15); s.connect(g).connect(AC.destination); s.start(0, .03); rodSrc = s; rodGain = g; }
function rodStop(fade = .25) { if (!rodSrc) return; const s = rodSrc, g = rodGain; rodSrc = null; try { g.gain.cancelScheduledValues(AC.currentTime); g.gain.setValueAtTime(g.gain.value, AC.currentTime); g.gain.linearRampToValueAtTime(0, AC.currentTime + fade); s.stop(AC.currentTime + fade + .02); } catch (e) {} }
const MUS = new Audio('snd/musica.mp3?v=2'); MUS.loop = true; MUS.volume = .6;
function music() { if (S.snd) MUS.play().catch(() => {}); else MUS.pause(); }
document.addEventListener('pointerdown', () => { if (S.snd && MUS.paused) music(); clic(0); }, { capture: true });
document.addEventListener('visibilitychange', () => { if (document.hidden) MUS.pause(); else music(); });
function sfx(n, vol = 1, rate = 1) { if (!S.snd) return; const a = SND[n]; if (!a) return; try { const c = a.cloneNode(); c.volume = Math.min(1, vol); c.playbackRate = rate; c.play().catch(() => {}); } catch (e) {} }
const vib = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

/* ───── interfaz común ───── */
const SYM = ['moneda', 'monedas', 'bolsa', 'cuernos', 'escudo', 'giros'];
const symImg = s => `img/ui/${s}.webp`;
let shownCoins = S.coins, spinLeftTxt = '';
function updTop() {
  $('#coins').textContent = shownCoins >= 1e7 ? fmt(shownCoins) : Math.round(shownCoins).toLocaleString('es-AR');
  $('#shieldsP').innerHTML = [0, 1, 2].map(i => `<img src="img/ui/escudo.webp" class="${i < S.shields ? '' : 'off'}" alt="">`).join('');
  $('#starB').textContent = S.v + 1;
  $('#spins').innerHTML = S.spins + '/' + SPIN_MAX + (spinLeftTxt ? `<small style="font-size:.7em;opacity:.85;margin-left:8px">${spinLeftTxt}</small>` : '');
  $('#barIn i').style.width = Math.min(100, S.spins / SPIN_MAX * 100) + '%';
  const b = BETS[S.bet]; $('#betBtn').innerHTML = 'x' + b + '<small>BET</small>';
}
function addCoins(n, fromEl) {
  S.coins = Math.max(0, S.coins + Math.round(n)); save();
  if (n > 0 && fromEl) flyCoins(fromEl, Math.min(14, 4 + Math.round(Math.log10(n + 1) * 2)));
  else animCount();
}
let countRAF = 0;
function animCount() {
  cancelAnimationFrame(countRAF); const a = shownCoins, b = S.coins, t0 = performance.now(), d = Math.min(1200, 400 + Math.abs(b - a) / Math.max(1, RB(S.v)) * 40); let lt = 0, k = 0;
  const step = t => { const p = Math.min(1, (t - t0) / d); shownCoins = a + (b - a) * (1 - Math.pow(1 - p, 3)); updTop(); if (b > a && t - lt > 70 && p < 1) { lt = t; sfx('tic' + (1 + (k++ % 6)), .45, 1 + p * .5); } if (p < 1) countRAF = requestAnimationFrame(step); else { shownCoins = b; updTop(); } };
  countRAF = requestAnimationFrame(step);
}
function flyCoins(fromEl, n) {
  const fx = $('#fx'), r0 = fromEl.getBoundingClientRect(), app = $('#app').getBoundingClientRect(), r1 = $('#coinsP img').getBoundingClientRect();
  for (let i = 0; i < n; i++) {
    const c = document.createElement('img'); c.src = 'img/ui/moneda.webp'; c.className = 'flycoin';
    const x = r0.left - app.left + r0.width / 2 - 17 + (Math.random() - .5) * r0.width * .6, y = r0.top - app.top + r0.height / 2 - 17 + (Math.random() - .5) * r0.height * .4;
    c.style.left = x + 'px'; c.style.top = y + 'px'; fx.appendChild(c);
    setTimeout(() => { c.style.transform = `translate(${r1.left - app.left - x}px,${r1.top - app.top - y}px) scale(.7)`; c.style.opacity = '.9'; }, 30 + i * 45);
    setTimeout(() => { c.remove(); if (i % 2 === 0) sfx('moneda', .5, 1 + Math.random() * .3); if (i === n - 1) { animCount(); $('#coinsP').classList.add('shake'); setTimeout(() => $('#coinsP').classList.remove('shake'), 450); } }, 830 + i * 45);
  }
}
function floatTxt(txt, x, y, color) { const d = document.createElement('div'); d.className = 'float txt'; d.innerHTML = txt; d.style.left = x + 'px'; d.style.top = y + 'px'; if (color) d.style.color = color; $('#fx').appendChild(d); setTimeout(() => d.remove(), 1500); }
function toast(t, ms = 1800) { const d = document.createElement('div'); d.className = 'toast txt'; d.innerHTML = t; $('#app').appendChild(d); setTimeout(() => d.remove(), ms); }
function modal(html, closeX) { $('#mbox').innerHTML = (closeX ? '<div class="x" id="mx">✕</div>' : '') + html; $('#modal').classList.add('on'); if (closeX) $('#mx').onclick = () => { sfx('boton', .6); closeModal(); }; sfx('carta', .5); }
function closeModal() { $('#modal').classList.remove('on'); }
const btn = (cls, html, fn) => { const b = document.createElement('button'); b.className = 'btn ' + cls + ' txt'; b.innerHTML = html; b.onclick = () => { sfx('boton', .6); fn(); }; return b; };
function setGoat(p, bounce) { const g = $('#goat'); if (!g.src.endsWith(p + '.webp')) g.src = 'img/cabra/' + p + '.webp'; if (bounce) { g.classList.remove('bounce'); void g.offsetWidth; g.classList.add('bounce'); } }
let goatT = 0; function goatFor(p, ms = 2200) { setGoat(p, true); clearTimeout(goatT); goatT = setTimeout(() => setGoat('base'), ms); }

/* ───── pantallas ───── */
let screen = 'spin';
function go(s) {
  screen = s; ['spin', 'village', 'rival'].forEach(x => $('#s' + x[0].toUpperCase() + x.slice(1)).classList.toggle('on', x === s));
  $('#nSpin').classList.toggle('on', s === 'spin'); $('#nVill').classList.toggle('on', s === 'village'); $('#nav').style.display = s === 'rival' ? 'none' : 'flex';
  if (s === 'village') drawVillage(); if (s === 'spin') drawSpinBg();
}
$('#nSpin').onclick = () => { if (spinning) return; sfx('boton', .6); go('spin'); };
$('#nVill').onclick = () => { if (spinning) return; sfx('boton', .6); go('village'); };
$('#nSpin span').textContent = T.nSpin; $('#nVill span').textContent = T.nVill;

/* ───── dibujar una aldea (la tuya o la de un rival) ───── */
function layout(box, imgW = 1536, imgH = 2752) {
  const W = box.clientWidth, H = box.clientHeight, s = Math.max(W / imgW, H / imgH), w = imgW * s, h = imgH * s;
  return { x0: (W - w) / 2, y0: (H - h) / 2, w, h };
}
function villHTML(box, v, lv, dmg, opts = {}) {
  const L = layout(box), pos = VILLS[v][5], names = vBlds(v), order = [4, 0, 1, 2, 3];   // la estatua va en el primer lugar
  const items = order.map((b, i) => ({ b, p: pos[i] })).sort((a, c) => a.p[1] - c.p[1]);
  return items.map(({ b, p }) => {
    const w = L.w * (b === 4 ? .25 : .28) * (lv[b] ? .82 + lv[b] * .045 : .9), x = L.x0 + L.w * p[0] / 100, y = L.y0 + L.h * (p[1] + 4.5) / 100;
    const cls = ['bld', lv[b] ? '' : 'l0', dmg[b] ? 'dmg' : '', lv[b] === MAXL && !dmg[b] ? 'max' : ''].join(' ');
    const stars = `<div class="stars">${[1, 2, 3, 4].map(k => k <= lv[b] ? '<b>★</b>' : '<i>★</i>').join('')}</div>`;
    let tag = '';
    if (opts.tags) {
      if (dmg[b]) { const c = Math.round(costOf(v, b, lv[b]) * .5 / 100) * 100; tag = `<div class="tag rep ${S.coins >= c ? '' : 'no'}"><img src="img/ui/moneda.webp">${fmt(c)}</div>`; }
      else if (lv[b] < MAXL) { const c = costOf(v, b, lv[b] + 1); tag = `<div class="tag ${S.coins >= c ? '' : 'no'}"><img src="img/ui/moneda.webp">${fmt(c)}</div>`; }
    }
    return `<div class="${cls}" data-b="${b}" style="left:${x}px;top:${y}px;width:${w}px;z-index:${Math.round(p[1])}"><img src="img/aldeas/${v + 1}/${names[b]}.webp" alt="">${stars}${tag}</div>`;
  }).join('');
}
function drawVillage() {
  const v = S.v; $('#villBg').style.backgroundImage = `url(img/aldeas/${v + 1}/fondo.webp)`;
  $('#villT').textContent = vName(v); $('#villS').textContent = `${T.village} ${v + 1} ${T.of} ${NV}`;
  const done = S.lv.reduce((a, b) => a + b, 0); $('#villProg i').style.width = done / (5 * MAXL) * 100 + '%';
  const box = $('#sVillage'); $('#blds').innerHTML = villHTML(box, v, S.lv, S.dmg, { tags: true });
  $('#blds').querySelectorAll('.bld').forEach(el => el.onclick = () => upgrade(+el.dataset.b, el));
}
function upgrade(b, el) {
  const v = S.v;
  if (S.dmg[b]) { const c = Math.round(costOf(v, b, S.lv[b]) * .5 / 100) * 100; if (S.coins < c) return noMoney(); S.dmg[b] = 0; addCoins(-c); sfx('martillo1'); setTimeout(() => sfx('martillo2'), 180); drawVillage(); return; }
  if (S.lv[b] >= MAXL) { toast(T.max); return; }
  const c = costOf(v, b, S.lv[b] + 1); if (S.coins < c) return noMoney();
  S.lv[b]++; addCoins(-c); save(); sfx('martillo1'); setTimeout(() => sfx('martillo2'), 160); setTimeout(() => sfx('premio', .7), 380); vib(30);
  const r = el.getBoundingClientRect(), app = $('#app').getBoundingClientRect(); floatTxt('★'.repeat(S.lv[b]), r.left - app.left + r.width / 2, r.top - app.top + r.height * .4);
  drawVillage();
  if (S.lv.every(x => x >= MAXL) && S.dmg.every(x => !x)) setTimeout(villageDone, 700);
}
function noMoney() { sfx('toque', .8, .7); toast(T.noCoins); vib(60); }
function villageDone() {
  const sp = 20 + S.v * 2, co = RB(S.v) * 15;
  sfx('jackpot', .8);
  modal(`<img class="pic" src="img/ui/cofre_oro.webp" alt=""><h2 class="txt">${T.villDone}</h2><p>${T.villDoneTx}</p><div class="big txt"><img src="img/ui/giros.webp">+${sp}</div><div class="big txt"><img src="img/ui/moneda.webp">+${fmt(co)}</div><div class="row" id="mrow"></div>`);
  $('#mrow').appendChild(btn('', T.next, () => { closeModal(); S.spins += sp; S.v = Math.min(NV - 1, S.v + 1); S.lv = [0, 0, 0, 0, 0]; S.dmg = [0, 0, 0, 0, 0]; addCoins(co); save(); updTop(); preloadVillage(S.v); drawVillage(); }));
}

/* ───── ruleta ───── */
const reels = [...document.querySelectorAll('.reel')], RING = 12;
const R = reels.map(el => ({ el, strip: el.querySelector('.strip'), ring: [], p: 2, v: 0, stopAt: null, from: 0, t0: 0, dur: 0, done: true }));
function cellH() { return reels[0].clientHeight / 3; }
function buildRing(r) {
  r.ring = Array.from({ length: RING }, () => SYM[Math.floor(Math.random() * SYM.length)]);
  r.strip.innerHTML = r.ring.slice(-2).concat(r.ring, r.ring.slice(0, 3)).map(s => `<img src="${symImg(s)}" alt="">`).join('');
}
function setRing(r, i, s) { i = ((i % RING) + RING) % RING; r.ring[i] = s; const imgs = r.strip.children; imgs[i + 2].src = symImg(s); if (i < 3) imgs[i + 2 + RING].src = symImg(s); if (i >= RING - 2) imgs[i - RING + 2].src = symImg(s); }
function placeReel(r) { const c = cellH(), p = ((r.p % RING) + RING) % RING; r.strip.style.transform = `translateY(${-(p + 2) * c + c}px)`; }
function sizeStrips() { const c = cellH(); R.forEach(r => [...r.strip.children].forEach(im => im.style.height = c + 'px')); }
R.forEach(r => { buildRing(r); });
const symAt = r => r.ring[((Math.round(r.p) % RING) + RING) % RING];

let spinning = false, stopReq = false, outcome = null, needleV = 0, needleT = 0, timingMul = 1, autoStopT = 0, rafId = 0;
function pickOutcome() {
  const x = Math.random();
  // probabilidades: 3 monedas .18 | 3 pilas .05 | par de monedas .22 | robo .08 | ataque .10 | escudo .10 | giros .04 | nada .23
  const tbl = [['moneda', .18], ['monedas', .05], ['par', .22], ['bolsa', .08], ['cuernos', .10], ['escudo', .10], ['giros', .04], ['nada', .23]];
  let a = 0, k = 'nada'; for (const [n, p] of tbl) { a += p; if (x < a) { k = n; break; } }
  let syms;
  if (k === 'par') { const c = Math.random() < .7 ? 'moneda' : 'monedas'; const o = SYM.filter(s => s !== 'moneda' && s !== 'monedas')[Math.floor(Math.random() * 4)]; syms = [c, c, o]; syms.sort(() => Math.random() - .5); }
  else if (k === 'nada') { do { syms = [0, 0, 0].map(() => SYM[Math.floor(Math.random() * SYM.length)]); } while (syms[0] === syms[1] && syms[1] === syms[2] || syms.filter(s => s === 'moneda' || s === 'monedas').length >= 2); }
  else syms = [k, k, k];
  return { k, syms };
}
function startSpin() {
  if (spinning) return;
  const bet = BETS[S.bet];
  if (S.spins < bet) { if (S.spins > 0) { S.bet = 0; updTop(); return startSpin(); } return outOfSpins(); }
  if (S.spins >= SPIN_MAX) S.spinT = Date.now();
  S.spins -= bet; S.spinsDone++; save(); updTop();
  spinning = true; stopReq = false; timingMul = 1; outcome = pickOutcome();
  reels.forEach(e => e.classList.remove('win'));
  sfx('palanca', .8); rodStart();
  R.forEach((r, i) => { r.v = 0; r.stopAt = null; r.brakeAt = null; r.done = false; r.acc = 26 + i * 2; });
  needleT = performance.now();
  autoStopT = setTimeout(() => requestStop(true), 900);
  cancelAnimationFrame(rafId); let last = performance.now();
  const loop = t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    let all = true;
    R.forEach((r, i) => {
      if (r.done) return; all = false;
      if (r.stopAt === null && r.brakeAt !== null && t >= r.brakeAt) { const target = Math.ceil(r.p) + 4; setRing(r, target, outcome.syms[i]); r.from = r.p; r.stopAt = target; r.t0 = t; r.dur = Math.max(350, (target - r.p) * 3 / Math.max(8, r.v) * 1000); }
      if (r.stopAt === null) { r.v = Math.min(22, r.v + r.acc * dt); r.p += r.v * dt; }
      else { const k = Math.min(1, (t - r.t0) / r.dur), e = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * .02; r.p = r.from + (r.stopAt - r.from) * e; if (k >= 1) { r.p = r.stopAt; r.done = true; if (R.every(q => q.done)) sfx('fin', 1); else sfx('freno', .8, 1 + i * .06); vib(15); } }
      const f = Math.floor(r.p); if (f !== r.lastF) { r.lastF = f; if (t - lastClic > 55) { lastClic = t; clic(r.stopAt === null ? .35 : .6, .95 + Math.random() * .1); } }
      placeReel(r);
    });
    if (all) return finishSpin();
    rafId = requestAnimationFrame(loop);
  };
  rafId = requestAnimationFrame(loop);
}
function requestStop(auto) {
  if (!spinning || stopReq) return; stopReq = true; clearTimeout(autoStopT);
  if (!auto) { const n = needleV; if (n >= .46 && n <= .54) { timingMul = 2; floatTiming(T.perfect, '#ffd54a'); sfx('premio', .6, 1.3); } else if (n >= .40 && n <= .60) { timingMul = 1.5; floatTiming(T.good, '#7be36a'); } }
  const now = performance.now();
  R.forEach((r, i) => { r.brakeAt = now + i * 280; });
}
function floatTiming(t, c) { const r = $('#timing').getBoundingClientRect(), app = $('#app').getBoundingClientRect(); floatTxt(`<span style="font-size:26px">${t}</span>`, r.left - app.left + r.width / 2, r.top - app.top - 20, c); }
function finishSpin() {
  rodStop();
  spinning = false; cancelAnimationFrame(rafId);
  if (!autoOn) $('#spinBtn').innerHTML = spinLabel();
  const bet = BETS[S.bet], rb = RB(S.v), k = outcome.k, m = $('#machine');
  const win3 = () => reels.forEach(e => e.classList.add('win'));
  if (k === 'moneda') { win3(); const n = rb * 3 * bet * timingMul; sfx('premio'); goatFor('festeja'); addCoins(n, m); floatMachine('+' + fmt(n)); }
  else if (k === 'monedas') { win3(); const n = rb * 10 * bet * timingMul; sfx('premio_grande'); setTimeout(() => sfx('lluvia_monedas'), 300); goatFor('festeja', 3000); vib([40, 60, 40]); addCoins(n, m); floatMachine('+' + fmt(n)); }
  else if (k === 'par') { const n = rb * bet * timingMul; reels.forEach((e, i) => { if (outcome.syms[i] === 'moneda' || outcome.syms[i] === 'monedas') e.classList.add('win'); }); sfx('moneda'); addCoins(n, m); floatMachine('+' + fmt(n)); }
  else if (k === 'escudo') { win3(); sfx('escudo'); goatFor('escudo'); if (S.shields < 3) { S.shields++; save(); updTop(); floatMachine(T.shieldWon); } else { const n = rb * 2 * bet; addCoins(n, m); floatMachine(T.shieldFull); } }
  else if (k === 'giros') { win3(); const n = 10 * bet; S.spins += n; save(); updTop(); sfx('premio_grande'); goatFor('festeja'); floatMachine(`+${n} <img src="img/ui/giros.webp" style="width:30px;vertical-align:middle">`); }
  else if (k === 'cuernos') { win3(); sfx('premio', .8); goatFor('cabezazo', 1500); setTimeout(() => startAttack(newRival(), bet * timingMul), 1100); }
  else if (k === 'bolsa') { win3(); sfx('premio', .8); goatFor('ladrona', 1500); const r = rich; rich = null; setTimeout(() => { startSteal(r, bet * timingMul); drawSpinBg(); }, 1100); }
  else { sfx('toque', .4, .8); }
  if (S.spins <= 0 && !['cuernos', 'bolsa'].includes(k)) { setAuto(false); setTimeout(outOfSpins, 1400); }
  else if (autoOn) setTimeout(autoNext, ['monedas', 'giros'].includes(k) ? 1500 : 700);
}
function floatMachine(t) { const r = $('#machine').getBoundingClientRect(), app = $('#app').getBoundingClientRect(); floatTxt(t, r.left - app.left + r.width / 2, r.top - app.top + r.height * .25); }
// un toque = una tirada; mantener apretado = tiradas automáticas
let autoOn = false, holdT = 0; const spinLabel = () => `${T.spin}<small>${T.hold}</small>`;
function autoNext() { if (autoOn && !spinning && screen === 'spin' && !$('#modal').classList.contains('on') && S.spins >= BETS[S.bet]) startSpin(); else if (autoOn && S.spins < BETS[S.bet]) setAuto(false); }
function setAuto(on) { autoOn = on; $('#spinBtn').classList.toggle('stop', on); $('#spinBtn').innerHTML = on ? 'AUTO ■' : spinLabel(); }
const sb = $('#spinBtn');
const press = d => sb.classList.toggle('down', d);
sb.addEventListener('pointerdown', () => { press(true); setTimeout(() => press(false), 220); if (autoOn) { setAuto(false); holdT = -1; return; } holdT = setTimeout(() => { holdT = -1; setAuto(true); sfx('boton', .7); if (!spinning) startSpin(); }, 650); });
sb.addEventListener('pointerup', () => { if (holdT === -1) { holdT = 0; return; } clearTimeout(holdT); holdT = 0; if (!spinning) startSpin(); });
sb.addEventListener('pointerleave', () => { if (holdT > 0) { clearTimeout(holdT); holdT = 0; } });
sb.onclick = null;
$('#betBtn').onclick = () => { if (spinning) return; sfx('boton', .6); S.bet = (S.bet + 1) % BETS.length; while (BETS[S.bet] > Math.max(1, S.spins) && S.bet) S.bet = 0; save(); updTop(); if (BETS[S.bet] > 1) toast(T.bets, 1500); };
let rich = null;
function drawSpinBg() { if (!rich) rich = newRival(true); $('#banner').innerHTML = `<div class="ava">${rich.ava}</div><div class="nm">${rich.n} ${rich.f}<b>${fmt(rich.coins)}</b></div>`; }
function layoutSpin() {
  const app = $('#app'), W = app.clientWidth, H = app.clientHeight, nav = $('#nav').offsetHeight || 40, top = $('#top').offsetHeight || 56;
  const btnH = Math.min(300, W * .62) * 320 / 700, bottom = nav + 4;
  const avail = H - top - bottom - btnH * .62 - 10;
  const mw = Math.min(W * .97, avail / 1.5625), mh = mw * 1.5625, m = $('#machine'), mt = top + Math.max(6, (avail - mh) / 2 + 12);
  m.style.width = mw + 'px'; m.style.height = mh + 'px'; m.style.top = mt + 'px';
  const nb = $('#nubes'); nb.style.top = (mt + mh * .8) + 'px'; nb.style.bottom = '0';
  const bi = $('#barIn'), bx = (W - mw) / 2; bi.style.left = (bx + mw * .16) + 'px'; bi.style.width = (mw * .685) + 'px'; bi.style.top = (mt + mh * .918) + 'px'; bi.style.height = (mh * .045) + 'px';
  $('#spinArea').style.bottom = bottom + 'px';
  $('#goat').style.bottom = (bottom + 2) + 'px';
  $('#sideL').style.left = '4px'; $('#sideR').style.right = '4px'; $('#sideL').style.top = $('#sideR').style.top = (mt + mh * .3) + 'px';
  sizeStrips(); R.forEach(placeReel);
}

/* ───── giros: recarga y video ───── */
function regen() {
  const now = Date.now();
  if (S.spins >= SPIN_MAX) { S.spinT = now; if (spinLeftTxt) { spinLeftTxt = ''; updTop(); } return; }
  const n = Math.floor((now - S.spinT) / SPIN_EVERY);
  if (n > 0) { S.spins = Math.min(SPIN_MAX, S.spins + n); S.spinT += n * SPIN_EVERY; save(); updTop(); }
  const left = SPIN_EVERY - (now - S.spinT); spinLeftTxt = S.spins < SPIN_MAX ? tr('spinsIn', { t: Math.floor(left / 60000) + ':' + String(Math.floor(left / 1000) % 60).padStart(2, '0') }) : ''; updTop();
}
setInterval(regen, 1000);
function outOfSpins() {
  modal(`<img class="pic" src="img/cabra/enojada.webp" alt=""><h2 class="txt">${T.outT}</h2><p>${T.outTx}</p><div class="row" id="mrow"></div>`, true);
  $('#mrow').appendChild(btn('blue', `<img src="img/ui/giros.webp">${T.watch} +15`, () => { closeModal(); watchVideo(() => { S.spins += 15; save(); updTop(); sfx('premio_grande'); toast('+15 ' + T.freeSpins); }); }));
  $('#mrow').appendChild(btn('gray', T.later, closeModal));
}
function watchVideo(cb) {
  if (typeof window.rewardVideo === 'function') { window.rewardVideo().then(ok => ok && cb()); return; }
  let n = 3; modal(`<h2 class="txt">${T.ad} (test)</h2><div class="big txt" id="adn">3</div>`);
  const t = setInterval(() => { n--; $('#adn').textContent = n; if (n <= 0) { clearInterval(t); closeModal(); cb(); } }, 1000);
}

/* ───── rivales (simulados por ahora; después vienen del servidor) ───── */
const RIVALS = [['Martín', 'AR', '🇦🇷'], ['Lucía', 'MX', '🇲🇽'], ['João', 'BR', '🇧🇷'], ['Emily', 'US', '🇺🇸'], ['Carlos', 'ES', '🇪🇸'], ['Sofía', 'CO', '🇨🇴'], ['Valentina', 'CL', '🇨🇱'], ['Pedro', 'PT', '🇵🇹'], ['Jake', 'UK', '🇬🇧'], ['Ana', 'PE', '🇵🇪'], ['Diego', 'UY', '🇺🇾'], ['Camila', 'VE', '🇻🇪'], ['Lukas', 'DE', '🇩🇪'], ['Chloé', 'FR', '🇫🇷'], ['Matteo', 'IT', '🇮🇹'], ['Aiko', 'JP', '🇯🇵'], ['Rafael', 'BR', '🇧🇷'], ['Mia', 'CA', '🇨🇦'], ['Omar', 'EG', '🇪🇬'], ['Priya', 'IN', '🇮🇳'], ['Bruno', 'AR', '🇦🇷'], ['Fernanda', 'BR', '🇧🇷'], ['Tom', 'AU', '🇦🇺'], ['Isabella', 'MX', '🇲🇽'], ['Kenji', 'JP', '🇯🇵'], ['Nina', 'PL', '🇵🇱'], ['Mateo', 'PY', '🇵🇾'], ['Ayşe', 'TR', '🇹🇷'], ['Rizky', 'ID', '🇮🇩'], ['Gabriela', 'EC', '🇪🇨']];
const AVA = ['🐐', '🦊', '🐷', '🐻', '🐼', '🐸', '🐵', '🦁', '🐯', '🐰', '🐨', '🐮'];
function newRival(rich) {
  const [n, c, f] = RIVALS[Math.floor(Math.random() * RIVALS.length)];
  const v = Math.max(0, Math.min(NV - 1, S.v + Math.floor(Math.random() * 3) - 1));
  const lv = [0, 1, 2, 3, 4].map(() => 1 + Math.floor(Math.random() * 4));
  return { n, c, f, ava: AVA[Math.floor(Math.random() * AVA.length)], v, lv, dmg: [0, 0, 0, 0, 0], shield: Math.random() < .25, coins: RB(S.v) * (rich ? 18 + Math.random() * 14 : 12 + Math.random() * 10) };
}
function showRival(r, title, msg) {
  go('rival'); $('#rivBg').style.backgroundImage = `url(img/aldeas/${r.v + 1}/fondo.webp)`;
  $('#rivAva').textContent = r.ava; $('#rivName').textContent = r.n + ' ' + r.f; $('#rivFrom').textContent = `${T.lvl} ${r.v + 1} · ${vName(r.v)}`;
  $('#rivalMsg').innerHTML = `<div style="font-size:24px;color:#ffd54a">${title}</div>${msg}`;
  $('#rivBlds').innerHTML = villHTML($('#sRival'), r.v, r.lv, r.dmg); $('#rivalBtn').style.display = 'none'; $('#reticle').style.display = 'none';
}
/* ataque: la mira salta entre los edificios; tocás y la cabra sale a los cabezazos */
let atk = null;
function startAttack(r, mul, revenge) {
  showRival(r, T.attackT, T.attackMsg);
  const els = [...$('#rivBlds').querySelectorAll('.bld')], app = $('#app').getBoundingClientRect();
  let i = 0; const ret = $('#reticle'); ret.style.display = 'block';
  const place = () => { const e = els[i % els.length], b = e.getBoundingClientRect(); ret.style.left = b.left - app.left + b.width / 2 + 'px'; ret.style.top = b.top - app.top + b.height * .55 + 'px'; };
  place();
  atk = { r, mul, els, timer: setInterval(() => { i++; place(); sfx('toque', .25, 1.6); }, 520), pick: () => els[i % els.length] };
  setTimeout(() => { $('#sRival').onclick = () => { if (!atk) return; const el = atk.pick(); clearInterval(atk.timer); $('#sRival').onclick = null; launchGoat(el); }; }, 300);
}
function launchGoat(el) {
  const g = $('#attackGoat'), app = $('#app').getBoundingClientRect(), b = el.getBoundingClientRect(), r = atk.r, bi = +el.dataset.b;
  g.style.display = 'block'; g.style.transition = 'none'; g.style.left = '29%'; g.style.top = '100%'; g.style.transform = 'scale(.8)';
  sfx('girar', .5, 1.5);
  requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = 'left .45s ease-in, top .45s ease-in, transform .45s'; g.style.left = (b.left - app.left + b.width / 2 - g.clientWidth / 2) + 'px'; g.style.top = (b.top - app.top + b.height * .2) + 'px'; g.style.transform = 'scale(1)'; }));
  setTimeout(() => {
    $('#app').classList.add('shake'); setTimeout(() => $('#app').classList.remove('shake'), 450); vib([60, 40, 80]);
    const rb = RB(S.v), base = rb * (2 + r.lv[bi] * .75) * (bi === 4 ? 1.5 : 1) * atk.mul;
    let n, txt;
    if (r.shield) { sfx('escudo'); n = base * .5; txt = T.blocked; floatTxt('<img src="img/ui/escudo.webp" style="width:90px">', b.left - app.left + b.width / 2, b.top - app.top + b.height / 2); }
    else { sfx('golpe1'); setTimeout(() => sfx('rompe1'), 120); n = base; r.dmg[bi] = 1; r.lv[bi] = Math.max(1, r.lv[bi] - 1); el.classList.add('dmg'); txt = tr('destroyed', { b: bName(r.v, bi) }); }
    g.style.transition = 'top .5s, opacity .5s'; g.style.top = '110%'; setTimeout(() => { g.style.display = 'none'; g.style.opacity = 1; }, 520);
    $('#reticle').style.display = 'none';
    setTimeout(() => resultModal(r.shield ? 'escudo' : 'cabezazo', txt, n), 800);
    atk = null;
  }, 470);
}
/* robo: 4 bolsas escondidas, elegís 3 */
function startSteal(r, mul) {
  showRival(r, T.stealT, T.stealMsg);
  const amts = [.35, .2, .1, 0].map(x => Math.round(r.coins * x * mul / 10) * 10).sort(() => Math.random() - .5);
  const L = layout($('#sRival')), spots = [[30, 52], [70, 52], [30, 72], [70, 72]];
  let picks = 0, total = 0;
  $('#rivBlds').innerHTML += spots.map((p, i) => `<div class="hay" data-i="${i}" style="left:${L.x0 + L.w * p[0] / 100}px;top:${L.y0 + L.h * p[1] / 100}px;z-index:90"><img src="img/ui/bolsa.webp" alt=""><div class="amt txt"></div></div>`).join('');
  $('#rivBlds').querySelectorAll('.hay').forEach(h => h.onclick = () => {
    if (h.classList.contains('done') || picks >= 3) return; picks++; h.classList.add('done');
    const a = amts[+h.dataset.i]; total += a;
    h.querySelector('.amt').textContent = a ? '+' + fmt(a) : T.empty; h.querySelector('img').style.opacity = a ? .35 : .15;
    if (a) { sfx('lluvia_monedas', .7); vib(25); } else { sfx('toque', .8, .6); vib(80); }
    if (picks === 3) setTimeout(() => resultModal('come', T.ate, total), 900);
  });
}
function resultModal(pose, txt, n) {
  sfx(n > 0 ? 'premio_grande' : 'toque', .8);
  modal(`<img class="pic" src="img/cabra/${pose}.webp" alt=""><h2 class="txt">${txt}</h2><p>${T.youGot}</p><div class="big txt"><img src="img/ui/moneda.webp">${fmt(n)}</div><div class="row" id="mrow"></div>`);
  $('#mrow').appendChild(btn('', T.collect, () => { closeModal(); go('spin'); setTimeout(() => addCoins(n, $('#machine')), 200); if (S.spins <= 0) { setAuto(false); setTimeout(outOfSpins, 1600); } else if (autoOn) setTimeout(autoNext, 1500); }));
}

/* ───── te atacan (simulado): al volver al juego y de vez en cuando mientras jugás ───── */
function incoming(live) {
  const r = newRival(); r.v = S.v;
  if (S.shields > 0) { S.shields--; save(); updTop(); return { txt: tr('defended', { n: r.n + ' ' + r.f }), r, pose: 'escudo' }; }
  const built = [0, 1, 2, 3, 4].filter(b => S.lv[b] > 0 && !S.dmg[b]);
  if (built.length && Math.random() < .6) { const b = built[Math.floor(Math.random() * built.length)]; S.dmg[b] = 1; save(); return { txt: tr('attacked', { n: r.n + ' ' + r.f, b: bName(S.v, b) }), r, pose: 'enojada' }; }
  const c = Math.round(S.coins * (.06 + Math.random() * .06)); if (c < 50) return null;
  S.coins -= c; shownCoins = S.coins; save(); updTop(); return { txt: tr('robbed', { n: r.n + ' ' + r.f, c: fmt(c) }), r, pose: 'enojada' };
}
function showNews(list) {
  list = list.filter(Boolean); if (!list.length) return;
  const last = list[list.length - 1];
  modal(`<img class="pic" src="img/cabra/${last.pose}.webp" alt=""><h2 class="txt">${T.newsT}</h2>${list.map(x => `<p>${x.txt}</p>`).join('')}<div class="row" id="mrow"></div>`);
  const atkd = list.find(x => x.pose === 'enojada');
  if (atkd) $('#mrow').appendChild(btn('red', `<img src="img/ui/cuernos.webp">${T.revenge}`, () => { closeModal(); startAttack(atkd.r, 1, true); }));
  $('#mrow').appendChild(btn('gray', T.ok, closeModal));
  if (screen === 'village') drawVillage();
}
function checkAway() {
  const mins = (Date.now() - (S.seen || Date.now())) / 60000;
  if (S.first || mins < 8) return;
  const n = Math.min(3, Math.max(1, Math.floor(mins / 25))); const list = [];
  for (let i = 0; i < n; i++) if (Math.random() < .65) list.push(incoming());
  if (list.length) setTimeout(() => showNews(list), 900);
}
setInterval(() => {
  if (spinning || screen !== 'spin' || $('#modal').classList.contains('on') || S.spinsDone < 15) return;
  if (Math.random() < .3) { const e = incoming(true); if (e) { toast(tr('liveAtk', { n: e.r.n + ' ' + e.r.f })); sfx(e.pose === 'escudo' ? 'escudo' : 'golpe2', .7); goatFor(e.pose, 2500); setTimeout(() => showNews([e]), 1600); } }
}, 240e3);

/* ───── botones de los costados ───── */
$('#bShop').onclick = () => { sfx('boton', .6); modal(`<img class="pic" src="img/ui/tienda.webp" alt=""><h2 class="txt">${T.shopT}</h2><p>${T.watchTx}</p><div class="row" id="mrow"></div>`, true);
  $('#mrow').appendChild(btn('blue', `<img src="img/ui/giros.webp">${T.watch} +15`, () => { closeModal(); watchVideo(() => { S.spins += 15; save(); updTop(); sfx('premio_grande'); toast('+15 ' + T.freeSpins); }); })); };
['#bMis', '#bAlb', '#bEgg'].forEach(id => $(id).onclick = () => { sfx('boton', .6); toast(T.soon); });
const today = () => new Date().toISOString().slice(0, 10);
function wheelDot() { $('#bWheel').innerHTML = S.wheelDay !== today() ? '<i></i>' : ''; }
$('#bWheel').onclick = () => {
  sfx('boton', .6);
  if (S.wheelDay === today()) { modal(`<img class="pic" src="img/ui/rueda.webp" alt=""><h2 class="txt">${T.wheelT}</h2><p>${T.wheelDone}</p>`, true); return; }
  modal(`<img class="pic" id="wpic" src="img/ui/rueda.webp" alt="" style="transition:transform 2.6s cubic-bezier(.2,.8,.2,1)"><h2 class="txt">${T.wheelT}</h2><p>${T.wheelTx}</p><div class="row" id="mrow"></div>`, true);
  $('#mrow').appendChild(btn('', T.wheelGo, () => {
    S.wheelDay = today(); save(); wheelDot(); $('#mrow').innerHTML = ''; $('#wpic').style.transform = 'rotate(1440deg)'; sfx('girar', .8);
    const opts = [['coins', RB(S.v) * 5], ['coins', RB(S.v) * 10], ['spins', 10], ['spins', 25], ['coins', RB(S.v) * 20], ['shield', 1]], o = opts[Math.floor(Math.random() * opts.length)];
    setTimeout(() => { closeModal(); if (o[0] === 'coins') { sfx('premio_grande'); addCoins(o[1], $('#machine')); floatMachine('+' + fmt(o[1])); } else if (o[0] === 'spins') { S.spins += o[1]; save(); updTop(); sfx('premio_grande'); floatMachine(`+${o[1]} <img src="img/ui/giros.webp" style="width:30px;vertical-align:middle">`); } else { S.shields = Math.min(3, S.shields + 1); save(); updTop(); sfx('escudo'); floatMachine(T.shieldWon); } goatFor('festeja'); }, 2700);
  }));
};
$('#bMap').onclick = () => {
  sfx('boton', .6);
  modal(`<h2 class="txt">${T.mapT}</h2><div style="max-height:52vh;overflow:auto;display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px">${VILLS.map((x, i) => `<div style="position:relative;border-radius:12px;overflow:hidden;border:3px solid ${i === S.v ? '#ffd54a' : '#0004'};${i > S.v ? 'filter:grayscale(1) brightness(.6)' : ''}"><img src="img/aldeas/${i + 1}/fondo.webp" style="width:100%;height:70px;object-fit:cover;display:block"><div class="txt" style="position:absolute;left:0;right:0;bottom:2px;font-size:13px">${i + 1}. ${vName(i)}${i > S.v ? ' 🔒' : i < S.v ? ' ✓' : ''}</div></div>`).join('')}</div>`, true);
};

/* ───── ajustes ───── */
$('#btnSet').onclick = () => {
  sfx('boton', .6);
  modal(`<h2 class="txt">${T.settings}</h2><div class="row" id="mrow"></div><p style="font-size:12px;opacity:.6;margin-top:14px">Crazy Goat · dmith.builds</p>`, true);
  const b = btn(S.snd ? '' : 'gray', `🔊 ${T.sound}: ${S.snd ? T.on : T.off}`, () => { S.snd = S.snd ? 0 : 1; save(); music(); b.className = 'btn txt ' + (S.snd ? '' : 'gray'); b.innerHTML = `🔊 ${T.sound}: ${S.snd ? T.on : T.off}`; });
  $('#mrow').appendChild(b);
};

/* ───── arranque ───── */
function preload(list, onp) { let n = 0; return Promise.all(list.map(src => new Promise(res => { const i = new Image(); i.onload = i.onerror = () => { n++; onp && onp(n / list.length); res(); }; i.src = src; }))); }
function preloadVillage(v) { return preload([`img/aldeas/${v + 1}/fondo.webp`].concat(vBlds(v).map(b => `img/aldeas/${v + 1}/${b}.webp`))); }
const CORE = ['img/ui/ruleta.webp'].concat(SYM.map(symImg), ['base', 'festeja', 'ladrona', 'cabezazo', 'escudo', 'come', 'enojada'].map(p => `img/cabra/${p}.webp`), [`img/aldeas/${S.v + 1}/fondo.webp`], vBlds(S.v).map(b => `img/aldeas/${S.v + 1}/${b}.webp`));
preload(CORE, p => { $('#loadBar i').style.width = p * 100 + '%'; }).then(() => {
  $('#load').style.display = 'none';
  $('#spinBtn').innerHTML = spinLabel(); layoutSpin(); updTop(); drawSpinBg(); regen();
  checkAway(); wheelDot();
  if (S.first) { S.first = 0; save(); setTimeout(() => { modal(`<img class="pic" src="img/cabra/ladrona.webp" alt=""><h2 class="txt">Crazy Goat</h2><p>${T.tapStop}</p><div class="row" id="mrow"></div>`); $('#mrow').appendChild(btn('', T.spin, () => { closeModal(); startSpin(); })); }, 400); }
  else save();
  preloadVillage(Math.min(NV - 1, S.v + 1));
});
window.addEventListener('resize', () => { layoutSpin(); if (screen === 'village') drawVillage(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { regen(); checkAway(); } save(); });
window.__cg = { S, startSpin, requestStop, go, startAttack, startSteal, newRival, upgrade, drawVillage, villageDone, incoming, showNews, save, updTop };
