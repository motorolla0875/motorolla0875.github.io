'use strict';
// ═════════ SOLO DENTRO DE LA APP DE GOOGLE PLAY ═════════
// En la web no hace nada (el juego sigue con video y pagos de prueba).
//  - window.rewardVideo()  -> Promise<bool>: video con premio de AdMob
//  - window.cgBuy(key)     -> Promise<bool>: compra por RevenueCat (consumibles)
//  - window.cgPrices       -> precios en la moneda de cada país
//  - window.rateApp()      -> calificación dentro de la app
(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};

  // ── AdMob (cuenta dmith.builds, app Crazy Goat) ──
  const AD_PREMIO = 'ca-app-pub-2217401957684585/8132877433';
  const M = P.AdMob;
  if (M) {
    let listo = null, cargado = false;
    const cargar = () => M.prepareRewardVideoAd({ adId: AD_PREMIO }).then(() => { cargado = true; }).catch(() => { cargado = false; setTimeout(cargar, 30000); });
    const arrancar = () => listo || (listo = (async () => {
      try { await M.initialize({}); } catch (e) {}
      try { const ci = await M.requestConsentInfo(); if (ci && ci.isConsentFormAvailable && ci.status === 'REQUIRED') await M.showConsentForm(); } catch (e) {}
      cargar(); return true;
    })());
    setTimeout(arrancar, 3000);
    const silencio = on => { try { if (typeof AC !== 'undefined' && AC) { if (on) AC.suspend(); else AC.resume(); } } catch (e) {} };
    window.rewardVideo = () => new Promise(res => {
      let fin = false, dado = false; const hs = [];
      const terminar = r => { if (fin) return; fin = true; silencio(false); hs.forEach(h => { try { h.remove(); } catch (e) {} }); cargado = false; cargar();
        if (!r) { try { toast(LANG === 'es' ? 'El video no está listo, probá en un rato' : LANG === 'pt' ? 'O vídeo não está pronto, tente daqui a pouco' : 'Video not ready, try again soon', 2000); } catch (e) {} }
        res(!!r); };
      (async () => {
        const ok = await Promise.race([arrancar(), new Promise(r => setTimeout(() => r(false), 4000))]);
        if (!ok) return terminar(false);
        try {
          if (!cargado) await M.prepareRewardVideoAd({ adId: AD_PREMIO });
          hs.push(await M.addListener('onRewardedVideoAdReward', () => { dado = true; }));
          hs.push(await M.addListener('onRewardedVideoAdDismissed', () => terminar(dado)));
          hs.push(await M.addListener('onRewardedVideoAdFailedToShow', () => terminar(false)));
          silencio(true);
          await M.showRewardVideoAd(); dado = true;
        } catch (e) { terminar(false); }
      })();
      setTimeout(() => terminar(dado), 150000);
    });
  }

  // ── Compras (RevenueCat, proyecto Crazy Goat) ──
  const RC_KEY = 'goog_cFqghQqyJhNcUCvsXEFSchfxXlV';
  const IDS = ['spins_60', 'spins_200', 'spins_600', 'coins_small', 'coins_medium', 'coins_large'];
  const PUR = P.Purchases;
  window.cgPrices = {};
  if (PUR) {
    let listo = false, arrancando = null; const prods = {};
    const cargarProductos = async () => {
      try {
        const r = await PUR.getProducts({ productIdentifiers: IDS, type: 'NON_SUBSCRIPTION' });
        for (const p of r.products || []) { const id = IDS.find(k => p.identifier === k || p.identifier.indexOf(k + ':') === 0); if (id) { prods[id] = p; if (p.priceString) window.cgPrices[id] = p.priceString; } }
      } catch (e) {}
    };
    const arrancar = () => {
      if (listo) return Promise.resolve(true);
      if (arrancando) return arrancando;
      return arrancando = (async () => {
        try { await PUR.configure({ apiKey: RC_KEY }); listo = true; await cargarProductos(); } catch (e) { console.warn('RevenueCat no arrancó', e); }
        arrancando = null; return listo;
      })();
    };
    // cada compra se entrega una sola vez, por su número de transacción. Si Google cobró pero
    // RevenueCat todavía no la pudo verificar, se entrega sola cuando la verifica (al volver a abrir).
    const entregar = ci => {
      const txs = (ci && ci.nonSubscriptionTransactions) || []; if (!txs.length) return;
      S.cgTx = S.cgTx || []; let nuevo = false;
      for (const t of txs) {
        const id = t.transactionIdentifier || t.storeTransactionIdentifier; if (!id || S.cgTx.includes(id)) continue;
        S.cgTx.push(id); nuevo = true;
        const k = IDS.find(x => (t.productIdentifier || '').indexOf(x) === 0);
        if (k && typeof window.cgGrant === 'function') window.cgGrant(k);
      }
      if (nuevo) { S.cgTx = S.cgTx.slice(-200); save(); }
    };
    const _arr = arrancar;
    const arrancar2 = async () => {
      const ok = await _arr();
      if (ok && !listener) { listener = true; try { PUR.addCustomerInfoUpdateListener(ci => entregar(ci)); } catch (e) {} try { const r = await PUR.getCustomerInfo(); entregar(r.customerInfo); } catch (e) {} }
      return ok;
    };
    let listener = false;
    setTimeout(arrancar2, 1500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && listo) PUR.getCustomerInfo().then(r => entregar(r.customerInfo)).catch(() => {}); });
    const err = () => { try { toast(LANG === 'es' ? 'No se pudo conectar con Google Play' : LANG === 'pt' ? 'Não foi possível conectar ao Google Play' : "Couldn't connect to Google Play", 2200); } catch (e) {} };
    window.cgBuy = async key => {
      if (!(await arrancar2())) { err(); return false; }
      if (!prods[key]) await cargarProductos();
      const p = prods[key]; if (!p) { err(); return false; }
      try { const r = await PUR.purchaseStoreProduct({ product: p }); entregar(r && r.customerInfo); return true; }
      catch (e) {
        if (e && (e.userCancelled || e.code === '1' || /cancel/i.test(String(e.message || '')))) return false;
        console.warn('compra fallida', e);
        try { toast(LANG === 'es' ? 'Compra recibida: tu paquete llega en cuanto Google la confirme' : LANG === 'pt' ? 'Compra recebida: seu pacote chega quando o Google confirmar' : 'Purchase received: your pack arrives as soon as Google confirms it', 3200); } catch (x) {}
        return false;
      }
    };
  }

  // ── Calificar dentro de la app ──
  const R = P.InAppReview;
  if (R) window.rateApp = () => { try { R.requestReview(); } catch (e) {} };
})();

