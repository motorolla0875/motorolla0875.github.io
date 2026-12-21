/* Adhani — anuncios (AdMob) y pago único para quitarlos (RevenueCat).
   Reglas:
   - La primera vez que se abre la app: 5 minutos sin anuncios.
   - Antes del primer anuncio de cada sesión aparece un cartel: ver un video (30 min sin anuncios)
     o quitar los anuncios para siempre con un pago único.
   - Anuncio de pantalla completa solo al cambiar de pantalla, como máximo uno cada 3,5 minutos.
   - Banner chico solo en "Mis rezos" y "Más".
   - Nunca anuncios en Inicio, Qibla, el lector del Corán, ni mientras suena el Azan o una recitación.
   - Quien pagó no ve ningún anuncio.
   En la web no hay anuncios; con ?anuncios=prueba se simulan para probar el flujo. */
(() => {
"use strict";
const ADMOB = {
  android: { inter: "ca-app-pub-2217401957684585/8566248399", reward: "ca-app-pub-2217401957684585/6125944008", banner: "ca-app-pub-2217401957684585/7092375466" },
  ios: { inter: "ca-app-pub-2217401957684585/1852666233", reward: "ca-app-pub-2217401957684585/4118727765", banner: "ca-app-pub-2217401957684585/3499780661" }
};
const RC_KEYS = { android: "goog_lJWMSXdCrUETztaEZCmTIwlicge", ios: "appl_LqvQuYoUbhDtSTzzatbnIsxZpNl" };
const ENT = "sin_anuncios", PRODUCT = "adhani_sin_anuncios";
const GRACE = 5 * 60000, GAP = 210000, REWARD = 30 * 60000;
const NO_INTER = ["home", "qibla", "fix"], BANNER_ON = ["prayers", "more"];
const KEY = "adhani.ads";

const TX = {
  en: { title: "Adhani is free thanks to ads", text: "Choose how you'd like to continue:", video: "Watch a video: 30 min without ads", buy: "Remove ads forever", once: "one-time payment", later: "Continue with ads",
    rewardOk: "Done! 30 minutes without ads.", noVideo: "No video available right now. Try again later.", bought: "Thank you! Ads are removed forever.", failed: "The payment wasn't completed. You weren't charged.",
    restore: "Restore purchases", restored: "Purchases restored", nothing: "No previous purchase found.", owned: "No ads. Thank you for your support!", web: "Available in the app", left: "No ads for {n} more min" },
  es: { title: "Adhani es gratis gracias a los anuncios", text: "Elige cómo quieres seguir:", video: "Ver un video: 30 min sin anuncios", buy: "Quitar anuncios para siempre", once: "pago único", later: "Seguir con anuncios",
    rewardOk: "¡Listo! 30 minutos sin anuncios.", noVideo: "No hay video disponible ahora. Prueba más tarde.", bought: "¡Gracias! Ya no verás anuncios.", failed: "El pago no se completó. No se te cobró nada.",
    restore: "Restaurar compras", restored: "Compras restauradas", nothing: "No encontramos compras anteriores.", owned: "Sin anuncios. ¡Gracias por tu apoyo!", web: "Disponible en la app", left: "Sin anuncios por {n} min más" },
  ar: { title: "أذاني مجاني بفضل الإعلانات", text: "اختر كيف تريد المتابعة:", video: "شاهد فيديو: 30 دقيقة بدون إعلانات", buy: "إزالة الإعلانات إلى الأبد", once: "دفعة واحدة", later: "المتابعة مع الإعلانات",
    rewardOk: "تم! 30 دقيقة بدون إعلانات.", noVideo: "لا يوجد فيديو متاح الآن. حاول لاحقًا.", bought: "شكرًا لك! لن ترى إعلانات بعد الآن.", failed: "لم يكتمل الدفع، ولم يُخصم منك شيء.",
    restore: "استعادة المشتريات", restored: "تمت استعادة المشتريات", nothing: "لم نجد مشتريات سابقة.", owned: "بدون إعلانات. شكرًا لدعمك!", web: "متاح في التطبيق", left: "بدون إعلانات لمدة {n} دقيقة أخرى" },
  tr: { title: "Adhani reklamlar sayesinde ücretsiz", text: "Nasıl devam etmek istediğini seç:", video: "Video izle: 30 dk reklamsız", buy: "Reklamları sonsuza dek kaldır", once: "tek seferlik ödeme", later: "Reklamlarla devam et",
    rewardOk: "Tamam! 30 dakika reklamsız.", noVideo: "Şu anda video yok. Daha sonra tekrar dene.", bought: "Teşekkürler! Artık reklam görmeyeceksin.", failed: "Ödeme tamamlanmadı. Ücret alınmadı.",
    restore: "Satın alımları geri yükle", restored: "Satın alımlar geri yüklendi", nothing: "Önceki satın alım bulunamadı.", owned: "Reklamsız. Desteğin için teşekkürler!", web: "Uygulamada mevcut", left: "{n} dk daha reklamsız" },
  id: { title: "Adhani gratis berkat iklan", text: "Pilih cara melanjutkan:", video: "Tonton video: 30 menit tanpa iklan", buy: "Hapus iklan selamanya", once: "bayar sekali", later: "Lanjut dengan iklan",
    rewardOk: "Selesai! 30 menit tanpa iklan.", noVideo: "Belum ada video. Coba lagi nanti.", bought: "Terima kasih! Iklan sudah dihapus selamanya.", failed: "Pembayaran tidak selesai. Anda tidak dikenai biaya.",
    restore: "Pulihkan pembelian", restored: "Pembelian dipulihkan", nothing: "Tidak ada pembelian sebelumnya.", owned: "Tanpa iklan. Terima kasih atas dukungan Anda!", web: "Tersedia di aplikasi", left: "Tanpa iklan {n} menit lagi" },
  ms: { title: "Adhani percuma kerana iklan", text: "Pilih cara untuk teruskan:", video: "Tonton video: 30 minit tanpa iklan", buy: "Buang iklan selama-lamanya", once: "bayaran sekali", later: "Teruskan dengan iklan",
    rewardOk: "Siap! 30 minit tanpa iklan.", noVideo: "Tiada video sekarang. Cuba lagi nanti.", bought: "Terima kasih! Iklan telah dibuang selama-lamanya.", failed: "Pembayaran tidak selesai. Anda tidak dicaj.",
    restore: "Pulihkan pembelian", restored: "Pembelian dipulihkan", nothing: "Tiada pembelian terdahulu ditemui.", owned: "Tanpa iklan. Terima kasih atas sokongan anda!", web: "Tersedia dalam aplikasi", left: "Tanpa iklan {n} minit lagi" },
  ur: { title: "اذانی اشتہارات کی وجہ سے مفت ہے", text: "منتخب کریں کہ آپ کیسے جاری رکھنا چاہتے ہیں:", video: "ویڈیو دیکھیں: 30 منٹ بغیر اشتہارات", buy: "اشتہارات ہمیشہ کے لیے ہٹائیں", once: "ایک بار ادائیگی", later: "اشتہارات کے ساتھ جاری رکھیں",
    rewardOk: "ہو گیا! 30 منٹ بغیر اشتہارات۔", noVideo: "ابھی کوئی ویڈیو دستیاب نہیں۔ بعد میں کوشش کریں۔", bought: "شکریہ! اب آپ کو اشتہارات نظر نہیں آئیں گے۔", failed: "ادائیگی مکمل نہیں ہوئی۔ آپ سے کوئی رقم نہیں لی گئی۔",
    restore: "خریداری بحال کریں", restored: "خریداری بحال ہو گئی", nothing: "کوئی سابقہ خریداری نہیں ملی۔", owned: "بغیر اشتہارات۔ آپ کی حمایت کا شکریہ!", web: "ایپ میں دستیاب", left: "مزید {n} منٹ بغیر اشتہارات" },
  fr: { title: "Adhani est gratuit grâce aux pubs", text: "Choisissez comment continuer :", video: "Regarder une vidéo : 30 min sans pub", buy: "Supprimer les pubs pour toujours", once: "paiement unique", later: "Continuer avec les pubs",
    rewardOk: "C'est fait ! 30 minutes sans pub.", noVideo: "Aucune vidéo disponible pour le moment. Réessayez plus tard.", bought: "Merci ! Les pubs sont supprimées pour toujours.", failed: "Le paiement n'a pas abouti. Vous n'avez pas été débité.",
    restore: "Restaurer les achats", restored: "Achats restaurés", nothing: "Aucun achat précédent trouvé.", owned: "Sans pub. Merci pour votre soutien !", web: "Disponible dans l'app", left: "Sans pub encore {n} min" },
  de: { title: "Adhani ist dank Werbung kostenlos", text: "Wähle, wie es weitergehen soll:", video: "Video ansehen: 30 Min. ohne Werbung", buy: "Werbung für immer entfernen", once: "einmalige Zahlung", later: "Mit Werbung weiter",
    rewardOk: "Fertig! 30 Minuten ohne Werbung.", noVideo: "Gerade kein Video verfügbar. Versuche es später.", bought: "Danke! Die Werbung ist für immer entfernt.", failed: "Die Zahlung wurde nicht abgeschlossen. Es wurde nichts abgebucht.",
    restore: "Käufe wiederherstellen", restored: "Käufe wiederhergestellt", nothing: "Keine früheren Käufe gefunden.", owned: "Ohne Werbung. Danke für deine Unterstützung!", web: "In der App verfügbar", left: "Noch {n} Min. ohne Werbung" },
  bn: { title: "বিজ্ঞাপনের কারণে Adhani বিনামূল্যে", text: "কীভাবে চালিয়ে যেতে চান বেছে নিন:", video: "ভিডিও দেখুন: ৩০ মিনিট বিজ্ঞাপন ছাড়া", buy: "চিরদিনের জন্য বিজ্ঞাপন সরান", once: "একবার পেমেন্ট", later: "বিজ্ঞাপনসহ চালিয়ে যান",
    rewardOk: "হয়ে গেছে! ৩০ মিনিট বিজ্ঞাপন ছাড়া।", noVideo: "এখন কোনো ভিডিও নেই। পরে আবার চেষ্টা করুন।", bought: "ধন্যবাদ! আর বিজ্ঞাপন দেখবেন না।", failed: "পেমেন্ট সম্পন্ন হয়নি। কোনো টাকা কাটা হয়নি।",
    restore: "কেনাকাটা পুনরুদ্ধার করুন", restored: "কেনাকাটা পুনরুদ্ধার হয়েছে", nothing: "আগের কোনো কেনাকাটা পাওয়া যায়নি।", owned: "বিজ্ঞাপন নেই। আপনার সহায়তার জন্য ধন্যবাদ!", web: "অ্যাপে পাওয়া যায়", left: "আরও {n} মিনিট বিজ্ঞাপন ছাড়া" }
};
const L = () => TX[document.documentElement.lang] || TX.en;

/* ---------- estado propio (separado del de la app) ---------- */
let A = {};
try { A = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
if (!A.firstAt) A.firstAt = Date.now();
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) {} };
keep();

const test = /[?&]anuncios=prueba/.test(location.search);
const C = () => window.Capacitor;
const plat = () => { try { return C().getPlatform(); } catch (e) { return "web"; } };
const isNative = () => { try { return C().isNativePlatform() && ["android", "ios"].includes(plat()); } catch (e) { return false; } };
const AM = () => { try { return isNative() && C().Plugins.AdMob ? C().Plugins.AdMob : null; } catch (e) { return null; } };
const PU = () => { try { return isNative() && C().Plugins.Purchases ? C().Plugins.Purchases : null; } catch (e) { return null; } };
const ids = () => ADMOB[plat()] || ADMOB.android;

function toast(msg) {
  let el = document.getElementById("adsToast");
  if (!el) { el = document.createElement("div"); el.id = "adsToast"; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 3200);
}

/* ---------- ¿corresponde mostrar anuncios? ---------- */
const enabled = () => !A.owned && (!!AM() || test);
const freeNow = () => Date.now() - A.firstAt < GRACE || Date.now() < (A.freeUntil || 0);
const busy = () => { try { return window.__adhaniBusy ? window.__adhaniBusy() : false; } catch (e) { return false; } };

/* ---------- AdMob ---------- */
let started = null, interReady = false, rewardReady = false, lastAt = Date.now(), offered = false, bannerOn = false;
function start() {
  const M = AM(); if (!M || A.owned) return Promise.resolve(false);
  if (started) return started;
  started = (async () => {
    try { const ci = await M.requestConsentInfo(); if (ci && ci.isConsentFormAvailable && ci.status === "REQUIRED") await M.showConsentForm(); } catch (e) {}
    try { if (plat() === "ios") { const st = await M.trackingAuthorizationStatus(); if (st && st.status === "notDetermined") await M.requestTrackingAuthorization(); } } catch (e) {}
    await M.initialize({});
    try { M.addListener("bannerAdSizeChanged", s => setH(s && s.height || 0)); } catch (e) {}
    loadInter(); loadReward();
    return true;
  })().catch(() => { started = null; return false; });
  return started;
}
function loadInter() { const M = AM(); if (!M || A.owned) return; M.prepareInterstitial({ adId: ids().inter }).then(() => { interReady = true; }).catch(() => { interReady = false; setTimeout(loadInter, 60000); }); }
function loadReward() { const M = AM(); if (!M || A.owned) return; M.prepareRewardVideoAd({ adId: ids().reward }).then(() => { rewardReady = true; }).catch(() => { rewardReady = false; setTimeout(loadReward, 60000); }); }

function setH(h) {
  const R = document.documentElement;
  R.style.setProperty("--adh", (h > 0 ? h : 0) + "px");
  R.classList.toggle("has-ad", h > 0);
}
async function showBanner() {
  if (bannerOn || !enabled() || freeNow()) return;
  bannerOn = true;
  const tabs = document.getElementById("tabs"), m = tabs ? Math.round(tabs.getBoundingClientRect().height) : 70;
  if (test) { let b = document.getElementById("adTestBanner"); if (!b) { b = document.createElement("div"); b.id = "adTestBanner"; b.textContent = "Anuncio de prueba (banner)"; document.body.appendChild(b); } b.style.bottom = m + "px"; setH(50); return; }
  if (!(await start())) { bannerOn = false; return; }
  try { await AM().showBanner({ adId: ids().banner, adSize: "ADAPTIVE_BANNER", position: "BOTTOM_CENTER", margin: m }); } catch (e) { bannerOn = false; }
}
function hideBanner() {
  if (!bannerOn) return; bannerOn = false; setH(0);
  const b = document.getElementById("adTestBanner"); if (b) b.remove();
  const M = AM(); if (M) { try { M.removeBanner(); } catch (e) {} }
}

function waitEvents(M, ok, bad, ms) {
  let end; const hs = [];
  const promise = new Promise(res => {
    let fin = false;
    end = r => { if (fin) return; fin = true; hs.forEach(h => { try { h.remove(); } catch (e) {} }); res(r); };
    setTimeout(() => end(false), ms);
  });
  const ready = (async () => { try { for (const e of ok) hs.push(await M.addListener(e, () => end(true))); for (const e of bad) hs.push(await M.addListener(e, () => end(false))); } catch (e) {} })();
  return { promise, end, ready };
}
async function inter() {
  if (test) { lastAt = Date.now(); return fakeAd("Anuncio de prueba (pantalla completa)"); }
  const M = AM(); if (!M || !(await start()) || !interReady) { loadInter(); return false; }
  lastAt = Date.now(); interReady = false;
  const w = waitEvents(M, ["interstitialAdDismissed"], ["interstitialAdFailedToShow"], 90000);
  await w.ready;
  M.showInterstitial().catch(() => w.end(false));
  const r = await w.promise; loadInter(); return r;
}
async function rewarded() {
  if (test) { await fakeAd("Video de prueba (recompensa)"); return true; }
  const M = AM(); if (!M || !(await start())) return false;
  for (let i = 0; i < 12 && !rewardReady; i++) await new Promise(r => setTimeout(r, 500));
  if (!rewardReady) { loadReward(); return false; }
  rewardReady = false;
  let got = false;
  const h = await M.addListener("onRewardedVideoAdReward", () => { got = true; }).catch(() => null);
  try { const r = await M.showRewardVideoAd(); if (r) got = true; } catch (e) {}
  try { h && h.remove(); } catch (e) {}
  loadReward(); return got;
}
function fakeAd(txt) {
  return new Promise(res => {
    const o = document.createElement("div"); o.id = "adTestFull";
    o.innerHTML = `<div>${txt}</div><button>✕</button>`;
    document.body.appendChild(o); o.querySelector("button").onclick = () => { o.remove(); res(true); };
  });
}

/* ---------- pagos (RevenueCat) ---------- */
let rcReady = false, pkg = null;
async function initPay() {
  const P = PU(), key = RC_KEYS[plat()]; if (!P || !key) return;
  try {
    await P.configure({ apiKey: key }); rcReady = true;
    try { const r = await P.getCustomerInfo(); apply(r.customerInfo); } catch (e) {}
    const off = await P.getOfferings();
    const all = [off && off.current].concat(off && off.all ? Object.values(off.all) : []).filter(Boolean);
    for (const o of all) { pkg = (o.availablePackages || []).find(p => p.product && p.product.identifier && p.product.identifier.indexOf(PRODUCT) === 0) || (o.availablePackages || [])[0]; if (pkg) break; }
    refreshMore();
  } catch (e) {}
}
function apply(info) {
  const ent = (info && info.entitlements && info.entitlements.active) || {};
  const own = !!ent[ENT];
  if (own !== !!A.owned) { A.owned = own; keep(); if (own) hideBanner(); refreshMore(); }
}
const price = () => (pkg && pkg.product && pkg.product.priceString) || "US$ 4.99";
async function buy() {
  if (!isNative()) { toast(L().web); return false; }
  const P = PU(); if (!P || !rcReady || !pkg) { toast(L().failed); return false; }
  try {
    const r = await P.purchasePackage({ aPackage: pkg }); apply(r.customerInfo);
    if (A.owned) { closeSheet(); toast(L().bought); return true; }
  } catch (e) { if (!(e && (e.userCancelled || e.code === "1" || e.code === 1))) toast(L().failed); }
  return false;
}
async function restore() {
  if (!isNative()) { toast(L().web); return; }
  const P = PU(); if (!P || !rcReady) { toast(L().failed); return; }
  try { const r = await P.restorePurchases(); apply(r.customerInfo); toast(A.owned ? L().restored : L().nothing); } catch (e) { toast(L().failed); }
}

/* ---------- cartel: video o pago ---------- */
function closeSheet() { const s = document.getElementById("adsSheet"); if (s) s.remove(); }
function offer() {
  return new Promise(res => {
    closeSheet();
    const T = L(), s = document.createElement("div"); s.id = "adsSheet";
    s.innerHTML = `<div class="ads-card" role="dialog" aria-modal="true" aria-labelledby="adsT">
      <img src="img/icon.png" alt="" class="ads-ic"><h2 id="adsT">${T.title}</h2><p>${T.text}</p>
      <button class="ads-vid" data-a="vid"><span>▶</span>${T.video}</button>
      <button class="ads-buy" data-a="buy">${T.buy}<small>${price()} · ${T.once}</small></button>
      <button class="ads-later" data-a="later">${T.later}</button></div>`;
    document.body.appendChild(s);
    s.addEventListener("click", async e => {
      const b = e.target.closest("[data-a]"); if (!b) return;
      if (b.dataset.a === "later") { closeSheet(); res("later"); }
      else if (b.dataset.a === "vid") {
        closeSheet();
        if (await rewarded()) { A.freeUntil = Date.now() + REWARD; keep(); hideBanner(); toast(T.rewardOk); res("video"); }
        else { toast(T.noVideo); res("novideo"); }
      } else if (b.dataset.a === "buy") { if (await buy()) res("buy"); }
    });
  });
}

/* ---------- se llama cada vez que cambia la pantalla ---------- */
let prev = null;
async function onShow(name, opts) {
  const from = prev; prev = name;
  const inReader = opts && opts.reader;
  if (enabled() && !freeNow() && BANNER_ON.includes(name)) showBanner(); else hideBanner();
  if (!enabled() || freeNow() || from === null || from === name) return;
  if (NO_INTER.includes(name) || inReader || busy() || document.getElementById("adsSheet")) return;
  if (!offered) { offered = true; lastAt = Date.now(); offer(); return; }
  if (Date.now() - lastAt >= GAP) inter();
}

/* ---------- filas en "Más" ---------- */
function moreHTML() {
  const T = L();
  if (A.owned) return `<div class="set ads-set"><div><span class="k">${T.owned}</span><span class="v">✓</span></div></div>`;
  const left = Math.ceil(((A.freeUntil || 0) - Date.now()) / 60000);
  return `<div class="set ads-set">
    <button data-ads="buy"><span class="k">${T.buy}${left > 0 ? `<small class="ads-left">${T.left.replace("{n}", left)}</small>` : ""}</span><span class="v">${price()}</span></button>
    <button data-ads="restore"><span class="k">${T.restore}</span><span class="v">›</span></button></div>`;
}
function refreshMore() { const el = document.getElementById("adsMore"); if (el) el.innerHTML = moreHTML(); }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-ads]"); if (!b) return;
  if (b.dataset.ads === "buy") buy(); else restore();
});

window.AdhaniAds = { onShow, moreHTML, refreshMore, restore, buy, state: () => Object.assign({}, A, { offered, lastAt }) };

/* arranque: pagos primero (así quien pagó no ve nada) y luego AdMob en segundo plano */
let booted = false;
function boot() { if (booted) return; booted = true; initPay().finally(() => { if (!A.owned && AM()) setTimeout(start, 4000); }); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
