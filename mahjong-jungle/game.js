(function () {
"use strict";
/* ================= Mahjong Jungle: Mahjong Puzzle =================
   Mahjong solitario: tocá dos fichas iguales y libres para sacarlas.
   Una ficha está libre si no tiene nada encima y tiene libre el lado izquierdo o el derecho.
   Los tableros se generan "al revés" (sacando pares libres de la figura completa), así que siempre tienen solución. */

const $ = s => document.querySelector(s);
const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

/* ---------- textos ---------- */
const TX = {
  es: { daily: "Desafío diario", classic: "Clásico", journey: "Viaje", level: "Nivel {n}", play: "Jugar nivel {n}", achievements: "Logros", ranking: "Ranking",
    tilesLeft: "{n} fichas", score: "{n} pts", win: "¡Nivel superado!", winDaily: "¡Desafío completado!", winClassic: "¡Tablero limpio!", next: "Siguiente nivel", map: "Mapa", home: "Inicio",
    again: "Jugar otra", noMoves: "Sin movimientos", noMovesSub: "No quedan pares libres. Mezclá las fichas para seguir.", shuffleFree: "Mezclar gratis", retry: "Reintentar",
    settings: "Ajustes", sound: "Sonido", vibration: "Vibración", language: "Idioma", paused: "Pausa", resume: "Seguir", leave: "Salir", restart: "Reiniciar nivel",
    combo: "Combo x{n}", great: "¡Genial!", perfect: "¡Perfecto!", points: "Puntos", best: "Récord", newBest: "¡Nuevo récord!",
    dailyDone: "Ya completaste el desafío de hoy. ¡Volvé mañana!", streak: "Racha: {n} días", noHint: "No hay pares libres", needVideo: "Mirá un video para conseguir otra ayuda",
    getMore: "Conseguir +1", watch: "▶ Ver video", rotate: "Gira el teléfono para jugar",
    howto: "Tocá dos fichas iguales que estén libres (sin nada encima y con un lado libre). Limpiá todo el tablero. Las flores combinan entre sí y las estaciones también." },
  en: { daily: "Daily challenge", classic: "Classic", journey: "Journey", level: "Level {n}", play: "Play level {n}", achievements: "Achievements", ranking: "Leaderboard",
    tilesLeft: "{n} tiles", score: "{n} pts", win: "Level complete!", winDaily: "Challenge complete!", winClassic: "Board cleared!", next: "Next level", map: "Map", home: "Home",
    again: "Play again", noMoves: "No more moves", noMovesSub: "There are no free pairs left. Shuffle the tiles to keep going.", shuffleFree: "Free shuffle", retry: "Retry",
    settings: "Settings", sound: "Sound", vibration: "Vibration", language: "Language", paused: "Paused", resume: "Resume", leave: "Quit", restart: "Restart level",
    combo: "Combo x{n}", great: "Great!", perfect: "Perfect!", points: "Points", best: "Best", newBest: "New best!",
    dailyDone: "You already beat today's challenge. Come back tomorrow!", streak: "Streak: {n} days", noHint: "No free pairs", needVideo: "Watch a video to get another booster",
    getMore: "Get +1", watch: "▶ Watch video", rotate: "Rotate your phone to play",
    howto: "Tap two identical free tiles (nothing on top and one side open). Clear the whole board. Flowers match each other, and so do seasons." },
  pt: { daily: "Desafio diário", classic: "Clássico", journey: "Jornada", level: "Nível {n}", play: "Jogar nível {n}", achievements: "Conquistas", ranking: "Ranking",
    tilesLeft: "{n} peças", score: "{n} pts", win: "Nível concluído!", winDaily: "Desafio concluído!", winClassic: "Tabuleiro limpo!", next: "Próximo nível", map: "Mapa", home: "Início",
    again: "Jogar de novo", noMoves: "Sem movimentos", noMovesSub: "Não há pares livres. Embaralhe as peças para continuar.", shuffleFree: "Embaralhar grátis", retry: "Tentar de novo",
    settings: "Ajustes", sound: "Som", vibration: "Vibração", language: "Idioma", paused: "Pausa", resume: "Continuar", leave: "Sair", restart: "Reiniciar nível",
    combo: "Combo x{n}", great: "Ótimo!", perfect: "Perfeito!", points: "Pontos", best: "Recorde", newBest: "Novo recorde!",
    dailyDone: "Você já completou o desafio de hoje. Volte amanhã!", streak: "Sequência: {n} dias", noHint: "Não há pares livres", needVideo: "Assista a um vídeo para ganhar outra ajuda",
    getMore: "Ganhar +1", watch: "▶ Ver vídeo", rotate: "Gire o celular para jogar",
    howto: "Toque em duas peças iguais que estejam livres (nada por cima e um lado livre). Limpe todo o tabuleiro. As flores combinam entre si e as estações também." }
};

/* ---------- estado guardado ---------- */
const SK = "mahjongjungle.v1";
const S = Object.assign({ lang: null, sound: true, vib: true, level: 1, stars: {}, best: 0, ach: {}, matches: 0, daily: {}, dstreak: 0, dlast: "" }, (() => { try { return JSON.parse(localStorage.getItem(SK) || "{}"); } catch (e) { return {}; } })());
if (!S.lang) { const l = (navigator.language || "en").slice(0, 2); S.lang = TX[l] ? l : "en"; }
const store = () => { try { localStorage.setItem(SK, JSON.stringify(S)); } catch (e) {} };
const t = (k, v) => { let s = (TX[S.lang] || TX.en)[k] || TX.en[k] || k; if (v) for (const x in v) s = s.replace("{" + x + "}", v[x]); return s; };
function applyLang() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
  $("#lblPlay").textContent = t("play", { n: S.level });
  requestAnimationFrame(() => fitText());
}

/* ---------- azar con semilla ---------- */
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
const shuffleArr = (a, R) => { for (let i = a.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* ---------- fichas ---------- */
const NORMAL = ["d1","d2","d3","d4","d5","d6","d7","d8","d9","b1","b2","b3","b4","b5","b6","b7","b8","b9","n1","n2","n3","n4","n5","n6","n7","n8","n9","wE","wS","wW","wN","dR","dG","dW","coin","lantern","fan"];
const FLOWERS = ["f1","f2","f3","f4"], SEASONS = ["s1","s2","s3","s4"];
const keyOf = f => f[0] === "f" && f !== "fan" ? "F" : f[0] === "s" ? "S" : f;
const IMG = f => "img/tiles/" + f + ".webp";

/* ---------- figuras (cada letra X = una ficha en la capa de abajo) ---------- */
const SHAPES = [
  ["XXXX", "XXXX", "XXXX", "XXXX"],
  ["XXXXX", "XXXXX", "XXXXX", "XXXXX", "XXXXX"],
  [" XXX ", "XXXXX", "XXXXX", "XXXXX", " XXX "],
  ["  X  ", " XXX ", "XXXXX", " XXX ", "  X  "],
  [" XX XX ", "XXXXXXX", "XXXXXXX", " XXXXX ", "  XXX  ", "   X   "],
  ["XXXXXX", "X XX X", "XXXXXX", "XXXXXX", "X XX X", "XXXXXX"],
  ["  XX  ", " XXXX ", "XXXXXX", "XXXXXX", " XXXX ", "  XX  "],
  ["X    X", "XX  XX", "XXXXXX", "XXXXXX", "XX  XX", "X    X"],
  [" XXXX ", "XXXXXX", "XX  XX", "XX  XX", "XXXXXX", " XXXX "],
  ["XXX XXX", "XXX XXX", " XXXXX ", " XXXXX ", "XXX XXX", "XXX XXX"],
  ["   XX   ", "  XXXX  ", " XXXXXX ", "XXXXXXXX", "XXXXXXXX", " XXXXXX ", "  XXXX  ", "   XX   "],
  ["XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX", "XXXXXX"],
  [" X  X ", "XXXXXX", "XXXXXX", " XXXX ", "XXXXXX", "XXXXXX", " X  X "],
  ["XX  XX", "XXXXXX", " XXXX ", " XXXX ", "XXXXXX", "XX  XX"],
  ["  XXX  ", " XXXXX ", "XXXXXXX", "XXXXXXX", "XXXXXXX", " XXXXX ", "  XXX  "],
  ["XXXXXXX", "XXXXXXX", "XX   XX", "XX   XX", "XXXXXXX", "XXXXXXX"],
  [" XXXXX ", "XXXXXXX", "XXXXXXX", "XXXXXXX", "XXXXXXX", "XXXXXXX", " XXXXX "],
  ["XXX  XXX", "XXXXXXXX", " XXXXXX ", "  XXXX  ", " XXXXXX ", "XXXXXXXX", "XXX  XXX"],
];
/* arma las capas: cada capa nueva va sobre la anterior, a veces corrida media ficha (efecto pirámide) */
function buildLayout(shape, layers, half) {
  const H = shape.length, W = Math.max(...shape.map(r => r.length)), pos = [];
  let cells = new Set(); for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) if (shape[r][c] === "X") cells.add(c * 2 + "," + r * 2);
  let z = 0;
  while (cells.size && z < layers) {
    cells.forEach(k => { const [x, y] = k.split(",").map(Number); pos.push({ x, y, z }); });
    const nx = new Set(), has = (x, y) => cells.has(x + "," + y);
    cells.forEach(k => {
      const [x, y] = k.split(",").map(Number);
      if (half) { if (has(x + 2, y) && has(x, y + 2) && has(x + 2, y + 2)) nx.add((x + 1) + "," + (y + 1)); }
      else if (has(x - 2, y) && has(x + 2, y) && has(x, y - 2) && has(x, y + 2)) nx.add(k);
    });
    cells = nx; z++;
  }
  return pos;
}
/* datos de cada nivel: figura, capas y cuántos tipos de ficha (menos tipos = más fácil) */
function levelSpec(n) {
  const R = rng(n * 7919 + 13);
  // cantidad de fichas buscada: sube de a poco y después varía entre tableros grandes
  const target = n <= 40 ? Math.min(140, 14 + n * 3) : 90 + (R() * 54 | 0);
  const cands = [];
  for (let si = 0; si < SHAPES.length; si++) for (const half of [false, true]) for (let L = 1; L <= 6; L++) {
    if (n <= 3 && half) continue;
    const c = buildLayout(SHAPES[si], L, half).length;
    if (c <= 144) cands.push({ si, half, L, d: Math.abs(c - target) + R() * 6 });
  }
  cands.sort((a, b) => a.d - b.d);
  const pick = cands[Math.min(cands.length - 1, R() * Math.min(5, cands.length) | 0)];
  return { shape: pick.si, layers: pick.L, half: pick.half, kinds: Math.min(36, 5 + Math.floor(n * 1.1)), seed: n * 104729 + 7 };
}
/* ---------- reglas ---------- */
function makeIndex(tiles) { const m = new Map(); tiles.forEach(T => { if (T.alive) m.set(T.x + "," + T.y + "," + T.z, T); }); return m; }
function isFree(T, tiles) {
  let left = false, right = false;
  for (const o of tiles) {
    if (!o.alive || o === T) continue;
    const dy = Math.abs(o.y - T.y), dx = Math.abs(o.x - T.x);
    if (o.z === T.z + 1 && dx < 2 && dy < 2) return false;
    if (o.z === T.z && dy < 2) { if (o.x === T.x - 2) left = true; else if (o.x === T.x + 2) right = true; }
  }
  return !(left && right);
}
const freeTiles = tiles => tiles.filter(T => T.alive && isFree(T, tiles));

/* genera pares que siempre se pueden resolver: saca de a dos fichas libres hasta vaciar */
function solvablePairs(positions, R) {
  for (let tries = 0; tries < 80; tries++) {
    const ts = positions.map((p, i) => ({ x: p.x, y: p.y, z: p.z, i, alive: true })), pairs = [];
    let ok = true, left = ts.length;
    while (left) {
      const fr = freeTiles(ts);
      if (fr.length < 2) { ok = false; break; }
      shuffleArr(fr, R);
      fr.sort((a, b) => b.z - a.z);
      const top = fr.filter(T => T.z >= fr[0].z - 1);
      const a = top[R() * top.length | 0]; const rest = fr.filter(T => T !== a);
      const b = rest[R() * Math.min(rest.length, 6) | 0];
      a.alive = b.alive = false; left -= 2; pairs.push([a.i, b.i]);
    }
    if (ok) return pairs;
  }
  return null;
}
function facePool(kinds, R) {
  const base = shuffleArr(NORMAL.slice(), R).slice(0, Math.max(3, kinds - (kinds > 12 ? 2 : 0)));
  if (kinds > 12) base.push("F", "S");
  return base;
}
function dealFaces(nPairs, kinds, R) {
  const pool = facePool(kinds, R), out = [];
  let fi = 0, si = 0;
  for (let i = 0; i < nPairs; i++) {
    const k = pool[i % pool.length];
    if (k === "F") out.push([FLOWERS[fi++ % 4], FLOWERS[fi++ % 4]]);
    else if (k === "S") out.push([SEASONS[si++ % 4], SEASONS[si++ % 4]]);
    else out.push([k, k]);
  }
  return shuffleArr(out, R);
}
function makeBoard(spec) {
  const R = rng(spec.seed);
  let pos = buildLayout(SHAPES[spec.shape], spec.layers, spec.half), pairs = null;
  pos.sort((a, b) => a.z - b.z);
  if (pos.length > 144) pos = pos.slice(0, 144);
  if (pos.length % 2) pos.pop();
  for (let k = 0; k < 12 && !(pairs = solvablePairs(pos, R)); k++) pos = pos.slice(0, pos.length - 2);
  if (!pairs) { pos = buildLayout(SHAPES[spec.shape], 1, false); if (pos.length % 2) pos.pop(); pairs = solvablePairs(pos, R); }
  const faces = dealFaces(pairs.length, spec.kinds, R);
  const tiles = pos.map((p, i) => ({ id: i, x: p.x, y: p.y, z: p.z, f: "", alive: true }));
  pairs.forEach((pr, i) => { tiles[pr[0]].f = faces[i][0]; tiles[pr[1]].f = faces[i][1]; });
  return tiles;
}
/* mezclar: reparte de nuevo las caras que quedan, también siempre con solución */
function reshuffle(tiles, R) {
  const alive = tiles.filter(T => T.alive);
  const pos = alive.map(T => ({ x: T.x, y: T.y, z: T.z }));
  const pairs = solvablePairs(pos, R); if (!pairs) return false;
  const byKey = {}; alive.forEach(T => (byKey[keyOf(T.f)] = byKey[keyOf(T.f)] || []).push(T.f));
  const fpairs = []; for (const k in byKey) { const a = byKey[k]; for (let i = 0; i + 1 < a.length; i += 2) fpairs.push([a[i], a[i + 1]]); }
  shuffleArr(fpairs, R);
  pairs.forEach((pr, i) => { alive[pr[0]].f = fpairs[i][0]; alive[pr[1]].f = fpairs[i][1]; });
  return true;
}
function findPair(tiles) {
  const fr = freeTiles(tiles), seen = {};
  for (const T of fr) { const k = keyOf(T.f); if (seen[k]) return [seen[k], T]; seen[k] = T; }
  return null;
}

/* ---------- pantallas ---------- */
let G = null;
function show(id) { document.querySelectorAll(".screen").forEach(s => s.hidden = s.id !== id); if (id === "map") drawMap(); if (id === "home") applyLang(); requestAnimationFrame(() => fitText()); }

/* ---------- mapa ---------- */
function drawMap() {
  const path = $("#mapPath"), sc = $("#mapScroll"); path.innerHTML = "";
  const W = sc.clientWidth || innerWidth, segH = W * 1920 / 1080, perSeg = 8;
  const total = Math.max(S.level + 12, 40), segs = Math.ceil(total / perSeg);
  path.style.height = segs * segH + "px";
  for (let s = 0; s < segs; s++) { const b = mk("div", "mapbg" + (s % 2 ? " flip" : "")); b.style.top = (segs - 1 - s) * segH + "px"; b.style.height = segH + 1 + "px"; path.appendChild(b); }
  let cur = null;
  for (let n = 1; n <= total; n++) {
    const s = Math.floor((n - 1) / perSeg), i = (n - 1) % perSeg;
    const y = (segs - s) * segH - (i + .5) * segH / perSeg;
    const x = W * (.5 + .3 * Math.sin((n - 1) * .9));
    const d = mk("button", "node" + (n < S.level ? " done" : n === S.level ? " cur" : " lock"), String(n));
    d.style.left = x + "px"; d.style.top = y + "px";
    if (n < S.level) { const st = mk("div", "st"); for (let k = 0; k < 3; k++) { const im = mk("img"); im.src = "img/ui/star.webp"; if (k >= (S.stars[n] || 1)) im.style.filter = "grayscale(1) brightness(.5)"; st.appendChild(im); } d.appendChild(st); }
    if (n <= S.level) d.onclick = () => { sfx("tap"); startLevel(n); };
    path.appendChild(d); if (n === S.level) cur = y;
  }
  $("#btnPlayLevel span").textContent = t("play", { n: S.level });
  requestAnimationFrame(() => { sc.scrollTop = Math.max(0, cur - sc.clientHeight * .6); });
}

/* ---------- partida ---------- */
const BOOST = { hint: 3, undo: 3, shuffle: 2 };
function startLevel(n) { begin({ mode: "level", level: n, spec: levelSpec(n) }); }
function startDaily() {
  const d = todayKey(); if (S.daily[d]) { panelMsg(t("daily"), t("dailyDone")); return; }
  const R = rng(+d.replace(/-/g, ""));
  begin({ mode: "daily", day: d, spec: { shape: R() * SHAPES.length | 0, layers: 4, half: R() < .5, kinds: 30, seed: +d.replace(/-/g, "") } });
}
function startClassic() { const s = Date.now() & 0x7fffffff, R = rng(s); begin({ mode: "classic", spec: { shape: 10 + (R() * 8 | 0), layers: 5, half: R() < .5, kinds: 36, seed: s } }); }
function todayKey() { const d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function begin(o) {
  closePanel();
  G = Object.assign({ tiles: makeBoard(o.spec), sel: null, undo: [], score: 0, combo: 0, lastT: 0, used: 0, boost: { ...BOOST }, over: false, best: 0 }, o);
  show("game"); renderBoard(true); hud(); sfx("start"); breakAdLater();
}
function breakAdLater() { setTimeout(() => { try { breakAd(); } catch (e) {} }, 400); }
function hud() {
  const left = G.tiles.filter(T => T.alive).length;
  $("#hudTitle").textContent = G.mode === "level" ? t("level", { n: G.level }) : G.mode === "daily" ? t("daily") : t("classic");
  $("#hudLeft").textContent = t("tilesLeft", { n: left });
  $("#hudScore").textContent = t("score", { n: G.score });
  for (const k in G.boost) { const b = $("#c" + k[0].toUpperCase() + k.slice(1)); b.textContent = G.boost[k] > 0 ? G.boost[k] : "▶"; b.classList.toggle("ad", G.boost[k] <= 0); }
}

/* dibujo del tablero */
let geo = null;
function renderBoard(anim) {
  const board = $("#board"), wrap = $("#boardWrap"); board.innerHTML = "";
  const alive = G.tiles.filter(T => T.alive);
  const all = G.tiles;
  const minX = Math.min(...all.map(T => T.x)), maxX = Math.max(...all.map(T => T.x)), minY = Math.min(...all.map(T => T.y)), maxY = Math.max(...all.map(T => T.y)), maxZ = Math.max(...all.map(T => T.z));
  const cols = (maxX - minX) / 2 + 1, rows = (maxY - minY) / 2 + 1;
  const AR = 296 / 216, SX = .9, SY = .82, OX = .075, OY = .07;
  const Wp = wrap.clientWidth - 22, Hp = wrap.clientHeight - 14;
  // ancho de ficha que entra en los dos sentidos
  const wByW = Wp / (cols * SX + (1 - SX) + maxZ * OX), wByH = Hp / (AR * (rows * SY + (1 - SY) + maxZ * OY));
  const w = Math.min(wByW, wByH, 120), h = w * AR;
  const bw = w * (cols * SX + (1 - SX) + maxZ * OX), bh = h * (rows * SY + (1 - SY) + maxZ * OY);
  const ox = (wrap.clientWidth - bw) / 2 + maxZ * OX * w, oy = (wrap.clientHeight - bh) / 2 + maxZ * OY * h;
  geo = { w, h, SX, SY, OX, OY, ox, oy, minX, minY };
  board.style.width = wrap.clientWidth + "px"; board.style.height = wrap.clientHeight + "px";
  const order = alive.slice().sort((a, b) => a.z - b.z || a.y - b.y || a.x - b.x);
  order.forEach((T, i) => {
    const e = mk("div", "tile"); T.el = e;
    const p = tilePos(T);
    e.style.cssText = `left:${p.x}px;top:${p.y}px;width:${w}px;height:${h}px;background-image:url(${IMG(T.f)});z-index:${i + 1}`;
    if (anim) { e.style.opacity = 0; e.style.transform = "translateY(-30px) scale(.8)"; setTimeout(() => { e.style.transition = "opacity .3s,transform .35s cubic-bezier(.2,1.4,.4,1)"; e.style.opacity = 1; e.style.transform = ""; setTimeout(() => e.style.transition = "", 400); }, 8 * i + 60 * T.z); }
    e.addEventListener("pointerdown", ev => { ev.preventDefault(); tap(T); });
    board.appendChild(e);
  });
  shade();
}
function tilePos(T) { const g = geo; return { x: g.ox + (T.x - g.minX) / 2 * g.w * g.SX - T.z * g.OX * g.w, y: g.oy + (T.y - g.minY) / 2 * g.h * g.SY - T.z * g.OY * g.h }; }
function shade() { G.tiles.forEach(T => { if (T.alive && T.el) T.el.classList.toggle("dim", !isFree(T, G.tiles)); }); }

function tap(T) {
  if (G.over || !T.alive) return;
  clearHint();
  if (!isFree(T, G.tiles)) { T.el.classList.remove("shake"); void T.el.offsetWidth; T.el.classList.add("shake"); sfx("back"); vib(15); return; }
  if (G.sel === T) { T.el.classList.remove("sel"); G.sel = null; sfx("tap"); return; }
  if (G.sel && keyOf(G.sel.f) === keyOf(T.f)) { match(G.sel, T); return; }
  if (G.sel) G.sel.el.classList.remove("sel");
  G.sel = T; T.el.classList.add("sel"); sfx("pick"); vib(8);
}
function match(a, b) {
  G.sel = null; a.alive = b.alive = false; G.undo.push([a.id, b.id]);
  const now = Date.now(); G.combo = now - G.lastT < 4000 ? G.combo + 1 : 1; G.lastT = now;
  const pts = 10 * G.combo; G.score += pts; S.matches = (S.matches || 0) + 1; store();
  // las dos fichas vuelan juntas y explotan
  const pa = tilePos(a), pb = tilePos(b), mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
  [a, b].forEach(T => { const e = T.el; e.classList.remove("sel"); e.style.zIndex = 999; e.classList.add("gone"); e.style.transform = `translate(${mx - parseFloat(e.style.left)}px,${my - parseFloat(e.style.top)}px) scale(.6)`; setTimeout(() => e.remove(), 340); });
  setTimeout(() => burst(mx + geo.w / 2, my + geo.h / 2, pts), 260);
  sfx("clear", 1, { streak: G.combo });
  vib(25);
  if (G.combo >= 3) toast(t("combo", { n: G.combo }));
  if (G.combo === 3 || G.combo === 5) voz("bien"); else if (G.combo >= 7 && G.combo % 2) voz("muy");
  logro("first_match"); if (G.combo >= 5) logro("combo5"); if (G.combo >= 10) logro("combo10");
  if (S.matches >= 500) logro("matches500"); if (S.matches >= 2000) logro("matches2000");
  hud(); shade(); saveGame();
  if (!G.tiles.some(T => T.alive)) { setTimeout(win, 650); return; }
  if (!findPair(G.tiles)) setTimeout(noMoves, 600);
}
function burst(x, y, pts) {
  const fx = $("#fx");
  for (let i = 0; i < 14; i++) { const s = mk("div", "spark"); const an = Math.random() * 6.28, d = 30 + Math.random() * 60; s.style.left = x + "px"; s.style.top = y + "px"; fx.appendChild(s);
    s.animate([{ transform: "translate(-50%,-50%) scale(1)", opacity: 1 }, { transform: `translate(${Math.cos(an) * d - 5}px,${Math.sin(an) * d - 5}px) scale(.2)`, opacity: 0 }], { duration: 520 + Math.random() * 300, easing: "cubic-bezier(.2,.8,.4,1)" }).onfinish = () => s.remove(); }
  const p = mk("div", "pop", "+" + pts); p.style.left = x + "px"; p.style.top = y + "px"; p.style.fontSize = Math.max(22, geo.w * .45) + "px"; fx.appendChild(p);
  p.animate([{ transform: "translate(-50%,-50%) scale(.6)", opacity: 0 }, { transform: "translate(-50%,-90%) scale(1.1)", opacity: 1, offset: .3 }, { transform: "translate(-50%,-180%) scale(1)", opacity: 0 }], { duration: 900 }).onfinish = () => p.remove();
}
let toastT = 0;
function toast(s) { const e = $("#toast"); e.textContent = s; e.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("on"), 900); }

/* ayudas */
function clearHint() { G && G.tiles.forEach(T => T.el && T.el.classList.remove("hint")); }
function useBoost(k, fn) {
  if (G.over) return;
  if (G.boost[k] > 0) { if (fn() !== false) { G.boost[k]--; G.used++; hud(); } return; }
  boostVideo(k);
}
function boostVideo(k) {
  panel(p => {
    const x = mk("button", "x", "✕"); x.onclick = closePanel; p.appendChild(x);
    p.appendChild(mk("h2", null, t("getMore")));
    const im = mk("img"); im.src = "img/ui/i-" + k + ".webp"; im.style.width = "96px"; p.appendChild(im);
    p.appendChild(mk("p", null, t("needVideo")));
    p.appendChild(btn("green", t("watch"), async () => { const ok = await rewardAd(); closePanel(); if (ok) { G.boost[k]++; hud(); } else toast(ax("noVideo")); }));
  });
}
function doHint() {
  const pr = findPair(G.tiles); if (!pr) { toast(t("noHint")); return false; }
  pr.forEach(T => T.el.classList.add("hint")); sfx("tap");
}
function doUndo() {
  const last = G.undo.pop(); if (!last) return false;
  last.forEach(id => G.tiles[id].alive = true); G.score = Math.max(0, G.score - 10); G.combo = 0;
  if (G.sel) { G.sel = null; } renderBoard(false); hud(); sfx("back");
}
function doShuffle(free) {
  const R = rng(Date.now() & 0x7fffffff);
  if (!reshuffle(G.tiles, R)) return false;
  G.sel = null; sfx("start");
  G.tiles.forEach(T => { if (T.alive && T.el) T.el.animate([{ transform: "rotate(0) scale(1)" }, { transform: "rotate(" + (Math.random() * 30 - 15) + "deg) scale(.7)" }, { transform: "rotate(0) scale(1)" }], { duration: 450 }); });
  setTimeout(() => { renderBoard(false); saveGame(); }, 250);
}
function noMoves() {
  if (G.over) return;
  panel(p => {
    p.appendChild(mk("h2", null, t("noMoves")));
    const im = mk("img"); im.src = "img/ui/i-shuffle.webp"; im.style.width = "110px"; p.appendChild(im);
    p.appendChild(mk("p", null, t("noMovesSub")));
    p.appendChild(btn("green", t("shuffleFree"), () => { closePanel(); doShuffle(true); }));
    p.appendChild(btn("orange", t("retry"), () => restart()));
  });
  sfx("over");
}
function restart() { const o = { mode: G.mode, level: G.level, day: G.day, spec: G.spec }; clearSave(); begin(o); }

/* fin del nivel */
function win() {
  G.over = true; clearSave();
  const stars = G.used === 0 ? 3 : G.used <= 2 ? 2 : 1;
  let title = t("win");
  if (G.mode === "level") {
    S.stars[G.level] = Math.max(S.stars[G.level] || 0, stars);
    if (G.level === S.level) S.level++;
    [5, 10, 25, 50, 100, 200].forEach(n => { if (G.level >= n) logro("lv" + n); });
    if (stars === 3) logro("nohelp");
    const tot = Object.values(S.stars).reduce((a, b) => a + b, 0); if (tot >= 50) logro("stars50");
    subirRanking();
  } else if (G.mode === "daily") {
    title = t("winDaily"); S.daily[G.day] = 1;
    const y = new Date(Date.now() - 864e5); const yk = y.getFullYear() + "-" + String(y.getMonth() + 1).padStart(2, "0") + "-" + String(y.getDate()).padStart(2, "0");
    S.dstreak = S.dlast === yk ? (S.dstreak || 0) + 1 : 1; S.dlast = G.day;
    logro("daily1"); if (S.dstreak >= 7) logro("daily7");
  } else { title = t("winClassic"); if (G.score > (S.best || 0)) { S.best = G.score; G.newBest = true; } logro("classic1"); }
  store();
  sfx(G.mode === "daily" ? "daily" : "win"); voz("nivel", .7, true); vib([20, 40, 20, 40, 60]);
  afterGame();
  panel(p => {
    p.appendChild(mk("h2", null, title));
    const st = mk("div", "stars"); for (let i = 0; i < 3; i++) { const im = mk("img", i === 1 ? "mid" : ""); im.src = "img/ui/star.webp"; if (i < stars) { im.classList.add("on"); im.style.animationDelay = (.25 + i * .25) + "s"; } st.appendChild(im); } p.appendChild(st);
    p.appendChild(mk("div", "big-num", G.score + " " + t("points").toLowerCase()));
    if (G.mode === "classic") p.appendChild(mk("p", null, (G.newBest ? "👑 " + t("newBest") : t("best") + ": " + S.best)));
    if (G.mode === "daily") p.appendChild(mk("p", null, t("streak", { n: S.dstreak })));
    if (G.mode === "level") { p.appendChild(btn("green", t("next"), () => startLevel(S.level))); p.appendChild(btn("orange", t("map"), () => { closePanel(); show("map"); })); }
    else if (G.mode === "classic") { p.appendChild(btn("green", t("again"), startClassic)); p.appendChild(btn("orange", t("home"), () => { closePanel(); show("home"); })); }
    else p.appendChild(btn("green", t("home"), () => { closePanel(); show("home"); }));
    p.appendChild(rateLink());
  });
}

/* guardar partida a medias */
const GK = "mahjongjungle.game";
function saveGame() { if (!G || G.over) return; try { localStorage.setItem(GK, JSON.stringify({ mode: G.mode, level: G.level, day: G.day, spec: G.spec, score: G.score, used: G.used, boost: G.boost, undo: G.undo, tiles: G.tiles.map(T => [T.x, T.y, T.z, T.f, T.alive ? 1 : 0]) })); } catch (e) {} }
function clearSave() { try { localStorage.removeItem(GK); } catch (e) {} }
function loadSaved(mode, level) {
  try { const s = JSON.parse(localStorage.getItem(GK) || "null"); if (!s || s.mode !== mode || (mode === "level" && s.level !== level)) return null; return s; } catch (e) { return null; }
}
const _startLevel = startLevel;
startLevel = function (n) {
  const s = loadSaved("level", n);
  if (!s) return _startLevel(n);
  closePanel();
  G = { mode: "level", level: n, spec: s.spec, tiles: s.tiles.map((a, i) => ({ id: i, x: a[0], y: a[1], z: a[2], f: a[3], alive: !!a[4] })), sel: null, undo: s.undo || [], score: s.score || 0, combo: 0, lastT: 0, used: s.used || 0, boost: s.boost || { ...BOOST }, over: false };
  show("game"); renderBoard(true); hud(); breakAdLater();
};

/* ---------- ventanas ---------- */
function panel(build) { const p = $("#panel"); p.innerHTML = ""; p.className = ""; build(p); $("#modal").hidden = false; fitText(p); requestAnimationFrame(() => fitText(p)); }
/* achica el texto que no entra en su botón o cinta (todos los idiomas y pantallas) */
function fitText(root) {
  const tw = k => { const r = document.createRange(); r.selectNodeContents(k); const rs = [...r.getClientRects()]; return rs.length ? Math.max(...rs.map(x => x.width)) : 0; };
  (root || document).querySelectorAll(".pbtn, #panel h2").forEach(b => {
    if (!b.offsetParent) return;
    const isH = b.matches("h2");
    const kids = isH ? [b] : [...b.children].filter(k => k.matches("span,small"));
    kids.forEach(k => { k.style.fontSize = ""; k.style.whiteSpace = ""; k.style.lineHeight = ""; k.style.maxWidth = ""; });
    const W = b.clientWidth * (isH ? .74 : .86), H = b.clientHeight * .88;
    const f0 = kids.map(k => parseFloat(getComputedStyle(k).fontSize));
    let wrapped = false;
    for (let i = 0; i < 16; i++) {
      const tooWide = kids.some(k => tw(k) > W + 1);
      const tooTall = kids.reduce((a, k) => a + k.getBoundingClientRect().height, 0) > H;
      if (!tooWide && !(tooTall && !isH)) break;
      const cur = parseFloat(getComputedStyle(kids[0]).fontSize);
      if (!isH && !wrapped && cur < f0[0] * .8) { wrapped = true; kids.forEach((k, j) => { k.style.fontSize = f0[j] * .8 + "px"; k.style.whiteSpace = "normal"; k.style.lineHeight = "1.05"; k.style.maxWidth = W + "px"; }); continue; }
      kids.forEach(k => k.style.fontSize = (parseFloat(getComputedStyle(k).fontSize) * .94).toFixed(1) + "px");
    }
  });
}
let closePanel = () => { $("#modal").hidden = true; };
function btn(cls, txt, fn) {
  if (cls === "wood") { const b = mk("button", "link-btn", txt); b.onclick = () => { sfx("tap"); fn(); }; return b; }
  const b = mk("button", "pbtn " + cls); b.appendChild(mk("span", null, txt)); b.onclick = () => { sfx("tap"); fn(); }; return b;
}
function panelMsg(title, msg) { panel(p => { const x = mk("button", "x", "✕"); x.onclick = closePanel; p.appendChild(x); p.appendChild(mk("h2", null, title)); p.appendChild(mk("p", null, msg)); p.appendChild(btn("green", "OK", closePanel)); }); }
function sw(label, key) { const r = mk("div", "row"); r.appendChild(mk("span", null, label)); const s = mk("button", "switch" + (S[key] ? " on" : "")); s.onclick = () => { S[key] = !S[key]; s.classList.toggle("on", S[key]); store(); sfx("tap"); }; r.appendChild(s); return r; }
function settings() {
  panel(p => {
    p.classList.add("set");
    const x = mk("button", "x", "✕"); x.onclick = closePanel; p.appendChild(x);
    p.appendChild(mk("h2", null, t("settings")));
    const r = mk("div", "row"); r.appendChild(mk("span", null, t("language"))); const sel = mk("select");
    [["en", "English"], ["es", "Español"], ["pt", "Português"]].forEach(([v, l]) => { const o = mk("option", null, l); o.value = v; if (v === S.lang) o.selected = true; sel.appendChild(o); });
    sel.onchange = () => { S.lang = sel.value; store(); applyLang(); settings(); paintFree(); if (G && !$("#game").hidden) hud(); if (!$("#map").hidden) drawMap(); }; r.appendChild(sel); p.appendChild(r);
    p.appendChild(sw(t("sound"), "sound")); p.appendChild(sw(t("vibration"), "vib"));
    p.appendChild(mk("div", "sep"));
    p.appendChild(btn("green", ax("rate"), openPlay));
    if (AD.owned) p.appendChild(mk("p", null, ax("owned")));
    else if (BIL() || adTest) { const b = btn("orange", ax("remove") + " · " + price, buyNoAds); p.appendChild(b); const rr = mk("button", "link-btn", ax("restore")); rr.onclick = () => { sfx("tap"); restoreNoAds(); }; p.appendChild(rr); }
    p.appendChild(mk("p", "howto", t("howto")));
  });
}
function pauseMenu() {
  panel(p => {
    p.appendChild(mk("h2", null, t("paused")));
    p.appendChild(btn("green", t("resume"), closePanel));
    if (G.mode !== "classic") p.appendChild(btn("orange", t("restart"), restart));
    p.appendChild(btn("orange", t("leave"), () => { saveGame(); closePanel(); show(G.mode === "level" ? "map" : "home"); }));
    p.appendChild(btn("wood", t("settings"), settings));
  });
}

/* ---------- botones ---------- */
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act; vib(6);
  if (a === "settings") { sfx("tap"); settings(); }
  else if (a === "journey") { sfx("tap"); show("map"); }
  else if (a === "daily") { sfx("tap"); startDaily(); }
  else if (a === "classic") { sfx("tap"); startClassic(); }
  else if (a === "home") { sfx("tap"); show("home"); }
  else if (a === "pause") { sfx("tap"); pauseMenu(); }
  else if (a === "hint") useBoost("hint", doHint);
  else if (a === "undo") useBoost("undo", doUndo);
  else if (a === "shuffle") useBoost("shuffle", doShuffle);
});
$("#btnPlayLevel").onclick = () => { sfx("tap"); startLevel(S.level); };
$("#modal").addEventListener("click", e => { if (e.target.id === "modal" && !(G && G.over && !$("#game").hidden)) closePanel(); });

