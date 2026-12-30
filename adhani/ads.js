/* Adhani — video con premio (AdMob) y Premium de pago único (RevenueCat). Sin banners ni anuncios intercalados.
   Reglas:
   - La primera vez que se abre la app: 4 minutos libres.
   - Después, cualquier toque (menos en Ajustes, "Mi Azan no suena" y la bienvenida) abre un cartel:
     ver un video corto para usar la app 30 minutos, o Premium para siempre con un pago único.
   - Si en ese momento no hay video disponible, se dejan 15 minutos libres (la app nunca queda trabada).
   - Quien es Premium no ve nada. Los avisos del Azan funcionan siempre, aunque no se mire ningún video.
   En la web no hay nada de esto; con ?anuncios=prueba se simula para probar el flujo. */
(() => {
"use strict";
if (window.__ADHANI_SUBS) return; // en iPhone va la suscripción (premium.js)
const ADMOB = {
  android: { reward: "ca-app-pub-2217401957684585/6125944008" },
  ios: { reward: "ca-app-pub-2217401957684585/4118727765" }
};
const RC_KEYS = { android: "goog_lJWMSXdCrUETztaEZCmTIwlicge", ios: "appl_LqvQuYoUbhDtSTzzatbnIsxZpNl" };
const ENT = "sin_anuncios", PRODUCT = "adhani_sin_anuncios";
const GRACE = 4 * 60000, REWARD = 30 * 60000, NOFILL = 15 * 60000;
const FREE_AREAS = "#s-settings, #s-fix, #onb, #adsSheet, #adsToast, #adTestFull, [data-ads], .tabs button[data-tab=more], #s-more [data-go=settings], #s-more [data-go=fix]";
const KEY = "adhani.ads";

const TX = {
  en: { loading: "Loading video…", opening: "Opening the store…", title: "Unlock Adhani", text: "Choose an option to keep using the app:", video: "Watch a video: 30 minutes of use", buy: "Premium forever", once: "one-time payment",
    rewardOk: "Done! You have 30 minutes.", noVideo: "No video available right now. You can use the app for 15 minutes.", bought: "Thank you! You're Premium forever.", failed: "The payment wasn't completed. You weren't charged.",
    restore: "Restore purchases", restored: "Purchases restored", nothing: "No previous purchase found.", owned: "You're Premium. Thank you!", web: "Available in the app", left: "{n} min left" },
  es: { loading: "Cargando video…", opening: "Abriendo la tienda…", title: "Desbloquea Adhani", text: "Elige una opción para seguir usando la app:", video: "Ver un video: 30 minutos de uso", buy: "Premium para siempre", once: "pago único",
    rewardOk: "¡Listo! Tienes 30 minutos.", noVideo: "No hay video disponible ahora. Puedes usar la app 15 minutos.", bought: "¡Gracias! Ya eres Premium para siempre.", failed: "El pago no se completó. No se te cobró nada.",
    restore: "Restaurar compras", restored: "Compras restauradas", nothing: "No encontramos compras anteriores.", owned: "Eres Premium. ¡Gracias!", web: "Disponible en la app", left: "Te quedan {n} min" },
  ar: { loading: "جارٍ تحميل الفيديو…", opening: "جارٍ فتح المتجر…", title: "افتح أذاني", text: "اختر خيارًا لمتابعة استخدام التطبيق:", video: "شاهد فيديو: 30 دقيقة من الاستخدام", buy: "بريميوم مدى الحياة", once: "دفعة واحدة",
    rewardOk: "تم! لديك 30 دقيقة.", noVideo: "لا يوجد فيديو متاح الآن. يمكنك استخدام التطبيق 15 دقيقة.", bought: "شكرًا لك! أنت الآن بريميوم مدى الحياة.", failed: "لم يكتمل الدفع، ولم يُخصم منك شيء.",
    restore: "استعادة المشتريات", restored: "تمت استعادة المشتريات", nothing: "لم نجد مشتريات سابقة.", owned: "أنت بريميوم. شكرًا لك!", web: "متاح في التطبيق", left: "متبقٍ {n} دقيقة" },
  tr: { loading: "Video yükleniyor…", opening: "Mağaza açılıyor…", title: "Adhani'nin kilidini aç", text: "Uygulamayı kullanmaya devam etmek için bir seçenek seç:", video: "Video izle: 30 dakika kullanım", buy: "Ömür boyu Premium", once: "tek seferlik ödeme",
    rewardOk: "Tamam! 30 dakikan var.", noVideo: "Şu anda video yok. Uygulamayı 15 dakika kullanabilirsin.", bought: "Teşekkürler! Artık ömür boyu Premium'sun.", failed: "Ödeme tamamlanmadı. Ücret alınmadı.",
    restore: "Satın alımları geri yükle", restored: "Satın alımlar geri yüklendi", nothing: "Önceki satın alım bulunamadı.", owned: "Premium'sun. Teşekkürler!", web: "Uygulamada mevcut", left: "{n} dk kaldı" },
  id: { loading: "Memuat video…", opening: "Membuka toko…", title: "Buka Adhani", text: "Pilih opsi untuk terus memakai aplikasi:", video: "Tonton video: 30 menit pemakaian", buy: "Premium selamanya", once: "bayar sekali",
    rewardOk: "Selesai! Anda punya 30 menit.", noVideo: "Belum ada video. Anda bisa memakai aplikasi 15 menit.", bought: "Terima kasih! Anda Premium selamanya.", failed: "Pembayaran tidak selesai. Anda tidak dikenai biaya.",
    restore: "Pulihkan pembelian", restored: "Pembelian dipulihkan", nothing: "Tidak ada pembelian sebelumnya.", owned: "Anda Premium. Terima kasih!", web: "Tersedia di aplikasi", left: "Sisa {n} menit" },
  ms: { loading: "Memuatkan video…", opening: "Membuka kedai…", title: "Buka Adhani", text: "Pilih pilihan untuk terus guna aplikasi:", video: "Tonton video: 30 minit penggunaan", buy: "Premium selama-lamanya", once: "bayaran sekali",
    rewardOk: "Siap! Anda ada 30 minit.", noVideo: "Tiada video sekarang. Anda boleh guna aplikasi 15 minit.", bought: "Terima kasih! Anda Premium selama-lamanya.", failed: "Pembayaran tidak selesai. Anda tidak dicaj.",
    restore: "Pulihkan pembelian", restored: "Pembelian dipulihkan", nothing: "Tiada pembelian terdahulu ditemui.", owned: "Anda Premium. Terima kasih!", web: "Tersedia dalam aplikasi", left: "Baki {n} minit" },
  ur: { loading: "ویڈیو لوڈ ہو رہی ہے…", opening: "اسٹور کھل رہا ہے…", title: "اذانی کھولیں", text: "ایپ استعمال جاری رکھنے کے لیے ایک آپشن منتخب کریں:", video: "ویڈیو دیکھیں: 30 منٹ استعمال", buy: "ہمیشہ کے لیے پریمیم", once: "ایک بار ادائیگی",
    rewardOk: "ہو گیا! آپ کے پاس 30 منٹ ہیں۔", noVideo: "ابھی کوئی ویڈیو دستیاب نہیں۔ آپ ایپ 15 منٹ استعمال کر سکتے ہیں۔", bought: "شکریہ! اب آپ ہمیشہ کے لیے پریمیم ہیں۔", failed: "ادائیگی مکمل نہیں ہوئی۔ آپ سے کوئی رقم نہیں لی گئی۔",
    restore: "خریداری بحال کریں", restored: "خریداری بحال ہو گئی", nothing: "کوئی سابقہ خریداری نہیں ملی۔", owned: "آپ پریمیم ہیں۔ شکریہ!", web: "ایپ میں دستیاب", left: "{n} منٹ باقی" },
  fr: { loading: "Chargement de la vidéo…", opening: "Ouverture de la boutique…", title: "Débloquer Adhani", text: "Choisissez une option pour continuer à utiliser l'app :", video: "Regarder une vidéo : 30 minutes d'utilisation", buy: "Premium à vie", once: "paiement unique",
    rewardOk: "C'est fait ! Vous avez 30 minutes.", noVideo: "Aucune vidéo disponible. Vous pouvez utiliser l'app 15 minutes.", bought: "Merci ! Vous êtes Premium à vie.", failed: "Le paiement n'a pas abouti. Vous n'avez pas été débité.",
    restore: "Restaurer les achats", restored: "Achats restaurés", nothing: "Aucun achat précédent trouvé.", owned: "Vous êtes Premium. Merci !", web: "Disponible dans l'app", left: "Encore {n} min" },
  de: { loading: "Video wird geladen…", opening: "Store wird geöffnet…", title: "Adhani freischalten", text: "Wähle eine Option, um die App weiter zu nutzen:", video: "Video ansehen: 30 Minuten Nutzung", buy: "Premium für immer", once: "einmalige Zahlung",
    rewardOk: "Fertig! Du hast 30 Minuten.", noVideo: "Gerade kein Video verfügbar. Du kannst die App 15 Minuten nutzen.", bought: "Danke! Du bist jetzt für immer Premium.", failed: "Die Zahlung wurde nicht abgeschlossen. Es wurde nichts abgebucht.",
    restore: "Käufe wiederherstellen", restored: "Käufe wiederhergestellt", nothing: "Keine früheren Käufe gefunden.", owned: "Du bist Premium. Danke!", web: "In der App verfügbar", left: "Noch {n} Min." },
  bn: { loading: "ভিডিও লোড হচ্ছে…", opening: "স্টোর খুলছে…", title: "Adhani আনলক করুন", text: "অ্যাপ ব্যবহার চালিয়ে যেতে একটি অপশন বেছে নিন:", video: "ভিডিও দেখুন: ৩০ মিনিট ব্যবহার", buy: "চিরদিনের প্রিমিয়াম", once: "একবার পেমেন্ট",
    rewardOk: "হয়ে গেছে! আপনার কাছে ৩০ মিনিট আছে।", noVideo: "এখন কোনো ভিডিও নেই। আপনি ১৫ মিনিট অ্যাপ ব্যবহার করতে পারবেন।", bought: "ধন্যবাদ! আপনি এখন চিরদিনের প্রিমিয়াম।", failed: "পেমেন্ট সম্পন্ন হয়নি। কোনো টাকা কাটা হয়নি।",
    restore: "কেনাকাটা পুনরুদ্ধার করুন", restored: "কেনাকাটা পুনরুদ্ধার হয়েছে", nothing: "আগের কোনো কেনাকাটা পাওয়া যায়নি।", owned: "আপনি প্রিমিয়াম। ধন্যবাদ!", web: "অ্যাপে পাওয়া যায়", left: "আর {n} মিনিট" }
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

/* nada de AdMob ni de la tienda puede quedar esperando para siempre */
const wait = (p, ms) => Promise.race([Promise.resolve(p), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);
const LOAD_MS = 5000;
const tick = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };

/* ---------- AdMob (solo video con premio) ---------- */
let started = null, rewardReady = false;
function start() {
  const M = AM(); if (!M || A.owned) return Promise.resolve(false);
  if (started) return started;
  started = (async () => {
    try { const ci = await wait(M.requestConsentInfo(), 6000); if (ci && ci.isConsentFormAvailable && ci.status === "REQUIRED") await M.showConsentForm(); } catch (e) {}
    try { if (plat() === "ios") { const st = await wait(M.trackingAuthorizationStatus(), 4000); if (st && st.status === "notDetermined") await M.requestTrackingAuthorization(); } } catch (e) {}
    await wait(M.initialize({}), 8000);
    loadReward();
    return true;
  })().catch(() => { started = null; return false; });
  return started;
}
let loadingAd = false;
function loadReward() {
  const M = AM(); if (!M || A.owned || loadingAd || rewardReady) return;
  loadingAd = true;
  wait(M.prepareRewardVideoAd({ adId: ids().reward }), 60000)
    .then(() => { loadingAd = false; rewardReady = true; })
    .catch(() => { loadingAd = false; rewardReady = false; setTimeout(loadReward, 30000); });
}
/* video con premio. onTick(n) recibe la cuenta regresiva 5, 4, 3, 2, 1.
   Si en 5 segundos el video no aparece en pantalla, devuelve false y la app se destraba. */
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function rewarded(onTick) {
  if (test) { await fakeAd("Video de prueba (recompensa)"); return true; }
  const M = AM(); if (!M) return false;
  const deadline = Date.now() + LOAD_MS, left = () => deadline - Date.now();
  const tickN = () => { if (onTick) onTick(Math.max(1, Math.ceil(left() / 1000))); };
  tickN(); const iv = setInterval(tickN, 250);
  const hs = [];
  try {
    let ok = false; try { ok = await wait(start(), Math.max(200, left())); } catch (e) {}
    if (!ok) return false;
    while (!rewardReady && left() > 0) await sleep(200);
    if (!rewardReady) return false;
    rewardReady = false;
    let got = false, showed = false, ended = false, finish;
    const end = new Promise(r => { finish = () => { ended = true; r(); }; });
    const on = async (n, f) => { try { hs.push(await wait(M.addListener(n, f), 1500)); } catch (e) {} };
    await on("onRewardedVideoAdReward", () => { got = true; });
    await on("onRewardedVideoAdShowed", () => { showed = true; });
    await on("onRewardedVideoAdFailedToShow", () => finish());
    await on("onRewardedVideoAdDismissed", () => finish());
    M.showRewardVideoAd().then(r => { if (r) got = true; finish(); }).catch(() => finish());
    // tiene que aparecer en pantalla antes de que termine la cuenta (mínimo 2 s para darle tiempo)
    const showBy = Math.max(deadline, Date.now() + 2000);
    while (!showed && !ended && Date.now() < showBy) await sleep(150);
    if (!showed && !ended) return false;
    clearInterval(iv);
    if (!ended) { try { await wait(end, 180000); } catch (e) {} }
    return got;
  } finally {
    clearInterval(iv);
    hs.forEach(h => { try { h.remove(); } catch (e) {} });
    loadReward();
  }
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
    if (!rcReady) { await wait(P.configure({ apiKey: key }), 8000); rcReady = true; }
    try { const r = await wait(P.getCustomerInfo(), 8000); apply(r.customerInfo); } catch (e) {}
    const off = await wait(P.getOfferings(), 8000);
    const all = [off && off.current].concat(off && off.all ? Object.values(off.all) : []).filter(Boolean);
    for (const o of all) { pkg = (o.availablePackages || []).find(p => p.product && p.product.identifier && p.product.identifier.indexOf(PRODUCT) === 0) || (o.availablePackages || [])[0]; if (pkg) break; }
    refreshMore();
  } catch (e) {}
}
function apply(info) {
  const ent = (info && info.entitlements && info.entitlements.active) || {};
  const own = !!ent[ENT];
  if (own !== !!A.owned) { A.owned = own; keep(); if (own) closeSheet(); refreshMore(); }
}
const price = () => (pkg && pkg.product && pkg.product.priceString) || "US$ 4.99";
async function buy() {
  if (!isNative()) { toast(L().web); return false; }
  const P = PU(); if (!P) { toast(L().failed); return false; }
  if (!rcReady || !pkg) { try { await wait(initPay(), 9000); } catch (e) {} }
  if (!rcReady || !pkg) { toast(L().failed); return false; }
  try {
    const r = await P.purchasePackage({ aPackage: pkg }); apply(r.customerInfo);
    if (A.owned) { closeSheet(); toast(L().bought); return true; }
  } catch (e) { if (!(e && (e.userCancelled || e.code === "1" || e.code === 1))) toast(L().failed); }
  return false;
}
async function restore() {
  if (!isNative()) { toast(L().web); return; }
  const P = PU(); if (!P) { toast(L().failed); return; }
  if (!rcReady) { try { await wait(initPay(), 9000); } catch (e) {} }
  if (!rcReady) { toast(L().failed); return; }
  try { const r = await wait(P.restorePurchases(), 20000); apply(r.customerInfo); toast(A.owned ? L().restored : L().nothing); } catch (e) { toast(L().failed); }
}

/* ---------- cartel: video o Premium ---------- */
function closeSheet() { const s = document.getElementById("adsSheet"); if (s) s.remove(); }
let busyVideo = false;
function offer() {
  if (document.getElementById("adsSheet")) return;
  const T = L(), s = document.createElement("div"); s.id = "adsSheet";
  s.innerHTML = `<div class="ads-card" role="dialog" aria-modal="true" aria-labelledby="adsT">
    <img src="img/icon.png" alt="" class="ads-ic"><h2 id="adsT">${T.title}</h2><p>${T.text}</p>
    <button class="ads-vid" data-a="vid"><span>▶</span>${T.video}</button>
    <button class="ads-buy" data-a="buy">${T.buy}<small>${price()} · ${T.once}</small></button>
    <button class="ads-later" data-a="restore">${T.restore}</button></div>`;
  document.body.appendChild(s);
  s.addEventListener("click", async e => {
    const b = e.target.closest("[data-a]"); if (!b || b.classList.contains("busy")) return;
    tick();
    if (b.dataset.a === "vid") {
      if (busyVideo) return;
      busyVideo = true; b.classList.add("busy"); const html = b.innerHTML;
      b.innerHTML = `<i class="ads-spin"></i>${T.loading} <b class="ads-n">5</b>`;
      const ok = await rewarded(n => { const x = b.querySelector(".ads-n"); if (x) x.textContent = n; });
      busyVideo = false; b.classList.remove("busy"); b.innerHTML = html;
      if (ok) { A.freeUntil = Date.now() + REWARD; keep(); closeSheet(); toast(T.rewardOk); }
      else { A.freeUntil = Date.now() + NOFILL; keep(); closeSheet(); toast(T.noVideo); }
    } else if (b.dataset.a === "buy") {
      b.classList.add("busy"); const html = b.innerHTML;
      b.innerHTML = `<i class="ads-spin"></i>${T.opening}`;
      try { await buy(); } finally { b.classList.remove("busy"); if (document.body.contains(b)) b.innerHTML = html; }
    } else {
      b.classList.add("busy");
      try { await restore(); } finally { b.classList.remove("busy"); }
    }
  });
}

/* cualquier toque fuera de las zonas libres abre el cartel cuando se terminó el tiempo */
const locked = () => enabled() && !freeNow();
document.addEventListener("click", e => {
  if (!locked()) return;
  if (e.target.closest && e.target.closest(FREE_AREAS)) return;
  if (busy()) return;
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  offer();
}, true);
/* al volver a la app con el tiempo vencido, el cartel aparece enseguida (salvo en Ajustes) */
document.addEventListener("visibilitychange", () => {
  if (document.hidden || !locked()) return;
  const set = document.getElementById("s-settings"), fix = document.getElementById("s-fix");
  if ((set && !set.hidden) || (fix && !fix.hidden)) return;
  const onb = document.getElementById("onb"); if (onb && !onb.hidden) return;
  offer();
});

function onShow() { refreshMore(); }

/* ---------- filas en "Más" ---------- */
function moreHTML() {
  const T = L();
  if (A.owned) return `<div class="set ads-set"><div><span class="k">${T.owned}</span><span class="v">✓</span></div></div>`;
  const left = Math.ceil(((A.freeUntil || 0) - Date.now()) / 60000);
  return `<div class="set ads-set">
    <button data-ads="buy"><span class="k">${T.buy}${left > 0 && left <= 30 ? `<small class="ads-left">${T.left.replace("{n}", left)}</small>` : ""}</span><span class="v">${price()}</span></button>
    <button data-ads="restore"><span class="k">${T.restore}</span><span class="v">›</span></button></div>`;
}
function refreshMore() { const el = document.getElementById("adsMore"); if (el) el.innerHTML = moreHTML(); }
document.addEventListener("click", e => {
  const b = e.target.closest("[data-ads]"); if (!b) return;
  tick();
  if (b.dataset.ads === "buy") buy(); else restore();
});

window.AdhaniAds = { onShow, moreHTML, refreshMore, restore, buy, state: () => Object.assign({}, A, { locked: locked() }) };

/* arranque: pagos primero (así quien pagó no ve nada) y luego AdMob en segundo plano */
let booted = false;
function boot() { if (booted) return; booted = true; initPay().finally(() => { if (!A.owned && AM()) setTimeout(start, 4000); }); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
