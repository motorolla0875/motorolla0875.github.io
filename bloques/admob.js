'use strict';
// ═════════ ADMOB (solo en la app de Google Play) ═════════
// Si la app trae el plugin de AdMob, reemplaza a Unity:
//  - window.mostrarAnuncioIntersticial(cb): la pausa publicitaria (anuncios.js)
//  - window.mostrarAnuncioPremiado(cb(ok)): los videos con premio (tienda.js)
// En la web y en las versiones con Unity (Huawei, Amazon) no hace nada.
// Las compilaciones de prueba ponen window.VOX_UNITY_PRUEBA = true: AdMob muestra anuncios de prueba.

const ADMOB_VOX = { inter: 'ca-app-pub-2217401957684585/9608028054', premio: 'ca-app-pub-2217401957684585/5668783044' };

(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const M = C.Plugins && C.Plugins.AdMob;
  if (!M) return;
  const prueba = !!window.VOX_UNITY_PRUEBA;
  let listo = null, interOk = false, premioOk = false;
  const cargarInter = () => M.prepareInterstitial({ adId: ADMOB_VOX.inter, isTesting: prueba }).then(() => { interOk = true; }).catch(() => { interOk = false; setTimeout(cargarInter, 30000); });
  const cargarPremio = () => M.prepareRewardVideoAd({ adId: ADMOB_VOX.premio, isTesting: prueba }).then(() => { premioOk = true; }).catch(() => { premioOk = false; setTimeout(cargarPremio, 30000); });
  const arrancar = () => {
    if (listo) return listo;
    listo = (async () => {
      try { await M.initialize({ initializeForTesting: prueba }); } catch (e) {}
      try { const ci = await M.requestConsentInfo(); if (ci && ci.isConsentFormAvailable && ci.status === 'REQUIRED') await M.showConsentForm(); } catch (e) {}
      cargarInter(); cargarPremio();
      return true;
    })();
    return listo;
  };
  setTimeout(arrancar, 3000);
  const silencio = on => { try { if (typeof AU !== 'undefined' && AU.ctx) { if (on) AU.ctx.suspend(); else AU.ctx.resume(); } } catch (e) {} };

  // pausa publicitaria: pase lo que pase, el juego sigue
  window.mostrarAnuncioIntersticial = cb => {
    let fin = false; const hs = [];
    const terminar = () => { if (fin) return; fin = true; silencio(false); hs.forEach(h => { try { h.remove(); } catch (e) {} }); interOk = false; cargarInter(); cb(); };
    (async () => {
      const ok = await Promise.race([arrancar(), new Promise(r => setTimeout(() => r(false), 4000))]);
      if (!ok) return terminar();
      try {
        if (!interOk) await M.prepareInterstitial({ adId: ADMOB_VOX.inter, isTesting: prueba });
        hs.push(await M.addListener('interstitialAdDismissed', terminar));
        hs.push(await M.addListener('interstitialAdFailedToShow', terminar));
        silencio(true);
        await M.showInterstitial();
      } catch (e) { terminar(); }
    })();
    setTimeout(terminar, 90000);
  };

  // video con premio: solo da el premio si se vio completo
  window.mostrarAnuncioPremiado = cb => {
    let fin = false, dado = false; const hs = [];
    const terminar = r => { if (fin) return; fin = true; silencio(false); hs.forEach(h => { try { h.remove(); } catch (e) {} }); premioOk = false; cargarPremio();
      if (r) cb(true); else { aviso(TR('adNoListo'), 1600); cb(false); } };
    (async () => {
      const ok = await Promise.race([arrancar(), new Promise(r => setTimeout(() => r(false), 4000))]);
      if (!ok) return terminar(false);
      try {
        if (!premioOk) await M.prepareRewardVideoAd({ adId: ADMOB_VOX.premio, isTesting: prueba });
        hs.push(await M.addListener('onRewardedVideoAdReward', () => { dado = true; }));
        hs.push(await M.addListener('onRewardedVideoAdDismissed', () => terminar(dado)));
        hs.push(await M.addListener('onRewardedVideoAdFailedToShow', () => terminar(false)));
        silencio(true);
        await M.showRewardVideoAd(); dado = true;
      } catch (e) { terminar(false); }
    })();
    setTimeout(() => terminar(dado), 150000);
  };
})();