/* ---------- pantalla completa y orientación ---------- */
function onResize() {
  const h = (window.visualViewport && visualViewport.height) || innerHeight;
  document.documentElement.style.setProperty("--app-h", h + "px");
  $("#rotate").hidden = !(innerWidth > innerHeight * 1.15 && innerHeight < 560);
  if (G && !$("#game").hidden) renderBoard(false);
  fitText();
}
window.addEventListener("resize", onResize); window.visualViewport && visualViewport.addEventListener("resize", onResize);
try { screen.orientation && screen.orientation.lock && screen.orientation.lock("portrait").catch(() => {}); } catch (e) {}
document.addEventListener("visibilitychange", () => { if (document.hidden) saveGame(); });

/* ---------- intro: precarga de imágenes ---------- */
(function intro() {
  onResize(); applyLang();
  const list = [...NORMAL, ...FLOWERS, ...SEASONS].map(IMG).concat(["img/map.webp", "img/ui/panel.webp", "img/ui/ribbon.webp", "img/ui/star.webp", "img/ui/btn-green.webp", "img/ui/btn-orange.webp"]);
  let done = 0; const fill = $("#loadFill"), t0 = Date.now();
  const fin = () => { const wait = Math.max(0, 1600 - (Date.now() - t0)); setTimeout(() => { show("home"); const m = /[?&]nivel=(\d+)/.exec(location.search); if (m) startLevel(+m[1]); }, wait); };
  list.forEach(src => { const im = new Image(); im.onload = im.onerror = () => { done++; fill.style.width = (done / list.length * 100) + "%"; if (done === list.length) fin(); }; im.src = src; });
  setTimeout(() => { if (!$("#intro").hidden) fin(); }, 6000);
})();
window.__mj = { makeBoard, levelSpec, SHAPES, buildLayout, findPair, freeTiles, get G() { return G; }, S, ui: () => ({ win, noMoves, settings, pauseMenu, freePanel, ratePanel, show, startLevel, applyLang }) };

