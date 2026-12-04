'use strict';
// Pizza Trip — food truck por el mundo. Pedidos en acertijo + cocina táctil.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const SAVE = 'pt_save_v1';
const rnd = (a, b) => a + Math.random() * (b - a), ri = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ───────────── TEXTOS ───────────── */
const TX = {
  es: {
    sub: 'Food truck por el mundo', play: 'JUGAR', album: '📖 Recetas', map: 'Elegí destino', day: 'Día', cust: 'Cliente',
    steps: ['Masa', 'Salsa', 'Queso', 'Ingredientes', 'Horno', 'Cortar'],
    tips: ['Girá el dedo en círculos para estirar la masa. ¡Deslizá rápido hacia arriba para tirarla al aire!', 'Pasá el dedo para untar la salsa', 'Pasá el dedo para tirar el queso', 'Elegí un ingrediente y tocá la pizza para ponerlo', 'Sacala cuando esté dorada', 'Deslizá el dedo por el medio para cortar (2 a 4 cortes)'],
    next: 'Siguiente ›', bake: 'Al horno 🔥', take: '¡Sacar!', serve: 'Servir 🍕', noSauceTip: 'Este cliente NO quiere salsa. Seguí sin ponerle.',
    hi: ['¡Hola, maestro pizzero!', '¡Buenas! Tengo un hambre…', 'Che, ¿me hacés una?', '¡Hola! Adiviná lo que quiero:'],
    want: 'Quiero una pizza con:', recipeWant: n => `¡Una ${n}, por favor!`, noSauce: '¡Sin salsa de tomate!', extraCheese: '¡Con mucho queso!',
    great: ['¡Increíble! 😍', '¡La mejor pizza de mi vida!', '¡Perfecta!'], good: ['¡Muy rica! 😋', '¡Bien ahí!'], ok: ['Mmm… zafa 😐', 'Le falta algo…'], bad: ['¡Esto no es lo que pedí! 😠', 'Uff… no.'],
    rows: ['Ingredientes', 'Salsa', 'Queso', 'Horneado', 'Cortes'], coins: 'Monedas', tipT: 'Propina',
    nextCust: 'Siguiente cliente', dayDone: '¡Día terminado!', retry: 'Reintentar', cont: 'Continuar', toMap: 'Mapa',
    lock: 'Terminá el país anterior para viajar', newRecipe: '¡Nueva receta para el álbum!', hintCost: 'Pista: 15 🪙', noCoins: 'No te alcanzan las monedas',
    tossed: '¡Qué lanzamiento! +5 🪙', quit: '¿Salir del día? Perdés el progreso de hoy.', yes: 'Salir', no: 'Seguir', locked: 'Bloqueado',
    countries: ['Argentina', 'Italia', 'Estados Unidos', 'Japón'], albumT: 'Álbum de recetas', close: 'Cerrar', party: '🎉 Fiesta',
    burnt: '¡Se quemó! 🔥', raw: 'Quedó cruda', golden: '¡Dorada perfecta!'
  },
  en: {
    sub: 'Food truck around the world', play: 'PLAY', album: '📖 Recipes', map: 'Pick a destination', day: 'Day', cust: 'Customer',
    steps: ['Dough', 'Sauce', 'Cheese', 'Toppings', 'Oven', 'Slice'],
    tips: ['Spin your finger in circles to stretch the dough. Flick up fast to toss it!', 'Rub your finger to spread the sauce', 'Rub your finger to sprinkle cheese', 'Pick a topping and tap the pizza to place it', 'Take it out when it is golden', 'Swipe across the middle to slice (2 to 4 cuts)'],
    next: 'Next ›', bake: 'Into the oven 🔥', take: 'Take it out!', serve: 'Serve 🍕', noSauceTip: 'This customer wants NO sauce. Skip it.',
    hi: ['Hi, pizza master!', 'Hello! I am starving…', 'Hey, can you make me one?', 'Hi! Guess what I want:'],
    want: 'I want a pizza with:', recipeWant: n => `A ${n}, please!`, noSauce: 'No tomato sauce!', extraCheese: 'Lots of cheese!',
    great: ['Amazing! 😍', 'Best pizza of my life!', 'Perfect!'], good: ['Delicious! 😋', 'Nice one!'], ok: ['Hmm… okay 😐', 'Something is missing…'], bad: ['That is not what I asked for! 😠', 'Ugh… no.'],
    rows: ['Toppings', 'Sauce', 'Cheese', 'Baking', 'Slices'], coins: 'Coins', tipT: 'Tip',
    nextCust: 'Next customer', dayDone: 'Day complete!', retry: 'Retry', cont: 'Continue', toMap: 'Map',
    lock: 'Finish the previous country to travel', newRecipe: 'New recipe for the album!', hintCost: 'Hint: 15 🪙', noCoins: 'Not enough coins',
    tossed: 'What a toss! +5 🪙', quit: 'Leave the day? You lose today\'s progress.', yes: 'Leave', no: 'Stay', locked: 'Locked',
    countries: ['Argentina', 'Italy', 'United States', 'Japan'], albumT: 'Recipe album', close: 'Close', party: '🎉 Party',
    burnt: 'Burnt! 🔥', raw: 'Undercooked', golden: 'Golden perfect!'
  },
  pt: {
    sub: 'Food truck pelo mundo', play: 'JOGAR', album: '📖 Receitas', map: 'Escolha o destino', day: 'Dia', cust: 'Cliente',
    steps: ['Massa', 'Molho', 'Queijo', 'Ingredientes', 'Forno', 'Cortar'],
    tips: ['Gire o dedo em círculos para abrir a massa. Deslize rápido para cima para jogá-la no ar!', 'Passe o dedo para espalhar o molho', 'Passe o dedo para jogar o queijo', 'Escolha um ingrediente e toque na pizza para colocar', 'Tire quando estiver dourada', 'Deslize o dedo pelo meio para cortar (2 a 4 cortes)'],
    next: 'Próximo ›', bake: 'Ao forno 🔥', take: 'Tirar!', serve: 'Servir 🍕', noSauceTip: 'Este cliente NÃO quer molho. Pule.',
    hi: ['Oi, mestre pizzaiolo!', 'Olá! Que fome…', 'E aí, faz uma pra mim?', 'Oi! Adivinha o que eu quero:'],
    want: 'Quero uma pizza com:', recipeWant: n => `Uma ${n}, por favor!`, noSauce: 'Sem molho de tomate!', extraCheese: 'Com muito queijo!',
    great: ['Incrível! 😍', 'A melhor pizza da minha vida!', 'Perfeita!'], good: ['Muito boa! 😋', 'Mandou bem!'], ok: ['Hmm… dá pro gasto 😐', 'Falta alguma coisa…'], bad: ['Não foi isso que eu pedi! 😠', 'Ai… não.'],
    rows: ['Ingredientes', 'Molho', 'Queijo', 'Forno', 'Cortes'], coins: 'Moedas', tipT: 'Gorjeta',
    nextCust: 'Próximo cliente', dayDone: 'Dia concluído!', retry: 'Tentar de novo', cont: 'Continuar', toMap: 'Mapa',
    lock: 'Termine o país anterior para viajar', newRecipe: 'Nova receita no álbum!', hintCost: 'Dica: 15 🪙', noCoins: 'Moedas insuficientes',
    tossed: 'Que lançamento! +5 🪙', quit: 'Sair do dia? Você perde o progresso de hoje.', yes: 'Sair', no: 'Ficar', locked: 'Bloqueado',
    countries: ['Argentina', 'Itália', 'Estados Unidos', 'Japão'], albumT: 'Álbum de receitas', close: 'Fechar', party: '🎉 Festa',
    burnt: 'Queimou! 🔥', raw: 'Ficou crua', golden: 'Dourada perfeita!'
  }
};

