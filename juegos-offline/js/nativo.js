// ── Solo en la app instalada (Capacitor: Google Play y App Store). En la web no hace nada. ──
// Pone window.NW con: anuncios de AdMob (intersticial, banner, video con recompensa),
// la compra única "quitar anuncios" (RevenueCat), los logros (Google Play Juegos / Game Center) y la calificación.
(() => {
  const C = window.Capacitor;
  if (!C || !C.isNativePlatform || !C.isNativePlatform()) return;
  const P = C.Plugins || {};
  const IOS = C.getPlatform && C.getPlatform() === "ios";
  const STORE = IOS ? "App Store" : "Google Play";
  const L = () => (typeof App !== "undefined" && App.idioma) || "en";
  const msg = (m) => { try { const a = document.getElementById("aviso"); a.textContent = (typeof App !== "undefined" && App.tx) ? App.tx(m) : (m[L()] || m.en); a.classList.add("ver"); setTimeout(() => a.classList.remove("ver"), 2600); } catch (e) {} };
  const premium = () => { try { return JSON.parse(localStorage.getItem("jsc_sin_anuncios") || "false"); } catch (e) { return false; } };

  // ── AdMob (cuenta dmith.builds) ──
  const IDS = IOS
    ? { inter: "ca-app-pub-2217401957684585/3901075659", banner: "ca-app-pub-2217401957684585/1274912318", premio: "ca-app-pub-2217401957684585/6673870811" }
    : { inter: "ca-app-pub-2217401957684585/9491605845", banner: "ca-app-pub-2217401957684585/7715489746", premio: "ca-app-pub-2217401957684585/7580145419" };
  const M = P.AdMob;
  let listo = null, interOk = false, premioOk = false, bannerVisible = false, bannerQuiere = false;
  const cargarInter = () => M.prepareInterstitial({ adId: IDS.inter }).then(() => { interOk = true; }).catch(() => { interOk = false; setTimeout(cargarInter, 40000); });
  const cargarPremio = () => M.prepareRewardVideoAd({ adId: IDS.premio }).then(() => { premioOk = true; }).catch(() => { premioOk = false; setTimeout(cargarPremio, 40000); });
  const iniciarAds = () => listo || (listo = (async () => {
    if (!M) return false;
    try { await M.initialize({}); } catch (e) {}
    try { const ci = await M.requestConsentInfo(); if (ci && ci.isConsentFormAvailable && ci.status === "REQUIRED") await M.showConsentForm(); } catch (e) {}
    if (IOS) { try { const s = await M.trackingAuthorizationStatus(); if (s && s.status === "notDetermined") await M.requestTrackingAuthorization(); } catch (e) {} }
    try {
      M.addListener("bannerAdSizeChanged", (s) => { if (s && s.height) document.documentElement.style.setProperty("--banner", s.height + "px"); });
      M.addListener("interstitialAdDismissed", () => { window.nwAudio && window.nwAudio(true); interOk = false; cargarInter(); });
      M.addListener("interstitialAdFailedToShow", () => { window.nwAudio && window.nwAudio(true); interOk = false; cargarInter(); });
    } catch (e) {}
    if (!premium()) { cargarInter(); cargarPremio(); }
    return true;
  })());
  setTimeout(iniciarAds, 2500);

  const NW = {
    inter: async () => {
      if (!M || premium()) return false;
      await iniciarAds();
      if (!interOk) return false;
      try { window.nwAudio && window.nwAudio(false); await M.showInterstitial(); return true; } catch (e) { window.nwAudio && window.nwAudio(true); cargarInter(); return false; }
    },
    banner: async (on) => {
      bannerQuiere = on;
      if (!M) return;
      await iniciarAds();
      if (bannerQuiere !== on) return;
      try {
        if (on && !premium()) {
          if (!bannerVisible) { await M.showBanner({ adId: IDS.banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: 0 }); bannerVisible = true; }
          else await M.resumeBanner();
        } else if (bannerVisible) { await M.hideBanner(); }
        if (!on || premium()) { if (premium() && bannerVisible) { await M.removeBanner(); bannerVisible = false; } }
      } catch (e) {}
    },
    recompensa: () => new Promise((res) => {
      let fin = false, gano = false; const hs = [];
      const terminar = (r) => { if (fin) return; fin = true; window.nwAudio && window.nwAudio(true); hs.forEach((h) => { try { h.remove(); } catch (e) {} }); premioOk = false; cargarPremio();
        if (!r) msg({ es: "El video no está listo, prueba en un ratito", en: "Video not ready, try again soon", pt: "O vídeo não está pronto, tente daqui a pouco" });
        res(!!r); };
      (async () => {
        if (!M) return terminar(false);
        await iniciarAds();
        try {
          if (!premioOk) await M.prepareRewardVideoAd({ adId: IDS.premio });
          hs.push(await M.addListener("onRewardedVideoAdReward", () => { gano = true; }));
          hs.push(await M.addListener("onRewardedVideoAdDismissed", () => terminar(gano)));
          hs.push(await M.addListener("onRewardedVideoAdFailedToShow", () => terminar(false)));
          window.nwAudio && window.nwAudio(false);
          await M.showRewardVideoAd(); gano = true;
        } catch (e) { terminar(false); }
      })();
      setTimeout(() => terminar(gano), 150000);
    }),
  };

  // ── Compra única "quitar anuncios" (RevenueCat) ──
  const RC_KEY = IOS ? "appl_PENDIENTE" : "goog_xOQUEFrxmqgHaiBZCwCjDtabVNC";
  const PROD = IOS ? "nowifigames.remove_ads" : "remove_ads";
  const ENT = "no_ads";
  const PUR = P.Purchases;
  let rcOk = false, rcArranca = null, producto = null, precio = "";
  const tieneCompra = (ci) => !!(ci && ((ci.entitlements && ci.entitlements.active && ci.entitlements.active[ENT]) || (ci.allPurchasedProductIdentifiers || []).some((p) => String(p).indexOf(PROD) === 0)));
  const revisar = (ci) => { if (tieneCompra(ci) && !premium() && window.nwPremium) window.nwPremium(true); };
  const iniciarRC = () => {
    if (rcOk) return Promise.resolve(true);
    if (rcArranca) return rcArranca;
    return (rcArranca = (async () => {
      if (!PUR || /PENDIENTE/.test(RC_KEY)) { rcArranca = null; return false; }
      try { await PUR.configure({ apiKey: RC_KEY }); rcOk = true; } catch (e) {}
      if (rcOk) {
        try { const r = await PUR.getProducts({ productIdentifiers: [PROD], type: "NON_SUBSCRIPTION" }); producto = (r.products || [])[0] || null; if (producto) precio = producto.priceString || ""; } catch (e) {}
        try { PUR.addCustomerInfoUpdateListener((ci) => revisar(ci)); } catch (e) {}
        try { const r = await PUR.getCustomerInfo(); revisar(r.customerInfo); } catch (e) {}
      }
      rcArranca = null; return rcOk;
    })());
  };
  setTimeout(iniciarRC, 1500);
  const sinConexion = () => msg({ es: "No se pudo conectar con " + STORE, en: "Couldn't connect to " + STORE, pt: "Não foi possível conectar à " + STORE });
  NW.precio = () => precio || "US$ 4.99";
  NW.comprar = async () => {
    if (!(await iniciarRC())) { sinConexion(); return false; }
    if (!producto) { try { const r = await PUR.getProducts({ productIdentifiers: [PROD], type: "NON_SUBSCRIPTION" }); producto = (r.products || [])[0] || null; } catch (e) {} }
    if (!producto) { sinConexion(); return false; }
    try { const r = await PUR.purchaseStoreProduct({ product: producto }); return tieneCompra(r && r.customerInfo) || true; }
    catch (e) { return false; }
  };
  NW.restaurar = async () => {
    if (!(await iniciarRC())) { sinConexion(); return false; }
    try { const r = await PUR.restorePurchases(); if (tieneCompra(r && r.customerInfo)) return true; } catch (e) {}
    msg({ es: "No encontramos una compra para restaurar", en: "No purchase found to restore", pt: "Nenhuma compra encontrada para restaurar" });
    return false;
  };

  // ── Logros: Google Play Juegos (Android) / Game Center (iPhone) ──
  const PLAY = { primer_juego: "CgkI85_q898FEAIQCQ", juegos_10: "CgkI85_q898FEAIQCg", juegos_25: "CgkI85_q898FEAIQAw", juegos_50: "CgkI85_q898FEAIQBQ", juegos_101: "CgkI85_q898FEAIQAQ", victoria_1: "CgkI85_q898FEAIQCA", victorias_10: "CgkI85_q898FEAIQCw", victorias_50: "CgkI85_q898FEAIQBg", victorias_100: "CgkI85_q898FEAIQBA", victorias_500: "CgkI85_q898FEAIQAg", favorito: "CgkI85_q898FEAIQBw" }; // ids de los logros en Play Console
  const PG = IOS ? P.GameCenter : P.PlayGames;
  let dentro = false;
  const aid = (k) => (IOS ? "nowifigames." + k : PLAY[k] || null);
  const sync = () => { if (!dentro || !window.nwLogros) return; for (const k of window.nwLogros()) if (aid(k)) { try { PG.unlockAchievement({ id: aid(k) }); } catch (e) {} } };
  NW.logro = (k) => { if (PG && dentro && aid(k)) { try { PG.unlockAchievement({ id: aid(k) }); } catch (e) {} } };
  NW.verLogros = async () => {
    if (!PG) return;
    if (!dentro) { try { const r = await PG.signIn(); dentro = !!(r && r.signedIn); } catch (e) {} if (dentro) sync(); }
    if (dentro) { try { await PG.showAchievements(); } catch (e) {} }
    else msg({ es: "No se pudo conectar con " + (IOS ? "Game Center" : "Google Play Juegos"), en: "Couldn't connect to " + (IOS ? "Game Center" : "Google Play Games"), pt: "Não foi possível conectar ao " + (IOS ? "Game Center" : "Google Play Games") });
  };
  if (PG) {
    const chk = async () => { try { const r = await PG.check(); dentro = !!(r && r.signedIn); } catch (e) {} if (dentro) sync(); };
    setTimeout(chk, 4000); setTimeout(() => { if (!dentro) chk(); }, 12000);
    document.addEventListener("visibilitychange", () => { if (!document.hidden && !dentro) setTimeout(chk, 1500); });
  }

  // ── Calificación: el cartel oficial de la tienda ──
  const R = P.InAppReview;
  NW.calificar = () => { try { R && R.requestReview(); } catch (e) {} };
  NW.abrirTienda = () => {
    const url = IOS ? "https://apps.apple.com/app/id6844220669?action=write-review" : "https://play.google.com/store/apps/details?id=com.dmithbuilds.nowifigames";
    window.open(url, "_blank");
  };

  window.NW = NW;
})();