/* ---------- Google Play Juegos: logros y ranking (los ID se completan al crear los logros en Play Console) ---------- */
const LOGROS = { first_match: "CgkIm5eD1_IDEAIQCA", combo5: "CgkIm5eD1_IDEAIQCQ", combo10: "CgkIm5eD1_IDEAIQDw", nohelp: "CgkIm5eD1_IDEAIQBw", lv5: "CgkIm5eD1_IDEAIQDQ", lv10: "CgkIm5eD1_IDEAIQAA", lv25: "CgkIm5eD1_IDEAIQAw", lv50: "CgkIm5eD1_IDEAIQBA",
  lv100: "CgkIm5eD1_IDEAIQDg", lv200: "CgkIm5eD1_IDEAIQDA", daily1: "CgkIm5eD1_IDEAIQAg", daily7: "CgkIm5eD1_IDEAIQAQ", matches500: "CgkIm5eD1_IDEAIQBg", matches2000: "CgkIm5eD1_IDEAIQCg", classic1: "CgkIm5eD1_IDEAIQCw", stars50: "CgkIm5eD1_IDEAIQBQ" };
const RANKING = "CgkIm5eD1_IDEAIQEA";
const IOS = (() => { try { const C = window.Capacitor; return !!(C && C.isNativePlatform && C.isNativePlatform() && C.getPlatform() === "ios"); } catch (e) { return false; } })();
if (IOS) { for (const k in LOGROS) LOGROS[k] = "mjj_" + k; } // en iPhone: Game Center
const RANK_ID = IOS ? "mjj_levels" : RANKING;
const PGS = () => { try { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.PlayGames ? C.Plugins.PlayGames : null; } catch (e) { return null; } };
let pgsOk = false;
function logro(k) { if (!S.ach) S.ach = {}; if (!S.ach[k]) { S.ach[k] = 1; store(); } const P = PGS(); if (P && pgsOk && LOGROS[k]) P.unlockAchievement({ id: LOGROS[k] }).catch(() => {}); }
function subirRanking() { const P = PGS(); if (P && pgsOk && RANKING && S.level > 1) P.submitScore({ id: RANK_ID, score: S.level - 1 }).catch(() => {}); }
function subirTodo() { const P = PGS(); if (!P || !pgsOk) return; for (const k in (S.ach || {})) if (LOGROS[k]) P.unlockAchievement({ id: LOGROS[k] }).catch(() => {}); subirRanking(); }
async function conectarPGS(forzar) { const P = PGS(); if (!P) return false; try { const r = forzar ? await P.signIn() : await P.check(); pgsOk = !!(r && r.signedIn); } catch (e) { pgsOk = false; } if (pgsOk) subirTodo(); return pgsOk; }
async function abrirPGS(que) { const P = PGS(); if (!P) return; sfx("tap"); if (!pgsOk && !(await conectarPGS(true))) return; try { que === "ranking" ? await P.showLeaderboard({ id: RANK_ID }) : await P.showAchievements(); } catch (e) {} }
(function () { if (!PGS()) return; $("#pgsRow").hidden = false; $("#btnLogros").onclick = () => abrirPGS("logros"); $("#btnRanking").onclick = () => abrirPGS("ranking"); conectarPGS(false).then(ok => { if (!ok) conectarPGS(true); }); })();