/* ───────────── INGREDIENTES (nombre + acertijos) ───────────── */
const ING = {
  olive: { es: ['Aceituna', 'algo chiquito, negro y redondo con un agujerito', 'las bolitas negras que nunca faltan'], en: ['Olive', 'something tiny, black and round with a little hole', 'little black rings'], pt: ['Azeitona', 'algo pequeno, preto e redondo com um furinho', 'as bolinhas pretas que nunca faltam'] },
  onion: { es: ['Cebolla', 'lo que hace llorar al cocinero', 'aros blancos que pican los ojos'], en: ['Onion', 'what makes the cook cry', 'white rings that sting your eyes'], pt: ['Cebola', 'o que faz o cozinheiro chorar', 'anéis brancos que ardem os olhos'] },
  ham: { es: ['Jamón', 'fetas rosaditas, vienen del chancho', 'lo rosado del sándwich de miga'], en: ['Ham', 'thin pink slices from the pig', 'the pink stuff from a sandwich'], pt: ['Presunto', 'fatias rosadas que vêm do porco', 'o rosado do misto quente'] },
  pepper: { es: ['Morrón', 'tiras rojas, crocantes y dulces', 'lo rojo que no es tomate y viene en tiritas'], en: ['Bell pepper', 'sweet, crunchy red strips', 'red strips that are not tomato'], pt: ['Pimentão', 'tiras vermelhas, crocantes e doces', 'o vermelho que não é tomate e vem em tiras'] },
  egg: { es: ['Huevo', 'blanco por fuera y amarillo por dentro', 'lo que pone la gallina, en rodajas'], en: ['Egg', 'white outside, yellow inside', 'what a hen lays, sliced'], pt: ['Ovo', 'branco por fora e amarelo por dentro', 'o que a galinha bota, em rodelas'] },
  basil: { es: ['Albahaca', 'hojitas verdes que huelen a Italia', 'el verde de la bandera italiana, en hojitas'], en: ['Basil', 'green leaves that smell like Italy', 'the green of the Italian flag, as leaves'], pt: ['Manjericão', 'folhinhas verdes com cheiro de Itália', 'o verde da bandeira italiana, em folhas'] },
  tomato: { es: ['Tomate', 'rodajas rojas y jugosas', 'rojo, redondo y lleno de semillitas'], en: ['Tomato', 'juicy red slices', 'red, round and full of seeds'], pt: ['Tomate', 'rodelas vermelhas e suculentas', 'vermelho, redondo e cheio de sementinhas'] },
  mushroom: { es: ['Champiñón', 'paragüitas del bosque', 'algo que crece en la sombra y parece un sombrero'], en: ['Mushroom', 'tiny umbrellas from the forest', 'something that grows in the shade and looks like a hat'], pt: ['Cogumelo', 'guarda-chuvinhas da floresta', 'algo que cresce na sombra e parece um chapéu'] },
  salami: { es: ['Salame', 'rodajas oscuras con puntitos blancos', 'el embutido italiano en rueditas'], en: ['Salami', 'dark slices with white dots', 'the Italian sausage, in rounds'], pt: ['Salame', 'rodelas escuras com pontinhos brancos', 'o embutido italiano em rodelas'] },
  pepperoni: { es: ['Pepperoni', 'monedas rojas y picantes', 'las rueditas rojas favoritas de Nueva York'], en: ['Pepperoni', 'spicy red coins', 'New York\'s favorite red rounds'], pt: ['Pepperoni', 'moedas vermelhas e picantes', 'as rodelinhas vermelhas favoritas de Nova York'] },
  pineapple: { es: ['Ananá', 'una fruta tropical con corona', 'lo dulce que divide al mundo (¡algunos lo odian!)'], en: ['Pineapple', 'a tropical fruit with a crown', 'the sweet thing that divides the world'], pt: ['Abacaxi', 'uma fruta tropical com coroa', 'o doce que divide o mundo (tem quem odeie!)'] },
  bacon: { es: ['Panceta', 'tiritas crocantes del desayuno', 'lo que hace ruido en la sartén a la mañana'], en: ['Bacon', 'crispy breakfast strips', 'what sizzles in the pan in the morning'], pt: ['Bacon', 'tirinhas crocantes do café da manhã', 'o que chia na frigideira de manhã'] },
  jalapeno: { es: ['Jalapeño', 'rueditas verdes que queman la lengua', 'el picante verde de México'], en: ['Jalapeño', 'green rings that burn your tongue', 'the green heat from Mexico'], pt: ['Jalapeño', 'rodelinhas verdes que queimam a língua', 'a pimenta verde do México'] },
  shrimp: { es: ['Langostino', 'bichitos del mar, rosados y curvados', 'lo que nada para atrás y termina en la pizza'], en: ['Shrimp', 'little pink curled sea critters', 'what swims backwards and ends up on pizza'], pt: ['Camarão', 'bichinhos do mar, rosados e curvados', 'o que nada de costas e termina na pizza'] },
  corn: { es: ['Choclo', 'granitos amarillos como el sol', 'lo que se vuelve pochoclo si lo calentás'], en: ['Corn', 'little yellow grains like the sun', 'what turns into popcorn when heated'], pt: ['Milho', 'grãozinhos amarelos como o sol', 'o que vira pipoca se esquentar'] },
  nori: { es: ['Alga nori', 'hojas verde oscuro que vienen del mar', 'lo que envuelve el sushi'], en: ['Nori', 'dark green sheets from the sea', 'what wraps sushi'], pt: ['Alga nori', 'folhas verde-escuras que vêm do mar', 'o que enrola o sushi'] },
  chicken: { es: ['Pollo teriyaki', 'cubitos dorados de lo que hace pío pío', 'pollo con salsa dulce japonesa'], en: ['Teriyaki chicken', 'golden bites of what goes cluck cluck', 'chicken with sweet Japanese sauce'], pt: ['Frango teriyaki', 'cubinhos dourados do que faz piu-piu', 'frango com molho doce japonês'] },
  mayo: { es: ['Mayonesa', 'un zigzag blanco y cremoso', 'la salsa blanca que en Japón va con todo'], en: ['Mayo', 'a creamy white zigzag', 'the white sauce Japan puts on everything'], pt: ['Maionese', 'um zigue-zague branco e cremoso', 'o molho branco que no Japão vai em tudo'] }
};

