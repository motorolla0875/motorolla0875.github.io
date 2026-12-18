'use strict';
// Solo dentro de las apps de Google Play y App Store (Capacitor). En la web no hace nada.
//  window.showInter()        intersticial AdMob (app.js decide cuándo: cada 2 minutos)
//  window.rewardVideo()      video con premio -> Promise<bool>
//  banner AdMob abajo (se oculta con Premium)
//  window.buyPremium() / buyPlan(id) / premiumPlans() / premiumPrice() / restorePurchases()   RevenueCat
//  window.rateApp()          calificar en la tienda
//  window.nativeShare / nativeShareImage   compartir texto e imágenes
(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};
  const IOS = C.getPlatform && C.getPlatform() === 'ios';
  const B = () => window.BIE;
  const L = () => (B() ? B().lang() : 'en');
  const prem = () => !!(B() && B().S.premium);
  const MSG = {
    notReady: { es: 'El video no está listo, prueba en un rato', en: 'Video not ready, try again soon', pt: 'O vídeo não está pronto, tente daqui a pouco', fr: "La vidéo n'est pas prête, réessayez bientôt", tl: 'Hindi pa handa ang video, subukan mamaya', de: 'Video noch nicht bereit, versuche es gleich nochmal' },
    store: { es: 'No se pudo conectar con Google Play', en: "Couldn't connect to Google Play", pt: 'Não foi possível conectar à Google Play', fr: 'Impossible de se connecter à Google Play', tl: 'Hindi makakonekta sa Google Play', de: 'Keine Verbindung zu Google Play' },
    storeIOS: { es: 'No se pudo conectar con App Store', en: "Couldn't connect to the App Store", pt: 'Não foi possível conectar à App Store', fr: "Impossible de se connecter à l'App Store", tl: 'Hindi makakonekta sa App Store', de: 'Keine Verbindung zum App Store' },
    none: { es: 'No hay compras para restaurar', en: 'No purchases to restore', pt: 'Nenhuma compra para restaurar', fr: 'Aucun achat à restaurer', tl: 'Walang mabibiling maibabalik', de: 'Keine Käufe zum Wiederherstellen' }
  };
  const say = (k) => { if (k === 'store' && IOS) k = 'storeIOS'; try { const t = $toast(); if (t) { t.textContent = MSG[k][L()] || MSG[k].en; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2400); } } catch (e) {} };
  const $toast = () => document.getElementById('toast');

  // ── AdMob (cuenta dmith.builds, app Biblia Ilustrada) ──
  // TEST = true usa los anuncios de prueba de Google. Para producción poner TEST = false.
  const TEST = false;
  // Bible for Women (iPhone / Android) — cuenta dmith.builds
  const REAL = IOS
    ? { ban: 'ca-app-pub-2217401957684585/2300688566', int: 'ca-app-pub-2217401957684585/3311672855', rew: 'ca-app-pub-2217401957684585/5150213180' }
    : { ban: 'ca-app-pub-2217401957684585/7060376445', int: 'ca-app-pub-2217401957684585/7706051736', rew: 'ca-app-pub-2217401957684585/5079888397' };
  const TST = { ban: 'ca-app-pub-3940256099942544/6300978111', int: 'ca-app-pub-3940256099942544/1033173712', rew: 'ca-app-pub-3940256099942544/5224354917' };
  const ID = (TEST || REAL.ban.indexOf('__') === 0) ? TST : REAL;
  const M = P.AdMob;
  const setAd = (h) => { document.documentElement.style.setProperty('--ad', (h > 0 ? h : 0) + 'px'); };
  let bannerOn = false, lastH = 0;
  if (M) {
    let ready = null;
    const start = () => ready || (ready = (async () => {
      try { await M.initialize({}); } catch (e) {}
      try { const ci = await M.requestConsentInfo(); if (ci && ci.isConsentFormAvailable && ci.status === 'REQUIRED') await M.showConsentForm(); } catch (e) {}
      try { M.addListener('bannerAdSizeChanged', (sz) => { lastH = (sz && sz.height) || 0; setAd(bannerOn ? lastH : 0); }); } catch (e) {}
      return true;
    })());
    // banner abajo
    const showBanner = async () => {
      if (prem() || bannerOn) return;
      await start();
      try { bannerOn = true; await M.showBanner({ adId: ID.ban, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0 }); if (lastH) setAd(lastH); } catch (e) { bannerOn = false; setAd(0); setTimeout(showBanner, 60000); }
    };
    window.bieHideBanner = async () => { bannerOn = false; setAd(0); try { await M.removeBanner(); } catch (e) {} };
    setTimeout(showBanner, 2500);
    // video con premio
    let rLoaded = false;
    const rLoad = () => M.prepareRewardVideoAd({ adId: ID.rew }).then(() => { rLoaded = true; }).catch(() => { rLoaded = false; setTimeout(rLoad, 30000); });
    setTimeout(() => start().then(rLoad), 3500);
    window.rewardVideo = () => new Promise((res) => {
      let end = false, got = false; const hs = [];
      const finish = (r) => { if (end) return; end = true; hs.forEach((h) => { try { h.remove(); } catch (e) {} }); rLoaded = false; rLoad(); res(!!r); };
      (async () => {
        const ok = await Promise.race([start(), new Promise((r) => setTimeout(() => r(false), 4000))]);
        if (!ok) return finish(false);
        try {
          if (!rLoaded) await M.prepareRewardVideoAd({ adId: ID.rew });
          hs.push(await M.addListener('onRewardedVideoAdReward', () => { got = true; }));
          hs.push(await M.addListener('onRewardedVideoAdDismissed', () => finish(got)));
          hs.push(await M.addListener('onRewardedVideoAdFailedToShow', () => finish(false)));
          await M.showRewardVideoAd(); got = true;
        } catch (e) { finish(false); }
      })();
      setTimeout(() => finish(got), 150000);
    });
    // intersticial
    let iReady = false;
    const iLoad = () => M.prepareInterstitial({ adId: ID.int }).then(() => { iReady = true; }).catch(() => { iReady = false; setTimeout(iLoad, 45000); });
    setTimeout(() => start().then(iLoad), 1500);
    let firstShown = false;
    const firstInter = () => { if (firstShown || prem() || !(B() && B().S.onb)) return; if (!iReady) return setTimeout(firstInter, 1500); firstShown = true; if (B()) { B().S.interT = Date.now(); B().save(); } window.showInter(); };
    setTimeout(firstInter, 4000);
    window.showInter = () => new Promise((res) => {
      if (prem()) return res(false);
      if (!iReady) { iLoad(); return res(false); }
      let end = false; const hs = [];
      const finish = (r) => { if (end) return; end = true; hs.forEach((h) => { try { h.remove(); } catch (e) {} }); iReady = false; setTimeout(iLoad, 2000); res(r); };
      (async () => {
        try {
          hs.push(await M.addListener('interstitialAdDismissed', () => finish(true)));
          hs.push(await M.addListener('interstitialAdFailedToShow', () => finish(false)));
          await M.showInterstitial();
        } catch (e) { finish(false); }
      })();
      setTimeout(() => finish(false), 90000);
    });
  }

  // ── Premium (RevenueCat, acceso "premium") ──
  // Android: pago único "premium". iPhone: mensual, anual (con oferta de Año Nuevo) y para siempre.
  const RC_KEY = IOS ? 'appl_yGuqOngQNqHJllsbXCZHqdoOnCb' : 'goog_lPvJtbkcgAjZCWmRhpKrNyGTzWj';
  const LIFE = 'bibleforwomen.lifetime';
  const SUBS = ['bibleforwomen.weekly', 'bibleforwomen.monthly', 'bibleforwomen.yearly'];
  const PID = LIFE;
  const PUR = P.Purchases;
  if (PUR && RC_KEY.indexOf('__') !== 0) {
    let ok = false, starting = null, prod = null, price = '';
    const prods = {};
    const base = (x) => String(x || '').split(':')[0];
    const subActive = (ci) => ((ci && ci.activeSubscriptions) || []).some((p) => SUBS.includes(base(p)));
    const has = (ci) => {
      if (!ci) return false;
      const act = (ci.entitlements && ci.entitlements.active) || {};
      if (act.premium) return true;
      if (subActive(ci)) return true;
      return ((ci.nonSubscriptionTransactions || []).some((t) => base(t.productIdentifier) === PID)) || ((ci.allPurchasedProductIdentifiers || []).some((p) => base(p) === PID));
    };
    const apply = (ci) => {
      if (!ci || !B()) return;
      if (has(ci)) {
        const S = B().S; S.premiumSub = subActive(ci) && !((ci.nonSubscriptionTransactions || []).some((t) => base(t.productIdentifier) === PID)) ? 1 : 0;
        if (!S.premium) { B().premiumBought(); if (window.bieHideBanner) window.bieHideBanner(); } else B().save();
      } else if (B().S.premium && B().S.premiumSub) {
        // la suscripción venció: vuelve a la versión gratis
        B().S.premiumSub = 0; B().setPremium(false);
      }
    };
    const loadProd = async () => {
      try { const r = await PUR.getProducts({ productIdentifiers: [LIFE], type: 'NON_SUBSCRIPTION' }); prod = (r.products || [])[0] || null; if (prod) { prods[LIFE] = prod; price = prod.priceString || ''; } } catch (e) {}
      if (SUBS.length) try { const r = await PUR.getProducts({ productIdentifiers: SUBS, type: 'SUBSCRIPTION' }); (r.products || []).forEach((p) => { prods[base(p.identifier)] = p; }); } catch (e) {}
    };
    const start = () => {
      if (ok) return Promise.resolve(true);
      if (starting) return starting;
      return starting = (async () => {
        try { await PUR.configure({ apiKey: RC_KEY }); ok = true; } catch (e) { console.warn('RevenueCat', e); }
        if (ok) {
          await loadProd();
          try { PUR.addCustomerInfoUpdateListener((ci) => apply(ci)); } catch (e) {}
          try { const r = await PUR.getCustomerInfo(); apply(r.customerInfo); } catch (e) {}
        }
        starting = null; return ok;
      })();
    };
    setTimeout(start, 1200);
    window.premiumPrice = () => price;
    // planes para la hoja Premium: [{ id, kind: 'month'|'year'|'life', price, intro }]
    if (SUBS.length) window.premiumPlans = () => {
      const out = [];
      const w = prods['bibleforwomen.weekly'], m = prods['bibleforwomen.monthly'], y = prods['bibleforwomen.yearly'], l = prods[LIFE];
      if (y) out.push({ id: 'bibleforwomen.yearly', kind: 'year', price: y.priceString, intro: (y.introPrice && y.introPrice.priceString) || '' });
      if (m) out.push({ id: 'bibleforwomen.monthly', kind: 'month', price: m.priceString, intro: '' });
      if (w) out.push({ id: 'bibleforwomen.weekly', kind: 'week', price: w.priceString, intro: '' });
      if (l) out.push({ id: LIFE, kind: 'life', price: l.priceString, intro: '' });
      return out;
    };
    const buy = async (id) => {
      if (!(await start())) return say('store');
      if (!prods[id]) await loadProd();
      const p = prods[id];
      if (!p) return say('store');
      try { const r = await PUR.purchaseStoreProduct({ product: p }); apply(r && r.customerInfo); }
      catch (e) { if (!(e && (e.userCancelled || /cancel/i.test(String(e.message || ''))))) say('store'); }
    };
    window.buyPremium = () => buy(LIFE);
    window.buyPlan = (id) => buy(id);
    window.manageSubs = () => { try { window.open(IOS ? 'https://apps.apple.com/account/subscriptions' : 'https://play.google.com/store/account/subscriptions?package=com.dmithbuilds.bibleforwomen', '_system'); } catch (e) {} };
    window.restorePurchases = async () => {
      if (!(await start())) return say('store');
      try { const r = await PUR.restorePurchases(); if (has(r && r.customerInfo)) apply(r.customerInfo); else say('none'); } catch (e) { say('store'); }
    };
  }

  // ── Leer en voz alta (voz del teléfono) ──
  const TTSP = P.TextToSpeech;
  if (TTSP) window.nativeTTS = {
    speak: (text, lang, rate) => TTSP.speak({ text, lang, rate: rate || 1, pitch: 1, volume: 1, category: 'playback' }),
    stop: () => TTSP.stop().catch(() => {})
  };

  // ── Recordatorio diario del versículo ──
  const LN = P.LocalNotifications;
  if (LN) window.setReminder = async (hhmm, title, body) => {
    try { await LN.cancel({ notifications: [{ id: 1 }] }); } catch (e) {}
    if (!hhmm) return;
    try { const pr = await LN.requestPermissions(); if (pr && pr.display && pr.display !== 'granted') return; } catch (e) {}
    const [h, m] = hhmm.split(':').map(Number);
    try { await LN.schedule({ notifications: [{ id: 1, title, body, schedule: { on: { hour: h, minute: m }, repeats: true, allowWhileIdle: true } }] }); } catch (e) {}
  };

  // ── Calificar ──
  const R = P.InAppReview;
  if (R) window.rateApp = () => { try { R.requestReview(); } catch (e) {} };

  // ── Compartir ──
  const SH = P.Share, FS = P.Filesystem;
  if (SH) {
    window.nativeShare = async (o) => { try { await SH.share({ text: o.text }); } catch (e) {} };
    if (FS) window.nativeShareImage = async (dataUrl) => {
      try {
        const w = await FS.writeFile({ path: 'versiculo.jpg', data: dataUrl.split(',')[1], directory: 'CACHE' });
        await SH.share({ files: [w.uri] });
      } catch (e) {}
    };
  }

  // ── Botón atrás de Android ──
  const A = P.App;
  if (A) A.addListener('backButton', () => { if (!(B() && B().back && B().back())) A.exitApp(); });
})();