/* ---------- sonidos (los mismos de Wood Blast) ---------- */
let AC = null;
function ac() { if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (AC && AC.state === "suspended") AC.resume(); return AC; }
function knock(a, when, f, dur, vol) { // golpe de madera: ruido filtrado + tono corto
  const n = a.sampleRate * dur | 0, buf = a.createBuffer(1, n, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 4);
  const src = a.createBufferSource(); src.buffer = buf;
  const bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = f * 4; bp.Q.value = 3;
  const g = a.createGain(); g.gain.value = vol;
  src.connect(bp).connect(g).connect(a.destination); src.start(when);
  const o = a.createOscillator(), og = a.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f, when); o.frequency.exponentialRampToValueAtTime(f * .8, when + dur);
  og.gain.setValueAtTime(vol * .9, when); og.gain.exponentialRampToValueAtTime(.001, when + dur);
  o.connect(og).connect(a.destination); o.start(when); o.stop(when + dur + .02);
}
function marimba(a, when, f, vol) {
  [1, 4, 10].forEach((m, i) => { const o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.value = f * m;
    const v = vol / (1 + i * 2.5); g.gain.setValueAtTime(0, when); g.gain.linearRampToValueAtTime(v, when + .005); g.gain.exponentialRampToValueAtTime(.0008, when + (i ? .12 : .45));
    o.connect(g).connect(a.destination); o.start(when); o.stop(when + .5); });
}
/* sonidos grabados: levantar y poner la pieza (recortados justo donde empieza el golpe) */
const BUF = {};
function loadSamples() { const a = ac(); if (!a || loadSamples.done) return; loadSamples.done = true;
  ["pick", "tap", "back", "clear1", "clear2", "clear3", "combo", "perfect", "gem", "win", "daily", "record", "over", "start"].forEach(n => fetch("sfx/" + n + ".mp3").then(r => r.arrayBuffer()).then(b => a.decodeAudioData(b)).then(d => { BUF[n] = d; }).catch(() => {})); }