// ═════════ LOGROS Y RANKINGS DE GOOGLE PLAY JUEGOS (solo en la app) ═════════
(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const PG = C.Plugins && C.Plugins.PlayGames; if (!PG) return;
  const ACH = {
    spin: 'CggIoZfL8lsQAhAB', atk: 'CggIoZfL8lsQAhAC', raid: 'CggIoZfL8lsQAhAD', rev: 'CggIoZfL8lsQAhAE', vill1: 'CggIoZfL8lsQAhAF',
    vill5: 'CggIoZfL8lsQAhAG', vill10: 'CggIoZfL8lsQAhAH', million: 'CggIoZfL8lsQAhAI', pet: 'CggIoZfL8lsQAhAJ', set: 'CggIoZfL8lsQAhAK'
  };
  const LB = { village: 'CggIoZfL8lsQAhAL', attacks: 'CggIoZfL8lsQAhAM' };
  let dentro = false;
  const conds = () => ({
    spin: (S.spinsDone || 0) >= 1, atk: (S.atkN || 0) >= 1, raid: (S.raidN || 0) >= 1, rev: (S.revN || 0) >= 1, vill1: S.v >= 1,
    vill5: S.v >= 4, vill10: S.v >= 9, million: S.coins >= 1e6, pet: (S.pets || []).length >= 1, set: (S.setsDone || []).length >= 1
  });
  function revisar() {
    if (!dentro) return;
    S.achOk = S.achOk || {}; S.lbOk = S.lbOk || {}; let cambio = false;
    const c = conds();
    for (const k in ACH) if (c[k] && !S.achOk[k]) { try { PG.unlockAchievement({ id: ACH[k] }); S.achOk[k] = 1; cambio = true; } catch (e) {} }
    const sc = { village: S.v + 1, attacks: S.atkN || 0 };
    for (const k in LB) if (sc[k] > (S.lbOk[k] || 0)) { try { PG.submitScore({ id: LB[k], score: sc[k] }); S.lbOk[k] = sc[k]; cambio = true; } catch (e) {} }
    if (cambio) save();
  }
  setTimeout(async () => { try { const r = await PG.check(); dentro = !!(r && r.signedIn); } catch (e) {} if (!dentro) setTimeout(async () => { try { const r = await PG.check(); dentro = !!(r && r.signedIn); } catch (e) {} revisar(); }, 8000); revisar(); }, 6000);
  setInterval(revisar, 10000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) setTimeout(revisar, 1500); });

  // botones en Ajustes: Logros y Rankings
  const TX = ({ es: ['Logros', 'Rankings'], en: ['Achievements', 'Leaderboards'], pt: ['Conquistas', 'Rankings'] })[LANG] || ['Achievements', 'Leaderboards'];
  const _os = openSettings;
  openSettings = function () {
    _os();
    const row = document.createElement('div'); row.className = 'row'; row.style.cssText = 'justify-content:center;margin-top:10px;gap:8px';
    const b1 = btn('', `🏆 ${TX[0]}`, () => { PG.showAchievements().catch(() => {}); });
    const b2 = btn('blue', `📊 ${TX[1]}`, () => { PG.showLeaderboard().catch(() => {}); });
    row.appendChild(b1); row.appendChild(b2);
    const sb = $('#spb'); if (sb) sb.parentNode.appendChild(row);
  };
})();