/* ───────────── PAÍSES Y RECETAS ───────────── */
const COUNTRIES = [
  { id: 'ar', flag: '🇦🇷', ings: ['olive', 'onion', 'ham', 'pepper', 'egg'], col: '#74b9ff',
    recipes: [{ id: 'fugazzeta', name: 'Fugazzeta', clue: { es: 'la que lleva un montón de lo que hace llorar al cocinero', en: 'the one loaded with what makes the cook cry', pt: 'aquela cheia do que faz o cozinheiro chorar' }, need: { onion: 0 }, noSauce: true },
      { id: 'especial', name: { es: 'Especial', en: 'Especial', pt: 'Especial' }, clue: { es: 'rosado del chancho, tiras rojas y bolitas negras', en: 'pink from the pig, red strips and black rings', pt: 'rosado do porco, tiras vermelhas e bolinhas pretas' }, need: { ham: 0, pepper: 0, olive: 0 } }] },
  { id: 'it', flag: '🇮🇹', ings: ['basil', 'tomato', 'mushroom', 'salami', 'olive'], col: '#55efc4',
    recipes: [{ id: 'margherita', name: 'Margherita', clue: { es: 'los colores de la bandera de Italia', en: 'the colors of the Italian flag', pt: 'as cores da bandeira da Itália' }, need: { basil: 0, tomato: 0 } },
      { id: 'diavola', name: 'Diavola', clue: { es: 'la del diablo: rueditas oscuras con puntitos', en: 'the devil\'s one: dark rounds with dots', pt: 'a do diabo: rodelas escuras com pontinhos' }, need: { salami: 0 } }] },
  { id: 'us', flag: '🇺🇸', ings: ['pepperoni', 'pineapple', 'bacon', 'jalapeno', 'onion'], col: '#ff7675',
    recipes: [{ id: 'pepperoni', name: 'Pepperoni', clue: { es: 'llena de monedas rojas picantes', en: 'full of spicy red coins', pt: 'cheia de moedas vermelhas picantes' }, need: { pepperoni: 8 } },
      { id: 'hawaiana', name: { es: 'Hawaiana', en: 'Hawaiian', pt: 'Havaiana' }, clue: { es: 'fruta con corona y fetas rosadas', en: 'crowned fruit and pink slices', pt: 'fruta com coroa e fatias rosadas' }, need: { pineapple: 0, ham: 0 } }] },
  { id: 'jp', flag: '🇯🇵', ings: ['shrimp', 'corn', 'nori', 'chicken', 'mayo'], col: '#fd79a8',
    recipes: [{ id: 'teriyaki', name: 'Teriyaki', clue: { es: 'pollo dulce, zigzag blanco y hojas del mar', en: 'sweet chicken, white zigzag and sea sheets', pt: 'frango doce, zigue-zague branco e folhas do mar' }, need: { chicken: 0, mayo: 0, nori: 0 } },
      { id: 'ebimayo', name: 'Ebi Mayo', clue: { es: 'bichitos del mar con zigzag blanco y granitos de sol', en: 'sea critters, white zigzag and sun grains', pt: 'bichinhos do mar, zigue-zague branco e grãos de sol' }, need: { shrimp: 0, mayo: 0, corn: 0 } }] }
];
const LEVELS = 6;
const ALL_RECIPES = COUNTRIES.flatMap(c => c.recipes.map(r => ({ ...r, c: c.id })));

/* ───────────── ESTADO ───────────── */
let LANG = 'es';
const S = (() => { try { return JSON.parse(localStorage.getItem(SAVE)) || {}; } catch (e) { return {}; } })();
S.coins = S.coins ?? 30; S.stars = S.stars || {}; S.album = S.album || {}; S.tossed = S.tossed || 0;
function save() { try { localStorage.setItem(SAVE, JSON.stringify(S)); } catch (e) {} }
function detectLang() { if (S.lang) return S.lang; const n = (navigator.language || 'en').slice(0, 2); return n === 'es' ? 'es' : n === 'pt' ? 'pt' : 'en'; }
LANG = detectLang();
const t = k => TX[LANG][k];
const nm = v => typeof v === 'string' ? v : v[LANG];
const ingName = id => ING[id][LANG][0];

/* ───────────── SONIDO (sintetizado, suave) ───────────── */
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } return AC; }
function beep(f = 600, d = .08, type = 'sine', v = .08, slide = 0) {
  const a = ac(); if (!a || S.mute) return; const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.value = f; if (slide) o.frequency.exponentialRampToValueAtTime(f * slide, a.currentTime + d);
  g.gain.setValueAtTime(v, a.currentTime); g.gain.exponentialRampToValueAtTime(.0001, a.currentTime + d);
  o.connect(g); g.connect(a.destination); o.start(); o.stop(a.currentTime + d + .02);
}
function noise(d = .2, v = .05, hp = 1200) {
  const a = ac(); if (!a || S.mute) return; const n = a.createBufferSource(), b = a.createBuffer(1, a.sampleRate * d, a.sampleRate), x = b.getChannelData(0);
  for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length);
  const f = a.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const g = a.createGain(); g.gain.value = v;
  n.buffer = b; n.connect(f); f.connect(g); g.connect(a.destination); n.start();
}
const SFX = {
  tic: () => beep(900, .05, 'sine', .05), plop: () => beep(380, .09, 'sine', .09, .6), coin: () => { beep(1400, .07, 'triangle', .05); setTimeout(() => beep(1900, .1, 'triangle', .04), 70); },
  star: () => beep(880, .2, 'triangle', .06, 1.5), bad: () => beep(220, .25, 'sawtooth', .04, .7), swish: () => noise(.18, .05, 2500), sizzle: () => noise(.6, .03, 3000), win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => beep(f, .18, 'triangle', .06), i * 110))
};

