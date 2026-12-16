'use strict';
// Only inside the store apps (Capacitor: Google Play and App Store). On the web it does nothing.
//  window.rewardVideo() -> Promise<bool>  AdMob rewarded video
//  window.gtBuy(id)                       RevenueCat purchase (gems_80, gems_500, gems_1200); grants via window.gtGrant
//  window.gtPrices                        local prices
//  window.rateApp()                       in-app review
//  window.gtAch(key) / gtShowAch()        achievements (Google Play Games / Game Center)
(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};
  const L = () => (window.gtLang ? window.gtLang() : 'en');
  const IOS = C.getPlatform && C.getPlatform() === 'ios';
  const STORE = IOS ? 'App Store' : 'Google Play';
  const say = (m, ms) => { try { window.gtToast && window.gtToast(m[L()] || m.en, ms || 2200); } catch (e) {} };

  // ── AdMob (dmith.builds, app Anime Princess) ──
  // TEST = true usa los anuncios de prueba de Google. Para producción poner TEST = false.
  const TEST = false;
  const REAL = { rew: 'ca-app-pub-2217401957684585/6572523371', int: 'ca-app-pub-2217401957684585/1561091030' };
  const AD_ID = TEST ? 'ca-app-pub-3940256099942544/5224354917' : REAL.rew;
  const INT_ID = TEST ? 'ca-app-pub-3940256099942544/1033173712' : REAL.int;
  const M = P.AdMob;
  if (M) {
    let ready = null, loaded = false;
    const load = () => M.prepareRewardVideoAd({ adId: AD_ID }).then(() => { loaded = true; }).catch(() => { loaded = false; setTimeout(load, 30000); });
    const start = () => ready || (ready = (async () => {
      try { await M.initialize({}); } catch (e) {}
      try { const ci = await M.requestConsentInfo(); if (ci && ci.isConsentFormAvailable && ci.status === 'REQUIRED') await M.showConsentForm(); } catch (e) {}
      load(); return true;
    })());
    setTimeout(start, 3000);
    window.rewardVideo = () => new Promise(res => {
      let end = false, got = false; const hs = [];
      const finish = r => { if (end) return; end = true; window.gtMute && window.gtMute(false); hs.forEach(h => { try { h.remove(); } catch (e) {} }); loaded = false; load();
        if (!r) say({ en: 'Video not ready, try again soon', es: 'El video no está listo, probá en un rato', pt: 'O vídeo não está pronto, tente daqui a pouco' });
        res(!!r); };
      (async () => {
        const ok = await Promise.race([start(), new Promise(r => setTimeout(() => r(false), 4000))]);
        if (!ok) return finish(false);
        try {
          if (!loaded) await M.prepareRewardVideoAd({ adId: AD_ID });
          hs.push(await M.addListener('onRewardedVideoAdReward', () => { got = true; }));
          hs.push(await M.addListener('onRewardedVideoAdDismissed', () => finish(got)));
          hs.push(await M.addListener('onRewardedVideoAdFailedToShow', () => finish(false)));
          window.gtMute && window.gtMute(true);
          await M.showRewardVideoAd(); got = true;
        } catch (e) { finish(false); }
      })();
      setTimeout(() => finish(got), 150000);
    });
    // intersticial entre niveles (m3.js decide cuándo: cada 2 min, desde el nivel 3)
    let iReady = false;
    const iLoad = () => M.prepareInterstitial({ adId: INT_ID }).then(() => { iReady = true; }).catch(() => { iReady = false; setTimeout(iLoad, 45000); });
    setTimeout(() => start().then(iLoad), 1500);
    window.showInter = () => new Promise(res => {
      if (!iReady) { iLoad(); return res(false); }
      let end = false; const hs = [];
      const finish = r => { if (end) return; end = true; window.gtMute && window.gtMute(false); hs.forEach(h => { try { h.remove(); } catch (e) {} }); iReady = false; setTimeout(iLoad, 2000); res(r); };
      (async () => {
        try {
          hs.push(await M.addListener('interstitialAdDismissed', () => finish(true)));
          hs.push(await M.addListener('interstitialAdFailedToShow', () => finish(false)));
          window.gtMute && window.gtMute(true);
          await M.showInterstitial();
        } catch (e) { finish(false); }
      })();
      setTimeout(() => finish(false), 90000);
    });
  }

  // ── Purchases (RevenueCat, project Anime Princess) ──
  const RC_KEY = IOS ? '' : 'goog_lvGEntSmIvFFcVrgLfpBkKyMcRY';
  const IDS = ['gems_80', 'gems_500', 'gems_1200'];
  const SID = k => (IOS ? 'animeprincess.' + k : k);
  const match = (pid, k) => { pid = String(pid || ''); return pid === SID(k) || pid.indexOf(SID(k) + ':') === 0; };
  const PUR = P.Purchases;
  window.gtPrices = {};
  if (PUR) {
    let ok = false, starting = null, listening = false; const prods = {};
    const loadProducts = async () => {
      try {
        const r = await PUR.getProducts({ productIdentifiers: IDS.map(SID), type: 'NON_SUBSCRIPTION' });
        for (const p of r.products || []) { const id = IDS.find(k => match(p.identifier, k)); if (id) { prods[id] = p; if (p.priceString) window.gtPrices[id] = p.priceString; } }
      } catch (e) {}
    };
    // each purchase is granted once, by transaction id (also purchases confirmed later)
    const seen = () => { try { return JSON.parse(localStorage.getItem('gt_tx') || '[]'); } catch (e) { return []; } };
    const deliver = ci => {
      const txs = (ci && ci.nonSubscriptionTransactions) || []; if (!txs.length) return;
      const s = seen(); let n = false;
      for (const t of txs) {
        const id = t.transactionIdentifier || t.storeTransactionIdentifier; if (!id || s.includes(id)) continue;
        s.push(id); n = true;
        const k = IDS.find(x => match(t.productIdentifier, x));
        if (k && window.gtGrant) window.gtGrant(k);
      }
      if (n) try { localStorage.setItem('gt_tx', JSON.stringify(s.slice(-200))); } catch (e) {}
    };
    const start = () => {
      if (ok) return Promise.resolve(true);
      if (starting) return starting;
      return starting = (async () => {
        try { await PUR.configure({ apiKey: RC_KEY }); ok = true; await loadProducts(); } catch (e) { console.warn('RevenueCat', e); }
        if (ok && !listening) { listening = true; try { PUR.addCustomerInfoUpdateListener(ci => deliver(ci)); } catch (e) {} try { const r = await PUR.getCustomerInfo(); deliver(r.customerInfo); } catch (e) {} }
        starting = null; return ok;
      })();
    };
    setTimeout(start, 1500);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && ok) PUR.getCustomerInfo().then(r => deliver(r.customerInfo)).catch(() => {}); });
    const fail = () => say({ en: "Couldn't connect to " + STORE, es: 'No se pudo conectar con ' + STORE, pt: 'Não foi possível conectar à ' + STORE });
    window.gtBuy = async id => {
      if (!(await start())) { fail(); return false; }
      if (!prods[id]) await loadProducts();
      const p = prods[id]; if (!p) { fail(); return false; }
      try { const r = await PUR.purchaseStoreProduct({ product: p }); deliver(r && r.customerInfo); return true; }
      catch (e) {
        if (e && (e.userCancelled || e.code === '1' || /cancel/i.test(String(e.message || '')))) return false;
        say({ en: 'Purchase received: your gems arrive as soon as ' + STORE + ' confirms it', es: 'Compra recibida: tus gemas llegan en cuanto ' + STORE + ' la confirme', pt: 'Compra recebida: suas gemas chegam quando a ' + STORE + ' confirmar' }, 3200);
        return false;
      }
    };
  }

  // ── Achievements: Google Play Games (Android) / Game Center (iPhone) ──
  const PG = IOS ? P.GameCenter : P.PlayGames;
  if (PG) {
    const PLAY = { area0: 'CgkInqOgz_0fEAIQCg', area1: 'CgkInqOgz_0fEAIQBg', area2: 'CgkInqOgz_0fEAIQAQ', area3: 'CgkInqOgz_0fEAIQAg', area4: 'CgkInqOgz_0fEAIQCQ', area5: 'CgkInqOgz_0fEAIQCw', area6: 'CgkInqOgz_0fEAIQEQ', area7: 'CgkInqOgz_0fEAIQBA', area8: 'CgkInqOgz_0fEAIQDA', area9: 'CgkInqOgz_0fEAIQAw', lv1: 'CgkInqOgz_0fEAIQDQ', lv10: 'CgkInqOgz_0fEAIQDw', lv25: 'CgkInqOgz_0fEAIQBw', lv50: 'CgkInqOgz_0fEAIQAA', lv100: 'CgkInqOgz_0fEAIQBQ', star3: 'CgkInqOgz_0fEAIQEA', crown: 'CgkInqOgz_0fEAIQDg', streak7: 'CgkInqOgz_0fEAIQCA' };
    const aid = k => (PLAY[k] ? (IOS ? 'animeprincess.' + k : PLAY[k]) : null);
    const GAMES = IOS ? 'Game Center' : 'Google Play Games';
    let inside = false;
    const sync = () => { if (!inside || !window.gtAchList) return; for (const k of window.gtAchList()) if (aid(k)) { try { PG.unlockAchievement({ id: aid(k) }); } catch (e) {} } };
    window.gtAch = k => { if (inside && aid(k)) { try { PG.unlockAchievement({ id: aid(k) }); } catch (e) {} } };
    window.gtShowAch = async () => {
      if (!inside) { try { const r = await PG.signIn(); inside = !!(r && r.signedIn); } catch (e) {} if (inside) sync(); }
      if (inside) { try { await PG.showAchievements(); } catch (e) {} }
      else say({ en: 'Could not connect to ' + GAMES, es: 'No se pudo conectar con ' + (IOS ? GAMES : 'Google Play Juegos'), pt: 'Não foi possível conectar ao ' + GAMES });
    };
    const chk = async () => { try { const r = await PG.check(); inside = !!(r && r.signedIn); } catch (e) {} if (inside) sync(); };
    setTimeout(chk, 4000); setTimeout(() => { if (!inside) chk(); }, 12000);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && !inside) setTimeout(chk, 1500); });
  }

  // ── In-app review ──
  const R = P.InAppReview;
  if (R) window.rateApp = () => { try { R.requestReview(); } catch (e) {} };
})();
