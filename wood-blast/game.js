/* Wood Blast: Wood Block Puzzle
   Tablero de 9x9: se limpian filas, columnas y cuadros de 3x3.
   Modos: Clásico (sin fin) y Niveles infinitos (de fácil a difícil, siempre se pueden jugar). */
(() => {
"use strict";
const $ = s => document.querySelector(s);
const KEY = "woodblast.v1";

/* ---------- datos guardados ---------- */
const DEF = { lang: null, sound: true, vib: true, best: 0, level: 1, save: null, played: 0, rec: {}, daily: {}, tab: "home" };
let S;
try { S = Object.assign({}, DEF, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { S = Object.assign({}, DEF); }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- récords por período (año, mes, semana, día) ---------- */
function periodKeys(d = new Date()) {
  const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
  const t0 = new Date(y, 0, 1), wk = Math.ceil(((d - t0) / 864e5 + t0.getDay() + 1) / 7);
  return { y: "" + y, m: y + "-" + m, w: y + "-w" + wk, d: y + "-" + m + "-" + day };
}
function recGet(p) { const k = periodKeys()[p], r = S.rec[p]; return r && r.k === k ? r.v : 0; }
function recPut(score) {
  const K = periodKeys();
  for (const p of ["y", "m", "w", "d"]) { const r = S.rec[p], cur = r && r.k === K[p] ? r.v : 0; if (score > cur) S.rec[p] = { k: K[p], v: score }; }
}

/* ---------- idioma ---------- */
const TX = window.WB_TX, LANGS = window.WB_LANGS;
if (!S.lang) { const nav = (navigator.language || "en").slice(0, 2).toLowerCase(); S.lang = TX[nav] ? nav : "en"; }
const t = (k, v) => { let s = (TX[S.lang] && TX[S.lang][k]) || TX.en[k] || k; if (v) for (const x in v) s = s.replace("{" + x + "}", v[x]); return s; };
function applyLang() {
  document.documentElement.lang = S.lang;
  document.querySelectorAll("[data-t]").forEach(e => { e.textContent = t(e.dataset.t); });
}

/* ---------- imágenes ---------- */
const IMG = {};
["block", "gem1", "gem2", "gem3", "board"].forEach(n => { const i = new Image(); i.src = "img/" + n + (n === "board" ? ".jpg?v=3" : ".png"); i.onload = () => { i.ok = true; if (n === "board" || n === "tray") buildBoard(); redraw(); if (n !== "block" && G) renderHud(); }; IMG[n] = i; });

/* ---------- piezas ---------- */
// cada forma: celdas [fila, columna] y "nivel" (0 fácil, 1 medio, 2 difícil)
const RAW = [
  ["#", 0], ["##", 0], ["#\n#", 0], ["###", 0], ["#\n#\n#", 0], ["##\n##", 0],
  ["##\n#.", 0], ["##\n.#", 0], ["#.\n##", 0], [".#\n##", 0],
  ["####", 1], ["#\n#\n#\n#", 1], ["###\n.#.", 1], [".#.\n###", 1], ["#.\n##\n#.", 1], [".#\n##\n.#", 1],
  ["###\n#..", 1], ["###\n..#", 1], ["#..\n###", 1], ["..#\n###", 1], ["##\n#.\n#.", 1], ["##\n.#\n.#", 1], ["#.\n#.\n##", 1], [".#\n.#\n##", 1],
  ["#.\n.#", 1], [".#\n#.", 1], ["##.\n.##", 1], [".##\n##.", 1], ["#.\n##\n.#", 1], [".#\n##\n#.", 1],
  ["#####", 2], ["#\n#\n#\n#\n#", 2], ["###\n#..\n#..", 2], ["###\n..#\n..#", 2], ["#..\n#..\n###", 2], ["..#\n..#\n###", 2],
  [".#.\n###\n.#.", 2], ["#.#\n###", 2], ["###\n#.#", 2], ["#..\n.#.\n..#", 2], ["..#\n.#.\n#..", 2], ["###\n.#.\n.#.", 2], ["###\n###", 2], ["##\n##\n##", 2]
];
const SHAPES = RAW.map(([p, tier], id) => {
  const cells = [];
  p.split("\n").forEach((row, r) => [...row].forEach((ch, c) => { if (ch === "#") cells.push([r, c]); }));
  const h = Math.max(...cells.map(x => x[0])) + 1, w = Math.max(...cells.map(x => x[1])) + 1;
  return { id, cells, w, h, tier };
});

/* ---------- reglas del tablero ---------- */
const N = 9;
const GROUPS = []; // 9 filas, 9 columnas, 9 cuadros
for (let r = 0; r < N; r++) GROUPS.push([...Array(N)].map((_, c) => r * N + c));
for (let c = 0; c < N; c++) GROUPS.push([...Array(N)].map((_, r) => r * N + c));
for (let b = 0; b < N; b++) { const br = (b / 3 | 0) * 3, bc = (b % 3) * 3, g = []; for (let i = 0; i < 9; i++) g.push((br + (i / 3 | 0)) * N + bc + i % 3); GROUPS.push(g); }

function fits(bd, sh, r, c) {
  if (r < 0 || c < 0 || r + sh.h > N || c + sh.w > N) return false;
  for (const [y, x] of sh.cells) if (bd[(r + y) * N + c + x]) return false;
  return true;
}
function anyFit(bd, sh) { for (let r = 0; r <= N - sh.h; r++) for (let c = 0; c <= N - sh.w; c++) if (fits(bd, sh, r, c)) return true; return false; }
function fullGroups(bd) { const out = []; for (let i = 0; i < GROUPS.length; i++) if (GROUPS[i].every(k => bd[k])) out.push(i); return out; }

/* ---------- azar con semilla (los niveles son siempre iguales) ---------- */
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let x = a; x = Math.imul(x ^ x >>> 15, x | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; }; }
let R = Math.random;

/* ---------- generador justo de piezas: siempre existe una forma de poner las 3 ---------- */
function pickShape(d) {
  const w = [5 - 3 * d, 3 + 0.5 * d, 0.4 + 2.6 * d];
  const tot = SHAPES.reduce((s, sh) => s + w[sh.tier], 0);
  let x = R() * tot;
  for (const sh of SHAPES) { x -= w[sh.tier]; if (x <= 0) return sh; }
  return SHAPES[0];
}
function greedyAll(board, set) {
  // prueba los 6 órdenes; en cada uno pone la pieza donde más líneas limpia / mejor encaja
  const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  let best = -1;
  for (const p of perms) {
    const bd = board.slice(); let lines = 0, ok = true;
    for (const i of p) {
      const sh = set[i]; let bs = -1, br = 0, bc = 0;
      for (let r = 0; r <= N - sh.h; r++) for (let c = 0; c <= N - sh.w; c++) {
        if (!fits(bd, sh, r, c)) continue;
        for (const [y, x] of sh.cells) bd[(r + y) * N + c + x] = 1;
        const g = fullGroups(bd).length;
        let adj = 0; for (const [y, x] of sh.cells) { const rr = r + y, cc = c + x; if (rr === 0 || bd[(rr - 1) * N + cc]) adj++; if (rr === N - 1 || bd[(rr + 1) * N + cc]) adj++; if (cc === 0 || bd[rr * N + cc - 1]) adj++; if (cc === N - 1 || bd[rr * N + cc + 1]) adj++; }
        for (const [y, x] of sh.cells) bd[(r + y) * N + c + x] = 0;
        const sc = g * 100 + adj;
        if (sc > bs) { bs = sc; br = r; bc = c; }
      }
      if (bs < 0) { ok = false; break; }
      for (const [y, x] of sh.cells) bd[(br + y) * N + bc + x] = 1;
      const fg = fullGroups(bd); lines += fg.length;
      const clr = new Set(); fg.forEach(g => GROUPS[g].forEach(k => clr.add(k))); clr.forEach(k => bd[k] = 0);
    }
    if (ok && lines > best) best = lines;
  }
  return best; // -1 = imposible
}
function newTray(board, d) {
  const filled = board.reduce((s, v) => s + (v ? 1 : 0), 0);
  const help = Math.max(0.45, 0.9 - d * 0.8); // al principio ayuda mucho, después menos
  let found = [];
  for (let k = 0; k < 40 && found.length < 8; k++) {
    const set = [pickShape(filled > 45 ? d * 0.5 : d), pickShape(d), pickShape(d)];
    const g = greedyAll(board, set);
    if (g >= 0) found.push({ set, g });
  }
  if (!found.length) { // tablero muy lleno: piezas chicas que entren
    const small = SHAPES.filter(s => s.tier === 0);
    for (let k = 0; k < 60; k++) {
      const set = [0, 1, 2].map(() => small[R() * small.length | 0]);
      if (greedyAll(board, set) >= 0) return set;
    }
    return [SHAPES[0], SHAPES[0], SHAPES[1]];
  }
  if (R() < help) { found.sort((a, b) => b.g - a.g); return found[0].set; }
  return found[R() * found.length | 0].set;
}

/* ---------- niveles infinitos ---------- */
function levelDiff(n) { return Math.min(0.62, (n - 1) / 150); }
function makeLevel(n) {
  const r = rng(n * 9973 + 17), d = levelDiff(n);
  const board = new Array(81).fill(0);
  const gemsMode = n >= 3 && n % 3 === 0 || (n > 40 && n % 3 === 1);
  const L = { n, d, board, mode: gemsMode ? "gems" : "score", target: 0, goals: null };
  const rowCnt = new Array(9).fill(0), colCnt = new Array(9).fill(0), boxCnt = new Array(9).fill(0);
  const put = (k, v) => { const rr = k / 9 | 0, cc = k % 9, b = (rr / 3 | 0) * 3 + (cc / 3 | 0);
    if (board[k] || rowCnt[rr] >= 6 || colCnt[cc] >= 6 || boxCnt[b] >= 6) return false;
    board[k] = v; rowCnt[rr]++; colCnt[cc]++; boxCnt[b]++; return true; };
  if (L.mode === "score") {
    L.target = Math.round(Math.min(1400, n <= 20 ? 100 + 30 * (n - 1) : 670 + 9 * (n - 20)) / 10) * 10;
    const obst = n < 5 ? 0 : Math.min(12, Math.round(2 + 14 * d));
    for (let i = 0, tries = 0; i < obst && tries < 400; tries++) if (put(r() * 81 | 0, 1)) i++;
  } else {
    const kinds = n < 12 ? 1 : n < 30 ? 2 : 3;
    const total = Math.min(4 + Math.floor(n / 5), 15);
    L.goals = {}; let left = total;
    for (let k = 1; k <= kinds; k++) { const q = k === kinds ? left : Math.round(total / kinds); L.goals[k] = q; left -= q; }
    // gemas repartidas en distintas filas, más algunos bloques comunes alrededor
    for (const k in L.goals) for (let i = 0, tries = 0; i < L.goals[k] && tries < 600; tries++) if (put(r() * 81 | 0, 1 + +k)) i++;
    const extra = Math.min(8, Math.round(1 + 9 * d));
    for (let i = 0, tries = 0; i < extra && tries < 400; tries++) if (put(r() * 81 | 0, 1)) i++;
    // por si alguna gema no entró, ajustar la meta a lo que realmente hay
    for (const k in L.goals) L.goals[k] = board.filter(v => v === 1 + +k).length;
  }
  return L;
}

/* ---------- partida ---------- */
let G = null; // { mode:"classic"|"level", level, board, tray:[shape|null x3], score, goals, streak, over }
function startClassic() {
  R = Math.random;
  G = { mode: "classic", board: new Array(81).fill(0), tray: [], score: 0, streak: 0, moves: 0 };
  G.tray = newTray(G.board, 0);
  enterGame();
}
function startLevel(n) {
  const L = makeLevel(n);
  R = rng(n * 31337 + 1);
  G = { mode: "level", level: n, board: L.board.slice(), tray: [], score: 0, streak: 0, moves: 0, target: L.target, goals: L.goals ? Object.assign({}, L.goals) : null, goals0: L.goals, d: L.d, lmode: L.mode };
  G.tray = newTray(G.board, L.d);
  enterGame();
}
function startDaily() {
  const d = new Date(), seed = d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate();
  const n = 9 + (seed % 25) * 3; // siempre un nivel de gemas de dificultad media
  startLevel(n); G.daily = dayKey(); G.level = n;
}
function curDiff() { return G.mode === "classic" ? Math.min(1, G.score / 4000) : G.d; }
function saveGame() { if (!G || G.over) { S.save = null; } else S.save = { mode: G.mode, level: G.level, daily: G.daily, board: G.board, tray: G.tray.map(s => s ? s.id : -1), score: G.score, streak: G.streak, moves: G.moves, target: G.target, goals: G.goals, goals0: G.goals0, d: G.d, lmode: G.lmode }; store(); }
function loadGame() {
  const v = S.save; if (!v) return false;
  R = v.mode === "level" ? rng((v.level || 1) * 31337 + 7 + v.moves) : Math.random;
  G = Object.assign({}, v, { tray: v.tray.map(i => i >= 0 ? SHAPES[i] : null), board: v.board.slice() });
  enterGame(); return true;
}

/* ---------- pantallas ---------- */
function show(id) {
  ["home", "map", "daily", "game"].forEach(s => $("#" + s).hidden = s !== id);
  $("#tabs").hidden = id === "game";
  if (id !== "game") { S.tab = id; store(); document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("on", b.dataset.tab === id)); }
  if (id === "home") { renderHome(); requestAnimationFrame(fitHome); } if (id === "map") renderMap(); if (id === "daily") renderDaily();
}
function renderHome() {
  const box = $("#records"); while (box.firstChild) box.firstChild.remove();
  const rows = [["main", "", "absolute", S.best], ["", "c-y", "yearly", recGet("y")], ["", "c-m", "monthly", recGet("m")], ["", "c-w", "weekly", recGet("w")], ["", "c-d", "dailyRec", recGet("d")]];
  for (const [cls, cc, k, v] of rows) {
    const r = document.createElement("div"); r.className = "rec-row " + cls;
    const im = document.createElement("img"); im.src = "img/crown.png"; im.alt = ""; if (cc) im.className = cc; r.appendChild(im);
    const sp = document.createElement("span"); sp.textContent = t(k); r.appendChild(sp);
    const bb = document.createElement("b"); bb.textContent = v; r.appendChild(bb); box.appendChild(r);
  }
  $("#btnContinue").hidden = !(S.save && S.save.mode === "classic");
}
function dayKey(d = new Date()) { return periodKeys(d).d; }
function dailyStreak() { let n = 0; const d = new Date(); if (!S.daily[dayKey(d)]) d.setDate(d.getDate() - 1); while (S.daily[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }
function renderDaily() {
  const c = $("#dailyCard"); while (c.firstChild) c.firstChild.remove();
  const mk2 = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  c.appendChild(mk2("h2", null, t("dailyTitle")));
  c.appendChild(mk2("div", "date", new Date().toLocaleDateString(S.lang, { weekday: "long", day: "numeric", month: "long" })));
  const done = !!S.daily[dayKey()];
  { const bigI = document.createElement("img"); bigI.src = "img/tab-daily.png"; bigI.alt = ""; bigI.className = "big-ic" + (done ? " done" : ""); c.appendChild(bigI); }
  c.appendChild(mk2("p", null, done ? t("dailyDone") + " " + t("dailyNext") : t("howto")));
  c.appendChild(mk2("p", null, "🔥 " + t("streak", { n: dailyStreak() })));
  if (!done) { const b = mk2("button", "btn orange", t("playDaily")); b.onclick = () => { sfx("tap"); startDaily(); }; c.appendChild(b); }
}
function renderMap() {
  const box = $("#mapPath"), sc = $("#mapScroll"), cur = S.level;
  const first = Math.max(1, cur - 8), last = cur + 14, gap = 110, H = (last - first + 1) * gap + 120;
  box.style.height = H + "px";
  while (box.firstChild) box.firstChild.remove();
  const W = sc.clientWidth || 320;
  const pos = n => { const i = n - first; return { x: W / 2 + Math.sin(n * 0.9) * W * 0.27, y: H - 70 - i * gap }; };
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("width", W); svg.setAttribute("height", H); svg.style.position = "absolute"; svg.style.left = 0; svg.style.top = 0;
  let dpath = "";
  for (let n = first; n <= last; n++) { const p = pos(n); dpath += (n === first ? "M" : "L") + p.x.toFixed(1) + " " + p.y.toFixed(1) + " "; }
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", dpath); path.setAttribute("fill", "none"); path.setAttribute("stroke", "rgba(255,244,220,.75)"); path.setAttribute("stroke-width", "8"); path.setAttribute("stroke-dasharray", "2 16"); path.setAttribute("stroke-linecap", "round");
  svg.appendChild(path); box.appendChild(svg);
  for (let n = first; n <= last; n++) {
    const p = pos(n), b = document.createElement("button");
    b.className = "node " + (n < cur ? "done" : n === cur ? "cur" : "lock");
    b.style.left = p.x + "px"; b.style.top = p.y + "px"; b.textContent = n;
    if (n <= cur) b.onclick = () => { sfx("tap"); startLevel(n); };
    box.appendChild(b);
  }
  $("#btnPlayLevel").textContent = t("play", { n: cur });
  requestAnimationFrame(() => { sc.scrollTop = pos(cur).y - sc.clientHeight * 0.6; });
}

/* ---------- dibujo ---------- */
const cv = $("#cv"), ctx = cv.getContext("2d");
let W = 0, H = 0, DPR = 1, cell = 40, BX = 0, BY = 0, BS = 0, TY = 0, boardImg = null;
const slots = [{}, {}, {}];
function layout() {
  const r = cv.getBoundingClientRect(); DPR = Math.min(3, window.devicePixelRatio || 1);
  W = r.width; H = r.height; if (!W || !H) return;
  cv.width = W * DPR | 0; cv.height = H * DPR | 0;
  BS = Math.min(W, H * 0.66); BS = Math.floor(BS / 9) * 9; cell = BS / 9;
  BX = (W - BS) / 2; BY = Math.max(4, (H - BS - cell * 4.2) * 0.18);
  TY = BY + BS + Math.min(cell * 2.6, (H - BY - BS) / 2);
  for (let i = 0; i < 3; i++) slots[i] = { x: W / 6 + i * W / 3, y: TY, w: W / 3, h: cell * 3.4 };
  buildBoard(); redraw();
}
const G0 = 0, G1 = 1; // board.jpg es solo la cuadrícula de 9x9
function buildBoard() {
  if (!W) return;
  if (IMG.board && IMG.board.ok) {
    const im = IMG.board, sx = G0 * im.width, sw = (G1 - G0) * im.width;
    boardImg = document.createElement("canvas"); boardImg.width = BS * DPR; boardImg.height = BS * DPR;
    const b = boardImg.getContext("2d"); b.drawImage(im, sx, sx, sw, sw, 0, 0, BS * DPR, BS * DPR);
    boardImg.pad = 0; boardImg.sz = BS; return;
  }
  boardImg = document.createElement("canvas"); boardImg.width = (BS + 24) * DPR; boardImg.height = (BS + 24) * DPR;
  const b = boardImg.getContext("2d"); b.scale(DPR, DPR); b.translate(12, 12);
  // marco
  b.fillStyle = "rgba(25,10,2,.45)"; rr(b, -10, -6, BS + 20, BS + 20, 18); b.fill();
  const fr = b.createLinearGradient(0, -10, 0, BS + 10); fr.addColorStop(0, "#7a4320"); fr.addColorStop(1, "#4f2810");
  b.fillStyle = fr; rr(b, -10, -10, BS + 20, BS + 20, 18); b.fill();
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const box = ((r / 3 | 0) + (c / 3 | 0)) % 2;
    const x = c * cell, y = r * cell;
    const g = b.createLinearGradient(x, y, x, y + cell);
    if (box) { g.addColorStop(0, "#5b2d14"); g.addColorStop(1, "#4b230e"); } else { g.addColorStop(0, "#431d0b"); g.addColorStop(1, "#381706"); }
    b.fillStyle = g; b.fillRect(x + 1, y + 1, cell - 2, cell - 2);
    b.fillStyle = "rgba(0,0,0,.28)"; b.fillRect(x + 1, y + 1, cell - 2, 3);
  }
  b.strokeStyle = "rgba(255,200,140,.12)"; b.lineWidth = 2;
  for (let i = 1; i < 3; i++) { b.beginPath(); b.moveTo(i * 3 * cell, 0); b.lineTo(i * 3 * cell, BS); b.moveTo(0, i * 3 * cell); b.lineTo(BS, i * 3 * cell); b.stroke(); }
  boardImg.pad = 12; boardImg.sz = BS + 24;
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
const GEMC = { 2: ["#ff6b7a", "#c3122b"], 3: ["#6dffb0", "#0e9a4c"], 4: ["#7cc8ff", "#1559d6"] };
function drawBlock(x, y, s, v, alpha, glow) {
  ctx.save(); ctx.globalAlpha = alpha == null ? 1 : alpha;
  const p = s * 0.035;
  if (IMG.block.ok) ctx.drawImage(IMG.block, x + p, y + p, s - 2 * p, s - 2 * p);
  else { const g = ctx.createLinearGradient(x, y, x, y + s); g.addColorStop(0, "#f6cf8e"); g.addColorStop(1, "#d79a50"); ctx.fillStyle = g; rr(ctx, x + p, y + p, s - 2 * p, s - 2 * p, s * .12); ctx.fill(); }
  if (glow) { ctx.globalCompositeOperation = "lighter"; ctx.fillStyle = "rgba(255,210,120,.35)"; rr(ctx, x + p, y + p, s - 2 * p, s - 2 * p, s * .12); ctx.fill(); ctx.globalCompositeOperation = "source-over"; }
  if (v > 1) drawGem(x + s / 2, y + s / 2, s * 0.7, v);
  ctx.restore();
}
function drawGem(cx, cy, s, v) {
  const im = IMG["gem" + (v - 1)];
  if (im && im.ok) { ctx.drawImage(im, cx - s / 2, cy - s / 2, s, s); return; }
  const [a, b] = GEMC[v] || GEMC[2], r = s / 2;
  ctx.save(); ctx.translate(cx, cy);
  ctx.beginPath(); for (let i = 0; i < 6; i++) { const an = Math.PI / 6 + i * Math.PI / 3; ctx[i ? "lineTo" : "moveTo"](Math.cos(an) * r, Math.sin(an) * r); } ctx.closePath();
  const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = "rgba(255,255,255,.7)"; ctx.lineWidth = s * .05; ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,.55)"; ctx.beginPath(); ctx.moveTo(-r * .45, -r * .55); ctx.lineTo(r * .1, -r * .55); ctx.lineTo(-r * .2, -r * .05); ctx.closePath(); ctx.fill();
  ctx.restore();
}
function drawShape(sh, x, y, s, alpha) { for (const [r, c] of sh.cells) drawBlock(x + c * s, y + r * s, s, 1, alpha); }

let drag = null; // { i, sh, x, y, r, c, ok, clr:Set }
let anims = [], parts = [], pops = [];
function redraw() { if (!G || $("#game").hidden || !W) return; if (!raf) raf = requestAnimationFrame(frame); }
let raf = 0, lastT = 0;
function frame(ts) {
  raf = 0; const dt = Math.min(50, ts - (lastT || ts)); lastT = ts;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
  if (boardImg) ctx.drawImage(boardImg, BX - boardImg.pad, BY - boardImg.pad, boardImg.sz, boardImg.sz);
  const bd = G.board, hl = drag && drag.ok ? drag.clr : null;
  for (let k = 0; k < 81; k++) if (bd[k]) drawBlock(BX + (k % 9) * cell, BY + (k / 9 | 0) * cell, cell, bd[k], 1, hl && hl.has(k));
  if (drag && drag.ok) for (const [y, x] of drag.sh.cells) drawBlock(BX + (drag.c + x) * cell, BY + (drag.r + y) * cell, cell, 1, .42);
  // animación de limpieza
  let busy = false;
  anims = anims.filter(a => { a.t += dt / 380; if (a.t >= 1) return false; busy = true;
    const e = Math.max(0, a.t), s = cell * (1 - e * .7), cx = BX + a.c * cell + cell / 2, cy = BY + a.r * cell + cell / 2;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(e * a.rot); drawBlock(-s / 2, -s / 2, s, a.v, 1 - e); ctx.restore(); return true; });
  parts = parts.filter(p => { p.life -= dt; if (p.life <= 0) return false; busy = true;
    p.vy += 0.0016 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.va * dt;
    ctx.save(); ctx.globalAlpha = Math.min(1, p.life / 300); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillStyle = p.col; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); return true; });
  pops = pops.filter(p => { p.t += dt / 900; if (p.t >= 1) return false; busy = true;
    ctx.save(); ctx.globalAlpha = p.t < .7 ? 1 : 1 - (p.t - .7) / .3; ctx.font = `${p.size}px Lilita, system-ui`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineWidth = 6; ctx.strokeStyle = "rgba(90,40,10,.85)"; ctx.fillStyle = "#fff"; const y = p.y - p.t * 40;
    ctx.strokeText(p.txt, p.x, y); ctx.fillText(p.txt, p.x, y); ctx.restore(); return true; });
  // bandeja
  for (let i = 0; i < 3; i++) {
    const sh = G.tray[i]; if (!sh || (drag && drag.i === i)) continue;
    const sc = Math.min(cell * .55, slots[i].w * .8 / sh.w, slots[i].h * .8 / sh.h);
    const can = anyFit(G.board, sh);
    drawShape(sh, slots[i].x - sh.w * sc / 2, slots[i].y - sh.h * sc / 2, sc, can ? 1 : .35);
  }
  if (drag) { const s = cell; drawShape(drag.sh, drag.x - drag.sh.w * s / 2, drag.y - drag.sh.h * s, s, .97); }
  if (busy) raf = requestAnimationFrame(frame);
}

/* ---------- arrastrar piezas ---------- */
const LIFT = () => cell * 1.4; // la pieza va por encima del dedo
function pt(e) { const r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
cv.addEventListener("pointerdown", e => {
  if (!G || G.over || G.busy) return;
  const p = pt(e); if (p.y < BY + BS) return;
  const i = Math.max(0, Math.min(2, p.x / (W / 3) | 0)); const sh = G.tray[i]; if (!sh) return;
  cv.setPointerCapture(e.pointerId);
  drag = { i, sh, x: p.x, y: p.y - LIFT(), ok: false, clr: null };
  sfx("pick"); vib(8); moveDrag(p); redraw();
});
cv.addEventListener("pointermove", e => { if (!drag) return; moveDrag(pt(e)); redraw(); });
cv.addEventListener("pointerup", e => { if (!drag) return; const d = drag; drag = null; if (d.ok) place(d.i, d.r, d.c); else sfx("back"); redraw(); });
cv.addEventListener("pointercancel", () => { drag = null; redraw(); });
function moveDrag(p) {
  const s = cell; drag.x = p.x; drag.y = p.y - LIFT();
  const left = drag.x - drag.sh.w * s / 2, top = drag.y - drag.sh.h * s;
  const c = Math.round((left - BX) / s), r = Math.round((top - BY) / s);
  const was = drag.ok ? drag.r * 100 + drag.c : null;
  drag.ok = fits(G.board, drag.sh, r, c); drag.r = r; drag.c = c; drag.clr = null;
  if (drag.ok && r * 100 + c !== was) vib(6); // toquecito al encajar en un lugar nuevo
  if (drag.ok) { const bd = G.board.slice(); for (const [y, x] of drag.sh.cells) bd[(r + y) * N + c + x] = 1; const set = new Set(); fullGroups(bd).forEach(g => GROUPS[g].forEach(k => set.add(k))); drag.clr = set; }
}

/* ---------- poner una pieza ---------- */
function place(i, r, c) {
  const sh = G.tray[i], bd = G.board;
  for (const [y, x] of sh.cells) bd[(r + y) * N + c + x] = 1;
  G.tray[i] = null; G.moves++;
  let gain = sh.cells.length;
  sfx("place"); vib(12);
  { let mx = 0, my = 0; for (const [y, x] of sh.cells) { mx += c + x; my += r + y; } mx /= sh.cells.length; my /= sh.cells.length;
    pops.push({ txt: "+" + sh.cells.length, x: BX + mx * cell + cell / 2, y: BY + my * cell + cell / 2, size: Math.min(30, cell * .7), t: 0 }); }
  const fg = fullGroups(bd);
  if (fg.length) {
    G.streak++;
    const set = new Set(); fg.forEach(g => GROUPS[g].forEach(k => set.add(k)));
    let sx = 0, sy = 0;
    const got = {};
    set.forEach(k => { const v = bd[k], rr0 = k / 9 | 0, cc = k % 9; sx += cc; sy += rr0;
      anims.push({ r: rr0, c: cc, v, t: -((rr0 + cc) % 9) * 0.04, rot: (Math.random() - .5) * 2 });
      chips(BX + cc * cell + cell / 2, BY + rr0 * cell + cell / 2, v > 1 ? GEMC[v][0] : null);
      if (v > 1) got[v - 1] = (got[v - 1] || 0) + 1;
      bd[k] = 0; });
    const n = fg.length;
    const pts = 18 * n + (n > 1 ? 12 * n * (n - 1) : 0) + (G.streak > 1 ? 10 * (G.streak - 1) : 0);
    gain += pts;
    pops.push({ txt: "+" + pts, x: BX + (sx / set.size) * cell + cell / 2, y: BY + (sy / set.size) * cell + cell / 2, size: Math.min(46, cell * 1.05), t: 0 });
    if (G.goals) for (const k in got) if (G.goals[k] != null) G.goals[k] = Math.max(0, G.goals[k] - got[k]);
    if (bd.every(v => !v)) { gain += 120; toast(t("perfect")); }
    else if (n >= 3) toast(t("amazing"));
    else if (n === 2) toast(t("great"));
    else if (G.streak >= 3) toast(t("combo", { n: G.streak }));
    logro("first_line"); if (n >= 2) logro("double"); if (n >= 3) logro("triple"); if (G.streak >= 5) logro("streak5"); if (bd.every(v => !v)) logro("perfect");
    { const ng = Object.values(got).reduce((a, b) => a + b, 0); if (ng) { S.gems = (S.gems || 0) + ng; if (S.gems >= 100) logro("gems100"); } }
    sfx("clear", n, { streak: G.streak, gem: Object.keys(got).length > 0, perfect: bd.every(v => !v) }); vib(n > 1 ? [20, 40, 30] : 30);
    if (bd.every(v => !v)) voz("top", .35, true);
    else if (n >= 3) voz("muy", .3, true);
    else if (n === 2) voz("bien");
    else if (G.streak === 4 || G.streak === 7 || (G.streak >= 10 && G.streak % 5 === 0)) voz("muy");
  } else G.streak = 0;
  G.score += gain;
  if (G.mode === "classic") { if (G.score >= 1000) logro("score1000"); if (G.score >= 5000) logro("score5000"); if (G.score >= 10000) logro("score10000"); }
  if (!G.tray.some(Boolean)) G.tray = newTray(bd, curDiff());
  renderHud();
  // ¿ganó?
  if (G.mode === "level") {
    const won = G.lmode === "score" ? G.score >= G.target : Object.values(G.goals).every(v => v <= 0);
    if (won) { G.over = true; saveGame(); setTimeout(winLevel, 650); return; }
  }
  if (G.mode === "classic") { if (G.score > S.best) { if (!G.newBest && S.best > 0) { sfx("record"); voz("record", .6, true); } S.best = G.score; G.newBest = true; } recPut(G.score); }
  if (!G.tray.some(sh => sh && anyFit(bd, sh))) { G.over = true; saveGame(); setTimeout(gameOver, 700); return; }
  saveGame();
}
function chips(x, y, gem) {
  const cols = ["#e9b26a", "#c98543", "#f7d39a", "#a7642c"];
  for (let i = 0; i < 5; i++) parts.push({ x, y, vx: (Math.random() - .5) * .5, vy: -Math.random() * .55 - .1, a: Math.random() * 6, va: (Math.random() - .5) * .03,
    s: cell * (.14 + Math.random() * .14), col: gem && i < 2 ? gem : cols[i % 4], life: 650 + Math.random() * 350 });
}

/* ---------- marcador ---------- */
function renderHud() {
  const h = $("#hud"), top = $("#hudTop"); if (!G) return;
  while (h.firstChild) h.firstChild.remove(); while (top.firstChild) top.firstChild.remove();
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  if (G.mode === "classic") {
    const cr = document.createElement("img"); cr.src = "img/crown.png"; cr.alt = ""; top.appendChild(cr);
    top.appendChild(el("span", null, Math.max(S.best, G.score)));
    h.appendChild(el("div", "hud-score", G.score));
  } else {
    top.appendChild(el("span", null, t("level", { n: G.level })));
    if (G.lmode === "score") {
      const row = el("div", "hud-goal"); const bar = el("div", "bar"); const fill = el("i"); fill.style.width = Math.min(100, G.score / G.target * 100) + "%";
      bar.appendChild(fill); row.appendChild(el("span", "hud-n", G.score)); row.appendChild(bar); row.appendChild(el("span", "hud-n", G.target)); h.appendChild(row);
    } else {
      const row = el("div", "gem-goal");
      for (const k in G.goals) { const s = el("span", G.goals[k] <= 0 ? "done" : ""); const c = document.createElement("canvas"); c.width = c.height = 72; c.style.width = c.style.height = "36px";
        gemIcon(c, +k + 1); s.appendChild(c); s.appendChild(document.createTextNode(G.goals[k] <= 0 ? "✓" : G.goals[k])); row.appendChild(s); }
      h.appendChild(row);
    }
  }
}
function gemIcon(c, v) { const x = c.getContext("2d"); // dibuja la gema en un canvas chico
  const im = IMG["gem" + (v - 1)];
  if (im && im.ok) { x.drawImage(im, 0, 0, c.width, c.height); return; }
  const [a, b] = GEMC[v]; x.scale(c.width / 60, c.width / 60); x.translate(30, 30); x.beginPath(); for (let i = 0; i < 6; i++) { const an = Math.PI / 6 + i * Math.PI / 3; x[i ? "lineTo" : "moveTo"](Math.cos(an) * 26, Math.sin(an) * 26); } x.closePath();
  const g = x.createLinearGradient(-26, -26, 26, 26); g.addColorStop(0, a); g.addColorStop(1, b); x.fillStyle = g; x.fill(); x.strokeStyle = "rgba(255,255,255,.8)"; x.lineWidth = 3; x.stroke(); }

/* ---------- fin de partida ---------- */
function panel(build) {
  const p = $("#panel"); while (p.firstChild) p.firstChild.remove();
  build(p); $("#modal").hidden = false;
}
let closePanel = () => { $("#modal").hidden = true; };
const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
function btn(cls, txt, fn) { const b = mk("button", "btn " + cls, txt); b.onclick = () => { sfx("tap"); fn(); }; return b; }
function gameOver() {
  sfx("over"); vib([30, 60, 30]); S.played++; S.save = null; store(); if (G.mode === "classic") subirRecord(); afterGame();
  panel(p => {
    p.appendChild(mk("h2", null, t("over")));
    p.appendChild(mk("p", null, t("overSub")));
    p.appendChild(mk("div", "big-num", G.score));
    if (G.mode === "classic") {
      if (G.newBest) { p.appendChild(mk("p", null, "👑 " + t("newBest"))); setTimeout(() => p.appendChild(rateLink()), 0); }
      else p.appendChild(mk("p", null, "👑 " + t("best") + ": " + S.best));
      p.appendChild(btn("orange", t("again"), () => { closePanel(); startClassic(); }));
      p.appendChild(btn("wood", t("home"), () => { closePanel(); show("home"); }));
    } else {
      p.appendChild(btn("orange", t("retry"), () => { closePanel(); if (G.daily) startDaily(); else startLevel(G.level); }));
      p.appendChild(btn("wood", G.daily ? t("home") : t("map"), () => { closePanel(); show(G.daily ? "daily" : "map"); }));
    }
  });
}
function winLevel() {
  sfx(G.daily ? "daily" : "win"); voz("nivel", .7, true); vib([20, 40, 20, 40, 60]); S.played++; afterGame();
  if (G.daily) S.daily[G.daily] = true; else if (G.level >= S.level) S.level = G.level + 1;
  if (G.daily) { logro("daily1"); if (dailyStreak() >= 7) logro("daily7"); } else for (const n of [5, 10, 25, 50, 100, 200]) if (G.level >= n) logro("lv" + n);
  S.save = null; store();
  panel(p => {
    p.appendChild(mk("h2", null, t("win")));
    p.appendChild(mk("div", "stars", "★★★"));
    p.appendChild(mk("p", null, t("level", { n: G.level }) + " · " + G.score + " " + t("score").toLowerCase()));
    if (G.daily) p.appendChild(btn("green", t("home"), () => { closePanel(); show("daily"); }));
    else { p.appendChild(btn("green", t("next"), () => { closePanel(); startLevel(G.level + 1); }));
      p.appendChild(btn("wood", t("map"), () => { closePanel(); show("map"); })); }
    p.appendChild(rateLink());
  });
}
function pauseMenu() {
  panel(p => {
    p.appendChild(mk("h2", null, t("paused")));
    p.appendChild(mk("p", null, t("leaveSub")));
    p.appendChild(btn("green", t("resume"), closePanel));
    p.appendChild(btn("wood", t("leave"), () => { closePanel(); saveGame(); show(G.daily ? "daily" : G.mode === "level" ? "map" : "home"); }));
  });
}
function settings() {
  panel(p => {
    const x = mk("button", "x", "✕"); x.onclick = closePanel; p.appendChild(x);
    p.appendChild(mk("h2", null, t("settings")));
    const sw = (label, key, ic) => { const row = mk("div", "set-row"); const l = mk("span", "set-l"); const im = document.createElement("img"); im.src = "img/" + ic + ".png"; l.appendChild(im); l.appendChild(document.createTextNode(label)); row.appendChild(l); const s = mk("button", "sw" + (S[key] ? " on" : "")); s.setAttribute("aria-label", label);
      s.onclick = () => { S[key] = !S[key]; s.classList.toggle("on", S[key]); store(); if (key === "sound") sfx("tap"); if (key === "vib") vib(20); }; row.appendChild(s); p.appendChild(row); };
    sw(t("sound"), "sound", "ic-sound"); sw(t("vibration"), "vib", "ic-vib");
    const row = mk("div", "set-row"); { const l = mk("span", "set-l"); const im = document.createElement("img"); im.src = "img/ic-lang.png"; l.appendChild(im); l.appendChild(document.createTextNode(t("language"))); row.appendChild(l); }
    const sel = document.createElement("select"); for (const k in LANGS) { const o = document.createElement("option"); o.value = k; o.textContent = LANGS[k]; if (k === S.lang) o.selected = true; sel.appendChild(o); }
    sel.onchange = () => { S.lang = sel.value; store(); applyLang(); renderHud(); if (!$("#map").hidden) renderMap(); if (!$("#home").hidden) renderHome(); if (!$("#daily").hidden) renderDaily(); settings(); };
    row.appendChild(sel); p.appendChild(row);
    p.appendChild(mk("p", null, t("howto")));
    p.appendChild(btn("green", ax("rate"), openPlay));
    if (AD.owned) p.appendChild(mk("p", null, ax("owned")));
    else if (BIL() || adTest) { const b = btn("orange", ax("remove"), buyNoAds); b.appendChild(mk("small", null, ax("once", { p: price }))); p.appendChild(b);
      const r = mk("button", "link-btn", ax("restore")); r.onclick = () => { sfx("tap"); restoreNoAds(); }; p.appendChild(r); }
  });
}
let toastT = 0;
function toast(s) { const e = $("#toast"); e.textContent = s; e.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove("on"), 900); }

/* ---------- sonidos (generados, sin archivos) ---------- */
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

/* ---------- arranque ---------- */
function enterGame() { closePanel(); show("game"); sfx("start"); drag = null; anims = []; parts = []; pops = []; renderHud(); requestAnimationFrame(layout); saveGame(); setTimeout(() => breakAd(), 300); }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act]"); if (!b) return; const a = b.dataset.act; sfx("tap"); vib(6);
  if (a === "settings") settings();
  else if (a === "levels") show("map");
  else if (a === "classic") startClassic();
  else if (a === "continue") loadGame();
  else if (a === "home") show("home");
  else if (a === "back") pauseMenu();
});
$("#btnPlayLevel").onclick = () => { sfx("tap"); if (S.save && S.save.mode === "level" && S.save.level === S.level && !S.save.daily) loadGame(); else startLevel(S.level); };
document.querySelectorAll("#tabs button").forEach(b => b.onclick = () => { sfx("tap"); vib(6); show(b.dataset.tab); });
$("#modal").addEventListener("click", e => { if (e.target.id === "modal" && !(G && G.over)) closePanel(); });
/* altura real de la pantalla (sin la barra del navegador) y ajuste del inicio para que nunca quede tapado */
function fitHome() { const h = $("#home"), inn = h && h.querySelector(".home-inner"); if (!inn || h.hidden) return;
  inn.style.transform = ""; const cs = getComputedStyle(h);
  const avail = h.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 50; // 50: lugar del engranaje
  const k = Math.min(1, avail / inn.scrollHeight); inn.style.transform = k < 1 ? "scale(" + k.toFixed(3) + ")" : ""; inn.style.marginTop = k < 1 ? "40px" : ""; }