/* ───────────── DIBUJO DE INGREDIENTES ───────────── */
function piece(c, type, x, y, s, rot = 0, seed = 1) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
  const circ = (r, f, st, lw) => { c.beginPath(); c.arc(0, 0, r, 0, 7); if (f) { c.fillStyle = f; c.fill(); } if (st) { c.lineWidth = lw || 1; c.strokeStyle = st; c.stroke(); } };
  switch (type) {
    case 'olive': circ(7, '#2b2b2b'); circ(3, '#6b5a2e'); c.beginPath(); c.arc(-2.5, -2.5, 2, 0, 7); c.fillStyle = '#fff3'; c.fill(); break;
    case 'onion': c.lineWidth = 2.2; c.strokeStyle = '#f4eaf7'; c.beginPath(); c.arc(0, 0, 9, .3, 4.6); c.stroke(); c.strokeStyle = '#c9a3d9'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 6.3, .5, 4.2); c.stroke(); break;
    case 'ham': c.fillStyle = '#f3a3a8'; c.beginPath(); c.roundRect(-10, -8, 20, 16, 5); c.fill(); c.fillStyle = '#fbd0d2'; c.fillRect(-6, -3, 9, 2); c.fillRect(-2, 2, 8, 2); break;
    case 'pepper': c.lineCap = 'round'; c.lineWidth = 5; c.strokeStyle = '#d8241c'; c.beginPath(); c.arc(0, 8, 11, -2.4, -.7); c.stroke(); c.lineWidth = 1.5; c.strokeStyle = '#ff6b5b'; c.beginPath(); c.arc(0, 8, 11, -2.2, -1); c.stroke(); break;
    case 'egg': c.fillStyle = '#fff'; c.beginPath(); c.ellipse(0, 0, 10, 8, 0, 0, 7); c.fill(); circ(4.6, '#ffc21a'); break;
    case 'basil': c.fillStyle = '#2f9e3b'; c.beginPath(); c.moveTo(-11, 0); c.quadraticCurveTo(0, -10, 11, 0); c.quadraticCurveTo(0, 10, -11, 0); c.fill(); c.strokeStyle = '#7fd66f'; c.lineWidth = 1; c.beginPath(); c.moveTo(-9, 0); c.lineTo(9, 0); c.stroke(); break;
    case 'tomato': circ(10, '#e8392b'); c.fillStyle = '#ffb3a0'; for (let i = 0; i < 6; i++) { const a = i / 6 * 6.28; c.beginPath(); c.ellipse(Math.cos(a) * 5, Math.sin(a) * 5, 2.2, 1.2, a, 0, 7); c.fill(); } circ(2, '#f7d8c8'); break;
    case 'mushroom': c.fillStyle = '#e7d3b5'; c.beginPath(); c.arc(0, -1, 9, Math.PI, 0); c.lineTo(4, 2); c.lineTo(4, 8); c.lineTo(-4, 8); c.lineTo(-4, 2); c.closePath(); c.fill(); c.strokeStyle = '#a88b63'; c.lineWidth = 1.2; c.stroke(); break;
    case 'salami': circ(9.5, '#9b1d2c', '#5e0f19', 1.4); c.fillStyle = '#f6d4d4'; for (let i = 0; i < 7; i++) { const a = (i * 2.4 + seed) % 6.28, r = (i * 3.3 % 7); c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 1.3, 0, 7); c.fill(); } break;
    case 'pepperoni': circ(8, '#c8321f', '#8e1d10', 1.3); c.fillStyle = '#9e2414'; for (let i = 0; i < 4; i++) { const a = i * 1.7 + seed; c.beginPath(); c.arc(Math.cos(a) * 4, Math.sin(a) * 4, 1.2, 0, 7); c.fill(); } c.beginPath(); c.arc(-2.5, -2.5, 2.2, 0, 7); c.fillStyle = '#fff2'; c.fill(); break;
    case 'pineapple': c.fillStyle = '#ffd43b'; c.beginPath(); c.moveTo(0, 9); c.lineTo(-9, -6); c.quadraticCurveTo(0, -11, 9, -6); c.closePath(); c.fill(); c.strokeStyle = '#e8a90c'; c.lineWidth = 1; c.stroke(); break;
    case 'bacon': c.lineWidth = 5; c.lineCap = 'round'; c.strokeStyle = '#b5452f'; c.beginPath(); c.moveTo(-12, 0); c.bezierCurveTo(-6, -6, -2, 6, 4, 0); c.bezierCurveTo(8, -4, 10, 2, 12, 0); c.stroke(); c.lineWidth = 1.6; c.strokeStyle = '#f3c3a6'; c.stroke(); break;
    case 'jalapeno': circ(7.5, '#3f9a2a', null); circ(4.8, '#cde8a0'); c.fillStyle = '#f3f0c8'; for (let i = 0; i < 4; i++) { const a = i * 1.57 + .4; c.beginPath(); c.arc(Math.cos(a) * 2.4, Math.sin(a) * 2.4, .9, 0, 7); c.fill(); } break;
    case 'shrimp': c.lineCap = 'round'; c.lineWidth = 5.5; c.strokeStyle = '#ff8a5c'; c.beginPath(); c.arc(0, 0, 7, -.6, 3.4); c.stroke(); c.lineWidth = 1.2; c.strokeStyle = '#ffd2bd'; for (let i = 0; i < 4; i++) { const a = -.3 + i * .9; c.beginPath(); c.moveTo(Math.cos(a) * 4.5, Math.sin(a) * 4.5); c.lineTo(Math.cos(a) * 9.5, Math.sin(a) * 9.5); c.stroke(); } break;
    case 'corn': c.fillStyle = '#ffd21f'; [[-4, -3], [3, -4], [0, 2], [-5, 4], [5, 3]].forEach(([a, b]) => { c.beginPath(); c.ellipse(a, b, 2.6, 2.2, 0, 0, 7); c.fill(); }); break;
    case 'nori': c.fillStyle = '#1f3a28'; c.fillRect(-9, -5, 18, 10); c.fillStyle = '#2f5a3e'; c.fillRect(-9, -5, 18, 2); break;
    case 'chicken': c.fillStyle = '#b8742a'; c.beginPath(); c.roundRect(-7, -6, 14, 12, 4); c.fill(); c.fillStyle = '#6e3c10'; c.fillRect(-7, -1, 14, 2.5); c.fillStyle = '#f0d9a0'; c.fillRect(-2, -5, 3, 2); break;
    case 'mayo': c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = '#fffbe8'; c.beginPath(); c.moveTo(-14, -4); c.lineTo(-7, 4); c.lineTo(0, -4); c.lineTo(7, 4); c.lineTo(14, -4); c.stroke(); break;
  }
  c.restore();
}
function icon(type, size = 52) {
  const cv = document.createElement('canvas'); const dpr = Math.min(2, devicePixelRatio || 1);
  cv.width = cv.height = size * dpr; cv.style.width = cv.style.height = size + 'px';
  const c = cv.getContext('2d'); c.scale(dpr, dpr);
  const s = size / 34; const pts = type === 'mayo' || type === 'bacon' || type === 'pepper' ? [[size / 2, size / 2]] : [[size * .36, size * .4], [size * .64, size * .38], [size * .5, size * .66]];
  pts.forEach(([x, y], i) => piece(c, type, x, y, pts.length === 1 ? s * 1.25 : s * .95, i * 1.1, i));
  return cv;
}

/* ───────────── PANTALLAS ───────────── */
function show(id) { $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }
function updCoins() { $$('.cn').forEach(e => e.textContent = S.coins); }
function toast(m, ms = 1700) { const e = $('#toast'); e.textContent = m; e.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove('on'), ms); }
function float(txt, x, y) { const e = document.createElement('div'); e.className = 'flt'; e.textContent = txt; e.style.left = x + 'px'; e.style.top = y + 'px'; document.body.appendChild(e); setTimeout(() => e.remove(), 1000); }
function pop(html) { $('#popCard').innerHTML = html; $('#pop').classList.add('on'); }
function unpop() { $('#pop').classList.remove('on'); }

function applyLang() {
  document.documentElement.lang = LANG;
  $('#tSub').textContent = t('sub'); $('#bPlay').textContent = t('play'); $('#bAlbum').textContent = t('album'); $('#tMap').textContent = t('map');
  $$('.langs button').forEach(b => b.classList.toggle('on', b.dataset.l === LANG));
}
const lvKey = (ci, l) => COUNTRIES[ci].id + l;
const ctryDone = ci => { for (let l = 1; l <= LEVELS; l++) if (!S.stars[lvKey(ci, l)]) return false; return true; };
const ctryOpen = ci => ci === 0 || ctryDone(ci - 1);
const ctryStars = ci => { let s = 0; for (let l = 1; l <= LEVELS; l++) s += S.stars[lvKey(ci, l)] || 0; return s; };

function openMap() {
  const L = $('#mapList'); L.innerHTML = '';
  COUNTRIES.forEach((c, i) => {
    const d = document.createElement('div'); d.className = 'ctry' + (ctryOpen(i) ? '' : ' lock');
    d.style.backgroundImage = `url(img/bg_${c.id}.jpg)`; d.style.backgroundColor = c.col;
    d.innerHTML = `<div class="fl">${c.flag}</div><div class="nm">${t('countries')[i]}</div><div class="st">⭐ ${ctryStars(i)}/${LEVELS * 3}</div>`;
    d.onclick = () => { SFX.tic(); if (!ctryOpen(i)) return toast(t('lock')); openLevels(i); };
    L.appendChild(d);
  });
  updCoins(); show('sMap');
}
let CI = 0, LV = 1;
function openLevels(ci) {
  CI = ci; $('#tLv').textContent = COUNTRIES[ci].flag + ' ' + t('countries')[ci];
  const G = $('#lvGrid'); G.innerHTML = '';
  for (let l = 1; l <= LEVELS; l++) {
    const open = l === 1 || S.stars[lvKey(ci, l - 1)];
    const st = S.stars[lvKey(ci, l)] || 0;
    const d = document.createElement('div'); d.className = 'lv' + (open ? '' : ' lock') + (l === LEVELS ? ' boss' : '');
    d.innerHTML = open ? `${l === LEVELS ? '🎉' : l}<small>${'★'.repeat(st)}${'☆'.repeat(3 - st)}</small>` : '🔒';
    d.onclick = () => { SFX.tic(); if (!open) return toast(t('locked')); startDay(ci, l); };
    G.appendChild(d);
  }
  updCoins(); show('sLv');
}

