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
    setTimeout(arrancar, 1500);
    const err = () => { try { toast(LANG === 'es' ? 'No se pudo conectar con Google Play' : LANG === 'pt' ? 'Não foi possível conectar ao Google Play' : "Couldn't connect to Google Play", 2200); } catch (e) {} };
    window.cgBuy = async key => {
      if (!(await arrancar())) { err(); return false; }
      if (!prods[key]) await cargarProductos();
      const p = prods[key]; if (!p) { err(); return false; }
      try { await PUR.purchaseStoreProduct({ product: p }); return true; }
      catch (e) {
        if (e && (e.userCancelled || e.code === '1' || /cancel/i.test(String(e.message || '')))) return false;
        console.warn('compra fallida', e); err(); return false;
      }
    };
  }

  // ── Calificar dentro de la app ──
  const R = P.InAppReview;
  if (R) window.rateApp = () => { try { R.requestReview(); } catch (e) {} };
})();