let fitT = 0;
function onResize() { const vv = window.visualViewport; document.documentElement.style.setProperty("--app-h", Math.round(vv ? vv.height : innerHeight) + "px");
  if (!$("#game").hidden) layout(); if (!$("#map").hidden) renderMap(); fitHome(); clearTimeout(fitT); fitT = setTimeout(() => { if (!$("#game").hidden) layout(); fitHome(); }, 300); }
window.addEventListener("resize", onResize); window.addEventListener("orientationchange", onResize);
if (window.visualViewport) visualViewport.addEventListener("resize", onResize);
onResize(); window.addEventListener("load", onResize);
try { screen.orientation && screen.orientation.lock && screen.orientation.lock("portrait").catch(() => {}); } catch (e) {}
document.addEventListener("visibilitychange", () => { if (document.hidden && G && !G.over) saveGame(); });
applyLang(); show(["home", "map", "daily"].includes(S.tab) ? S.tab : "home");
// prueba: ?nivel=30 abre ese nivel directo
{ const m = /[?&]nivel=(\d+)/.exec(location.search); if (m) startLevel(+m[1]); }
// para pruebas desde la consola
window.__wb = { makeLevel, newTray, greedyAll, SHAPES, get G() { return G; }, S };
/* ---------- Google Play Juegos: logros y ranking (solo en la app de Android) ---------- */
const LOGROS = { first_line: "CgkI3eb5u6QNEAIQDA", double: "CgkI3eb5u6QNEAIQAw", triple: "CgkI3eb5u6QNEAIQAA", streak5: "CgkI3eb5u6QNEAIQCQ",
  perfect: "CgkI3eb5u6QNEAIQBA", score1000: "CgkI3eb5u6QNEAIQDQ", score5000: "CgkI3eb5u6QNEAIQDg", score10000: "CgkI3eb5u6QNEAIQBw",
  lv5: "CgkI3eb5u6QNEAIQBQ", lv10: "CgkI3eb5u6QNEAIQCw", lv25: "CgkI3eb5u6QNEAIQDw", lv50: "CgkI3eb5u6QNEAIQEA", lv100: "CgkI3eb5u6QNEAIQBg",
  lv200: "CgkI3eb5u6QNEAIQCg", daily1: "CgkI3eb5u6QNEAIQAg", daily7: "CgkI3eb5u6QNEAIQAQ", gems100: "CgkI3eb5u6QNEAIQCA" };