/* ───────────── PEDIDOS ───────────── */
function makeOrder(ci, lv, k) {
  const C = COUNTRIES[ci];
  const pool = ci === 0 ? C.ings : C.ings.concat(shuffle(COUNTRIES[ci - 1].ings).slice(0, 1));
  // pedidos de receta famosa en los niveles 3 y 6
  if ((lv === 3 && k === 1) || (lv === LEVELS && k === 0) || (lv === LEVELS && k === 3)) {
    const r = C.recipes[(lv === 3 ? 0 : k === 0 ? 1 : 0)];
    return { recipe: r, need: { ...r.need }, noSauce: !!r.noSauce, extraCheese: r.id === 'fugazzeta' };
  }
  const n = Math.min(3, 1 + Math.floor((lv - 1 + k * .5) / 2));
  const ings = shuffle(pool).slice(0, n);
  const need = {};
  ings.forEach(i => { need[i] = (lv >= 2 && Math.random() < .25 + lv * .06) ? ri(2, 5) : 0; });
  return { need, noSauce: lv >= 4 && Math.random() < .18, extraCheese: Math.random() < .15 };
}
function orderText(o) {
  const L = LANG; let h = `<b>${pick(t('hi'))}</b><br>`;
  if (o.recipe) {
    h += t('recipeWant')(nm(o.recipe.name)) + `<br><i>${o.recipe.clue[L]}</i>`;
  } else {
    h += t('want') + '<br>' + Object.entries(o.need).map(([i, n]) => `• ${n ? '<b>' + n + '</b> × ' : ''}${pick(ING[i][L].slice(1))}`).join('<br>');
  }
  if (o.noSauce && !o.recipe) h += `<br><b>${t('noSauce')}</b>`;
  if (o.recipe && o.noSauce) h += `<br><b>${t('noSauce')}</b>`;
  if (o.extraCheese) h += `<br><b>${t('extraCheese')}</b>`;
  return h;
}

/* ───────────── DÍA ───────────── */
let DAY = null;
function startDay(ci, lv) {
  CI = ci; LV = lv; const nCust = lv === LEVELS ? 4 : 3;
  DAY = { ci, lv, n: nCust, k: 0, scores: [], coins: 0 };
  $('#sceneBg').style.backgroundImage = `url(img/bg_${COUNTRIES[ci].id}.jpg)`;
  $('#sceneBg').style.backgroundColor = COUNTRIES[ci].col;
  show('sGame'); resize(); updCoins(); nextCustomer();
}
function custSrc(ci, k) { return `img/c_${COUNTRIES[ci].id}${(k % 3) + 1}.png`; }
function nextCustomer() {
  const d = DAY; d.order = makeOrder(d.ci, d.lv, d.k);
  $('#dayTxt').textContent = (d.lv === LEVELS ? t('party') : `${t('day')} ${d.lv}`);
  $('#custCount').textContent = `${t('cust')} ${d.k + 1}/${d.n}`;
  const cu = $('#cust'), im = $('#custImg');
  const idx = (d.k + d.lv) % 3;
  im.style.display = ''; $('#custFace').style.display = 'none';
  im.onerror = () => { im.style.display = 'none'; const f = $('#custFace'); f.textContent = pick(['🧑‍🍳', '👩', '🧔', '👵', '👦', '👧', '🧑', '👨‍🦰']); f.style.display = 'block'; };
  im.src = `img/c_${COUNTRIES[d.ci].id}${idx + 1}.png`;
  cu.classList.add('away'); cu.classList.remove('happy');
  $('#bubble').classList.add('hide');
  setTimeout(() => { cu.classList.remove('away'); SFX.plop(); }, 80);
  setTimeout(() => { $('#bubTxt').innerHTML = orderText(d.order); $('#bubHint').innerHTML = ''; $('#bubble').classList.remove('hide'); }, 500);
  // tutorial: primer cliente del juego, mostrar pista gratis
  if (d.ci === 0 && d.lv === 1 && d.k === 0) setTimeout(() => showHint(true), 900);
  resetPizza(); setStep(0);
}
function showHint(free) {
  if (!DAY) return; const o = DAY.order;
  if ($('#bubHint').innerHTML) return;
  if (!free) { if (S.coins < 15) return toast(t('noCoins')); S.coins -= 15; save(); updCoins(); SFX.coin(); }
  $('#bubHint').innerHTML = Object.entries(o.need).map(([i, n]) => `<span>${n ? n + '× ' : ''}${ingName(i)}</span>`).join('');
}

/* ───────────── COCINA (canvas) ───────────── */
const cv = $('#cv'), cx = cv.getContext('2d');
let W = 0, H = 0, CX = 0, CY = 0, R = 0, DPR = 1;
const G = 34; // grilla de cobertura
let P = null; // pizza actual
function resetPizza() {
  P = { r: .38, acc: 0, sauce: new Uint8Array(G * G), cheese: new Uint8Array(G * G), sauceDots: [], cheeseDots: [], tops: [], bake: 0, baking: false, cuts: [], toss: 0, tossed: false, step: 0, sel: null };
}
function resize() {
  const r = cv.getBoundingClientRect(); DPR = Math.min(2, devicePixelRatio || 1);
  W = r.width; H = r.height; cv.width = W * DPR; cv.height = H * DPR; cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  CX = W / 2; CY = H / 2 + 6; R = Math.min(W * .44, H * .44);
}
addEventListener('resize', () => { if ($('#sGame').classList.contains('on')) resize(); });

const STEP_IC = ['🫓', '🍅', '🧀', '🫒', '🔥', '🔪'];
function setStep(s) {
  P.step = s;
  $('#steps').innerHTML = STEP_IC.map((e, i) => `<span class="${i < s ? 'done' : i === s ? 'on' : ''}" title="${t('steps')[i]}">${i < s ? '✓' : e}</span>`).join('');
  let tip = t('tips')[s]; if (s === 1 && DAY.order.noSauce) tip = t('noSauceTip');
  $('#tip').textContent = tip; $('#tip').style.opacity = 1; clearTimeout(setStep.t); setStep.t = setTimeout(() => $('#tip').style.opacity = .0, 4200);
  const bar = $('#bar'); bar.innerHTML = '';
  if (s === 3) {
    const C = COUNTRIES[DAY.ci]; const list = [...new Set(C.ings.concat(DAY.ci > 0 ? COUNTRIES[DAY.ci - 1].ings : []).concat(Object.keys(DAY.order.need)))];
    list.forEach((id, i) => {
      const b = document.createElement('div'); b.className = 'ing'; b.dataset.id = id;
      b.appendChild(icon(id, 40)); const sm = document.createElement('small'); sm.textContent = ingName(id); b.appendChild(sm);
      b.onclick = () => { SFX.tic(); P.sel = id; $$('.ing').forEach(x => x.classList.toggle('sel', x === b)); };
      bar.appendChild(b);
    });
  }
  $('#bUndo').style.visibility = (s === 3 || s === 5) ? 'visible' : 'hidden';
  const nb = $('#bNext'); nb.textContent = s === 3 ? t('bake') : s === 4 ? t('take') : s === 5 ? t('serve') : t('next');
  if (s === 4) startBake();
  updNext();
}
function updNext() {
  const s = P.step; let ok = true;
  if (s === 0) ok = P.r > .8;
  if (s === 3) ok = P.tops.length > 0;
  if (s === 5) ok = P.cuts.length >= 1;
  $('#bNext').disabled = !ok;
  $$('.ing').forEach(b => { const n = P.tops.filter(x => x.t === b.dataset.id).length; let e = b.querySelector('.n'); if (n) { if (!e) { e = document.createElement('span'); e.className = 'n'; b.appendChild(e); } e.textContent = n; } else if (e) e.remove(); });
}
function cover(arr) { let tot = 0, on = 0; for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const dx = (x + .5) / G * 2 - 1, dy = (y + .5) / G * 2 - 1; if (dx * dx + dy * dy < .82 * .82) { tot++; if (arr[y * G + x]) on++; } } return on / tot; }
function paint(arr, nx, ny, rad) { for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const dx = (x + .5) / G * 2 - 1, dy = (y + .5) / G * 2 - 1; if ((dx - nx) ** 2 + (dy - ny) ** 2 < rad * rad) arr[y * G + x] = 1; } }

