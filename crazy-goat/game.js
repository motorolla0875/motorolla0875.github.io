'use strict';
/* ═════════ CRAZY GOAT: Coin Spin & Raid ═════════
   Ruleta con timing, aldeas para construir, ataque a cabezazos, robo comiendo monedas,
   rivales simulados (después: jugadores reales del servidor), escudos, giros que se recargan. */

const $ = s => document.querySelector(s);
const LANG = (() => { try { const o = JSON.parse(localStorage.getItem('crazygoat1')); if (o && o.lang) return o.lang; } catch (e) {} const l = (navigator.language || 'en').slice(0, 2); return ['es', 'pt'].includes(l) ? l : 'en'; })();
const T = {
  es: { spin: 'GIRAR', stop: '¡STOP!', nSpin: 'Ruleta', nVill: 'Aldea', village: 'Aldea', of: 'de', build: 'Construir', repair: 'Reparar', max: 'Máximo', noCoins: 'Te faltan monedas', noSpins: 'Sin giros',
    tapStop: 'Tocá GIRAR para tirar. Mantené apretado para tiradas automáticas', perfect: '¡PERFECTO! x2', good: '¡BIEN! x1.5', attackT: '¡A LOS CABEZAZOS!', attackMsg: 'Tocá para lanzar a tu cabra', stealT: '¡A COMER MONEDAS!', stealMsg: 'Elegí 3 bolsas. ¡Una está vacía!',
    blocked: '¡Bloqueado por un escudo!', destroyed: '¡Destrozaste su {b}!', youGot: 'Ganaste', collect: 'Juntar', shieldWon: '¡Escudo!', shieldFull: 'Escudos llenos: monedas', spinsWon: '¡Giros gratis!',
    empty: '¡Vacía!', ate: 'Tu cabra se comió', newsT: 'Mientras no estabas…', attacked: '{n} te atacó y rompió tu {b}', robbed: '{n} te robó {c} monedas', defended: '{n} te atacó, ¡pero tu escudo lo frenó!',
    revenge: '¡Vengarse!', ok: 'OK', villDone: '¡ALDEA COMPLETA!', villDoneTx: 'Ganaste un cofre con giros y monedas', next: 'Siguiente aldea', watch: 'Mirar video', watchTx: 'Mirá un video corto y ganá 15 giros', freeSpins: 'Giros gratis',
    outT: '¡Te quedaste sin giros!', outTx: 'Se recargan solos (1 cada 10 minutos) o mirá un video para ganar 10 ya.', later: 'Más tarde', liveAtk: '¡{n} te está atacando!', settings: 'Ajustes', sound: 'Sonido', on: 'Sí', off: 'No', ad: 'Anuncio',
    bets: 'Apuesta: más giros por tirada, premios multiplicados', lvl: 'Nivel', from: 'de', hold: 'Mantené para automático', spinsIn: '+1 giro en {t}', soon: '¡Próximamente!', shopT: 'Tienda', wheelT: 'Rueda diaria', wheelTx: 'Una tirada gratis por día', wheelGo: '¡Girar la rueda!', wheelDone: 'Volvé mañana para otra tirada', mapT: 'Mapa de aldeas', rich: 'Rico de turno' },
  en: { spin: 'SPIN', stop: 'STOP!', nSpin: 'Spin', nVill: 'Village', village: 'Village', of: 'of', build: 'Build', repair: 'Repair', max: 'Max', noCoins: 'Not enough coins', noSpins: 'No spins',
    tapStop: 'Tap SPIN to roll. Hold it for auto spins', perfect: 'PERFECT! x2', good: 'GOOD! x1.5', attackT: 'HEADBUTT TIME!', attackMsg: 'Tap to launch your goat', stealT: 'EAT THEIR COINS!', stealMsg: 'Pick 3 bags. One is empty!',
    blocked: 'Blocked by a shield!', destroyed: 'You smashed their {b}!', youGot: 'You got', collect: 'Collect', shieldWon: 'Shield!', shieldFull: 'Shields full: coins', spinsWon: 'Free spins!',
    empty: 'Empty!', ate: 'Your goat ate', newsT: 'While you were away…', attacked: '{n} attacked and broke your {b}', robbed: '{n} stole {c} coins', defended: '{n} attacked you, but your shield stopped it!',
    revenge: 'Revenge!', ok: 'OK', villDone: 'VILLAGE COMPLETE!', villDoneTx: 'You won a chest with spins and coins', next: 'Next village', watch: 'Watch video', watchTx: 'Watch a short video and get 15 spins', freeSpins: 'Free spins',
    outT: 'Out of spins!', outTx: 'They refill by themselves (1 every 10 minutes) or watch a video to get 10 now.', later: 'Later', liveAtk: '{n} is attacking you!', settings: 'Settings', sound: 'Sound', on: 'On', off: 'Off', ad: 'Ad',
    bets: 'Bet: more spins per roll, multiplied prizes', lvl: 'Level', from: 'from', hold: 'Hold for auto spin', spinsIn: '+1 spin in {t}', soon: 'Coming soon!', shopT: 'Shop', wheelT: 'Daily wheel', wheelTx: 'One free spin every day', wheelGo: 'Spin the wheel!', wheelDone: 'Come back tomorrow for another spin', mapT: 'Village map', rich: 'Richest target' },
  pt: { spin: 'GIRAR', stop: 'PARE!', nSpin: 'Roleta', nVill: 'Vila', village: 'Vila', of: 'de', build: 'Construir', repair: 'Consertar', max: 'Máximo', noCoins: 'Faltam moedas', noSpins: 'Sem giros',
    tapStop: 'Toque GIRAR para jogar. Segure para giros automáticos', perfect: 'PERFEITO! x2', good: 'BOM! x1.5', attackT: 'HORA DA CABEÇADA!', attackMsg: 'Toque para lançar sua cabra', stealT: 'COMA AS MOEDAS!', stealMsg: 'Escolha 3 sacos. Um está vazio!',
    blocked: 'Bloqueado por um escudo!', destroyed: 'Você destruiu o {b}!', youGot: 'Você ganhou', collect: 'Pegar', shieldWon: 'Escudo!', shieldFull: 'Escudos cheios: moedas', spinsWon: 'Giros grátis!',
    empty: 'Vazio!', ate: 'Sua cabra comeu', newsT: 'Enquanto você estava fora…', attacked: '{n} atacou e quebrou seu {b}', robbed: '{n} roubou {c} moedas', defended: '{n} te atacou, mas seu escudo parou!',
    revenge: 'Vingança!', ok: 'OK', villDone: 'VILA COMPLETA!', villDoneTx: 'Você ganhou um baú com giros e moedas', next: 'Próxima vila', watch: 'Ver vídeo', watchTx: 'Veja um vídeo curto e ganhe 15 giros', freeSpins: 'Giros grátis',
    outT: 'Acabaram os giros!', outTx: 'Eles recarregam sozinhos (1 a cada 10 minutos) ou veja um vídeo para ganhar 10 agora.', later: 'Depois', liveAtk: '{n} está te atacando!', settings: 'Ajustes', sound: 'Som', on: 'Sim', off: 'Não', ad: 'Anúncio',
    bets: 'Aposta: mais giros por jogada, prêmios multiplicados', lvl: 'Nível', from: 'de', hold: 'Segure para automático', spinsIn: '+1 giro em {t}', soon: 'Em breve!', shopT: 'Loja', wheelT: 'Roda diária', wheelTx: 'Um giro grátis por dia', wheelGo: 'Girar a roda!', wheelDone: 'Volte amanhã para outro giro', mapT: 'Mapa de vilas', rich: 'Alvo mais rico' }
}[LANG];
Object.assign(T, ({
  es: { atkBan: '¡ATACAR!', raidBan: '¡ASALTO!', wonL: 'Has ganado', tapCollect: 'Tocá para recoger', atkDone: 'Atacaste la aldea de {n}', raidDone: 'Asaltaste a {n}', blockDone: '{n} bloqueó tu ataque', tapBld: 'Tocá un edificio para atacar', youWon: 'Ganaste' },
  en: { atkBan: 'ATTACK!', raidBan: 'RAID!', wonL: 'You won', tapCollect: 'Tap to collect', atkDone: 'You attacked {n}\'s village', raidDone: 'You raided {n}', blockDone: '{n} blocked your attack', tapBld: 'Tap a building to attack', youWon: 'You won' },
  pt: { atkBan: 'ATACAR!', raidBan: 'ASSALTO!', wonL: 'Você ganhou', tapCollect: 'Toque para coletar', atkDone: 'Você atacou a vila de {n}', raidDone: 'Você assaltou {n}', blockDone: '{n} bloqueou seu ataque', tapBld: 'Toque um prédio para atacar', youWon: 'Você ganhou' }
})[LANG]);
const full = n => Math.round(n).toLocaleString(LANG === 'en' ? 'en-US' : LANG === 'pt' ? 'pt-BR' : 'es-AR');
const tr = (k, o) => (T[k] || k).replace(/\{(\w+)\}/g, (_, x) => o && o[x] != null ? o[x] : '');

/* ───── aldeas ───── */
const VILLS = [
  ['granja', 'Granja', 'Farm', 'Fazenda', 'granero,casa,molino,corral', [[50,40],[22,49],[78,48],[30,62],[73,62]]],
  ['montana', 'Montaña Nevada', 'Snowy Mountain', 'Montanha Nevada', 'cabana,iglu,telesilla,chocolate', [[52,48],[28,57],[73,57],[31,70],[69,70]]],
  ['mexico', 'Pueblito Mexicano', 'Mexican Town', 'Vila Mexicana', 'casa,tacos,iglesia,fuente', [[51,45],[28,54],[74,54],[28,68],[72,68]]],
  ['playa', 'Playa Tropical', 'Tropical Beach', 'Praia Tropical', 'choza,jugos,faro,surf', [[32,37],[60,38],[22,48],[52,47],[38,58]]],
  ['selva', 'Selva', 'Jungle', 'Selva', 'arbol,carpa,templo,torre', [[57,45],[30,56],[79,56],[56,68],[25,74]]],
  ['egipto', 'Egipto', 'Egypt', 'Egito', 'piramide,mercado,templo,obelisco', [[49,41],[78,64],[55,53],[25,60],[82,43]]],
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
const BES = { piramide: 'pirámide', cabana: 'cabaña', iglu: 'iglú', herreria: 'herrería', canon: 'cañón', vigia: 'vigía', panaderia: 'panadería', salon: 'salón', cafe: 'café', pizzeria: 'pizzería', arbol: 'árbol', te: 'casa de té', jengibre: 'casa de jengibre', casalarga: 'casa larga', obelisco: 'obelisco', telesilla: 'telesilla', sheriff: 'sheriff', rascacielos: 'rascacielos' };
const bName = (v, b) => { const n = vBlds(v)[b]; return (BNAMES[LANG] && BNAMES[LANG][n]) || BES[n] || n; };
const NV = VILLS.length, MAXL = 4;

/* ───── economía ───── */
const RB = v => Math.round(1000 * Math.pow(1.5, v));                 // premio base de la ruleta
// costo total de cada aldea = tiradas que debería llevar (30·(v+1)^1.25) × monedas promedio por tirada (2.73 premios base)
const VC = v => 30 * Math.pow(v + 1, 1.25) * 2.73;
const costOf = (v, b, L) => Math.round(VC(v) * RB(v) * (1 + 0.3 * b) * (0.6 + 0.4 * L) / 51.2 * (typeof evMul === 'function' ? evMul('build') : 1) / 100) * 100;
const SPIN_MAX = 50, SPIN_EVERY = 600e3, BETS = [1, 2, 3, 5];
const fmt = n => { n = Math.round(n); if (n >= 1e9) return (n / 1e9).toFixed(n >= 1e10 ? 0 : 1) + 'B'; if (n >= 1e6) return (n / 1e6).toFixed(n >= 1e7 ? 0 : 1) + 'M'; if (n >= 1e4) return Math.round(n / 1e3) + 'K'; return n.toLocaleString(); };

/* ───── estado guardado ───── */
const KEY = 'crazygoat1';
let S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || null; } catch (e) { return null; } })();
if (!S) S = { v: 0, lv: [0, 0, 0, 0, 0], dmg: [0, 0, 0, 0, 0], coins: 2500, spins: SPIN_MAX, spinT: Date.now(), shields: 0, bet: 0, snd: 1, seen: Date.now(), spinsDone: 0, first: 1 };
const save = () => { S.seen = Date.now(); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ───── sonido ───── */
const SND = {}; ['girar', 'freno', 'fin', 'giros', 'whoosh', 'rayo', 'bloqueo', 'victoria', 'wow', 'pierde', 'flash', 'robo', 'brillo', 'palanca', 'premio', 'premio_grande', 'jackpot', 'moneda', 'lluvia_monedas', 'boton', 'carta', 'tic1', 'tic2', 'tic3', 'tic4', 'tic5', 'tic6', 'golpe1', 'golpe2', 'rompe1', 'rompe2', 'escudo', 'martillo1', 'martillo2', 'cofre', 'toque'].forEach(n => { SND[n] = new Audio('snd/' + n + '.mp3?v=6'); SND[n].preload = 'auto'; });
let AC = null, CLIC = null;
function clic(vol = .5, rate = 1) { if (!S.snd) return; try { if (!AC) { AC = new (window.AudioContext || window.webkitAudioContext)(); fetch('snd/clic.mp3?v=2').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b, d => CLIC = d)); } if (AC.state === 'suspended') AC.resume(); rodLoad(); loadBufs(); if (!CLIC) return; const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = CLIC; s.playbackRate.value = rate; g.gain.value = vol * SFXV; s.connect(g).connect(AC.destination); s.start(); } catch (e) {} }
let lastClic = 0, ROD = null, rodSrc = null, rodGain = null;
function rodLoad() { if (ROD || !AC) return; ROD = 1; fetch('snd/rodillos.mp3?v=1').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b, d => ROD = d)); }
function rodStart() { if (!S.snd) return; clic(0); rodLoad(); if (!ROD || ROD === 1) return; rodStop(0); const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = ROD; s.loop = true; s.loopStart = .03; s.loopEnd = ROD.duration - .03; g.gain.setValueAtTime(0, AC.currentTime); g.gain.linearRampToValueAtTime(.015, AC.currentTime + .15); s.connect(g).connect(AC.destination); s.start(0, .03); rodSrc = s; rodGain = g; }
function rodStop(fade = .25) { if (!rodSrc) return; const s = rodSrc, g = rodGain; rodSrc = null; try { g.gain.cancelScheduledValues(AC.currentTime); g.gain.setValueAtTime(g.gain.value, AC.currentTime); g.gain.linearRampToValueAtTime(0, AC.currentTime + fade); s.stop(AC.currentTime + fade + .02); } catch (e) {} }
/* música: una por pantalla (ruleta, aldea, ataque/robo), pasa de una a otra suave */
const MT = { spin: 'musica_ruleta', vill: 'musica_aldea', raid: 'musica_ataque' }, MA = {}, MG = {}, MVOL = .55; let curM = 'spin';
Object.keys(MT).forEach(k => { const a = new Audio('snd/' + MT[k] + '.mp3?v=3'); a.loop = true; a.preload = k === 'spin' ? 'auto' : 'none'; MA[k] = a; });
function mGain(k) { if (!MG[k] && AC) { try { const g = AC.createGain(); g.gain.value = 0; AC.createMediaElementSource(MA[k]).connect(g).connect(AC.destination); MG[k] = g; } catch (e) { MG[k] = null; } } return MG[k]; }
function music() {
  Object.keys(MA).forEach(k => {
    const a = MA[k], g = mGain(k), on = S.mus && k === curM && !document.hidden;
    if (on) { a.play().catch(() => {}); if (g) { g.gain.cancelScheduledValues(AC.currentTime); g.gain.setValueAtTime(g.gain.value, AC.currentTime); g.gain.linearRampToValueAtTime(MVOL, AC.currentTime + .7); } else a.volume = MVOL; }
    else if (!a.paused) { if (g) { g.gain.cancelScheduledValues(AC.currentTime); g.gain.setValueAtTime(g.gain.value, AC.currentTime); g.gain.linearRampToValueAtTime(0, AC.currentTime + .5); setTimeout(() => { if (k !== curM || !S.mus || document.hidden) a.pause(); }, 560); } else a.pause(); }
  });
}
function setMusic(k) { if (curM === k) return; curM = k; if (k === 'raid') try { MA[k].currentTime = 0; } catch (e) {} music(); }
document.addEventListener('pointerdown', () => { clic(0); if (S.mus && MA[curM].paused) music(); }, { capture: true });
document.addEventListener('visibilitychange', () => music());
const SFXV = .45;
const BUFS = {}; let bufsLoading = false;
function loadBufs() { if (bufsLoading || !AC) return; bufsLoading = true; Object.keys(SND).forEach(n => fetch('snd/' + n + '.mp3?v=6').then(r => r.arrayBuffer()).then(b => AC.decodeAudioData(b, d => BUFS[n] = d)).catch(() => {})); }
function sfx(n, vol = 1, rate = 1) { if (!S.snd) return; if (AC && BUFS[n]) { try { if (AC.state === 'suspended') AC.resume(); const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = BUFS[n]; s.playbackRate.value = rate; g.gain.value = Math.min(1.5, vol) * SFXV; s.connect(g).connect(AC.destination); s.start(); return; } catch (e) {} } const a = SND[n]; if (!a) return; try { const c = a.cloneNode(); c.volume = Math.min(1, vol * SFXV); c.playbackRate = rate; c.play().catch(() => {}); } catch (e) {} }
const vib = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch (e) {} };