const RANKING = "CgkI3eb5u6QNEAIQEQ";
const PGS = () => { try { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.PlayGames ? C.Plugins.PlayGames : null; } catch (e) { return null; } };
let pgsOk = false;
function logro(k) {
  if (!S.ach) S.ach = {};
  if (!S.ach[k]) { S.ach[k] = 1; store(); }
  const P = PGS(); if (P && pgsOk && LOGROS[k]) P.unlockAchievement({ id: LOGROS[k] }).catch(() => {});
}
function subirRecord() { const P = PGS(); if (P && pgsOk && S.best > 0) P.submitScore({ id: RANKING, score: S.best }).catch(() => {}); }
function subirTodo() { const P = PGS(); if (!P || !pgsOk) return; for (const k in (S.ach || {})) if (LOGROS[k]) P.unlockAchievement({ id: LOGROS[k] }).catch(() => {}); subirRecord(); }
async function conectarPGS(forzar) {
  const P = PGS(); if (!P) return false;
  try { const r = forzar ? await P.signIn() : await P.check(); pgsOk = !!(r && r.signedIn); } catch (e) { pgsOk = false; }
  if (pgsOk) subirTodo(); return pgsOk;
}
async function abrirPGS(que) {
  const P = PGS(); if (!P) return; sfx("tap");
  if (!pgsOk && !(await conectarPGS(true))) return;
  try { que === "ranking" ? await P.showLeaderboard() : await P.showAchievements(); } catch (e) {}
}
(function () {
  if (!PGS()) return;
  const row = $("#pgsRow"); if (row) row.hidden = false;
  $("#btnLogros").onclick = () => abrirPGS("logros");
  $("#btnRanking").onclick = () => abrirPGS("ranking");
  conectarPGS(false).then(ok => { if (!ok) conectarPGS(true); });
})();