/* voces de festejo: solo en momentos especiales, con pausa entre una y otra y sin repetir la misma seguida */
const VOZ = { bien: ["great", "awesome", "superb", "grand", "wicked"], muy: ["epic", "crazy", "insane", "thrilling"], top: ["unimaginable", "sublime", "magnificent"], record: ["memorable"], nivel: ["magnificent", "superb", "grand", "awesome"] };
let vozLast = 0, vozPrev = "";
function loadVoces() { const a = ac(); if (!a || loadVoces.done) return; loadVoces.done = true;
  [...new Set(Object.values(VOZ).flat())].forEach(n => fetch("sfx/voz/" + n + ".mp3").then(r => r.arrayBuffer()).then(b => a.decodeAudioData(b)).then(d => { BUF["v_" + n] = d; }).catch(() => {})); }
function voz(tipo, delay, force) {
  if (!S.sound) return; const a = ac(); if (!a) return; loadVoces();
  const now = Date.now(); if (!force && now - vozLast < 6000) return;
  const opts = VOZ[tipo].filter(n => n !== vozPrev && BUF["v_" + n]); if (!opts.length) return;
  const n = opts[Math.random() * opts.length | 0]; vozPrev = n; vozLast = now;
  sample(a, "v_" + n, .75, delay == null ? .3 : delay);
}
function sample(a, n, vol, delay, rate) { const b = BUF[n]; if (!b) return false; const s = a.createBufferSource(), g = a.createGain(); s.buffer = b; g.gain.value = vol; if (rate) s.playbackRate.value = rate; s.connect(g).connect(a.destination); s.start(a.currentTime + (delay || 0)); return true; }
document.addEventListener("pointerdown", () => { loadSamples(); loadVoces(); }, { once: true });
function sfx(k, n, o) {
  if (!S.sound) return; const a = ac(); if (!a) return; const T = a.currentTime + .005; loadSamples(); o = o || {};
  if (k === "pick") { if (!sample(a, "pick", .2)) knock(a, T, 520, .05, .12); }
  else if (k === "place") { if (!sample(a, "pick", .1)) knock(a, T, 240, .09, .15); }
  else if (k === "back") { if (!sample(a, "back", .3)) knock(a, T, 300, .07, .15); }
  else if (k === "tap") { if (!sample(a, "tap", .35)) knock(a, T, 600, .04, .15); }
  else if (k === "clear") {
    // 1, 2 o 3+ líneas: cada uno su marimba; las rachas suben el tono de a poco
    const rate = 1 + .05 * Math.min(6, Math.max(0, (o.streak || 1) - 1));
    if (!sample(a, "clear" + Math.min(3, n || 1), .6, 0, rate)) { const sc = [523, 659, 784, 1047, 1319, 1568]; for (let i = 0; i < Math.min(6, 2 + (n || 1) * 2); i++) marimba(a, T + i * .065, sc[i], .22); }
    if (o.perfect) sample(a, "perfect", .6, .15);
    else if ((n || 1) >= 3 || (o.streak || 0) >= 3) sample(a, "combo", .45, .12);
    if (o.gem) sample(a, "gem", .4, .18);
  }
  else if (k === "record") sample(a, "record", .5);
  else if (k === "start") sample(a, "start", .35);
  else if (k === "over") { if (!sample(a, "over", .55)) [392, 330, 262].forEach((f, i) => marimba(a, T + i * .16, f, .22)); }
  else if (k === "win" || k === "daily") { if (!sample(a, k, .65)) [523, 659, 784, 1047, 784, 1047].forEach((f, i) => marimba(a, T + i * .1, f, .24)); }
}
function vib(p) { if (!S.vib) return; try { navigator.vibrate && navigator.vibrate(p); } catch (e) {} }