/* ───── interfaz común ───── */
const SYM = ['moneda', 'monedas', 'bolsa', 'cuernos', 'escudo', 'giros'];
const symImg = s => `img/ui/${s}.webp`;
let shownCoins = S.coins, spinLeftTxt = '';
function updTop() {
  $('#coins').textContent = shownCoins >= 1e7 ? fmt(shownCoins) : Math.round(shownCoins).toLocaleString('es-AR');
  $('#shieldsP').innerHTML = [0, 1, 2].map(i => `<img src="img/ui/escudo.webp" class="${i < S.shields ? '' : 'off'}" alt="">`).join('');
  $('#starB').textContent = S.v + 1;
  $('#spins').textContent = S.spins + '/' + SPIN_MAX; $('#spinTime').textContent = spinLeftTxt;
  $('#barIn i').style.width = Math.min(100, S.spins / SPIN_MAX * 100) + '%';
  const b = BETS[S.bet]; $('#betBtn').innerHTML = 'x' + b + '<small>BET</small>';
  const pz = $('#prize'); if (pz && !banCall) pz.textContent = full(RB(S.v) * 10 * b);
}
function addCoins(n, fromEl, cnt) {
  S.coins = Math.max(0, S.coins + Math.round(n)); save();
  if (n > 0 && fromEl) coinBurst(fromEl, cnt || 14);
  else animCount();
}
/* explosión de monedas: salen de la máquina hacia la pantalla, giran y vuelan al contador */
function coinBurst(fromEl, n) {
  const fx = $('#fx'), app = $('#app').getBoundingClientRect(), r0 = fromEl.getBoundingClientRect(), r1 = $('#coinsP img').getBoundingClientRect();
  const cx = r0.left - app.left + r0.width / 2, cy = r0.top - app.top + r0.height * .55, tx = r1.left - app.left + r1.width / 2, ty = r1.top - app.top + r1.height / 2;
  const W = app.width, H = app.height; let left = n;
  for (let i = 0; i < n; i++) {
    const c = document.createElement('img'); c.src = 'img/ui/moneda.webp'; c.className = 'bcoin'; fx.appendChild(c);
    const ang = Math.random() * Math.PI * 2, d = (.25 + Math.random() * .5) * Math.min(W, H), px = cx + Math.cos(ang) * d, py = cy + Math.sin(ang) * d * .9 - H * .05;
    const sc = 1.1 + Math.random() * 1.6, rot = (Math.random() - .5) * 720, delay = i * (220 / n);
    const T0 = `translate(${cx - 29}px,${cy - 29}px) scale(.3) rotate(0deg)`, T1 = `translate(${px - 29}px,${py - 29}px) scale(${sc}) rotate(${rot}deg)`, T2 = `translate(${tx - 29}px,${ty - 29}px) scale(.45) rotate(${rot * 1.6}deg)`;
    c.style.transform = T0;
    const a1 = c.animate([{ transform: T0, opacity: 0 }, { transform: T1, opacity: 1, offset: .7 }, { transform: T1, opacity: 1 }], { duration: 520, delay, easing: 'cubic-bezier(.15,.8,.3,1)', fill: 'forwards' });
    a1.onfinish = () => {
      const a2 = c.animate([{ transform: T1 }, { transform: T2, opacity: .9 }], { duration: 430 + Math.random() * 200, easing: 'cubic-bezier(.55,0,.9,.4)', fill: 'forwards' });
      a2.onfinish = () => { c.remove(); if (i % 3 === 0) sfx('moneda', .4, .9 + Math.random() * .4); if (--left === 0) { animCount(); $('#coinsP').classList.add('shake'); setTimeout(() => $('#coinsP').classList.remove('shake'), 450); } };
    };
  }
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
function setGoat(p, bounce) { const g = $('#goat'), u = 'img/cabra/' + p + '.webp' + (p === 'base' ? '?v=3' : ''); if (!g.src.endsWith(u)) g.src = u; if (bounce) { g.classList.remove('bounce'); void g.offsetWidth; g.classList.add('bounce'); } }
let goatT = 0; function goatFor(p, ms = 2200) { setGoat(p, true); clearTimeout(goatT); goatT = setTimeout(() => setGoat('base'), ms); }

/* ───── pantallas ───── */
let screen = 'spin';
function go(s) {
  screen = s; ['spin', 'village', 'rival'].forEach(x => $('#s' + x[0].toUpperCase() + x.slice(1)).classList.toggle('on', x === s));
  $('#nSpin').classList.toggle('on', s === 'spin'); $('#nVill').classList.toggle('on', s === 'village'); $('#nav').style.display = s === 'rival' ? 'none' : 'flex';
  if (s === 'spin') banCall = null;
  setMusic(s === 'village' ? 'vill' : s === 'rival' ? 'raid' : 'spin');
  if (s === 'village') drawVillage(); if (s === 'spin') drawSpinBg();
  if (typeof tutStep === 'function') { if (s === 'village') tutStep('vill'); setTimeout(tutShow, 300); }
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
  const items = order.map((b, i) => ({ b, p: pos[i] })).sort((a, c) => a.p[1] - c.p[1]); let tags = '';
  return items.map(({ b, p }) => {
    const w = L.w * (b === 4 ? .25 : .28) * (lv[b] ? .82 + lv[b] * .045 : .9), x = L.x0 + L.w * p[0] / 100, y = L.y0 + L.h * (p[1] + 4.5) / 100;
    const cls = ['bld', lv[b] ? '' : 'l0', dmg[b] ? 'dmg' : '', lv[b] === MAXL && !dmg[b] ? 'max' : ''].join(' ');
    const stars = `<div class="stars">${[1, 2, 3, 4].map(k => k <= lv[b] ? '<b>★</b>' : '<i>★</i>').join('')}</div>`;
    let tag = '';
    if (opts.tags) {
      const st = `left:${x}px;top:${y + 9}px`;
      if (dmg[b]) { const c = Math.round(costOf(v, b, lv[b]) * .5 / 100) * 100; tag = `<div class="tag tagL rep ${S.coins >= c ? '' : 'no'}" data-b="${b}" style="${st}"><img src="img/ui/moneda.webp">${fmt(c)}</div>`; }
      else if (lv[b] < MAXL) { const c = costOf(v, b, lv[b] + 1); tag = `<div class="tag tagL ${S.coins >= c ? '' : 'no'}" data-b="${b}" style="${st}"><img src="img/ui/moneda.webp">${fmt(c)}</div>`; }
    }
    tags += tag;
    return `<div class="${cls}" data-b="${b}" style="left:${x}px;top:${y}px;width:${w}px;z-index:${Math.round(p[1])}"><img src="img/aldeas/${v + 1}/${names[b]}.webp" alt="">${stars}</div>`;
  }).join('') + tags;
}
function drawVillage() {
  const v = S.v; $('#villBg').style.backgroundImage = `url(img/aldeas/${v + 1}/fondo.webp)`;
  $('#villT').textContent = vName(v); $('#villS').textContent = `${T.village} ${v + 1} ${T.of} ${NV}`;
  const done = S.lv.reduce((a, b) => a + b, 0); $('#villProg i').style.width = done / (5 * MAXL) * 100 + '%';
  const box = $('#sVillage'); $('#blds').innerHTML = villHTML(box, v, S.lv, S.dmg, { tags: true });
  $('#blds').querySelectorAll('.bld').forEach(el => el.onclick = () => upgrade(+el.dataset.b, el));
  $('#blds').querySelectorAll('.tagL').forEach(t => t.onclick = e => { e.stopPropagation(); upgrade(+t.dataset.b, $('#blds').querySelector(`.bld[data-b="${t.dataset.b}"]`)); });
}
function upgrade(b, el) {
  const v = S.v;
  if (S.dmg[b]) { const c = Math.round(costOf(v, b, S.lv[b]) * .5 / 100) * 100; if (S.coins < c) return noMoney(); S.dmg[b] = 0; addCoins(-c); sfx('martillo1'); setTimeout(() => sfx('martillo2'), 180); drawVillage(); return; }
  if (S.lv[b] >= MAXL) { toast(T.max); return; }
  const c = costOf(v, b, S.lv[b] + 1); if (S.coins < c) return noMoney();
  S.lv[b]++; addCoins(-c); save(); misAdd('build'); tutStep('build'); sfx('martillo1'); setTimeout(() => sfx('martillo2'), 160); setTimeout(() => sfx('premio', .7), 380); vib(30);
  const r = el.getBoundingClientRect(), app = $('#app').getBoundingClientRect(); floatTxt('★'.repeat(S.lv[b]), r.left - app.left + r.width / 2, r.top - app.top + r.height * .4);
  drawVillage();
  if (S.lv.every(x => x >= MAXL) && S.dmg.every(x => !x)) setTimeout(villageDone, 700);
}
function noMoney() { sfx('toque', .8, .7); toast(T.noCoins); vib(60); }
function villageDone() {
  const sp = 10 + S.v, co = RB(S.v) * 5;
  sfx('jackpot', .8);
  modal(`<img class="pic" src="img/ui/cofre_oro.webp" alt=""><h2 class="txt">${T.villDone}</h2><p>${T.villDoneTx}</p><div class="big txt"><img src="img/ui/giros.webp">+${sp}</div><div class="big txt"><img src="img/ui/moneda.webp">+${fmt(co)}</div><div class="row" id="mrow"></div>`);
  $('#mrow').appendChild(btn('', T.next, () => { closeModal(); S.spins += sp; S.v = Math.min(NV - 1, S.v + 1); S.lv = [0, 0, 0, 0, 0]; S.dmg = [0, 0, 0, 0, 0]; addCoins(co); S.food[1]++; save(); updTop(); preloadVillage(S.v); drawVillage(); eggDot(); setTimeout(() => openChest(1), 1200); setTimeout(maybeRate, 9000); }));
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
function setBlur(r, on) { if (r.blur === on) return; r.blur = on; [...r.strip.children].forEach((im, j) => { const s = r.ring[((j - 2) % RING + RING) % RING]; im.src = on ? `img/ui/${s}_b.webp` : symImg(s); }); }
function placeReel(r) { const c = cellH(), p = ((r.p % RING) + RING) % RING; r.strip.style.transform = `translateY(${-(p + 2) * c + c}px)`; }
function sizeStrips() { const c = cellH(); R.forEach(r => [...r.strip.children].forEach(im => im.style.height = c + 'px')); }
R.forEach(r => { buildRing(r); });
const symAt = r => r.ring[((Math.round(r.p) % RING) + RING) % RING];

let spinning = false, stopReq = false, outcome = null, needleV = 0, needleT = 0, timingMul = 1, autoStopT = 0, rafId = 0;
function pickOutcome() {
  if (S.tut && TUT_OUT[S.tut] && !window.__force) window.__force = TUT_OUT[S.tut];
  if (window.__force) { const k = window.__force; window.__force = null; return { k, syms: [k, k, k] }; }
  const x = Math.random();
  // probabilidades: 3 monedas .18 | 3 pilas .05 | par de monedas .22 | robo .08 | ataque .10 | escudo .10 | giros .04 | nada .23
  const tbl = [['moneda', .17], ['monedas', .04], ['par', .22], ['bolsa', .07], ['cuernos', .09], ['escudo', .09], ['giros', .025], ['nada', .305]];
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
  S.spins -= bet; S.spinsDone++; save(); updTop(); misAdd('spin'); tutStep('spin');
  if (petOn('ardilla') && Math.random() < .1) { S.spins += bet; save(); setTimeout(() => { updTop(); toast(xr('petBack', { p: X.ardilla })); }, 1200); }
  spinning = true; stopReq = false; timingMul = 1; outcome = pickOutcome();
  reels.forEach(e => e.classList.remove('win'));
  sfx('boton', .9); rodStart();
  R.forEach((r, i) => { r.v = 0; r.stopAt = null; r.brakeAt = null; r.done = false; r.acc = 150 + i * 10; });
  needleT = performance.now();
  autoStopT = setTimeout(() => requestStop(true), 430);
  cancelAnimationFrame(rafId); let last = performance.now();
  const loop = t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    let all = true;
    R.forEach((r, i) => {
      if (r.done) return; all = false;
      if (r.stopAt === null && r.brakeAt !== null && t >= r.brakeAt) { const target = Math.ceil(r.p) + 3; setBlur(r, false); setRing(r, target, outcome.syms[i]); r.from = r.p; r.stopAt = target; r.t0 = t; r.dur = Math.max(230, (target - r.p) * 2.2 / Math.max(8, r.v) * 1000); }
      if (r.stopAt === null) { r.v = Math.min(32, r.v + r.acc * dt); r.p += r.v * dt; if (r.v > 14) setBlur(r, true); }
      else { const k = Math.min(1, (t - r.t0) / r.dur), e = 1 - Math.pow(1 - k, 3) + Math.sin(k * Math.PI) * .02; r.p = r.from + (r.stopAt - r.from) * e; if (k >= 1) { r.p = r.stopAt; r.done = true; sfx('freno', .45, 1 + i * .06); vib(15); } }
      const f = Math.floor(r.p); if (f !== r.lastF) { r.lastF = f; if (r.stopAt === null && t - lastClic > 55) { lastClic = t; clic(r.stopAt === null ? .06 : .12, .95 + Math.random() * .1); } }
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
  R.forEach((r, i) => { r.brakeAt = now + i * 120; });
}
function floatTiming(t, c) { const r = $('#timing').getBoundingClientRect(), app = $('#app').getBoundingClientRect(); floatTxt(`<span style="font-size:26px">${t}</span>`, r.left - app.left + r.width / 2, r.top - app.top - 20, c); }
function finishSpin() {
  rodStop(); setTimeout(() => tutStep('done'), 50);
  spinning = false; cancelAnimationFrame(rafId);
  if (!autoOn) $('#spinBtn').innerHTML = spinLabel();
  const bet = BETS[S.bet], rb = RB(S.v) * evMul('coins'), k = outcome.k, m = $('#machine');
  const win3 = () => reels.forEach(e => e.classList.add('win'));
  if (k === 'moneda') { win3(); const n = rb * 3 * bet * timingMul; sfx('premio'); goatFor('festeja'); addCoins(n, m, 16); misAdd('coins', n); floatMachine('+' + full(n)); }
  else if (k === 'monedas') { win3(); const n = rb * 10 * bet * timingMul; sfx('jackpot', .9); setTimeout(() => sfx('wow', .8), 250); goatFor('festeja', 3000); vib([40, 60, 40]); addCoins(n, m, 34); misAdd('coins', n); if (!autoOn) setTimeout(maybeRate, 2600); floatMachine('+' + full(n)); }
  else if (k === 'par') { const n = rb * bet * timingMul; reels.forEach((e, i) => { if (outcome.syms[i] === 'moneda' || outcome.syms[i] === 'monedas') e.classList.add('win'); }); sfx('moneda'); addCoins(n, m, 8); misAdd('coins', n); floatMachine('+' + full(n)); }
  else if (k === 'escudo') { win3(); sfx('escudo'); goatFor('escudo'); if (S.shields < 3) { S.shields++; save(); updTop(); floatMachine(T.shieldWon); } else { const n = rb * 2 * bet; addCoins(n, m, 8); floatMachine(T.shieldFull); } }
  else if (k === 'giros') { win3(); const n = 6 * bet; S.spins += n; save(); updTop(); sfx('giros'); goatFor('festeja'); floatMachine(`+${n} <img src="img/ui/giros.webp" style="width:30px;vertical-align:middle">`); }
  else if (k === 'cuernos') { win3(); sfx('premio', .8); bannerCall(T.atkBan); goatFor('cabezazo', 1500); const mul = bet * timingMul; setTimeout(() => chooseTarget(mul), 900); }
  else if (k === 'bolsa') { win3(); sfx('premio', .8); bannerCall(T.raidBan); goatFor('ladrona', 1500); const r = rich; setTimeout(() => goatIntro(() => { rich = null; startSteal(r, bet * timingMul); }, 'ladrona'), 900); }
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
let rich = null, banCall = null;
function drawSpinBg() { if (!rich) rich = realRival('raid') || newRival(true); $('#banner').innerHTML = `<div class="rich"><div class="ava">${rich.ava}</div>${rich.n} ${rich.f} <b>${fmt(rich.coins)}</b></div>${S.revT && S.news && S.news.find(e => e.id === S.revT && !e.av) ? `<div class="rich" style="color:#b03000">🎯 ${X.revOn}: ${S.news.find(e => e.id === S.revT).r.n}</div>` : ''}<div class="prize${banCall ? ' call' : ''}" id="prize">${banCall || full(RB(S.v) * 10 * BETS[S.bet])}</div>`; }
function bannerCall(t) { banCall = t; drawSpinBg(); }
function layoutSpin() {
  const app = $('#app'), W = app.clientWidth, H = app.clientHeight, nav = $('#nav').offsetHeight || 40, top = $('#top').offsetHeight || 56;
  const btnH = Math.min(300, W * .62) * 320 / 700, bottom = nav + 4;
  const avail = H - top - bottom - btnH * .9 - 4;
  const mw = Math.min(W * .97, avail / 1.5625), mh = mw * 1.5625, m = $('#machine'), mt = top + Math.max(4, (avail - mh) / 2);
  m.style.width = mw + 'px'; m.style.height = mh + 'px'; m.style.top = mt + 'px';
  const nb = $('#nubes'); nb.style.top = (mt + mh * .99) + 'px'; nb.style.bottom = '0';
  const bi = $('#barIn'), bx = (W - mw) / 2; bi.style.left = (bx + mw * 121 / 768) + 'px'; bi.style.width = (mw * 528 / 768) + 'px'; bi.style.top = (mt + mh * 1104 / 1200) + 'px'; bi.style.height = (mh * 54 / 1200) + 'px';
  const stt = $('#spinTime'); stt.style.left = bi.style.left; stt.style.width = bi.style.width; stt.style.top = (mt + mh * 1160 / 1200) + 'px'; stt.style.height = (mh * 36 / 1200) + 'px';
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
  if (adsLeft() > 0) $('#mrow').appendChild(btn('blue', `<img src="img/ui/giros.webp">${T.watch} +10 (${adsLeft()})`, () => { closeModal(); watchVideo(() => { S.spins += 10; save(); updTop(); sfx('premio_grande'); toast('+10 ' + T.freeSpins); }); }));
  $('#mrow').appendChild(btn('', `<img src="img/tienda/giros1.webp">60 · ${(window.cgPrices && window.cgPrices.spins_60) || DEF_PR.spins_60}`, () => { closeModal(); buyPack('spins_60'); }));
  $('#mrow').appendChild(btn('gray', T.later, closeModal));
}
const AD_MAX = 5;
function adsLeft() { if (S.adDay !== today()) { S.adDay = today(); S.adN = 0; } return AD_MAX - (S.adN || 0); }
function watchVideo(cb) {
  if (adsLeft() <= 0) { toast(X.noAds, 2600); return; }
  const cb0 = cb; cb = () => { S.adN = (S.adN || 0) + 1; save(); cb0(); };
  if (typeof window.rewardVideo === 'function') { window.rewardVideo().then(ok => ok && cb()); return; }
  let n = 3; modal(`<h2 class="txt">${T.ad} (test)</h2><div class="big txt" id="adn">3</div>`);
  const t = setInterval(() => { n--; $('#adn').textContent = n; if (n <= 0) { clearInterval(t); closeModal(); cb(); } }, 1000);
}

/* ───── rivales (simulados por ahora; después vienen del servidor) ───── */
const RIVALS = [['Martín', 'AR', '🇦🇷'], ['Lucía', 'MX', '🇲🇽'], ['João', 'BR', '🇧🇷'], ['Emily', 'US', '🇺🇸'], ['Carlos', 'ES', '🇪🇸'], ['Sofía', 'CO', '🇨🇴'], ['Valentina', 'CL', '🇨🇱'], ['Pedro', 'PT', '🇵🇹'], ['Jake', 'UK', '🇬🇧'], ['Ana', 'PE', '🇵🇪'], ['Diego', 'UY', '🇺🇾'], ['Camila', 'VE', '🇻🇪'], ['Lukas', 'DE', '🇩🇪'], ['Chloé', 'FR', '🇫🇷'], ['Matteo', 'IT', '🇮🇹'], ['Aiko', 'JP', '🇯🇵'], ['Rafael', 'BR', '🇧🇷'], ['Mia', 'CA', '🇨🇦'], ['Omar', 'EG', '🇪🇬'], ['Priya', 'IN', '🇮🇳'], ['Bruno', 'AR', '🇦🇷'], ['Fernanda', 'BR', '🇧🇷'], ['Tom', 'AU', '🇦🇺'], ['Isabella', 'MX', '🇲🇽'], ['Kenji', 'JP', '🇯🇵'], ['Nina', 'PL', '🇵🇱'], ['Mateo', 'PY', '🇵🇾'], ['Ayşe', 'TR', '🇹🇷'], ['Rizky', 'ID', '🇮🇩'], ['Gabriela', 'EC', '🇪🇨']];
const AVA = ['🐐', '🦊', '🐷', '🐻', '🐼', '🐸', '🐵', '🦁', '🐯', '🐰', '🐨', '🐮'];
/* rival real del servidor (net.js) si hay; si no, uno inventado */
function realRival(k) { try { return typeof window.cgTake === 'function' ? window.cgTake(k) : null; } catch (e) { return null; } }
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
  $('#rivWonL').textContent = T.wonL; setWon(0);
}
function flash(ms = 380, peak = 1) { const f = $('#flash'); f.animate([{ opacity: 0 }, { opacity: peak, offset: .25 }, { opacity: 0 }], { duration: ms, easing: 'ease-out' }); }
function goatIntro(cb, pose = 'cabezazo') {
  const fx = $('#fx'), app = $('#app').getBoundingClientRect(), m = $('#machine').getBoundingClientRect();
  const g = document.createElement('img'); g.src = `img/cabra/${pose}.webp`; g.style.cssText = `position:absolute;width:40%;left:30%;top:${m.top - app.top + m.height * .35}px;z-index:61;filter:drop-shadow(0 10px 14px #0007)`; fx.appendChild(g);
  sfx('whoosh', .9);
  g.animate([{ transform: 'scale(.3) rotate(-10deg)', opacity: 0 }, { transform: 'scale(1.1) rotate(4deg)', opacity: 1, offset: .35 }, { transform: 'scale(5) rotate(0deg)', opacity: 1 }], { duration: 620, easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' });
  setTimeout(() => { sfx('flash', .6); const f = $('#flash'); f.style.opacity = 1; g.remove(); cb(); setTimeout(() => { f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' }); f.style.opacity = 0; }, 60); }, 560);
}
let wonN = 0; function setWon(n, anim) { const a = wonN, b = n, t0 = performance.now(); wonN = n; if (!anim) { $('#rivWonN').textContent = full(n); return; } const st = t => { const p = Math.min(1, (t - t0) / 600); $('#rivWonN').textContent = full(a + (b - a) * p); if (p < 1) requestAnimationFrame(st); }; requestAnimationFrame(st); }
/* ataque: la mira salta entre los edificios; tocás y la cabra sale a los cabezazos */
let atk = null;
function startAttack(r, mul, revenge) {
  if (revenge) mul *= 1.5;
  showRival(r, revenge ? T.revenge : T.attackT, T.tapBld);
  const els = [...$('#rivBlds').querySelectorAll('.bld')], app = $('#app').getBoundingClientRect();
  els.forEach(e => { const b = e.getBoundingClientRect(), d = document.createElement('div'); d.className = 'ret'; d.style.left = b.left - app.left + b.width / 2 + 'px'; d.style.top = b.top - app.top + b.height * .55 + 'px'; d.style.animationDelay = (-Math.random()) + 's'; $('#rivBlds').appendChild(d); });
  atk = { r, mul, els, rev: revenge };
  setTimeout(() => els.forEach(e => e.onclick = () => { if (!atk || atk.go) return; atk.go = 1; $('#rivBlds').querySelectorAll('.ret').forEach(x => x.remove()); launchGoat(e); }), 250);
}
function launchGoat(el) {
  const g = $('#attackGoat'), app = $('#app').getBoundingClientRect(), b = el.getBoundingClientRect(), r = atk.r, bi = +el.dataset.b;
  const bx = b.left - app.left + b.width / 2, by = b.top - app.top + b.height * .5;
  g.style.display = 'block'; g.style.transition = 'none'; g.style.left = '29%'; g.style.top = '100%'; g.style.transform = 'scale(.8)';
  sfx('whoosh', .9); setTimeout(() => sfx('rayo', .9), 40);
  requestAnimationFrame(() => requestAnimationFrame(() => { g.style.transition = 'left .5s ease-in, top .5s ease-in, transform .5s'; g.style.left = (bx - g.clientWidth / 2) + 'px'; g.style.top = (b.top - app.top + b.height * .15) + 'px'; g.style.transform = 'scale(1)'; }));
  setTimeout(() => {
    $('#app').classList.add('shake'); setTimeout(() => $('#app').classList.remove('shake'), 450); vib([60, 40, 80]);
    const rb = RB(S.v), base = rb * (2 + r.lv[bi] * .75) * (bi === 4 ? 1.5 : 1) * atk.mul * evMul('atk'), fx = $('#rivBlds');
    let n, pose, l1;
    if (r.shield) {
      sfx('escudo'); setTimeout(() => sfx('bloqueo', .8), 120); n = base * .5; pose = 'escudo'; l1 = tr('blockDone', { n: r.n });
      const sh = document.createElement('img'); sh.src = 'img/ui/escudo.webp'; sh.className = 'shieldBig'; sh.style.left = bx + 'px'; sh.style.top = by + 'px'; fx.appendChild(sh);
      sh.animate([{ transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1.2)', opacity: 1, offset: .35 }, { transform: 'scale(1)', opacity: 1, offset: .7 }, { transform: 'scale(1.05)', opacity: 0 }], { duration: 1300, fill: 'forwards' });
      g.style.transition = 'top .45s ease-out, transform .45s'; g.style.top = '105%'; g.style.transform = 'scale(.7) rotate(-30deg)';
    } else {
      flash(260, .85); sfx('golpe1'); setTimeout(() => sfx('rompe1'), 90);
      n = base; pose = 'cabezazo'; l1 = atk.rev ? xr('youAvenged', { n: r.n }) : tr('atkDone', { n: r.n }); r.dmg[bi] = 1; r.lv[bi] = Math.max(1, r.lv[bi] - 1); el.classList.add('dmg');
      const bm = document.createElement('div'); bm.className = 'boom'; bm.style.left = bx + 'px'; bm.style.top = by + 'px'; fx.appendChild(bm);
      bm.animate([{ transform: 'scale(.2)', opacity: 1 }, { transform: 'scale(1.4)', opacity: 0 }], { duration: 500, fill: 'forwards' });
      for (let i = 0; i < 7; i++) { const p = document.createElement('div'); p.className = 'puff'; p.style.left = bx + (Math.random() - .5) * 60 + 'px'; p.style.top = by + (Math.random() - .5) * 30 + 'px'; fx.appendChild(p); p.animate([{ transform: 'scale(.3)', opacity: .95 }, { transform: `translate(${(Math.random() - .5) * 120}px,${-60 - Math.random() * 80}px) scale(${1.6 + Math.random()})`, opacity: 0 }], { duration: 1100 + Math.random() * 600, delay: i * 40, easing: 'ease-out', fill: 'forwards' }); }
      for (let i = 0; i < 12; i++) { const c = document.createElement('img'); c.src = 'img/ui/moneda.webp'; c.className = 'bcoin'; c.style.width = c.style.height = '40px'; fx.appendChild(c); const dx = (Math.random() - .5) * 220, up = 90 + Math.random() * 120; c.animate([{ transform: `translate(${bx - 20}px,${by - 20}px) scale(.4)` }, { transform: `translate(${bx - 20 + dx * .6}px,${by - 20 - up}px) scale(1) rotate(200deg)`, offset: .45 }, { transform: `translate(${bx - 20 + dx}px,${by + 40}px) scale(.9) rotate(400deg)`, opacity: 0 }], { duration: 900 + Math.random() * 300, easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'forwards' }); }
      setTimeout(() => { sfx('moneda', .6); }, 250);
      g.style.transition = 'top .5s ease-in, opacity .5s'; g.style.top = '110%';
    }
    if (r.pid && typeof window.cgHit === 'function') window.cgHit('atk', r.pid, bi, 0);
    S.atkN = (S.atkN || 0) + 1; if (atk.rev) S.revN = (S.revN || 0) + 1; save();
    if (atk.rev) { atk.rev.av = 1; if (S.revT === atk.rev.id) S.revT = null; save(); newsDot(); }
    misAdd('atk'); if (!r.shield && Math.random() < .35) pendChest = 0;
    setWon(n, true); floatTxt(`<span style="font-size:40px">+${full(n)}</span>`, bx, by - 30);
    setTimeout(() => { g.style.display = 'none'; g.style.opacity = 1; g.style.transform = ''; }, 560);
    setTimeout(() => resultScreen(pose, l1, n, !r.shield), 1500);
    atk = null;
  }, 500);
}
function coinPop(el) { const fx = $('#rivBlds'), app = $('#app').getBoundingClientRect(), b = el.getBoundingClientRect(), bx = b.left - app.left + b.width / 2, by = b.top - app.top + b.height / 2; for (let i = 0; i < 10; i++) { const c = document.createElement('img'); c.src = 'img/ui/moneda.webp'; c.className = 'bcoin'; c.style.width = c.style.height = '38px'; c.style.zIndex = 95; fx.appendChild(c); const dx = (Math.random() - .5) * 180, up = 70 + Math.random() * 110; c.animate([{ transform: `translate(${bx - 19}px,${by - 19}px) scale(.4)` }, { transform: `translate(${bx - 19 + dx * .6}px,${by - 19 - up}px) scale(1.1) rotate(180deg)`, offset: .45 }, { transform: `translate(${bx - 19 + dx}px,${by + 30}px) rotate(360deg)`, opacity: 0 }], { duration: 850 + Math.random() * 300, easing: 'cubic-bezier(.2,.6,.5,1)', fill: 'forwards' }); } }
/* pantalla final oscura con papelitos: "Toca para recoger" */
let pendChest = null;
function resultScreen(pose, l1, n, party) {
  const R = $('#result');
  R.innerHTML = `<img class="pic" src="img/cabra/${pose}.webp" alt=""><div class="l1">${l1}</div><div class="l2">${T.youWon}</div><div class="num"><img src="img/ui/moneda.webp" alt=""><span id="resN">0</span></div><div class="tap">${T.tapCollect}</div>`;
  R.classList.add('on'); sfx(party ? 'victoria' : 'brillo', .9);
  const t0 = performance.now(), st = t => { const p = Math.min(1, (t - t0) / 900); $('#resN').textContent = full(n * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(st); }; requestAnimationFrame(st);
  if (party) { const cols = ['#ffd54a', '#ff4d6d', '#4dd2ff', '#7be36a', '#c77dff', '#ff9f43']; for (let i = 0; i < 70; i++) { const c = document.createElement('div'); c.className = 'conf'; c.style.left = Math.random() * 100 + '%'; c.style.background = cols[i % cols.length]; R.appendChild(c); const H = R.clientHeight; c.animate([{ transform: `translateY(0) rotate(0)` }, { transform: `translate(${(Math.random() - .5) * 120}px,${H + 40}px) rotate(${Math.random() * 900}deg)` }], { duration: 1800 + Math.random() * 1800, delay: Math.random() * 900, easing: 'linear', iterations: 2 }); } }
  let ok = false; setTimeout(() => ok = true, 700);
  R.onclick = () => { if (!ok) return; setTimeout(() => tutStep('collect'), 100); R.onclick = null; R.classList.remove('on'); R.innerHTML = ''; sfx('boton', .6); go('spin'); setTimeout(() => addCoins(n, $('#machine'), 22), 150); if (pendChest != null) { const k = pendChest; pendChest = null; setTimeout(() => openChest(k), 1500); } if (S.spins <= 0) { setAuto(false); setTimeout(outOfSpins, 1700); } else if (autoOn) setTimeout(autoNext, 1700); };
}
/* robo: 4 bolsas escondidas, elegís 3 */
function startSteal(r, mul) {
  if (petOn('perro')) mul *= 1.5; mul *= evMul('raid');
  showRival(r, T.stealT, T.stealMsg);
  let amts = [.35, .2, .1, 0].map(x => Math.round(r.coins * x * mul / 10) * 10).sort(() => Math.random() - .5);
  if (r.pid) { const tot = amts.reduce((a, b) => a + b, 0), cap = r.coins * .4; if (tot > cap) amts = amts.map(a => Math.round(a * cap / tot / 10) * 10); }
  const L = layout($('#sRival')), spots = [[30, 52], [70, 52], [30, 72], [70, 72]];
  let picks = 0, total = 0;
  $('#rivBlds').innerHTML += spots.map((p, i) => `<div class="hay" data-i="${i}" style="left:${L.x0 + L.w * p[0] / 100}px;top:${L.y0 + L.h * p[1] / 100}px;z-index:90"><img src="img/ui/bolsa.webp" alt=""><div class="amt txt"></div></div>`).join('');
  $('#rivBlds').querySelectorAll('.hay').forEach(h => h.onclick = () => {
    if (h.classList.contains('done') || picks >= 3) return; picks++; h.classList.add('done');
    const a = amts[+h.dataset.i]; total += a;
    h.querySelector('.amt').textContent = a ? '+' + fmt(a) : T.empty; h.querySelector('img').style.opacity = a ? .35 : .15;
    if (a) { sfx('moneda', .8); setTimeout(() => sfx('moneda', .6, 1.2), 120); vib(25); coinPop(h); setWon(total, true); } else { sfx('pierde', .7); vib(80); }
    if (picks === 3 && r.pid && typeof window.cgHit === 'function') window.cgHit('raid', r.pid, 0, total);
    if (picks === 3) { S.raidN = (S.raidN || 0) + 1; save(); }
    if (picks === 3) { misAdd('raid'); if (Math.random() < .5) pendChest = 0; } if (picks === 3) setTimeout(() => { sfx('robo', .7); setTimeout(() => resultScreen('come', tr('raidDone', { n: r.n }), total, total > 0), 500); }, 700);
  });
}
function resultModal(pose, txt, n) {
  sfx(n > 0 ? 'premio_grande' : 'toque', .8);
  modal(`<img class="pic" src="img/cabra/${pose}.webp" alt=""><h2 class="txt">${txt}</h2><p>${T.youGot}</p><div class="big txt"><img src="img/ui/moneda.webp">${fmt(n)}</div><div class="row" id="mrow"></div>`);
  $('#mrow').appendChild(btn('', T.collect, () => { closeModal(); go('spin'); setTimeout(() => addCoins(n, $('#machine')), 200); if (S.spins <= 0) { setAuto(false); setTimeout(outOfSpins, 1600); } else if (autoOn) setTimeout(autoNext, 1500); }));
}

/* ───── te atacan (simulado): al volver al juego y de vez en cuando mientras jugás ───── */
function logNews(k, r, extra) {
  S.news = S.news || []; const e = Object.assign({ id: Date.now() + '' + Math.floor(Math.random() * 1e4), t: Date.now(), k, r: { n: r.n, f: r.f, ava: r.ava, v: r.v, lv: r.lv.slice(), coins: r.coins }, av: 0 }, extra || {});
  S.news.unshift(e); S.news = S.news.slice(0, 30); save(); newsDot(); return e;
}
function incoming(live) {
  const r = newRival(); r.v = Math.max(0, S.v + Math.floor(Math.random() * 3) - 1);
  if (petOn('gallo') && Math.random() < .5) { const e = logNews('blk', r); return { txt: xr('petBlock', { p: X.gallo }), r, pose: 'escudo', e }; }
  if (S.shields > 0) { S.shields--; save(); updTop(); const e = logNews('blk', r); return { txt: tr('defended', { n: r.n + ' ' + r.f }), r, pose: 'escudo', e }; }
  const built = [0, 1, 2, 3, 4].filter(b => S.lv[b] > 0 && !S.dmg[b]);
  if (built.length && Math.random() < .6) { const b = built[Math.floor(Math.random() * built.length)]; S.dmg[b] = 1; save(); const e = logNews('atk', r, { b, bv: S.v }); return { txt: tr('attacked', { n: r.n + ' ' + r.f, b: bName(S.v, b) }), r, pose: 'enojada', e }; }
  const c = Math.round(S.coins * (.06 + Math.random() * .06)); if (c < 50) return null;
  S.coins -= c; shownCoins = S.coins; save(); updTop(); const e = logNews('raid', r, { c }); return { txt: tr('robbed', { n: r.n + ' ' + r.f, c: fmt(c) }), r, pose: 'enojada', e };
}
function showNews(list, live) {
  list = list.filter(Boolean); if (!list.length) return;
  const last = list[list.length - 1];
  modal(`<img class="pic" src="img/cabra/${last.pose}.webp" alt=""><h2 class="txt">${live ? X.news + '!' : T.newsT}</h2>${list.map(x => `<p>${x.txt}</p>`).join('')}<div class="row" id="mrow"></div>`);
  const atkd = list.slice().reverse().find(x => x.pose === 'enojada' && x.e);
  if (atkd) $('#mrow').appendChild(btn('red', `<img src="img/ui/cuernos.webp">${T.revenge}`, () => { closeModal(); markRevenge(atkd.e); }));
  $('#mrow').appendChild(btn('gray', T.ok, closeModal));
  if (screen === 'village') drawVillage();
}
function checkAway() {
  const mins = (Date.now() - (S.seen || Date.now())) / 60000;
  if (S.first || mins < 8 || (window.cgReal || 0) >= 30) return;
  const n = Math.min(3, Math.max(1, Math.floor(mins / 25))); const list = [];
  for (let i = 0; i < n; i++) if (Math.random() < .65) list.push(incoming());
  if (list.length) setTimeout(() => showNews(list), 900);
}
setInterval(() => {
  if (spinning || screen !== 'spin' || $('#modal').classList.contains('on') || S.spinsDone < 15 || (window.cgReal || 0) >= 30) return;
  if (Math.random() < .3) { const before = S.coins; const e = incoming(true); if (e) liveHit(e, before); }
}, 240e3);

/* ───── botones de los costados ───── */
$('#bShop').onclick = () => { sfx('boton', .6); modal(`<img class="pic" src="img/ui/tienda.webp" alt=""><h2 class="txt">${T.shopT}</h2><p>${T.watchTx}</p><div class="row" id="mrow"></div>`, true);
  $('#mrow').appendChild(btn('blue', `<img src="img/ui/giros.webp">${T.watch} +10`, () => { closeModal(); watchVideo(() => { S.spins += 10; save(); updTop(); sfx('premio_grande'); toast('+10 ' + T.freeSpins); }); })); };
['#bMis', '#bAlb', '#bEgg'].forEach(id => $(id).onclick = () => { sfx('boton', .6); toast(T.soon); });
const today = () => new Date().toISOString().slice(0, 10);
function wheelDot() { $('#bWheel').innerHTML = S.wheelDay !== today() ? '<i></i>' : ''; }
$('#bWheel').onclick = () => {
  sfx('boton', .6);
  if (S.wheelDay === today()) { modal(`<img class="pic" src="img/ui/rueda.webp" alt=""><h2 class="txt">${T.wheelT}</h2><p>${T.wheelDone}</p>`, true); return; }
  modal(`<img class="pic" id="wpic" src="img/ui/rueda.webp" alt="" style="transition:transform 2.6s cubic-bezier(.2,.8,.2,1)"><h2 class="txt">${T.wheelT}</h2><p>${T.wheelTx}</p><div class="row" id="mrow"></div>`, true);
  $('#mrow').appendChild(btn('', T.wheelGo, () => {
    S.wheelDay = today(); save(); wheelDot(); $('#mrow').innerHTML = ''; $('#wpic').style.transform = 'rotate(1440deg)'; sfx('girar', .8);
    const opts = [['coins', RB(S.v) * 3], ['coins', RB(S.v) * 6], ['spins', 5], ['spins', 10], ['coins', RB(S.v) * 12], ['shield', 1], ['food', 1]], o = opts[Math.floor(Math.random() * opts.length)];
    setTimeout(() => { closeModal(); if (o[0] === 'coins') { sfx('premio_grande'); addCoins(o[1], $('#machine')); floatMachine('+' + fmt(o[1])); } else if (o[0] === 'spins') { S.spins += o[1]; save(); updTop(); sfx('premio_grande'); floatMachine(`+${o[1]} <img src="img/ui/giros.webp" style="width:30px;vertical-align:middle">`); } else if (o[0] === 'food') { S.food[0]++; save(); sfx('premio'); floatMachine(`+1 <img src="img/mascotas/comida1.webp" style="width:34px;vertical-align:middle">`); } else { S.shields = Math.min(3, S.shields + 1); save(); updTop(); sfx('escudo'); floatMachine(T.shieldWon); } goatFor('festeja'); }, 2700);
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

/* ═════════ tienda, mapa, ajustes, mascotas, misiones y álbum ═════════ */
const X = ({
  es: { shop: 'Tienda', free: 'Gratis', video: 'Video', spinsW: 'giros', coinsW: 'monedas', shieldsW: 'escudos', paySoon: 'Los pagos llegan pronto', best: 'Mejor oferta', settings: 'Ajustes', music: 'Música', sound: 'Sonido', lang: 'Idioma', help: 'Ayuda',
    helpTx: 'Tocá GIRAR para tirar. 3 monedas o bolsas = monedas. 3 cuernos = atacás una aldea. 3 bolsas de ladrona = robás al rico de turno. 3 escudos = te protegen. 3 rayos = giros gratis. Con las monedas construís tu aldea y pasás a la siguiente.',
    map: 'Mapa', pets: 'Mascotas', petLock: 'Las mascotas se desbloquean en la aldea 4', open: '¡Abrir!', newPet: '¡Nueva mascota!', feed: 'Alimentar', active: 'Activa', sleeping: 'Durmiendo', left: 'queda {t}',
    perro: 'Salchi', gallo: 'Gallardo', ardilla: 'Bellota', perroTx: 'Robos +50% de monedas', galloTx: 'Bloquea la mitad de los ataques', ardillaTx: 'A veces te devuelve el giro',
    food: ['Galleta', 'Galleta dorada', 'Galleta mágica'], noFood: 'No tenés galletas. Ganalas en misiones, la rueda y al completar aldeas.', petBack: '¡{p} te devolvió el giro!', petBlock: '¡{p} bloqueó un ataque!',
    missions: 'Misiones diarias', mSpin: 'Tirá {n} veces', mAtk: 'Atacá {n} aldeas', mRaid: 'Robá {n} veces', mBuild: 'Construí {n} veces', mCoins: 'Ganá {n} monedas en la ruleta', claim: 'Cobrar', chestAll: 'Completá las 3 y abrí el cofre', newDay: 'Nuevas misiones mañana',
    album: 'Álbum de cartas', setOf: 'Colección {v}', setDone: '¡Colección completa!', reward: 'Premio', chest: ['Cofre de madera', 'Cofre de oro', 'Cofre mágico'], tapOpen: 'Tocá para abrir', tapGo: 'Tocá para seguir', newCard: '¡NUEVA!', cardsLock: 'Las colecciones se abren al llegar a cada aldea', next2: 'Siguiente' },
  en: { shop: 'Shop', free: 'Free', video: 'Video', spinsW: 'spins', coinsW: 'coins', shieldsW: 'shields', paySoon: 'Payments coming soon', best: 'Best deal', settings: 'Settings', music: 'Music', sound: 'Sound', lang: 'Language', help: 'Help',
    helpTx: 'Tap SPIN. 3 coins or coin bags = coins. 3 horns = attack a village. 3 thief bags = raid the richest player. 3 shields = protection. 3 bolts = free spins. Use coins to build your village and move on to the next one.',
    map: 'Map', pets: 'Pets', petLock: 'Pets unlock at village 4', open: 'Open!', newPet: 'New pet!', feed: 'Feed', active: 'Active', sleeping: 'Sleeping', left: '{t} left',
    perro: 'Sausage', gallo: 'Rooster', ardilla: 'Acorn', perroTx: 'Raids +50% coins', galloTx: 'Blocks half of the attacks', ardillaTx: 'Sometimes refunds your spin',
    food: ['Treat', 'Golden treat', 'Magic treat'], noFood: 'No treats. Get them from missions, the wheel and finished villages.', petBack: '{p} gave your spin back!', petBlock: '{p} blocked an attack!',
    missions: 'Daily missions', mSpin: 'Spin {n} times', mAtk: 'Attack {n} villages', mRaid: 'Raid {n} times', mBuild: 'Build {n} times', mCoins: 'Win {n} coins on the slot', claim: 'Claim', chestAll: 'Finish all 3 to open the chest', newDay: 'New missions tomorrow',
    album: 'Card album', setOf: '{v} set', setDone: 'Set complete!', reward: 'Reward', chest: ['Wooden chest', 'Golden chest', 'Magic chest'], tapOpen: 'Tap to open', tapGo: 'Tap to continue', newCard: 'NEW!', cardsLock: 'Sets unlock as you reach each village', next2: 'Next' },
  pt: { shop: 'Loja', free: 'Grátis', video: 'Vídeo', spinsW: 'giros', coinsW: 'moedas', shieldsW: 'escudos', paySoon: 'Pagamentos em breve', best: 'Melhor oferta', settings: 'Ajustes', music: 'Música', sound: 'Som', lang: 'Idioma', help: 'Ajuda',
    helpTx: 'Toque GIRAR. 3 moedas ou sacos = moedas. 3 chifres = ataque uma vila. 3 sacos de ladra = roube o mais rico. 3 escudos = proteção. 3 raios = giros grátis. Com as moedas você constrói sua vila e passa para a próxima.',
    map: 'Mapa', pets: 'Mascotes', petLock: 'Os mascotes desbloqueiam na vila 4', open: 'Abrir!', newPet: 'Novo mascote!', feed: 'Alimentar', active: 'Ativo', sleeping: 'Dormindo', left: 'resta {t}',
    perro: 'Salsicha', gallo: 'Galo', ardilla: 'Bolota', perroTx: 'Roubos +50% de moedas', galloTx: 'Bloqueia metade dos ataques', ardillaTx: 'Às vezes devolve o giro',
    food: ['Biscoito', 'Biscoito dourado', 'Biscoito mágico'], noFood: 'Sem biscoitos. Ganhe nas missões, na roda e ao completar vilas.', petBack: '{p} devolveu seu giro!', petBlock: '{p} bloqueou um ataque!',
    missions: 'Missões diárias', mSpin: 'Gire {n} vezes', mAtk: 'Ataque {n} vilas', mRaid: 'Roube {n} vezes', mBuild: 'Construa {n} vezes', mCoins: 'Ganhe {n} moedas na roleta', claim: 'Pegar', chestAll: 'Complete as 3 e abra o baú', newDay: 'Novas missões amanhã',
    album: 'Álbum de cartas', setOf: 'Coleção {v}', setDone: 'Coleção completa!', reward: 'Prêmio', chest: ['Baú de madeira', 'Baú de ouro', 'Baú mágico'], tapOpen: 'Toque para abrir', tapGo: 'Toque para continuar', newCard: 'NOVA!', cardsLock: 'As coleções abrem ao chegar em cada vila', next2: 'Próximo' }
})[LANG];
Object.assign(X, ({ es: { noAds: 'Ya viste todos los videos de hoy. ¡Volvé mañana!', adsLeftT: 'Videos de hoy: {n} de 5' }, en: { noAds: 'You watched all of today\'s videos. Come back tomorrow!', adsLeftT: 'Today\'s videos: {n} of 5' }, pt: { noAds: 'Você já viu todos os vídeos de hoje. Volte amanhã!', adsLeftT: 'Vídeos de hoje: {n} de 5' } })[LANG]);
const xr = (k, o) => (X[k] || k).replace(/\{(\w+)\}/g, (_, x) => o && o[x] != null ? o[x] : '');
S.food = S.food || [3, 0, 0]; S.pets = S.pets || []; S.cards = S.cards || {}; S.setsDone = S.setsDone || []; if (S.mus == null) S.mus = 1;

/* panel de madera genérico */
function sheet(kind, title, html, onClose) {
  const sh = $('#sheet'); sh.innerHTML = `<div class="sp ${kind}"><div class="sph txt">${title}</div><div class="spx" id="spx"></div><div class="spb" id="spb">${html}</div></div>`;
  sh.classList.add('on'); sfx('carta', .5);
  const close = () => { sh.classList.remove('on'); sh.innerHTML = ''; onClose && onClose(); };
  $('#spx').onclick = () => { sfx('boton', .6); close(); }; sh.onclick = e => { if (e.target === sh) close(); };
  return close;
}
const closeSheet = () => { $('#sheet').classList.remove('on'); $('#sheet').innerHTML = ''; };

/* ───── tienda ───── */
const DEF_PR = { spins_60: 'US$ 0.99', spins_200: 'US$ 2.99', spins_600: 'US$ 7.99', coins_small: 'US$ 0.99', coins_medium: 'US$ 2.99', coins_large: 'US$ 7.99' };
const PACKS = { spins_60: { s: 60 }, spins_200: { s: 200 }, spins_600: { s: 600 }, coins_small: { c: .2 }, coins_medium: { c: .7 }, coins_large: { c: 2.2 } };
let buying = false;
async function buyPack(k) {
  if (typeof window.cgBuy !== 'function') { toast(X.paySoon); return; }
  if (buying) return; buying = true;
  let ok = false; try { ok = await window.cgBuy(k); } catch (e) {} buying = false;
  if (ok) closeSheet();
}
/* entrega del paquete (la llama app.js cuando Google Play y RevenueCat confirman la compra) */
window.cgGrant = k => {
  const p = PACKS[k]; if (!p) return;
  if (p.s) { S.spins += p.s; save(); updTop(); sfx('premio_grande'); toast('+' + p.s + ' ' + X.spinsW); }
  else { const n = Math.round(VC(S.v) * RB(S.v) * p.c); addCoins(n, $('#machine'), 18); sfx('premio_grande'); }
};
function openShop() {
  const rb = RB(S.v), it = (img, label, pr, cls, tag, fn) => ({ img, label, pr, cls, tag, fn });
  const vids = [
    it('tienda/giros1', '+10 ' + X.spinsW, '▶ ' + X.video, 'vid', X.free, () => watchVideo(() => { S.spins += 10; save(); updTop(); sfx('giros'); toast('+10 ' + X.spinsW); })),
    it('tienda/monedas1', '+' + fmt(rb * 3), '▶ ' + X.video, 'vid', X.free, () => watchVideo(() => { closeSheet(); addCoins(rb * 3, $('#machine'), 14); sfx('premio'); })),
    it('tienda/escudos', '+1 ' + X.shieldsW, '▶ ' + X.video, 'vid', X.free, () => watchVideo(() => { S.shields = Math.min(3, S.shields + 1); save(); updTop(); sfx('escudo'); }))];
  const PR = k => (window.cgPrices && window.cgPrices[k]) || DEF_PR[k];
  const paid = [
    it('tienda/giros1', '60 ' + X.spinsW, PR('spins_60'), '', '', () => buyPack('spins_60')), it('tienda/giros2', '200 ' + X.spinsW, PR('spins_200'), '', '+11%', () => buyPack('spins_200')), it('tienda/giros3', '600 ' + X.spinsW, PR('spins_600'), '', X.best, () => buyPack('spins_600')),
    it('tienda/monedas1', fmt(VC(S.v) * rb * .2), PR('coins_small'), '', '', () => buyPack('coins_small')), it('tienda/monedas2', fmt(VC(S.v) * rb * .7), PR('coins_medium'), '', '+17%', () => buyPack('coins_medium')), it('tienda/monedas3', fmt(VC(S.v) * rb * 2.2), PR('coins_large'), '', X.best, () => buyPack('coins_large'))];
  const card = (x, i, g) => `<div class="item" data-g="${g}" data-i="${i}">${x.tag ? `<span class="tagx">${x.tag}</span>` : ''}<img src="img/${x.img}.webp" alt=""><b>${x.label}</b><span class="pr ${x.cls || ''}">${x.pr}</span></div>`;
  sheet('shop', X.shop, `<p style="margin:0 0 6px">${xr('adsLeftT', { n: adsLeft() })}</p><div class="grid3">${vids.map((x, i) => card(x, i, 'v')).join('')}</div><h3>${X.spinsW[0].toUpperCase() + X.spinsW.slice(1)} · ${X.coinsW}</h3><div class="grid3">${paid.map((x, i) => card(x, i, 'p')).join('')}</div>`);
  $('#spb').querySelectorAll('.item').forEach(el => el.onclick = () => { sfx('boton', .6); (el.dataset.g === 'v' ? vids : paid)[+el.dataset.i].fn(); });
}

/* ───── ajustes ───── */
var openSettings = function () {
  const b = (id, img, lbl) => `<div id="${id}"><img src="img/ui/${img}.webp" alt="">${lbl}</div>`;
  const draw = () => {
    $('#spb').innerHTML = `<div class="sbtns">${b('stM', S.mus ? 'musica_on' : 'musica_off', X.music)}${b('stS', S.snd ? 'sonido_on' : 'sonido_off', X.sound)}${b('stL', 'b_idioma', X.lang + ' ' + LANG.toUpperCase())}${b('stH', 'b_ayuda', X.help)}</div><p id="stTx" style="display:none">${X.helpTx}</p><p style="font-size:11px;opacity:.6;margin-top:10px">Crazy Goat · dmith.builds</p>`;
    $('#stM').onclick = () => { S.mus = S.mus ? 0 : 1; save(); music(); sfx('boton', .6); draw(); };
    $('#stS').onclick = () => { S.snd = S.snd ? 0 : 1; save(); sfx('boton', .6); draw(); };
    $('#stL').onclick = () => { const L = ['es', 'en', 'pt'], n = L[(L.indexOf(LANG) + 1) % 3]; S.lang = n; save(); location.reload(); };
    $('#stH').onclick = () => { sfx('boton', .6); const t = $('#stTx'); t.style.display = t.style.display === 'none' ? 'block' : 'none'; };
  };
  sheet('menu', X.settings, ''); draw();
}

/* ───── mapa ───── */
function openMap() {
  const ms = $('#mapScr'), mi = $('#mapIn'), W = $('#app').clientWidth, step = 150, top = 170, Hh = top + NV * step + 60;
  mi.style.height = Hh + 'px';
  const pts = VILLS.map((x, i) => [W / 2 + Math.sin(i * 1.15) * W * .27, Hh - 110 - i * step]);
  let d = `M${pts[0][0]},${pts[0][1] + 46}`; for (let i = 1; i < NV; i++) { const a = pts[i - 1], b = pts[i]; d += ` C${a[0]},${a[1] - 80} ${b[0]},${b[1] + 120} ${b[0]},${b[1] + 46}`; }
  mi.innerHTML = `<svg viewBox="0 0 ${W} ${Hh}"><path d="${d}" fill="none" stroke="#7a4a1a" stroke-width="16" stroke-linecap="round" opacity=".55"/><path d="${d}" fill="none" stroke="#f6d38a" stroke-width="7" stroke-dasharray="2 16" stroke-linecap="round"/></svg>` +
    pts.map((p, i) => `<div class="mnode ${i > S.v ? 'lock' : i < S.v ? 'done' : ''}" style="left:${p[0]}px;top:${p[1]}px"><div class="mc" style="background-image:url(img/aldeas/${i + 1}/fondo.webp)"></div><div class="mn txt">${i + 1}. ${vName(i)}</div>${i === S.v ? '<img class="mpin" src="img/ui/pin.webp" alt="">' : ''}</div>`).join('') +
    `<div id="mapT" class="txt" style="left:${(window.innerWidth - W) / 2 + 16}px">${X.map}</div><div id="mapX" style="left:${(window.innerWidth + W) / 2 - 60}px"></div>`;
  ms.classList.add('on'); sfx('carta', .5);
  requestAnimationFrame(() => { ms.scrollTop = pts[S.v][1] - ms.clientHeight / 2; });
  $('#mapX').onclick = () => { sfx('boton', .6); ms.classList.remove('on'); };
}

/* ───── mascotas ───── */
const PETS = ['perro', 'gallo', 'ardilla'], PET_AT = [3, 6, 9], FOOD_H = [2, 6, 24];
const petOn = p => S.pet === p && (S.petUntil || 0) > Date.now();
function petShow() { const im = $('#petImg'); if (S.pet && petOn(S.pet)) { im.src = `img/mascotas/${S.pet}.webp`; im.style.display = 'block'; im.style.bottom = ($('#goat').style.bottom || '60px'); } else im.style.display = 'none'; }
function eggReady() { const n = PET_AT.filter(v => S.v >= v).length; return n > S.pets.length; }
function eggDot() { $('#bEgg').innerHTML = eggReady() ? '<i></i>' : ''; }
function openPets() {
  if (eggReady()) return hatch();
  if (!S.pets.length) { sheet('menu', X.pets, `<img class="petbig egg-wob" src="img/ui/huevo.webp" alt=""><p>${X.petLock}</p>`); return; }
  const draw = () => {
    const left = Math.max(0, (S.petUntil || 0) - Date.now()), hh = Math.floor(left / 3600e3), mm = Math.floor(left / 60e3) % 60;
    $('#spb').innerHTML = `<div class="pets">${PETS.map((p, i) => `<div data-p="${p}" class="${S.pets.includes(p) ? (S.pet === p ? 'on' : '') : 'lk'}"><img src="img/mascotas/${p}.webp" alt="">${S.pets.includes(p) ? X[p] : '🔒 ' + (PET_AT[i] + 1)}</div>`).join('')}</div>` +
      (S.pet ? `<p>${X[S.pet + 'Tx']}</p><h3>${petOn(S.pet) ? '✅ ' + X.active + ' · ' + xr('left', { t: hh + 'h ' + mm + 'm' }) : '💤 ' + X.sleeping}</h3>` : '') +
      `<div class="foods">${[0, 1, 2].map(k => `<div data-f="${k}"><img src="img/mascotas/comida${k + 1}.webp" alt="">${X.food[k]}<br>x${S.food[k]} · ${FOOD_H[k]}h</div>`).join('')}</div>`;
    $('#spb').querySelectorAll('.pets div').forEach(el => el.onclick = () => { const p = el.dataset.p; if (!S.pets.includes(p)) return; if (S.pet !== p) { const rem = Math.max(0, (S.petUntil || 0) - Date.now()); S.pet = p; S.petUntil = Date.now() + rem; } save(); sfx('boton', .6); draw(); petShow(); });
    $('#spb').querySelectorAll('.foods div').forEach(el => el.onclick = () => { const k = +el.dataset.f; if (!S.pet) return; if (!S.food[k]) { toast(X.noFood, 2600); return; } S.food[k]--; S.petUntil = Math.max(Date.now(), S.petUntil || 0) + FOOD_H[k] * 3600e3; save(); sfx('premio'); vib(20); draw(); petShow(); });
  };
  sheet('menu', X.pets, ''); draw();
}
function hatch() {
  const p = PETS[S.pets.length], cs = $('#cardShow');
  cs.innerHTML = `<img class="chest" id="eggI" src="img/mascotas/huevo_raja.webp" alt=""><div style="font-size:22px;margin-top:10px">${X.tapOpen}</div>`; cs.classList.add('on'); sfx('carta', .6);
  $('#eggI').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-8deg)' }, { transform: 'rotate(8deg)' }, { transform: 'rotate(0)' }], { duration: 500, iterations: Infinity });
  cs.onclick = () => {
    cs.onclick = null; sfx('rayo', .8); flash(500); setTimeout(() => {
      S.pets.push(p); S.pet = S.pet || p; S.petUntil = Math.max(S.petUntil || 0, Date.now() + 2 * 3600e3); save(); eggDot(); petShow(); sfx('victoria', .9); sfx('wow', .7);
      cs.innerHTML = `<img src="img/mascotas/huevo_abre.webp" style="position:absolute;width:70%;max-width:300px;opacity:.5" alt=""><img class="chest" src="img/mascotas/${p}.webp" style="animation:pop .5s cubic-bezier(.3,1.6,.5,1);position:relative" alt=""><div style="font-size:30px;color:#ffd54a;position:relative">${X.newPet}</div><div style="font-size:22px;position:relative">${X[p]}</div><p style="font-family:system-ui;font-weight:700;position:relative">${X[p + 'Tx']}</p><div style="position:absolute;bottom:50px;font-size:18px">${X.tapGo}</div>`;
      setTimeout(() => cs.onclick = () => { cs.classList.remove('on'); cs.innerHTML = ''; openPets(); }, 600);
    }, 250);
  };
}

/* ───── misiones diarias ───── */
const MPOOL = [['spin', 30, 'mSpin'], ['spin', 50, 'mSpin'], ['atk', 2, 'mAtk'], ['atk', 3, 'mAtk'], ['raid', 1, 'mRaid'], ['raid', 2, 'mRaid'], ['build', 3, 'mBuild'], ['build', 5, 'mBuild'], ['coins', 0, 'mCoins']];
function misDay() {
  if (S.mis && S.mis.day === today()) return S.mis;
  const kinds = {}, list = []; const pool = MPOOL.slice().sort(() => Math.random() - .5);
  for (const m of pool) { if (kinds[m[0]] || list.length >= 3) continue; kinds[m[0]] = 1; list.push({ k: m[0], g: m[0] === 'coins' ? RB(S.v) * 30 : m[1], t: m[2], p: 0, c: 0 }); }
  S.mis = { day: today(), list, chest: 0 }; save(); return S.mis;
}
function misAdd(k, n = 1) { const M = misDay(); let ch = false; M.list.forEach(m => { if (m.k === k && m.p < m.g) { m.p = Math.min(m.g, m.p + n); ch = true; if (m.p >= m.g) toast('✅ ' + xr(m.t, { n: m.k === 'coins' ? fmt(m.g) : m.g })); } }); if (ch) { save(); misDot(); } }
function misDot() { const M = misDay(); $('#bMis').innerHTML = M.list.some(m => m.p >= m.g && !m.c) || (M.list.every(m => m.c) && !M.chest) ? '<i></i>' : ''; }
function openMissions() {
  const draw = () => {
    const M = misDay(), all = M.list.every(m => m.c);
    $('#spb').innerHTML = M.list.map((m, i) => `<div class="mis"><img src="img/ui/${m.k === 'spin' ? 'giros' : m.k === 'atk' ? 'cuernos' : m.k === 'raid' ? 'bolsa' : m.k === 'build' ? 'estrella' : 'moneda'}.webp" style="width:40px" alt=""><div class="mt">${xr(m.t, { n: m.k === 'coins' ? fmt(m.g) : m.g })}<small>${m.k === 'coins' ? fmt(m.p) + ' / ' + fmt(m.g) : m.p + ' / ' + m.g} · 🪙 ${fmt(RB(S.v) * 2)}</small><div class="mb"><i style="width:${m.p / m.g * 100}%"></i></div></div>${m.c ? '<span class="ok">✔</span>' : m.p >= m.g ? `<button class="btn" data-i="${i}" style="padding:6px 12px;font-size:16px">${X.claim}</button>` : ''}</div>`).join('') +
      `<img src="img/ui/cofre_mision.webp" id="misChest" style="display:block;width:130px;margin:8px auto 0;${all && !M.chest ? 'animation:wob 1.4s infinite;cursor:pointer' : M.chest ? 'opacity:.4' : 'filter:grayscale(.7)'}" alt=""><p>${M.chest ? X.newDay : X.chestAll}</p>`;
    $('#spb').querySelectorAll('button').forEach(b => b.onclick = () => { const m = M.list[+b.dataset.i]; m.c = 1; save(); sfx('premio'); const n = RB(S.v) * 2; S.coins += n; shownCoins = S.coins; save(); updTop(); floatTxt('+' + full(n), 200, 300); misDot(); draw(); });
    if (all && !M.chest) $('#misChest').onclick = () => { M.chest = 1; S.spins += 8; S.food[0]++; save(); updTop(); misDot(); closeSheet(); toast(`+8 ${X.spinsW} · +1 ${X.food[0]}`, 2200); openChest(0); };
  };
  sheet('menu', X.missions, ''); draw();
}

/* ───── álbum de cartas: las cartas son los edificios de cada aldea ───── */
const CSTARS = [1, 2, 3, 4, 5];
const cardKey = (v, b) => v + '-' + b;
function setCount(v) { return [0, 1, 2, 3, 4].filter(b => S.cards[cardKey(v, b)]).length; }
function cardHTML(v, b, n) { return `<div class="card ${n ? '' : 'no'}"><img src="img/aldeas/${v + 1}/${vBlds(v)[b]}.webp" alt="">${n > 1 ? `<span class="n">x${n}</span>` : ''}</div>`; }
function openAlbum() {
  const sets = []; for (let v = 0; v <= Math.min(NV - 1, S.v); v++) sets.push(v);
  sheet('menu', X.album, `<p style="font-size:13px">${X.cardsLock}</p>` + sets.map(v => { const c = setCount(v); return `<div class="set"><div class="st"><span>${vName(v)}</span><span>${S.setsDone.includes(v) ? '✅' : c + '/5 · ' + X.reward + ' +' + (15 + v) + ' ' + X.spinsW}</span></div><div class="cards">${[0, 1, 2, 3, 4].map(b => cardHTML(v, b, S.cards[cardKey(v, b)] || 0)).join('')}</div></div>`; }).join(''));
}
function rollCards(n, rare) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const v = Math.random() < .6 ? S.v : Math.floor(Math.random() * (S.v + 1));
    let b = Math.random() < .45 ? 0 : Math.random() < .5 ? 1 : Math.random() < .5 ? 2 : Math.random() < .6 ? 3 : 4;
    if (rare && i === 0) b = Math.max(b, 3);
    out.push([v, b]);
  }
  return out;
}
function openChest(kind) {
  const n = [2, 4, 6][kind] + (evOn('cards') ? 2 : 0), cs = $('#cardShow'), got = rollCards(n, kind > 0);
  cs.innerHTML = `<img class="chest" id="chI" src="img/album/cofre${kind + 1}.webp" alt=""><div style="font-size:24px;margin-top:6px">${X.chest[kind]}</div><div style="font-size:18px;margin-top:4px;animation:pulse .55s infinite alternate">${X.tapOpen}</div>`;
  cs.classList.add('on'); sfx('cofre', .8);
  $('#chI').animate([{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.05) rotate(-5deg)' }, { transform: 'scale(1.05) rotate(5deg)' }, { transform: 'scale(1) rotate(0)' }], { duration: 600, iterations: Infinity });
  cs.onclick = () => {
    cs.onclick = null; flash(350, .9); sfx('brillo', .8);
    const done = [];
    got.forEach(([v, b]) => { const k = cardKey(v, b), isNew = !S.cards[k]; S.cards[k] = (S.cards[k] || 0) + 1; done.push([v, b, isNew]); });
    save();
    cs.innerHTML = `<div class="cs">${done.map(([v, b, nw], i) => `<div style="opacity:0" class="cw" data-i="${i}">${cardHTML(v, b, 1)}<div class="nm">${nw ? `<span style="color:#7be36a">${X.newCard}</span>` : bName(v, b)}</div></div>`).join('')}</div><div style="position:absolute;bottom:50px;font-size:18px">${X.tapGo}</div>`;
    cs.querySelectorAll('.cw').forEach((el, i) => setTimeout(() => { el.style.opacity = 1; el.animate([{ transform: 'rotateY(90deg) scale(.6)' }, { transform: 'rotateY(0) scale(1.08)' }, { transform: 'scale(1)' }], { duration: 380, easing: 'ease-out' }); sfx('carta', .7, 1 + i * .05); if (done[i][2]) sfx('premio', .5); }, 200 + i * 260));
    setTimeout(() => cs.onclick = () => { cs.classList.remove('on'); cs.innerHTML = ''; checkSets(); }, 300 + n * 260);
  };
}
function checkSets() {
  for (let v = 0; v <= S.v; v++) if (!S.setsDone.includes(v) && setCount(v) === 5) {
    S.setsDone.push(v); const sp = 15 + v; S.spins += sp; save(); updTop(); sfx('jackpot', .8);
    modal(`<img class="pic" src="img/album/cofre2.webp" alt=""><h2 class="txt">${X.setDone}</h2><p>${vName(v)}</p><div class="big txt"><img src="img/ui/giros.webp">+${sp}</div><div class="row" id="mrow"></div>`);
    $('#mrow').appendChild(btn('', T.ok, () => { closeModal(); setTimeout(maybeRate, 800); })); return;
  }
}

/* botones */
$('#bShop').onclick = () => { sfx('boton', .6); openShop(); };
$('#bMap').onclick = () => { sfx('boton', .6); openMap(); };
$('#bMis').onclick = () => { sfx('boton', .6); openMissions(); };
$('#bAlb').onclick = () => { sfx('boton', .6); openAlbum(); };
$('#bEgg').onclick = () => { sfx('boton', .6); openPets(); };
$('#btnSet').onclick = () => { sfx('boton', .6); openSettings(); };
setInterval(() => { petShow(); }, 30000);


/* ───── ataques recibidos y venganza ───── */
Object.assign(X, ({
  es: { news: 'Te atacaron', who: '¿A quién atacás?', random: 'Al azar', revengeOn: 'Sacá 3 cuernos para vengarte de {n}', avenged: 'Vengado', youAvenged: '¡Te vengaste de {n}!', didAtk: 'Te rompió: {b}', didRaid: 'Te robó {c}', didBlk: 'Tu defensa lo frenó', noNews: 'Nadie te atacó todavía', revBonus: 'Venganza: premio x1.5', now: 'recién', agoM: 'hace {n} min', agoH: 'hace {n} h', agoD: 'hace {n} d', revOn: 'Venganza' },
  en: { news: 'Attacks', who: 'Who do you attack?', random: 'Random', revengeOn: 'Get 3 horns to take revenge on {n}', avenged: 'Avenged', youAvenged: 'You got revenge on {n}!', didAtk: 'Broke your {b}', didRaid: 'Stole {c}', didBlk: 'Your defense stopped it', noNews: 'Nobody has attacked you yet', revBonus: 'Revenge: x1.5 reward', now: 'just now', agoM: '{n} min ago', agoH: '{n} h ago', agoD: '{n} d ago', revOn: 'Revenge' },
  pt: { news: 'Te atacaram', who: 'Quem você ataca?', random: 'Aleatório', revengeOn: 'Tire 3 chifres para se vingar de {n}', avenged: 'Vingado', youAvenged: 'Você se vingou de {n}!', didAtk: 'Quebrou: {b}', didRaid: 'Roubou {c}', didBlk: 'Sua defesa parou', noNews: 'Ninguém te atacou ainda', revBonus: 'Vingança: prêmio x1.5', now: 'agora', agoM: 'há {n} min', agoH: 'há {n} h', agoD: 'há {n} d', revOn: 'Vingança' }
})[LANG]);
S.news = S.news || [];
const ago = t => { const m = Math.floor((Date.now() - t) / 60000); return m < 1 ? X.now : m < 60 ? xr('agoM', { n: m }) : m < 1440 ? xr('agoH', { n: Math.floor(m / 60) }) : xr('agoD', { n: Math.floor(m / 1440) }); };
const revList = () => S.news.filter(e => e.k !== 'blk' && !e.av && Date.now() - e.t < 72 * 3600e3);
function newsDot() { const n = revList().length; const b = $('#bNews'); if (b) b.innerHTML = n ? `<i style="width:20px;height:20px;font-size:12px;font-style:normal;display:flex;align-items:center;justify-content:center">${n}</i>` : ''; }
function rivalOf(e) { return { n: e.r.n, f: e.r.f, ava: e.r.ava, v: Math.min(NV - 1, e.r.v), lv: e.r.lv.slice(), dmg: [0, 0, 0, 0, 0], shield: e.pid ? false : Math.random() < .2, coins: e.r.coins, pid: e.pid }; }
function didTxt(e) { return e.k === 'atk' ? xr('didAtk', { b: bName(e.bv != null ? e.bv : S.v, e.b) }) : e.k === 'raid' ? xr('didRaid', { c: fmt(e.c) }) : X.didBlk; }
function markRevenge(e) { S.revT = e.id; save(); toast(xr('revengeOn', { n: e.r.n }), 2600); drawSpinBg(); }
function chooseTarget(mul) {
  const go2 = (r, e) => goatIntro(() => startAttack(r, mul, e));
  const marked = S.revT && S.news.find(e => e.id === S.revT && !e.av);
  if (marked) return go2(rivalOf(marked), marked);
  const list = revList().slice(0, 4);
  if (!list.length) return go2(realRival('atk') || newRival());
  const close = sheet('menu', X.who, `<p style="color:#b03000">${X.revBonus}</p>` + list.map((e, i) => `<div class="mis"><div style="font-size:30px">${e.r.ava}</div><div class="mt">${e.r.n} ${e.r.f}<small>${didTxt(e)} · ${ago(e.t)}</small></div><button class="btn red" data-i="${i}" style="padding:6px 10px;font-size:15px">${T.revenge}</button></div>`).join('') + `<div style="text-align:center;margin-top:8px"><button class="btn" id="tgR">🎲 ${X.random}</button></div>`, () => {});
  let done = false; const pick = (r, e) => { if (done) return; done = true; closeSheet(); go2(r, e); };
  $('#spb').querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { sfx('boton', .6); const e = list[+b.dataset.i]; pick(rivalOf(e), e); });
  $('#tgR').onclick = () => { sfx('boton', .6); pick(realRival('atk') || newRival()); };
  $('#spx').onclick = () => { sfx('boton', .6); pick(realRival('atk') || newRival()); };
  $('#sheet').onclick = null;
}
function openNews() {
  const draw = () => {
    $('#spb').innerHTML = S.news.length ? S.news.map((e, i) => `<div class="mis" style="${e.av ? 'opacity:.6' : ''}"><div style="font-size:30px">${e.r.ava}</div><div class="mt">${e.r.n} ${e.r.f}<small>${didTxt(e)} · ${ago(e.t)}</small></div>${e.k === 'blk' ? '<span class="ok">🛡️</span>' : e.av ? `<span style="font-size:13px;color:#2f9b2f">✔ ${X.avenged}</span>` : S.revT === e.id ? `<span style="font-size:13px;color:#b03000">🎯 ${X.revOn}</span>` : `<button class="btn red" data-i="${i}" style="padding:6px 10px;font-size:15px">${T.revenge}</button>`}</div>`).join('') : `<img class="petbig" src="img/cabra/escudo.webp" alt=""><p>${X.noNews}</p>`;
    $('#spb').querySelectorAll('button[data-i]').forEach(b => b.onclick = () => { sfx('boton', .6); markRevenge(S.news[+b.dataset.i]); draw(); });
  };
  sheet('menu', X.news, ''); draw();
}
$('#bNews').onclick = () => { sfx('boton', .6); openNews(); };


/* ───── te atacan en vivo: la foto del atacante, temblor y monedas que se van ───── */
Object.assign(X, ({
  es: { attackingYou: '¡te está atacando!', robbingYou: '¡te está robando!', blockedYou: 'quiso atacarte', yourName: 'Tu nombre', guest: 'Jugador', profile: 'Tu perfil', tapAva: 'Tocá la cara para cambiarla' },
  en: { attackingYou: 'is attacking you!', robbingYou: 'is robbing you!', blockedYou: 'tried to attack you', yourName: 'Your name', guest: 'Player', profile: 'Your profile', tapAva: 'Tap the face to change it' },
  pt: { attackingYou: 'está te atacando!', robbingYou: 'está te roubando!', blockedYou: 'tentou te atacar', yourName: 'Seu nome', guest: 'Jogador', profile: 'Seu perfil', tapAva: 'Toque no rosto para trocar' }
})[LANG]);
function liveHit(e, before) {
  const app = $('#app'), k = e.e ? e.e.k : 'blk';
  if (k === 'raid') { shownCoins = before; updTop(); }
  const c = document.createElement('div'); c.className = 'atkCard txt';
  c.innerHTML = `<div class="aa">${e.r.ava}</div><div class="an">${e.r.n} ${e.r.f}</div><div class="as">${k === 'raid' ? X.robbingYou : k === 'atk' ? X.attackingYou : X.blockedYou}</div>`;
  app.appendChild(c); sfx('whoosh', .8); vib([80, 40, 120]);
  c.animate([{ transform: 'translate(-50%,-160%) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,0) scale(1.1)', opacity: 1, offset: .6 }, { transform: 'translate(-50%,0) scale(1)', opacity: 1 }], { duration: 450, easing: 'ease-out', fill: 'forwards' });
  setTimeout(() => {
    const red = $('#flash'); red.style.background = k === 'blk' ? '#7fd3ff' : '#ff2a2a'; flash(500, .45); setTimeout(() => red.style.background = '#fff', 520);
    app.classList.add('shake'); setTimeout(() => app.classList.remove('shake'), 450);
    if (k === 'blk') { sfx('escudo'); sfx('bloqueo', .7); goatFor('escudo', 2500); }
    else { sfx('golpe1', .9); setTimeout(() => sfx(k === 'raid' ? 'pierde' : 'rompe1', .8), 150); goatFor('enojada', 2500); }
    if (k === 'raid') coinDrain(e.e.c);
  }, 500);
  setTimeout(() => { c.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-40%) scale(.9)' }], { duration: 300, fill: 'forwards' }); setTimeout(() => c.remove(), 320); showNews([e], true); }, 2300);
}
function coinDrain(c) {
  const fx = $('#fx'), app = $('#app').getBoundingClientRect(), r1 = $('#coinsP img').getBoundingClientRect(), x0 = r1.left - app.left + r1.width / 2 - 20, y0 = r1.top - app.top + r1.height / 2 - 20;
  for (let i = 0; i < 16; i++) {
    const m = document.createElement('img'); m.src = 'img/ui/moneda.webp'; m.className = 'bcoin'; m.style.width = m.style.height = '40px'; fx.appendChild(m);
    const dx = (Math.random() - .3) * app.width * .9, peak = 40 + Math.random() * 80;
    m.animate([{ transform: `translate(${x0}px,${y0}px) scale(.5)` }, { transform: `translate(${x0 + dx * .4}px,${y0 + peak}px) scale(1.1) rotate(160deg)`, offset: .3 }, { transform: `translate(${x0 + dx}px,${app.height + 60}px) scale(1) rotate(520deg)`, opacity: .9 }], { duration: 1100 + Math.random() * 400, delay: i * 45, easing: 'cubic-bezier(.3,0,.8,.6)', fill: 'forwards' }).onfinish = () => m.remove();
  }
  $('#coinsP').classList.add('shake'); setTimeout(() => $('#coinsP').classList.remove('shake'), 450);
  setTimeout(animCount, 300);
}
/* perfil en ajustes: nombre y cara */
const _openSettings = openSettings;
openSettings = function () {
  _openSettings();
  const avas = ['🐐'].concat(AVA.filter(a => a !== '🐐')); if (!S.ava) S.ava = '🐐';
  const box = document.createElement('div'); box.style.cssText = 'text-align:center;margin-bottom:6px';
  box.innerHTML = `<div id="pfA" style="font-size:46px;width:70px;height:70px;margin:0 auto;border-radius:50%;background:#fff;border:4px solid #c98a2e;display:flex;align-items:center;justify-content:center;cursor:pointer">${S.ava}</div><p style="font-size:11px;margin:2px 0 6px">${X.tapAva}</p><input id="pfN" class="nmIn" maxlength="14" placeholder="${X.guest}" value="${(S.name || '').replace(/"/g, '')}">`;
  const sb = $('#spb'); sb.parentNode.insertBefore(box, sb);
  $('#pfA').onclick = () => { S.ava = avas[(avas.indexOf(S.ava) + 1) % avas.length]; $('#pfA').textContent = S.ava; save(); sfx('boton', .6); };
  $('#pfN').onchange = $('#pfN').oninput = () => { S.name = $('#pfN').value.trim(); save(); };
};

/* ═════════ eventos con reloj, premio diario y tutorial ═════════ */
Object.assign(X, ({
  es: { evNow: 'Evento', evEnds: 'Termina en {t}', ev_atk: 'Locura de ataques', ev_atkTx: 'Todos los ataques pagan el doble', ev_raid: 'Fiebre de robos', ev_raidTx: 'Los robos pagan el doble', ev_coins: 'Lluvia de monedas', ev_coinsTx: 'Las monedas de la ruleta pagan el doble', ev_cards: 'Festival de cartas', ev_cardsTx: 'Cada cofre trae 2 cartas extra', ev_build: 'Obra barata', ev_buildTx: 'Construir y reparar cuesta 25% menos',
    daily: 'Premio diario', dayN: 'Día {n}', claimD: '¡Cobrar!', dailyTx: 'Entrá todos los días: el premio crece. Si faltás un día, vuelve a empezar.', got: '¡Lo cobraste! Volvé mañana',
    t1: '¡Tocá GIRAR!', t2: '¡Otra vez! A ver qué sale', t3: '¡Una más!', t4: 'Ahora usá tus monedas: andá a tu aldea', t5: 'Tocá el precio para construir', tDone: '¡Listo! Ya sabés jugar. ¡A juntar monedas!' },
  en: { evNow: 'Event', evEnds: 'Ends in {t}', ev_atk: 'Attack Madness', ev_atkTx: 'All attacks pay double', ev_raid: 'Raid Fever', ev_raidTx: 'Raids pay double', ev_coins: 'Coin Rain', ev_coinsTx: 'Slot coins pay double', ev_cards: 'Card Festival', ev_cardsTx: 'Every chest has 2 extra cards', ev_build: 'Cheap Builds', ev_buildTx: 'Building and repairing cost 25% less',
    daily: 'Daily reward', dayN: 'Day {n}', claimD: 'Claim!', dailyTx: 'Come back every day: the reward grows. Miss a day and it starts over.', got: 'Claimed! Come back tomorrow',
    t1: 'Tap SPIN!', t2: 'Again! Let\'s see what you get', t3: 'One more!', t4: 'Now spend your coins: go to your village', t5: 'Tap the price to build', tDone: 'Done! You know how to play. Go get those coins!' },
  pt: { evNow: 'Evento', evEnds: 'Termina em {t}', ev_atk: 'Loucura de ataques', ev_atkTx: 'Todos os ataques pagam o dobro', ev_raid: 'Febre de roubos', ev_raidTx: 'Os roubos pagam o dobro', ev_coins: 'Chuva de moedas', ev_coinsTx: 'As moedas da roleta pagam o dobro', ev_cards: 'Festival de cartas', ev_cardsTx: 'Cada baú traz 2 cartas extras', ev_build: 'Obra barata', ev_buildTx: 'Construir e consertar custa 25% menos',
    daily: 'Prêmio diário', dayN: 'Dia {n}', claimD: 'Pegar!', dailyTx: 'Entre todos os dias: o prêmio cresce. Se faltar um dia, recomeça.', got: 'Pegou! Volte amanhã',
    t1: 'Toque GIRAR!', t2: 'De novo! Vamos ver', t3: 'Mais uma!', t4: 'Agora use suas moedas: vá para sua vila', t5: 'Toque no preço para construir', tDone: 'Pronto! Você já sabe jogar. Bora juntar moedas!' }
})[LANG]);

/* eventos: uno por día, el mismo para todos (cambia a la medianoche UTC) */
const EVS = [['coins', 'monedas'], ['atk', 'cuernos'], ['cards', 'carta'], ['raid', 'bolsa'], ['build', 'estrella']];
const dayIdx = () => Math.floor(Date.now() / 864e5);
const evCur = () => EVS[dayIdx() % EVS.length];
const evOn = k => evCur()[0] === k;
function evMul(k) { return !evOn(k) ? 1 : k === 'build' ? .75 : 2; }
const evLeft = () => { const ms = (dayIdx() + 1) * 864e5 - Date.now(), h = Math.floor(ms / 3600e3), m = Math.floor(ms / 60e3) % 60, s = Math.floor(ms / 1000) % 60; return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); };
function evDraw() {
  let c = $('#evChip'); if (!c) { c = document.createElement('div'); c.id = 'evChip'; c.className = 'txt'; $('#sSpin').appendChild(c); c.onclick = () => { sfx('boton', .6); evInfo(); }; }
  const [k, ic] = evCur(); c.innerHTML = `<img src="img/ui/${ic}.webp" alt=""><div><b>${X['ev_' + k]}</b><span>⏱ ${evLeft()}</span></div>`;
}
function evInfo() { const [k, ic] = evCur(); modal(`<img class="pic" src="img/ui/${ic}.webp" alt=""><h2 class="txt">${X['ev_' + k]}</h2><p>${X['ev_' + k + 'Tx']}</p><p style="color:#b03000">⏱ ${xr('evEnds', { t: evLeft() })}</p><div class="row" id="mrow"></div>`, true); $('#mrow').appendChild(btn('', T.ok, closeModal)); }
setInterval(() => { if ($('#evChip')) $('#evChip span').textContent = '⏱ ' + evLeft(); if (S.evSeen !== dayIdx() && screen === 'spin' && !spinning && !$('#modal').classList.contains('on') && !$('#sheet').classList.contains('on') && !S.tut) { S.evSeen = dayIdx(); save(); evDraw(); evInfo(); } }, 1000);

/* premio diario: 7 días seguidos */
const DAILY = [['spins', 5], ['coins', 3], ['spins', 8], ['food', 1], ['chest', 0], ['spins', 15], ['chest', 1]];
function dailyIcon(d) { return d[0] === 'spins' ? 'ui/giros' : d[0] === 'coins' ? 'ui/monedas' : d[0] === 'food' ? 'mascotas/comida1' : `album/cofre${d[1] + 1}`; }
function dailyLabel(d) { return d[0] === 'spins' ? '+' + d[1] : d[0] === 'coins' ? '+' + fmt(RB(S.v) * d[1]) : d[0] === 'food' ? '+1' : X.chest[d[1]].split(' ')[0]; }
function dailyCheck() {
  const t = dayIdx(); if (S.dLast === t) return false;
  const streak = S.dLast === t - 1 ? ((S.dStreak || 0) % 7) : 0, d = DAILY[streak];
  sheet('menu', X.daily, `<p>${X.dailyTx}</p><div class="days">${DAILY.map((x, i) => `<div class="${i < streak ? 'done' : i === streak ? 'on' : ''}"><small>${xr('dayN', { n: i + 1 })}</small><img src="img/${dailyIcon(x)}.webp" alt=""><b>${i < streak ? '✔' : dailyLabel(x)}</b></div>`).join('')}</div><div style="text-align:center;margin-top:10px"><button class="btn" id="dClaim">${X.claimD}</button></div>`);
  $('#dClaim').onclick = () => {
    S.dLast = t; S.dStreak = streak + 1; save(); closeSheet(); sfx('premio_grande');
    if (d[0] === 'spins') { S.spins += d[1]; save(); updTop(); floatMachine(`+${d[1]} <img src="img/ui/giros.webp" style="width:30px;vertical-align:middle">`); }
    else if (d[0] === 'coins') { addCoins(RB(S.v) * d[1], $('#machine'), 16); }
    else if (d[0] === 'food') { S.food[0]++; save(); toast('+1 ' + X.food[0]); }
    else openChest(d[1]);
  };
  return true;
}

/* tutorial guiado para la primera vez */
const TUT_OUT = { 1: 'monedas', 2: 'cuernos', 3: 'bolsa' };
function tipClear() { document.querySelectorAll('.tipH,.tipT').forEach(e => e.remove()); }
function tipAt(el, txt, below) {
  tipClear(); if (!el) return;
  const app = $('#app').getBoundingClientRect(), r = el.getBoundingClientRect(), x = r.left - app.left + r.width / 2;
  const h = document.createElement('div'); h.className = 'tipH'; h.textContent = '👆'; h.style.left = x + 'px'; h.style.top = (r.top - app.top + r.height * (below ? .55 : .3)) + 'px'; if (!below) h.style.transform = 'translate(-50%,0) rotate(180deg)';
  const t = document.createElement('div'); t.className = 'tipT txt'; t.textContent = txt; t.style.left = '50%';
  t.style.top = below ? (r.bottom - app.top + 70) + 'px' : Math.max(70, r.top - app.top - 96) + 'px';
  $('#app').appendChild(h); $('#app').appendChild(t);
}
function tutShow() {
  if (!S.tut) return tipClear();
  if (S.tut <= 3) { if (screen === 'spin') tipAt($('#spinBtn'), X['t' + S.tut], false); else tipClear(); }
  else if (S.tut === 4) { if (screen === 'spin') tipAt($('#nVill'), X.t4, false); }
  else if (S.tut === 5) { if (screen === 'village') { const tg = $('#blds .tagL:not(.no)') || $('#blds .tagL'); tipAt(tg, X.t5, true); } }
}
function tutStep(ev) {
  if (!S.tut) return;
  if (ev === 'spin' && S.tut <= 3) { tipClear(); return; }
  if (ev === 'done' && S.tut === 1) { S.tut = 2; save(); setTimeout(tutShow, 1800); }
  else if (ev === 'collect' && S.tut === 2) { S.tut = 3; save(); setTimeout(tutShow, 1600); }
  else if (ev === 'collect' && S.tut === 3) { S.tut = 4; save(); setTimeout(tutShow, 1600); }
  else if (ev === 'vill' && S.tut === 4) { S.tut = 5; save(); setTimeout(tutShow, 400); }
  else if (ev === 'build' && S.tut === 5) { S.tut = 0; save(); tipClear(); setTimeout(() => { toast(X.tDone, 3000); sfx('victoria', .8); }, 600); }
}

/* ───── pedir calificación en Google Play en momentos felices ───── */
Object.assign(X, ({
  es: { rateT: '¿Te gusta Crazy Goat?', rateTx: 'Tocá las estrellas', rateGood: '¡Gracias! ¿Nos dejás 5 estrellas en la tienda? Nos ayuda muchísimo', rateGo: 'Calificar', rateBad: '¡Gracias! Vamos a seguir mejorando el juego', later2: 'Ahora no' },
  en: { rateT: 'Do you like Crazy Goat?', rateTx: 'Tap the stars', rateGood: 'Thanks! Would you leave us 5 stars on the store? It helps a lot', rateGo: 'Rate', rateBad: 'Thanks! We will keep improving the game', later2: 'Not now' },
  pt: { rateT: 'Você gosta do Crazy Goat?', rateTx: 'Toque nas estrelas', rateGood: 'Obrigado! Deixa 5 estrelas na loja? Ajuda muito', rateGo: 'Avaliar', rateBad: 'Obrigado! Vamos continuar melhorando o jogo', later2: 'Agora não' }
})[LANG]);
const STORE_URL = 'https://play.google.com/store/apps/details?id=com.dmithbuilds.crazygoat';
function maybeRate() {
  if (S.rated || (S.spinsDone || 0) < 40 || S.tut || Date.now() - (S.rateT || 0) < 2 * 864e5) return;
  if ($('#modal').classList.contains('on') || $('#sheet').classList.contains('on') || spinning) return;
  S.rateT = Date.now(); save();
  modal(`<img class="pic" src="img/cabra/festeja.webp" alt=""><h2 class="txt">${X.rateT}</h2><p>${X.rateTx}</p><div class="stars5">${[1, 2, 3, 4, 5].map(i => `<span data-s="${i}">★</span>`).join('')}</div><div class="row" id="mrow"></div>`, true);
  $('#mrow').appendChild(btn('gray', X.later2, closeModal));
  document.querySelectorAll('.stars5 span').forEach(st => {
    st.onmouseenter = () => document.querySelectorAll('.stars5 span').forEach(o => o.classList.toggle('on', +o.dataset.s <= +st.dataset.s));
    st.onclick = () => {
      const n = +st.dataset.s; document.querySelectorAll('.stars5 span').forEach(o => o.classList.toggle('on', +o.dataset.s <= n)); sfx('premio', .7);
      setTimeout(() => {
        if (n >= 4) {
          modal(`<img class="pic" src="img/cabra/festeja.webp" alt=""><h2 class="txt">${'★'.repeat(5)}</h2><p>${X.rateGood}</p><div class="row" id="mrow"></div>`, true);
          $('#mrow').appendChild(btn('', `⭐ ${X.rateGo}`, () => { S.rated = 1; save(); closeModal(); if (typeof window.rateApp === 'function') window.rateApp(); else window.open(STORE_URL, '_blank'); }));
          $('#mrow').appendChild(btn('gray', X.later2, closeModal));
        } else { S.rated = 1; save(); modal(`<img class="pic" src="img/cabra/base.webp" alt=""><h2 class="txt">♥</h2><p>${X.rateBad}</p><div class="row" id="mrow"></div>`, true); $('#mrow').appendChild(btn('', T.ok, closeModal)); }
      }, 350);
    };
  });
}

/* ───── arranque ───── */
function preload(list, onp) { let n = 0; return Promise.all(list.map(src => new Promise(res => { const i = new Image(); i.onload = i.onerror = () => { n++; onp && onp(n / list.length); res(); }; i.src = src; }))); }
function preloadVillage(v) { return preload([`img/aldeas/${v + 1}/fondo.webp`].concat(vBlds(v).map(b => `img/aldeas/${v + 1}/${b}.webp`))); }
const CORE = ['img/ui/ruleta.webp'].concat(SYM.map(symImg), ['base', 'festeja', 'ladrona', 'cabezazo', 'escudo', 'come', 'enojada'].map(p => `img/cabra/${p}.webp`), [`img/aldeas/${S.v + 1}/fondo.webp`], vBlds(S.v).map(b => `img/aldeas/${S.v + 1}/${b}.webp`));
preload(CORE, p => { $('#loadBar i').style.width = p * 100 + '%'; }).then(() => {
  $('#load').style.display = 'none';
  $('#spinBtn').innerHTML = spinLabel(); layoutSpin(); updTop(); drawSpinBg(); regen();
  checkAway(); wheelDot(); eggDot(); misDot(); petShow(); newsDot(); evDraw(); if (!S.first && !S.tut) setTimeout(dailyCheck, 500); if (S.tut) setTimeout(tutShow, 600);
  if (S.first) { S.first = 0; save(); setTimeout(() => { modal(`<img class="pic" src="img/cabra/ladrona.webp" alt=""><h2 class="txt">Crazy Goat</h2><p>${T.tapStop}</p><p style="margin-bottom:4px">${X.yourName}</p><input id="nmIn" class="nmIn" maxlength="14" placeholder="${X.guest}"><div class="row" id="mrow"></div>`); $('#mrow').appendChild(btn('', T.spin, () => { const v = $('#nmIn').value.trim(); if (v) { S.name = v; save(); } closeModal(); S.tut = 1; S.dLast = dayIdx(); S.dStreak = 1; S.evSeen = dayIdx(); save(); tutShow(); })); }, 400); }
  else save();
  preloadVillage(Math.min(NV - 1, S.v + 1));
});
window.addEventListener('resize', () => { layoutSpin(); if (screen === 'village') drawVillage(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { regen(); checkAway(); } save(); });
window.__cg = { logNews, liveHit, bName, tr, xr, dailyCheck, evInfo, tutShow, S, startSpin, requestStop, go, startAttack, startSteal, newRival, upgrade, drawVillage, villageDone, incoming, showNews, save, updTop };