/* ---------- anuncios (AdMob) y "Quitar anuncios" (pago único) — solo en la app de Android ----------
   - Intersticial como mucho cada 4 minutos, solo al empezar o al terminar una partida.
   - Botón "15 min sin anuncios": video con premio. Ahí también se ofrece quitar los anuncios para siempre.
   - "¿Te gusta el juego?" con enlace para calificar en Google Play: aparece siempre, cada 3 partidas terminadas.
   En la web no hay anuncios; con ?anuncios=prueba se simula todo para probarlo. */
const ADS = { app: "ca-app-pub-2217401957684585~5605163277", inter: "ca-app-pub-2217401957684585/4160219669", premio: "ca-app-pub-2217401957684585/3944597240" };
const GAP = 4 * 60000, FREE = 15 * 60000, PRODUCT = "wood_blast_sin_anuncios";
const PLAY_URL = "https://play.google.com/store/apps/details?id=block.puzzle.game.wood.blast";
const AX = {
  es: { free: "15 min sin anuncios", freeLeft: "Sin anuncios {n}", title: "Sin anuncios", sub: "Mira un video corto y juega 15 minutos sin anuncios.", video: "▶ Ver video", remove: "Quitar anuncios", once: "{p} · pago único, para siempre", restore: "Restaurar compra",
    loading: "Cargando video…", ok: "¡Listo! 15 minutos sin anuncios", noVideo: "No hay video ahora, prueba en un rato", bought: "¡Gracias! Ya no verás anuncios", failed: "No se completó la compra", nothing: "No hay compras para restaurar", owned: "Sin anuncios ✓",
    likeT: "¿Te gusta el juego?", likeS: "Tu calificación en Google Play nos ayuda muchísimo a seguir mejorándolo.", rate: "⭐ Calificar en Google Play", later: "Ahora no", rateRow: "Calificar el juego", web: "Disponible en la app" },
  en: { free: "15 min ad-free", freeLeft: "Ad-free {n}", title: "No ads", sub: "Watch a short video and play 15 minutes without ads.", video: "▶ Watch video", remove: "Remove ads", once: "{p} · one-time payment, forever", restore: "Restore purchase",
    loading: "Loading video…", ok: "Done! 15 minutes without ads", noVideo: "No video right now, try again soon", bought: "Thank you! No more ads", failed: "The purchase wasn't completed", nothing: "No purchases to restore", owned: "Ad-free ✓",
    likeT: "Enjoying the game?", likeS: "Your rating on Google Play helps us a lot to keep improving it.", rate: "⭐ Rate on Google Play", later: "Not now", rateRow: "Rate the game", web: "Available in the app" },
  pt: { free: "15 min sem anúncios", freeLeft: "Sem anúncios {n}", title: "Sem anúncios", sub: "Assista a um vídeo curto e jogue 15 minutos sem anúncios.", video: "▶ Ver vídeo", remove: "Remover anúncios", once: "{p} · pagamento único, para sempre", restore: "Restaurar compra",
    loading: "Carregando vídeo…", ok: "Pronto! 15 minutos sem anúncios", noVideo: "Sem vídeo agora, tente daqui a pouco", bought: "Obrigado! Você não verá mais anúncios", failed: "A compra não foi concluída", nothing: "Nenhuma compra para restaurar", owned: "Sem anúncios ✓",
    likeT: "Está gostando do jogo?", likeS: "Sua avaliação no Google Play nos ajuda muito a continuar melhorando.", rate: "⭐ Avaliar no Google Play", later: "Agora não", rateRow: "Avaliar o jogo", web: "Disponível no app" }
};
const ax = (k, v) => { let s = (AX[S.lang] || AX.en)[k] || AX.en[k]; if (v) for (const x in v) s = s.replace("{" + x + "}", v[x]); return s; };
const ADK = "woodblast.ads";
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
  try { const r = await waitP(B.init({ id: PRODUCT }), 10000); if (r && r.price) price = r.price; if (r && r.owned) setOwned(true); } catch (e) {}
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
      if (v.disabled) return; v.disabled = true; v.textContent = ax("loading");
      const ok = await rewardAd(); v.disabled = false; v.textContent = ax("video");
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
  mkFree($("#home")); mkFree($("#game .gtop-l"));
  { const f = $("#map .map-foot"); if (f) f.appendChild(rateLink()); }
  setInterval(paintFree, 1000); paintFree();
  billInit().finally(() => { if (!AD.owned && AM()) setTimeout(adStart, 1500); paintFree(); });
})();

})();