/* ---------- anuncios (AdMob) y "Quitar anuncios" (pago único) — solo en la app de Android ----------
   - Intersticial como mucho cada 4 minutos, solo al empezar o al terminar una partida.
   - Botón "15 min sin anuncios": video con premio. Ahí también se ofrece quitar los anuncios para siempre.
   - "¿Te gusta el juego?" con enlace para calificar en Google Play: aparece siempre, cada 3 partidas terminadas.
   En la web no hay anuncios; con ?anuncios=prueba se simula todo para probarlo. */
const ADS = IOS ? { app: "ca-app-pub-2217401957684585~2825573807", inter: "ca-app-pub-2217401957684585/7970089277", premio: "ca-app-pub-2217401957684585/6239214361" }
  : { app: "ca-app-pub-2217401957684585~9076051724", inter: "ca-app-pub-2217401957684585/8809467577", premio: "ca-app-pub-2217401957684585/6790643045" };
const GAP = 4 * 60000, FREE = 15 * 60000, PRODUCT = "mahjong_jungle_sin_anuncios";
const PLAY_URL = IOS ? "https://apps.apple.com/app/id6852130114?action=write-review" : "https://play.google.com/store/apps/details?id=mahjong.jungle.mahjong.puzzle";
const AX = {
  es: { free: "15 min sin anuncios", freeLeft: "Sin anuncios {n}", title: "Sin anuncios", sub: "Mira un video corto y juega 15 minutos sin anuncios.", video: "▶ Ver video", remove: "Quitar anuncios", once: "{p} · pago único", restore: "Restaurar compra",
    loading: "Cargando video…", ok: "¡Listo! 15 minutos sin anuncios", noVideo: "No hay video ahora, prueba en un rato", bought: "¡Gracias! Ya no verás anuncios", failed: "No se completó la compra", nothing: "No hay compras para restaurar", owned: "Sin anuncios ✓",
    likeT: "¿Te gusta el juego?", likeS: "Tu calificación en Google Play nos ayuda muchísimo a seguir mejorándolo.", rate: "⭐ Calificar en Google Play", later: "Ahora no", rateRow: "Calificar el juego", web: "Disponible en la app" },
  en: { free: "15 min ad-free", freeLeft: "Ad-free {n}", title: "No ads", sub: "Watch a short video and play 15 minutes without ads.", video: "▶ Watch video", remove: "Remove ads", once: "{p} · one-time", restore: "Restore purchase",
    loading: "Loading video…", ok: "Done! 15 minutes without ads", noVideo: "No video right now, try again soon", bought: "Thank you! No more ads", failed: "The purchase wasn't completed", nothing: "No purchases to restore", owned: "Ad-free ✓",
    likeT: "Enjoying the game?", likeS: "Your rating on Google Play helps us a lot to keep improving it.", rate: "⭐ Rate on Google Play", later: "Not now", rateRow: "Rate the game", web: "Available in the app" },
  pt: { free: "15 min sem anúncios", freeLeft: "Sem anúncios {n}", title: "Sem anúncios", sub: "Assista a um vídeo curto e jogue 15 minutos sem anúncios.", video: "▶ Ver vídeo", remove: "Remover anúncios", once: "{p} · pagamento único", restore: "Restaurar compra",
    loading: "Carregando vídeo…", ok: "Pronto! 15 minutos sem anúncios", noVideo: "Sem vídeo agora, tente daqui a pouco", bought: "Obrigado! Você não verá mais anúncios", failed: "A compra não foi concluída", nothing: "Nenhuma compra para restaurar", owned: "Sem anúncios ✓",
    likeT: "Está gostando do jogo?", likeS: "Sua avaliação no Google Play nos ajuda muito a continuar melhorando.", rate: "⭐ Avaliar no Google Play", later: "Agora não", rateRow: "Avaliar o jogo", web: "Disponível no app" }
};
if (IOS) for (const l in AX) for (const k in AX[l]) AX[l][k] = AX[l][k].replace(/Google Play/g, "App Store"); // en iPhone no se nombra Google Play
const ax = (k, v) => { let s = (AX[S.lang] || AX.en)[k] || AX.en[k]; if (v) for (const x in v) s = s.replace("{" + x + "}", v[x]); return s; };
const ADK = "mahjongjungle.ads";
let AD = {}; try { AD = JSON.parse(localStorage.getItem(ADK) || "{}"); } catch (e) {}
const adSave = () => { try { localStorage.setItem(ADK, JSON.stringify(AD)); } catch (e) {} };
let lastAd = Date.now(); // los primeros 4 minutos de cada sesión, sin anuncios
const adTest = /[?&]anuncios=prueba/.test(location.search);
const nativeOn = () => { try { const C = window.Capacitor; return !!(C && C.isNativePlatform && C.isNativePlatform()); } catch (e) { return false; } };
const AM = () => { try { return nativeOn() && window.Capacitor.Plugins.AdMob || null; } catch (e) { return null; } };
const BIL = () => { try { return nativeOn() && window.Capacitor.Plugins.Billing || null; } catch (e) { return null; } };
const adsOn = () => !AD.owned && (!!AM() || adTest);
const freeLeft = () => Math.max(0, (AD.freeUntil || 0) - Date.now());
const waitP = (p, ms) => Promise.race([Promise.resolve(p), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);
let adReady = false, interOk = false, rewOk = false, price = "US$ 4.99";

async function adStart() {
  const M = AM(); if (!M || AD.owned) return;
  try { const ci = await waitP(M.requestConsentInfo(), 6000); if (ci && ci.isConsentFormAvailable && ci.status === "REQUIRED") await M.showConsentForm(); } catch (e) {}
  try { if (IOS) { const st = await waitP(M.trackingAuthorizationStatus(), 4000); if (st && st.status === "notDetermined") await M.requestTrackingAuthorization(); } } catch (e) {}
  try { await waitP(M.initialize({}), 8000); adReady = true; } catch (e) { return; }
  loadInter(); loadRew();
}
function loadInter() { const M = AM(); if (!M || !adReady || interOk || AD.owned) return; M.prepareInterstitial({ adId: ADS.inter }).then(() => { interOk = true; }).catch(() => setTimeout(loadInter, 30000)); }
function loadRew() { const M = AM(); if (!M || !adReady || rewOk || AD.owned) return; M.prepareRewardVideoAd({ adId: ADS.premio }).then(() => { rewOk = true; }).catch(() => setTimeout(loadRew, 30000)); }
function fakeAd(txt) { return new Promise(res => { const o = mk("div", "fake-ad"); o.innerHTML = "<div>" + txt + "</div><button>✕</button>"; document.body.appendChild(o); o.querySelector("button").onclick = () => { o.remove(); res(true); }; }); }

/* intersticial: devuelve true si se mostró */
function breakAd() {
  if (!adsOn() || freeLeft() > 0 || Date.now() - lastAd < GAP) return Promise.resolve(false);
  if (adTest) { lastAd = Date.now(); return fakeAd("Anuncio de prueba (intersticial)"); }
  const M = AM(); if (!interOk) { loadInter(); return Promise.resolve(false); }
  interOk = false; lastAd = Date.now();
  return new Promise(ok => {
    let fin = false; const hs = [];
    const done = r => { if (fin) return; fin = true; hs.forEach(h => { try { h.remove(); } catch (e) {} }); lastAd = Date.now(); loadInter(); ok(r); };
    Promise.all([M.addListener("interstitialAdDismissed", () => done(true)), M.addListener("interstitialAdFailedToShow", () => done(false))]).then(a => hs.push(...a)).catch(() => {});
    M.showInterstitial().catch(() => done(false));
    setTimeout(() => done(true), 90000);
  });
}
/* video con premio: devuelve true si lo vio entero */
async function rewardAd() {
  if (adTest) { await fakeAd("Video de prueba (recompensa)"); return true; }
  const M = AM(); if (!M) return false;
  if (!adReady) await adStart().catch(() => {});
  if (!rewOk) { try { await waitP(M.prepareRewardVideoAd({ adId: ADS.premio }), 8000); rewOk = true; } catch (e) { loadRew(); return false; } }
  rewOk = false;
  return new Promise(ok => {
    let got = false, fin = false; const hs = [];
    const done = () => { if (fin) return; fin = true; hs.forEach(h => { try { h.remove(); } catch (e) {} }); lastAd = Date.now(); loadRew(); ok(got); };
    Promise.all([M.addListener("onRewardedVideoAdReward", () => { got = true; }), M.addListener("onRewardedVideoAdDismissed", done), M.addListener("onRewardedVideoAdFailedToShow", done)]).then(a => hs.push(...a)).catch(() => {});
    M.showRewardVideoAd().then(r => { if (r) got = true; }).catch(done);
    setTimeout(done, 180000);
  });
}

/* pago único con Google Play Billing (plugin propio "Billing") */
async function billInit() {
  const B = BIL(); if (!B) return;
  try { const r = await waitP((B.setup ? B.setup({ id: PRODUCT }) : B.init({ id: PRODUCT })), 10000); if (r && r.price) price = r.price; if (r && r.owned) setOwned(true); } catch (e) {}
}
function setOwned(v) {
  AD.owned = !!v; adSave(); paintFree();
  if (v) { const M = AM(); if (M) { try { M.hideBanner && M.hideBanner(); } catch (e) {} } }
}
async function buyNoAds() {
  const B = BIL(); if (!B) { toastL(adTest ? ax("bought") : ax("web")); if (adTest) { setOwned(true); closePanel(); } return; }
  try { const r = await B.buy({ id: PRODUCT }); if (r && r.owned) { setOwned(true); closePanel(); toastL(ax("bought")); } }
  catch (e) { if (!(e && /cancel/i.test(e.message || ""))) toastL(ax("failed")); }
}
async function restoreNoAds() {
  const B = BIL(); if (!B) { toastL(ax("web")); return; }
  try { const r = await waitP(B.restore({ id: PRODUCT }), 15000); if (r && r.owned) { setOwned(true); closePanel(); toastL(ax("bought")); } else toastL(ax("nothing")); } catch (e) { toastL(ax("failed")); }
}
function toastL(s) { const e = $("#toast"); e.textContent = s; e.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("on"), 2400); }

