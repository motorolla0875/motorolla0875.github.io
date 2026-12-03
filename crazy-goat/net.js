'use strict';
// ═════════ MULTIJUGADOR: rivales reales, ataques y robos entre jugadores, guardado en la nube ═════════
// Servidor: tintix-server (módulo cabra.js), en https://tintix.mireparto.io/api/cg
// Si no hay internet o el servidor no responde, el juego sigue igual con rivales inventados.
(() => {
  const API = 'https://tintix.mireparto.io/api/cg';
  const TXT = ({
    es: { foundT: '¡Encontramos tu aldea!', foundTx: 'Tenés una partida guardada en tu cuenta de Google: nivel {v}. ¿La cargamos en este teléfono?', load: 'Cargar mi aldea', keep: 'Seguir con esta' },
    en: { foundT: 'We found your village!', foundTx: 'You have a saved game on your Google account: level {v}. Load it on this phone?', load: 'Load my village', keep: 'Keep this one' },
    pt: { foundT: 'Encontramos sua vila!', foundTx: 'Você tem um jogo salvo na sua conta Google: nível {v}. Carregar neste celular?', load: 'Carregar minha vila', keep: 'Continuar com esta' }
  })[LANG];

  if (!S.pid) { S.pid = 'cg' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); save(); }
  const pais = ((navigator.language || '').split('-')[1] || '').toUpperCase().slice(0, 2);
  const post = (p, b) => fetch(API + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(b) }).then(r => r.ok ? r.json() : null).catch(() => null);
  const get = p => fetch(API + p).then(r => r.ok ? r.json() : null).catch(() => null);

  // ── rivales reales listos para usar (se piden antes, así el juego no espera) ──
  const pool = { atk: null, raid: null }, pidiendo = {};
  const pedir = k => {
    if (pidiendo[k] || pool[k]) return; pidiendo[k] = 1;
    get(`/rival/${S.pid}?k=${k}`).then(r => { pidiendo[k] = 0; if (r && r.rival) pool[k] = r.rival; });
  };
  window.cgTake = k => { const r = pool[k]; pool[k] = null; setTimeout(() => pedir(k), 3000); if (!r) return null; r.lv = r.lv.map(x => Math.max(1, x)); r.dmg = r.dmg || [0, 0, 0, 0, 0]; return r; };
  window.cgHit = (k, a, b, c) => { post('/golpe', { id: S.pid, a, k, b, c: Math.round(c || 0) }); };

  // ── lo que me hicieron otros jugadores ──
  const aplicados = new Set(S.cgN || []);
  function aplicar(golpes) {
    const items = []; let before = S.coins;
    for (const g of golpes) {
      if (aplicados.has(g.n)) continue; aplicados.add(g.n);
      const r = Object.assign({ n: 'Goat', f: '🏳️', ava: '🐐', v: S.v, lv: [1, 1, 1, 1, 1], coins: 0 }, g.r || {});
      if (g.k === 'blk') { S.shields = Math.max(0, S.shields - 1); const e = logNews('blk', r, { pid: g.pid }); items.push({ txt: tr('defended', { n: r.n + ' ' + r.f }), r, pose: 'escudo', e }); }
      else if (g.k === 'atk') {
        const b = g.b != null ? g.b : 0;
        if (g.bv === S.v && S.lv[b] > 0) S.dmg[b] = 1;
        const e = logNews('atk', r, { b, bv: g.bv, pid: g.pid }); items.push({ txt: tr('attacked', { n: r.n + ' ' + r.f, b: bName(g.bv != null ? g.bv : S.v, b) }), r, pose: 'enojada', e });
      } else if (g.k === 'raid') {
        const c = Math.min(g.c || 0, S.coins); if (c <= 0) continue;
        S.coins -= c; const e = logNews('raid', r, { c, pid: g.pid }); items.push({ txt: tr('robbed', { n: r.n + ' ' + r.f, c: fmt(c) }), r, pose: 'enojada', e });
      }
    }
    S.cgN = [...aplicados].slice(-60); save();
    if (!items.length) return;
    const jugando = screen === 'spin' && !spinning && !$('#modal').classList.contains('on') && !$('#sheet').classList.contains('on');
    if (jugando && items.length === 1) { liveHit(items[0], before); }
    else { shownCoins = S.coins; updTop(); showNews(items); }
    if (screen === 'village') drawVillage();
  }

  // ── sincronizar: mando mi aldea y mi partida, recibo golpes ──
  let syncing = false;
  async function sync() {
    if (syncing) return; syncing = true;
    const save2 = Object.assign({}, S); delete save2.cgN;
    const r = await post('/sync', { id: S.pid, nombre: S.name || '', ava: S.ava || '🐐', pais, st: { v: S.v, lv: S.lv, dmg: S.dmg, coins: Math.round(S.coins), shields: S.shields }, save: save2 });
    syncing = false;
    if (!r || !r.ok) return;
    window.cgReal = r.jugadores || 0;
    if (r.golpes && r.golpes.length) { aplicar(r.golpes); post('/visto', { id: S.pid, n: r.golpes.map(g => g.n) }); }
    pedir('atk'); pedir('raid');
  }
  window.cgSync = sync;
  setTimeout(sync, 2500);
  setInterval(() => { if (!document.hidden) sync(); }, 45000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(sync, 800); else sync(); });

  // ── entrar con Google Play Juegos (solo en la app de Android) ──
  const C = window.Capacitor, PG = C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.PlayGames;
  if (PG) setTimeout(async () => {
    try {
      const s = await PG.signIn(); if (!s || !s.signedIn) return;
      const p = await PG.getPlayer(); if (!p || !p.playerId) return;
      if (!S.name && p.displayName) { S.name = String(p.displayName).slice(0, 14); save(); }
      const r = await post('/google', { id: S.pid, gid: p.playerId });
      const o = r && r.otra;
      if (!o || !o.partida || S.cgKeep === o.id) return;
      const lejos = (o.partida.v || 0) > S.v || ((o.partida.v || 0) === S.v && (o.partida.spinsDone || 0) > (S.spinsDone || 0));
      if (!lejos) return;
      modal(`<img class="pic" src="img/cabra/festeja.webp" alt=""><h2 class="txt">${TXT.foundT}</h2><p>${TXT.foundTx.replace('{v}', (o.partida.v || 0) + 1)}</p><div class="row" id="mrow"></div>`);
      $('#mrow').appendChild(btn('', TXT.load, async () => {
        const u = await post('/usar', { id: S.pid, otro: o.id, gid: p.playerId });
        if (!u || !u.ok) { closeModal(); return; }
        const nuevo = Object.assign({}, o.partida, { pid: o.id, first: 0, tut: 0 });
        try { localStorage.setItem(KEY, JSON.stringify(nuevo)); } catch (e) {}
        location.reload();
      }));
      $('#mrow').appendChild(btn('gray', TXT.keep, () => { S.cgKeep = o.id; save(); closeModal(); }));
    } catch (e) { /* sin Google Play Juegos: sigue como invitado */ }
  }, 4000);
})();