// entrada táctil
let ptr = null;
function local(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
cv.addEventListener('pointerdown', e => {
  e.preventDefault(); ac(); const [x, y] = local(e); ptr = { x, y, x0: x, y0: y, t0: performance.now(), a: Math.atan2(y - CY, x - CX), last: performance.now() };
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  if (P.step === 3) placeTop(x, y);
  if (P.step === 1 || P.step === 2) smear(x, y);
}, { passive: false });
cv.addEventListener('pointermove', e => {
  if (!ptr) return; e.preventDefault(); const [x, y] = local(e);
  if (P.step === 0) {
    const d = Math.hypot(x - CX, y - CY); const a = Math.atan2(y - CY, x - CX);
    if (d > R * .15) { let da = a - ptr.a; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; P.acc += Math.abs(da); P.r = Math.min(1, .38 + .62 * P.acc / (Math.PI * 5)); if (Math.random() < .08) SFX.tic(); updNext(); }
    ptr.a = a;
  }
  if (P.step === 1 || P.step === 2) smear(x, y);
  ptr.x = x; ptr.y = y;
}, { passive: false });
const up = e => {
  if (!ptr) return; const [x, y] = local(e); const dt = performance.now() - ptr.t0;
  if (P.step === 0 && !P.tossed && P.r > .6 && ptr.y0 - y > H * .22 && dt < 380) { P.toss = 1; P.tossed = true; SFX.swish(); if (!S.tossed) { S.tossed = 1; } S.coins += 5; save(); updCoins(); toast(t('tossed')); }
  if (P.step === 5) tryCut(ptr.x0, ptr.y0, x, y);
  ptr = null;
};
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', () => ptr = null);

function smear(x, y) {
  const nx = (x - CX) / (R * P.r), ny = (y - CY) / (R * P.r); if (nx * nx + ny * ny > 1.05) return;
  if (P.step === 1) { paint(P.sauce, nx, ny, .2); P.sauceDots.push([nx, ny, rnd(.13, .2)]); if (Math.random() < .2) noise(.05, .015, 800); }
  else { paint(P.cheese, nx, ny, .22); for (let i = 0; i < 5; i++) P.cheeseDots.push([nx + rnd(-.16, .16), ny + rnd(-.16, .16), rnd(0, 6.28)]); if (Math.random() < .2) noise(.04, .012, 4000); }
}
function placeTop(x, y) {
  if (!P.sel) { toast(t('tips')[3]); return; }
  const nx = (x - CX) / (R * P.r), ny = (y - CY) / (R * P.r); if (nx * nx + ny * ny > .8) return;
  P.tops.push({ t: P.sel, x: nx, y: ny, rot: rnd(0, 6.28), s: rnd(.9, 1.15), born: performance.now() }); SFX.plop(); updNext();
}
function tryCut(x0, y0, x1, y1) {
  const len = Math.hypot(x1 - x0, y1 - y0); if (len < R * .9) return;
  // distancia del centro a la recta
  const d = Math.abs((y1 - y0) * CX - (x1 - x0) * CY + x1 * y0 - y1 * x0) / len; if (d > R * .3) return;
  if (P.cuts.length >= 4) return;
  let a = Math.atan2(y1 - y0, x1 - x0); a = ((a % Math.PI) + Math.PI) % Math.PI;
  P.cuts.push({ a, born: performance.now() }); SFX.swish(); updNext();
}
$('#bUndo').onclick = () => { SFX.tic(); if (P.step === 3) P.tops.pop(); if (P.step === 5) P.cuts.pop(); updNext(); };
$('#bNext').onclick = () => {
  SFX.tic(); const s = P.step;
  if (s === 4) { stopBake(); return; }
  if (s === 5) { serve(); return; }
  setStep(s + 1);
};
$('#bHint').onclick = () => { SFX.tic(); if ($('#bubHint').innerHTML) return; pop(`<h2>💡</h2><p>${t('hintCost')}</p><div class="btns"><button class="btn" id="pNo">${t('no')}</button><button class="btn go" id="pYes">OK</button></div>`); $('#pNo').onclick = unpop; $('#pYes').onclick = () => { unpop(); showHint(false); }; };

// horno
let bakeT0 = 0, BAKE_MS = 5200;
function startBake() { P.baking = true; P.bake = 0; bakeT0 = performance.now(); SFX.sizzle(); bakeLoop.s = setInterval(() => { if (P.baking) SFX.sizzle(); }, 650); }
function stopBake() {
  P.baking = false; clearInterval(bakeLoop.s);
  const b = P.bake; toast(b < .5 ? t('raw') : b > .92 ? t('burnt') : (b > .62 && b < .82) ? t('golden') : '👍');
  setStep(5);
}
function bakeLoop() {}

/* ───────────── RENDER ───────────── */
function draw(now) {
  requestAnimationFrame(draw);
  if (!$('#sGame').classList.contains('on') || !P) return;
  if (P.baking) { P.bake = Math.min(1.2, (now - bakeT0) / BAKE_MS); if (P.bake >= 1.2) stopBake(); }
  cx.clearRect(0, 0, W, H);
  let tossY = 0, tossRot = 0;
  if (P.toss > 0) { P.toss -= .018; const k = Math.max(0, P.toss); tossY = -Math.sin((1 - k) * Math.PI) * H * .45; tossRot = (1 - k) * Math.PI * 4; }
  const rr = R * P.r;
  cx.save(); cx.translate(CX, CY + tossY);
  // tabla
  if (!tossY) { cx.fillStyle = '#0003'; cx.beginPath(); cx.ellipse(6, 10, R * 1.04, R * .98, 0, 0, 7); cx.fill(); }
  cx.fillStyle = '#d9a35f'; cx.beginPath(); cx.arc(0, 0, R * 1.03, 0, 7); cx.fill(); cx.strokeStyle = '#b07a3a'; cx.lineWidth = 3; cx.stroke();
  cx.rotate(tossRot);
  const b = P.bake;
  // masa
  const dough = b < .4 ? '#f4dfb4' : b < .8 ? mix('#f4dfb4', '#e3a45a', (b - .4) / .4) : mix('#e3a45a', '#5a3417', Math.min(1, (b - .8) / .35));
  cx.fillStyle = dough; cx.beginPath();
  for (let i = 0; i <= 40; i++) { const a = i / 40 * 6.283, w = 1 + Math.sin(a * 5 + 1) * .012 + Math.sin(a * 3) * .01; const px = Math.cos(a) * rr * w, py = Math.sin(a) * rr * w; i ? cx.lineTo(px, py) : cx.moveTo(px, py); }
  cx.closePath(); cx.fill();
  // borde
  cx.strokeStyle = b < .4 ? '#e6c98e' : mix('#e6c98e', '#8a4b1c', Math.min(1, (b - .4) / .6)); cx.lineWidth = rr * .09; cx.beginPath(); cx.arc(0, 0, rr * .94, 0, 7); cx.stroke();
  // salsa
  cx.save(); cx.beginPath(); cx.arc(0, 0, rr * .88, 0, 7); cx.clip();
  cx.fillStyle = b > .85 ? '#9a2a14' : '#d63a1f';
  for (const [x, y, s] of P.sauceDots) { cx.beginPath(); cx.arc(x * rr, y * rr, s * rr, 0, 7); cx.fill(); }
  // queso
  for (const [x, y, a] of P.cheeseDots) {
    const melt = Math.min(1, b / .7);
    cx.fillStyle = b > .9 ? '#c98a3a' : mix('#fff6c8', '#ffd55c', melt);
    cx.save(); cx.translate(x * rr, y * rr); cx.rotate(a);
    if (melt < .5) { cx.fillRect(-rr * .03, -rr * .006, rr * .06, rr * .013); }
    else { cx.beginPath(); cx.ellipse(0, 0, rr * (.035 + melt * .03), rr * (.018 + melt * .02), 0, 0, 7); cx.fill(); }
    cx.restore();
  }
  if (b > .55 && b < 1.1) { cx.fillStyle = 'rgba(160,80,20,' + Math.min(.35, (b - .55)) + ')'; for (let i = 0; i < 18; i++) { const a = i * 2.3, d = (i * .37 % 1) * .8; cx.beginPath(); cx.arc(Math.cos(a) * d * rr, Math.sin(a) * d * rr, rr * .025, 0, 7); cx.fill(); } }
  cx.restore();
  // ingredientes
  const sc = rr / 82;
  for (const p of P.tops) { const age = Math.min(1, (now - p.born) / 180); piece(cx, p.t, p.x * rr, p.y * rr, sc * p.s * (1.4 - .4 * age) * 1.15, p.rot, 3); if (b > .9) { cx.fillStyle = 'rgba(40,20,0,' + (b - .9) + ')'; cx.beginPath(); cx.arc(p.x * rr, p.y * rr, 9 * sc, 0, 7); cx.fill(); } }
  // cortes
  for (const c of P.cuts) { const k = Math.min(1, (now - c.born) / 200); cx.strokeStyle = '#5a2a0a99'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(-Math.cos(c.a) * rr * k, -Math.sin(c.a) * rr * k); cx.lineTo(Math.cos(c.a) * rr * k, Math.sin(c.a) * rr * k); cx.stroke(); }
  cx.restore();
  // horno
  if (P.step === 4) drawOven(now);
  // guía de masa
  if (P.step === 0 && P.r < .8) { const a = now / 400; cx.strokeStyle = '#fff8'; cx.lineWidth = 3; cx.setLineDash([8, 10]); cx.beginPath(); cx.arc(CX, CY, R * .62, a, a + 4.5); cx.stroke(); cx.setLineDash([]); cx.font = '30px sans-serif'; cx.fillText('👆', CX + Math.cos(a + 4.5) * R * .62 - 14, CY + Math.sin(a + 4.5) * R * .62 + 10); }
  if (P.step === 0) { cx.fillStyle = '#0006'; cx.fillRect(W * .2, H - 12, W * .6, 7); cx.fillStyle = P.r > .8 ? '#7fe07a' : '#ffd23f'; cx.fillRect(W * .2, H - 12, W * .6 * Math.min(1, (P.r - .38) / .62), 7); }
  if (P.step === 1 || P.step === 2) { const cvg = cover(P.step === 1 ? P.sauce : P.cheese); cx.fillStyle = '#0006'; cx.fillRect(W * .2, H - 12, W * .6, 7); cx.fillStyle = cvg > .7 ? '#7fe07a' : '#ffd23f'; cx.fillRect(W * .2, H - 12, W * .6 * Math.min(1, cvg), 7); }
}
function drawOven(now) {
  cx.save();
  // arco de ladrillo
  const ow = W * .96, oh = H * .98; cx.fillStyle = '#0008'; cx.fillRect(0, 0, W, H);
  cx.translate(CX, CY);
  cx.fillStyle = '#8f3b1d'; cx.beginPath(); cx.arc(0, R * .2, R * 1.25, Math.PI, 0); cx.lineTo(R * 1.25, R * 1.15); cx.lineTo(-R * 1.25, R * 1.15); cx.fill();
  cx.strokeStyle = '#6a2812'; cx.lineWidth = 2; for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; cx.beginPath(); cx.moveTo(Math.cos(a) * R * 1.05, R * .2 + Math.sin(a) * R * 1.05); cx.lineTo(Math.cos(a) * R * 1.25, R * .2 + Math.sin(a) * R * 1.25); cx.stroke(); }
  cx.fillStyle = '#1a0a04'; cx.beginPath(); cx.arc(0, R * .2, R * 1.03, Math.PI, 0); cx.lineTo(R * 1.03, R * 1.15); cx.lineTo(-R * 1.03, R * 1.15); cx.fill();
  // fuego
  for (let i = 0; i < 7; i++) { const x = (i - 3) * R * .28, f = Math.sin(now / 120 + i) * .2 + .8; const g = cx.createRadialGradient(x, R * .95, 2, x, R * .95, R * .35 * f); g.addColorStop(0, '#fff3a0'); g.addColorStop(.4, '#ff9a1f'); g.addColorStop(1, '#ff3a0000'); cx.fillStyle = g; cx.beginPath(); cx.arc(x, R * .95, R * .35 * f, 0, 7); cx.fill(); }
  cx.restore();
  // pizza dentro (redibujada pequeña)
  cx.save(); cx.translate(CX, CY + R * .1); cx.scale(.78, .5); const rr = R * P.r; const b = P.bake;
  cx.fillStyle = b < .4 ? '#f4dfb4' : b < .8 ? mix('#f4dfb4', '#e3a45a', (b - .4) / .4) : mix('#e3a45a', '#4a2a12', Math.min(1, (b - .8) / .35)); cx.beginPath(); cx.arc(0, 0, rr, 0, 7); cx.fill();
  cx.fillStyle = P.cheeseDots.length ? mix('#fff6c8', b > .9 ? '#a86a2a' : '#ffcc4a', Math.min(1, b / .75)) : (P.sauceDots.length ? '#d63a1f' : 'transparent'); cx.beginPath(); cx.arc(0, 0, rr * .86, 0, 7); cx.fill();
  const sc = rr / 82; for (const p of P.tops) piece(cx, p.t, p.x * rr, p.y * rr, sc * 1.1, p.rot, 3);
  cx.restore();
  // medidor
  const mx = W * .1, mw = W * .8, my = H - 44;
  cx.fillStyle = '#000a'; cx.beginPath(); cx.roundRect(mx - 4, my - 4, mw + 8, 26, 13); cx.fill();
  const gr = cx.createLinearGradient(mx, 0, mx + mw, 0); gr.addColorStop(0, '#f4dfb4'); gr.addColorStop(.5, '#ffd23f'); gr.addColorStop(.62, '#ff9a1f'); gr.addColorStop(.82, '#ff9a1f'); gr.addColorStop(.9, '#7a3a12'); gr.addColorStop(1, '#222'); cx.fillStyle = gr; cx.beginPath(); cx.roundRect(mx, my, mw, 18, 9); cx.fill();
    const z0 = mx + mw * (.62 / 1.2), z1 = mx + mw * (.82 / 1.2); cx.strokeStyle = '#7fe07a'; cx.lineWidth = 3; cx.beginPath(); cx.roundRect(z0, my - 3, z1 - z0, 24, 6); cx.stroke();
  const nx = mx + mw * Math.min(1, P.bake / 1.2); cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(nx, my - 4); cx.lineTo(nx - 8, my - 16); cx.lineTo(nx + 8, my - 16); cx.fill();
}
function mix(a, b, k) { k = Math.max(0, Math.min(1, k)); const pa = [1, 3, 5].map(i => parseInt(a.substr(i, 2), 16)), pb = [1, 3, 5].map(i => parseInt(b.substr(i, 2), 16)); return 'rgb(' + pa.map((v, i) => Math.round(v + (pb[i] - v) * k)).join(',') + ')'; }
requestAnimationFrame(draw);