/* ventana: video 15 min o quitar anuncios */
function freePanel() {
  panel(p => {
    const x = mk("button", "x", "✕"); x.onclick = closePanel; p.appendChild(x);
    p.appendChild(mk("h2", null, ax("title")));
    p.appendChild(mk("p", null, ax("sub")));
    const v = btn("green", ax("video"), async () => {
      if (v.disabled) return; v.disabled = true; v.firstChild.textContent = ax("loading");
      const ok = await rewardAd(); v.disabled = false; if (v.firstChild) v.firstChild.textContent = ax("video");
      if (ok) { AD.freeUntil = Date.now() + FREE; adSave(); closePanel(); paintFree(); toastL(ax("ok")); } else toastL(ax("noVideo"));
    }); p.appendChild(v);
    const b = btn("orange", ax("remove"), buyNoAds); b.appendChild(mk("small", null, ax("once", { p: price }))); p.appendChild(b);
    const r = mk("button", "link-btn", ax("restore")); r.onclick = () => { sfx("tap"); restoreNoAds(); }; p.appendChild(r);
  });
}
/* "¿Te gusta el juego?" — se muestra siempre, cada 3 partidas terminadas */
function rateLink() { const r = mk("button", "link-btn rate-link", ax("rate")); r.onclick = () => { sfx("tap"); openPlay(); }; return r; }
function openPlay() { try { window.open(PLAY_URL, "_blank"); } catch (e) { location.href = PLAY_URL; } }
function ratePanel() {
  panel(p => {
    const x = mk("button", "x", "✕"); x.onclick = closePanel; p.appendChild(x);
    p.appendChild(mk("h2", null, ax("likeT")));
    p.appendChild(mk("div", "stars", "★★★★★"));
    p.appendChild(mk("p", null, ax("likeS")));
    p.appendChild(btn("green", ax("rate"), () => { closePanel(); openPlay(); }));
    p.appendChild(btn("wood", ax("later"), closePanel));
  });
}
/* al terminar una partida: anuncio si corresponde; si no, cada 3 partidas el cartel de calificar (después de cerrar el resultado) */
function afterGame() {
  AD.ends = (AD.ends || 0) + 1; adSave();
  setTimeout(() => { breakAd().then(shown => { if (!shown && AD.ends % 3 === 0) AD.rateNext = true; }); }, 1200);
}
const _closePanel = closePanel;
closePanel = function () { _closePanel(); if (AD.rateNext) { AD.rateNext = false; setTimeout(ratePanel, 350); } };

/* botón de 15 minutos (inicio y juego) */
function paintFree() {
  document.querySelectorAll(".rate-link").forEach(r => r.textContent = ax("rate"));
  document.querySelectorAll(".free-btn").forEach(b => {
    const show = adsOn(); b.hidden = !show; if (!show) return;
    const ms = freeLeft();
    b.querySelector("span").textContent = ms > 0 ? ax("freeLeft", { n: Math.floor(ms / 60000) + ":" + String(Math.floor(ms / 1000) % 60).padStart(2, "0") }) : ax("free");
    b.classList.toggle("active", ms > 0);
  });
}
(function () {
  const mkFree = where => { const b = mk("button", "free-btn"); b.innerHTML = "<i>▶</i><span></span>"; b.hidden = true; b.onclick = () => { sfx("tap"); vib(6); freePanel(); }; where.appendChild(b); };
  mkFree($("#home")); mkFree($("#game .gtop-r"));
  { const f = $("#map .map-foot"); if (f) f.appendChild(rateLink()); }
  setInterval(paintFree, 1000); paintFree();
  billInit().finally(() => { if (!AD.owned && AM()) setTimeout(adStart, 1500); paintFree(); });
})();

})();
