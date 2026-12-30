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

  // ── AdMob (dmith.builds, app Gossip Town) ──
  const AD_ID = IOS ? 'ca-app-pub-2217401957684585/2437621649' : 'ca-app-pub-2217401957684585/7957773149';
  const M = P.AdMob;
  const TEST = false; // anuncios reales (versión para producción)
  try { localStorage.removeItem('gt_adtest'); } catch (e) {}
  // en modo prueba se ve en pantalla qué pasa con cada anuncio (para encontrar fallas)
  const em = e => { try { return (e && (e.message || e.errorMessage || e.code)) || JSON.stringify(e); } catch (x) { return String(e); } };
  const dbg = m => { if (!TEST) return; try { let d = document.getElementById('adlog');
    if (!d) { d = document.createElement('div'); d.id = 'adlog'; d.style.cssText = 'position:fixed;left:4px;right:4px;top:38%;z-index:99999;background:rgba(0,0,0,.78);color:#7f7;font:11px/1.3 monospace;padding:5px;pointer-events:none;max-height:34%;overflow:hidden;white-space:pre-wrap;border-radius:6px'; document.body.appendChild(d); }
    d.textContent = (new Date().toTimeString().slice(0, 8) + ' ' + m + '\n' + d.textContent).slice(0, 1800); } catch (e) {} };
  window.gtDbg = dbg;
  dbg('TEST ADS · AdMob ' + (M ? 'OK' : 'NO PLUGIN'));
  if (M) {
    let ready = null, loaded = false;
    const load = () => M.prepareRewardVideoAd({ adId: AD_ID, isTesting: TEST }).then(() => { loaded = true; dbg('video cargado'); }).catch(e => { loaded = false; dbg('video falla: ' + em(e)); setTimeout(load, 30000); });
    // ATT: iOS solo muestra el cartel con la app activa y en primer plano; si todavía no estaba activa, lo vuelve a pedir al activarse
    const attStatus = async () => { try { const t = await M.trackingAuthorizationStatus(); return t && t.status; } catch (e) { return null; } };
    const askTracking = async () => {
      for (let i = 0; i < 3; i++) {
        if (document.visibilityState !== 'visible') await new Promise(r => { const f = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', f); r(); } }; document.addEventListener('visibilitychange', f); });
        await new Promise(r => setTimeout(r, 700));
        if ((await attStatus()) !== 'notDetermined') return;
        try { await M.requestTrackingAuthorization(); } catch (e) { dbg('ATT falla: ' + em(e)); }
        if ((await attStatus()) !== 'notDetermined') return;
        await new Promise(r => setTimeout(r, 1500));
      }
    };
    try { P.App && P.App.addListener('appStateChange', st => { if (st && st.isActive && IOS) attStatus().then(s => { if (s === 'notDetermined') M.requestTrackingAuthorization().catch(() => {}); }); }); } catch (e) {}
    const start = () => ready || (ready = (async () => {
      if (IOS) await askTracking(); // permiso de rastreo de Apple (ATT) antes de cargar cualquier anuncio
      try { await M.initialize({}); dbg('initialize ok'); } catch (e) { dbg('initialize falla: ' + em(e)); }
      try { const ci = await M.requestConsentInfo(); if (ci && ci.isConsentFormAvailable && ci.status === 'REQUIRED') await M.showConsentForm(); } catch (e) {}
      load(); return true;
    })());
    setTimeout(start, 1500);
    window.rewardVideo = () => new Promise(res => {
      let end = false, got = false; const hs = [];
      const finish = r => { if (end) return; end = true; window.gtMute && window.gtMute(false); hs.forEach(h => { try { h.remove(); } catch (e) {} }); loaded = false; load();
        if (!r) say({ en: 'Video not ready, try again soon', es: 'El video no está listo, probá en un rato', pt: 'O vídeo não está pronto, tente daqui a pouco' });
        res(!!r); };
      (async () => {
        const ok = await Promise.race([start(), new Promise(r => setTimeout(() => r(false), 4000))]);
        if (!ok) return finish(false);
        try {
          if (!loaded) await M.prepareRewardVideoAd({ adId: AD_ID, isTesting: TEST });
          hs.push(await M.addListener('onRewardedVideoAdReward', () => { got = true; }));
          hs.push(await M.addListener('onRewardedVideoAdDismissed', () => finish(got)));
          hs.push(await M.addListener('onRewardedVideoAdFailedToShow', () => finish(false)));
          window.gtMute && window.gtMute(true);
          await M.showRewardVideoAd(); got = true;
        } catch (e) { finish(false); }
      })();
      setTimeout(() => finish(got), 150000);
    });

    // ── Intersticial: se precarga y se muestra al terminar un nivel (el cuándo lo decide game.js) ──
    const INT_ID = IOS ? 'ca-app-pub-2217401957684585/3369704567' : 'ca-app-pub-2217401957684585/8151257951';
    let iLoaded = false, iBusy = false, iWait = 60000;
    const loadI = () => {
      if (iLoaded || iBusy) return; iBusy = true;
      start().then(() => M.prepareInterstitial({ adId: INT_ID, isTesting: TEST }))
        .then(() => { iLoaded = true; iBusy = false; iWait = 60000; dbg('intersticial cargado'); })
        .catch(e => { dbg('intersticial falla: ' + em(e)); iBusy = false; setTimeout(loadI, iWait); iWait = Math.min(iWait * 2, 600000); }); // si no hay anuncio, reintenta con calma
    };
    setTimeout(loadI, 8000);
    window.gtInter = () => new Promise(res => {
      dbg('mostrar intersticial · cargado=' + iLoaded);
      if (!iLoaded) { loadI(); res(false); return; }
      let end = false; const hs = [];
      const finish = r => { if (end) return; end = true; window.gtMute && window.gtMute(false); hs.forEach(h => { try { h.remove(); } catch (e) {} }); iLoaded = false; setTimeout(loadI, 2000); res(r); };
      (async () => {
        try {
          hs.push(await M.addListener('interstitialAdDismissed', () => finish(true)));
          hs.push(await M.addListener('interstitialAdFailedToShow', () => finish(false)));
          window.gtMute && window.gtMute(true);
          await M.showInterstitial();
        } catch (e) { dbg('intersticial no se mostró: ' + em(e)); finish(false); }
      })();
      setTimeout(() => finish(true), 90000);
    });

    // ── Banner abajo de todo, centrado, solo en la pantalla del tablero ──
    const BAN_ID = IOS ? 'ca-app-pub-2217401957684585/6510873220' : 'ca-app-pub-2217401957684585/9137036563';
    let bShown = false, bOn = false, bH = 0;
    // avisos del banner (con try: en Android addListener no siempre devuelve una promesa)
    const listen = (ev, fn) => { try { const r = M.addListener(ev, fn); if (r && typeof r.catch === 'function') r.catch(e => dbg(ev + ' falla: ' + em(e))); } catch (e) { dbg(ev + ' falla: ' + em(e)); } };
    listen('bannerAdSizeChanged', sz => {
      let h = (sz && sz.height) || 0; if (h > 160) h = h / (window.devicePixelRatio || 1);
      dbg('banner tamaño ' + JSON.stringify(sz)); bH = Math.round(h); if (bOn && window.gtSetBan) window.gtSetBan(bH);
    });
    listen('bannerAdFailedToLoad', e => dbg('banner sin anuncio: ' + em(e)));
    listen('bannerAdLoaded', () => dbg('banner anuncio cargado'));
    window.gtBanner = on => {
      bOn = !!on; dbg('banner ' + (on ? 'mostrar' : 'ocultar'));
      if (on) {
        if (window.gtSetBan) window.gtSetBan(bH || 56);
        start().then(() => bShown ? M.resumeBanner() : M.showBanner({ adId: BAN_ID, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0, isTesting: TEST }).then(() => { bShown = true; dbg('banner mostrado'); }))
          .catch(e => { dbg('banner falla: ' + em(e)); if (window.gtSetBan) window.gtSetBan(0); });
      } else {
        if (window.gtSetBan) window.gtSetBan(0);
        if (bShown) M.hideBanner().catch(() => {});
      }
    };
    dbg('banner listo');
  }

  // ── Purchases (RevenueCat, project Gossip Town) ──
  const RC_KEY = IOS ? 'appl_iYSNCCGxqfkfKVcCAGPwSrjtxGc' : 'goog_BHzhtCXQkkwqppuZHEgtQzcUDdR';
  const IDS = ['gems_80', 'gems_500', 'gems_1200'];
  // en App Store los productos se llaman gossiptown.gems_80, etc.
  const SID = k => (IOS ? 'gossiptown.' + k : k);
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
    const PLAY = { merge1: 'CgkIiKiwqrwXEAIQBw', area0: 'CgkIiKiwqrwXEAIQCA', area1: 'CgkIiKiwqrwXEAIQDQ', area2: 'CgkIiKiwqrwXEAIQAA', area3: 'CgkIiKiwqrwXEAIQCQ', area4: 'CgkIiKiwqrwXEAIQAw', area5: 'CgkIiKiwqrwXEAIQDg', area6: 'CgkIiKiwqrwXEAIQBQ', ord25: 'CgkIiKiwqrwXEAIQBg', ord100: 'CgkIiKiwqrwXEAIQAQ', max: 'CgkIiKiwqrwXEAIQCw', lvl5: 'CgkIiKiwqrwXEAIQDA', lvl10: 'CgkIiKiwqrwXEAIQBA', lvl20: 'CgkIiKiwqrwXEAIQCg', streak7: 'CgkIiKiwqrwXEAIQAg' };
    const aid = k => (PLAY[k] ? (IOS ? 'gossiptown.' + k : PLAY[k]) : null);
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
