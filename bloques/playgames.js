'use strict';
// ═════════ GOOGLE PLAY JUEGOS (solo en la app de Google Play) ═════════
// Logros y rankings de Google. En la web y en Huawei/Amazon no hace nada.
// Cada logro del juego se manda a Google cuando se gana; al conectarse se reenvían todos los ya ganados.
// Rankings: monstruos derrotados, oleada de zombis más alta y logros conseguidos.
const PG_PRE = 'CgkIgsS-g9oMEAIQ';
const PG_LOG = {"madera":"CA","tablas":"Jw","pico1":"MQ","pico2":"Fw","hierro":"OA","pico3":"Bw","cristal":"PA","pico4":"LA","espada":"Ow","mata1":"GQ","mata50":"Ng","zombi":"DQ","comer":"BQ","pan":"Hg","cosecha":"TA","cama":"QA","dia10":"Og","cria":"OQ","cofre":"Ig","pez":"Gw","mascota":"Sg","dragon":"Dg","volar":"Pw","armadura":"Kw","arco":"KQ","encantar":"EQ","pocion":"Lg","trato":"Lw","tnt":"GA","abismo":"Iw","jefe":"SA","ola5":"Aw","ola10":"RQ","sky":"Cw","arbolSky":"HA","meta":"QQ","parkour":"DA","obra":"Bg","foto":"IQ","marinero":"FQ","vagon":"Dw","jinete":"Sw","miel":"Qw","horno":"Kg","delfin":"Rg","guardian":"NA","tortuga":"CQ","dj":"Eg","cohete":"Qg","tormenta":"Gg","naufragio":"RA","mina":"MA","golem":"Fg","loboAmigo":"HQ","arquero":"KA","bombin":"SQ","sombra":"Jg","dragonJefe":"Mw","tricefalo":"Nw","v_flotantes":"NQ","v_submarino":"IA","v_nieve":"BA","v_dulces":"JA","v_luna":"Ew","jefe_yetiRey":"Mg","jefe_pulpo":"FA","jefe_halcon":"Rw","jefe_gomita":"EA","jefe_robot":"PQ","mazmorra":"Cg","mision":"LQ","fortaleza":"Pg","confin":"TQ","vigia":"Hw","todos":"JQ"};
const PG_RANK = { mata: PG_PRE + 'Tg', ola: PG_PRE + 'Tw', logros: PG_PRE + 'UA' };

Object.assign(TX.es, { pgLogros: 'Logros de Google', pgRank: 'Rankings' });
Object.assign(TX.en, { pgLogros: 'Google achievements', pgRank: 'Leaderboards' });
Object.assign(TX.pt, { pgLogros: 'Conquistas do Google', pgRank: 'Placares' });
if (TX.tr) Object.assign(TX.tr, { pgLogros: 'Google başarımları', pgRank: 'Sıralamalar' });
if (TX.id) Object.assign(TX.id, { pgLogros: 'Pencapaian Google', pgRank: 'Papan peringkat' });
if (TX.ar) Object.assign(TX.ar, { pgLogros: 'إنجازات Google', pgRank: 'لوحات الصدارة' });

(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins && C.Plugins.PlayGames;
  if (!P) return;
  let ok = false, intentos = 0, ocupado = false;
  const L = () => window.__lg;
  const mandarLogro = id => { if (ok && PG_LOG[id]) P.unlockAchievement({ id: PG_PRE + PG_LOG[id] }).catch(() => {}); };
  const puntaje = (k, v) => { if (ok && v > 0) P.submitScore({ id: PG_RANK[k], score: Math.floor(v) }).catch(() => {}); };
  const mandarRankings = () => { const x = L(); if (!x) return;
    puntaje('mata', x.LG.c.mata || 0); puntaje('ola', x.LG.c.ola || 0); puntaje('logros', Object.keys(x.LG.g).length); };
  const sincronizar = () => { const x = L(); if (!x) return; Object.keys(x.LG.g).forEach(mandarLogro); mandarRankings(); };
  async function probar(pedir) {
    try { const r = await (pedir ? P.signIn() : P.check()); return !!(r && r.signedIn); } catch (e) { return false; }
  }
  async function conectar(pedir) {
    if (ok || ocupado) return ok; ocupado = true;
    let r = await probar(false); if (!r && (pedir || intentos === 0)) r = await probar(true);
    ocupado = false;
    if (r) { ok = true; sincronizar(); } else if (++intentos < 8) setTimeout(() => conectar(false), 4000);
    return ok;
  }
  setTimeout(() => conectar(false), 2500);
  document.addEventListener('visibilitychange', () => { if (!document.hidden && !ok) conectar(false); });
  // cada logro nuevo va a Google
  if (typeof mostrarLogro === 'function') { const m0 = mostrarLogro; mostrarLogro = function (l) { try { mandarLogro(l[0]); mandarRankings(); } catch (e) {} return m0.apply(this, arguments); }; }
  // rankings cada tanto mientras se juega (monstruos y oleadas suben sin dar logro)
  setInterval(() => { if (ok && jugando) mandarRankings(); }, 60000);
  // botones en la pantalla de Logros
  { const st = document.createElement('style'); st.textContent = `
      #pgBotones { display: flex; gap: 8px; padding: 0 12px 6px; flex-wrap: wrap; }
      #pgBotones .pb { display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px; border-radius: 10px; background: #36c95a; border: 2px solid #0d153d; color: #fff; font-weight: 800; font-size: 14px; cursor: pointer; box-shadow: 0 3px 0 #0d153d; }
      #pgBotones .pb + .pb { background: #ffd23a; color: #1b2a6b; }
      #pgBotones svg { width: 18px; height: 18px; }`; document.head.appendChild(st); }
  const caja = document.createElement('div'); caja.id = 'pgBotones';
  caja.innerHTML = `<div class="pb" id="pgVerLogros"><svg viewBox="0 0 24 24"><path d="M7 3h10v3h3a4 4 0 0 1-4 4 5 5 0 0 1-3 3v3h3v3H8v-3h3v-3a5 5 0 0 1-3-3 4 4 0 0 1-4-4h3z" fill="currentColor"/></svg><span data-i="pgLogros"></span></div>
    <div class="pb" id="pgVerRank"><svg viewBox="0 0 32 24"><path d="M3 20h26l2-15-8 6-7-9-7 9-8-6z" fill="currentColor"/></svg><span data-i="pgRank"></span></div>`;
  const grilla = $('logrosGrilla'); grilla.parentNode.insertBefore(caja, grilla);
  $('pgVerLogros').onclick = async () => { if (await conectar(true)) P.showAchievements().catch(() => {}); };
  $('pgVerRank').onclick = async () => { if (await conectar(true)) { mandarRankings(); P.showLeaderboard({ id: PG_RANK.mata }).catch(() => {}); } };
  aplicarIdioma();
})();