/* ───────────── PUNTAJE ───────────── */
function score() {
  const o = DAY.order; const cnt = {}; P.tops.forEach(p => cnt[p.t] = (cnt[p.t] || 0) + 1);
  let ingS = 0; const req = Object.entries(o.need);
  for (const [i, n] of req) { const c = cnt[i] || 0; if (n) ingS += c === n ? 1 : Math.abs(c - n) === 1 ? .6 : c ? .3 : 0; else ingS += c >= 3 ? 1 : c === 2 ? .85 : c === 1 ? .6 : 0; }
  ingS /= req.length; const wrong = Object.keys(cnt).filter(i => !(i in o.need)).length; ingS = Math.max(0, ingS - wrong * .3);
  const sc = cover(P.sauce); const sauceS = o.noSauce ? (sc < .08 ? 1 : Math.max(0, 1 - sc * 2)) : Math.min(1, sc / .75);
  const cc = cover(P.cheese); const cheeseS = o.extraCheese ? Math.min(1, cc / .9) : Math.min(1, cc / .7);
  const b = P.bake; const bakeS = (b >= .62 && b <= .82) ? 1 : b < .62 ? Math.max(0, 1 - (.62 - b) * 2.4) : Math.max(0, 1 - (b - .82) * 3);
  let cutS = 0; if (P.cuts.length) { const a = P.cuts.map(c => c.a).sort((x, y) => x - y); const n = a.length; const ideal = Math.PI / n; let err = 0; for (let i = 0; i < n; i++) { const g = (i < n - 1 ? a[i + 1] - a[i] : a[0] + Math.PI - a[i]); err += Math.abs(g - ideal); } cutS = Math.max(0, 1 - err / Math.PI * 1.6) * (n >= 2 ? 1 : .6); }
  const parts = [ingS, sauceS, cheeseS, bakeS, cutS], wts = [45, 15, 10, 15, 15];
  const tot = Math.round(parts.reduce((s, v, i) => s + v * wts[i], 0));
  return { tot, parts, ingS };
}
function serve() {
  const r = score(); const o = DAY.order;
  const stars = r.tot >= 85 && r.ingS > .8 ? 3 : r.tot >= 65 ? 2 : r.tot >= 40 ? 1 : 0;
  const tip = stars === 3 ? ri(8, 14) : stars === 2 ? ri(3, 6) : 0; const coins = 8 + Math.round(r.tot / 8) + tip;
  DAY.scores.push(stars); DAY.coins += coins; S.coins += coins; save(); updCoins();
  const say = pick(t(stars === 3 ? 'great' : stars === 2 ? 'good' : stars === 1 ? 'ok' : 'bad'));
  $('#bubTxt').innerHTML = `<b style="font-size:18px">${say}</b>`; $('#bubHint').innerHTML = '';
  if (stars >= 2) { $('#cust').classList.add('happy'); SFX.win(); } else SFX.bad();
  let newRec = '';
  if (o.recipe && stars >= 2 && !S.album[o.recipe.id]) { S.album[o.recipe.id] = 1; save(); newRec = `<p>📖 <b>${t('newRecipe')}</b><br>${nm(o.recipe.name)}</p>`; }
  const rows = t('rows').map((n, i) => `<div><span>${n}</span><span>${'●'.repeat(Math.round(r.parts[i] * 5))}${'○'.repeat(5 - Math.round(r.parts[i] * 5))}</span></div>`).join('');
  const last = DAY.k + 1 >= DAY.n;
  setTimeout(() => {
    pop(`<div class="stars">${[0, 1, 2].map(i => `<i class="${i < stars ? '' : 'off'}" style="animation-delay:${i * .15}s">⭐</i>`).join('')}</div><h2>${say}</h2><div class="rows">${rows}<div><span>${t('tipT')}</span><span>+${tip} 🪙</span></div></div><p><b>+${coins} 🪙</b></p>${newRec}<div class="btns"><button class="btn go" id="pGo">${last ? t('cont') : t('nextCust')}</button></div>`);
    for (let i = 0; i < stars; i++) setTimeout(SFX.star, 200 + i * 150);
    $('#pGo').onclick = () => { unpop(); SFX.tic(); DAY.k++; if (last) endDay(); else nextCustomer(); };
  }, 700);
}
function endDay() {
  const d = DAY; const avg = d.scores.reduce((a, b) => a + b, 0) / d.scores.length; const st = avg >= 2.5 ? 3 : avg >= 1.6 ? 2 : avg >= .8 ? 1 : 0;
  const key = lvKey(d.ci, d.lv); if (st > (S.stars[key] || 0)) S.stars[key] = st; save();
  const passed = st > 0;
  pop(`<h2>${passed ? t('dayDone') : '😕'}</h2><div class="stars">${[0, 1, 2].map(i => `<i class="${i < st ? '' : 'off'}" style="animation-delay:${i * .15}s">⭐</i>`).join('')}</div><p>+${d.coins} 🪙</p><div class="btns"><button class="btn" id="pMap">${t('toMap')}</button>${passed && d.lv < LEVELS ? `<button class="btn go" id="pNext">${t('cont')}</button>` : `<button class="btn go" id="pRe">${t('retry')}</button>`}</div>`);
  if (passed) SFX.win();
  $('#pMap').onclick = () => { unpop(); openLevels(d.ci); };
  const pn = $('#pNext'); if (pn) pn.onclick = () => { unpop(); startDay(d.ci, d.lv + 1); };
  const pr = $('#pRe'); if (pr) pr.onclick = () => { unpop(); startDay(d.ci, d.lv); };
}

/* ───────────── ÁLBUM ───────────── */
function miniPizza(r) {
  const c = document.createElement('canvas'); c.width = c.height = 128; c.style.width = c.style.height = '64px'; const x = c.getContext('2d');
  x.translate(64, 64); x.fillStyle = '#e3a45a'; x.beginPath(); x.arc(0, 0, 58, 0, 7); x.fill(); if (!r.noSauce) { x.fillStyle = '#d63a1f'; x.beginPath(); x.arc(0, 0, 50, 0, 7); x.fill(); }
  x.fillStyle = '#ffd55c'; x.beginPath(); x.arc(0, 0, 47, 0, 7); x.fill();
  const ids = Object.keys(r.need); let k = 0; for (let i = 0; i < 9; i++) { const id = ids[i % ids.length]; const a = i * 2.4, d = 12 + (i % 3) * 12; piece(x, id, Math.cos(a) * d, Math.sin(a) * d, 1.2, a, i); k++; }
  return c;
}
function openAlbum() {
  const items = ALL_RECIPES.map(r => { const has = S.album[r.id]; return `<div class="recipe${has ? '' : ' lock'}" data-r="${r.id}"><span class="slot"></span><div><b>${COUNTRIES.find(c => c.id === r.c).flag} ${has ? nm(r.name) : '???'}</b><br><small>${has ? r.clue[LANG] : ''}</small></div></div>`; }).join('');
  pop(`<h2>${t('albumT')}</h2><div class="albumList">${items}</div><div class="btns"><button class="btn" id="pClose">${t('close')}</button></div>`);
  $$('.recipe').forEach(d => { const r = ALL_RECIPES.find(x => x.id === d.dataset.r); d.querySelector('.slot').replaceWith(miniPizza(r)); });
  $('#pClose').onclick = unpop;
}

/* ───────────── BOTONES ───────────── */
$('#bPlay').onclick = () => { SFX.tic(); ac(); openMap(); };
$('#bAlbum').onclick = () => { SFX.tic(); openAlbum(); };
$('#bMapBack').onclick = () => { SFX.tic(); show('sMenu'); };
$('#bLvBack').onclick = () => { SFX.tic(); openMap(); };
$('#bQuit').onclick = () => { SFX.tic(); pop(`<p>${t('quit')}</p><div class="btns"><button class="btn" id="pNo">${t('no')}</button><button class="btn go" id="pYes">${t('yes')}</button></div>`); $('#pNo').onclick = unpop; $('#pYes').onclick = () => { unpop(); P.baking = false; clearInterval(bakeLoop.s); openLevels(CI); }; };
$$('.langs button').forEach(b => b.onclick = () => { SFX.tic(); LANG = b.dataset.l; S.lang = LANG; save(); applyLang(); });
document.addEventListener('contextmenu', e => e.preventDefault());
applyLang(); updCoins();
window.ptDebug = { S, COUNTRIES, startDay, get P() { return P; }, score };
