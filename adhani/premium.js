/* Adhani Premium — suscripción con prueba gratis (solo iPhone por ahora; Android sigue con video y pago único).
   Reglas:
   - Al abrir la app (después de la bienvenida) aparece la pantalla de Premium, con una cruz para cerrarla.
   - Sin Premium: solo se ven los horarios de hoy en Inicio. Los avisos suenan con un tono simple, sin Azan.
     Corán, Qibla, Tasbih, Duas, registro de rezos, Ramadán y el horario del mes abren la pantalla de Premium.
   - Ajustes, "Mi Azan no suena", Más, la privacidad y la propia pantalla de Premium siempre se pueden usar.
   - Sin anuncios para nadie.
   En la web se puede probar con ?premium=prueba (las compras se simulan). */
(() => {
"use strict";
if (!window.__ADHANI_SUBS) return;

const RC_KEY = "appl_LqvQuYoUbhDtSTzzatbnIsxZpNl";
const ENT = "sin_anuncios";                 // el mismo permiso que el pago único viejo: quien ya pagó sigue siendo Premium
const OFFERING = "suscripcion";
const IDS = { year: "adhani_premium_anual", month: "adhani_premium_mensual" };
const FALLBACK = { year: "US$19.99", month: "US$3.99", days: 7 };
const TERMS = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";
const MANAGE = "https://apps.apple.com/account/subscriptions";
const FREE = "#s-settings, #s-fix, #onb, #pwSheet, #adsToast, .tabs button[data-tab=home], .tabs button[data-tab=more], #s-more [data-go=settings], #s-more [data-go=fix], #adsMore, a[href='privacy.html']";
const KEY = "adhani.premium";

const TX = {
  en: { big: "Try it free for {n} days", t: "Adhani Premium", sub: "Everything you need to pray on time", f: ["Full Azan at every prayer, even with the app closed", "The complete Quran with 21 reciters and translation", "Qibla compass, Tasbih and daily Duas", "Prayer tracker and Ramadan mode", "No ads, ever"],
    year: "Yearly", month: "Monthly", trial: "{n} days free", perMo: "{p}/month", best: "Best value", cta: "Start free trial", ctaMo: "Subscribe",
    fine: "{n} days free, then {p} per year. Renews automatically. Cancel anytime in Settings at least 24 hours before the trial ends.", fineY: "{p} per year. Renews automatically. Cancel anytime in Settings.", fineM: "{p} per month. Renews automatically. Cancel anytime in Settings.",
    restore: "Restore", terms: "Terms", privacy: "Privacy", restored: "Purchases restored", nothing: "No previous purchase found.", failed: "The purchase wasn't completed. You weren't charged.", owned: "You're Premium. Thank you!", ok: "Welcome to Adhani Premium!",
    web: "Available in the app", manage: "Manage subscription", tryP: "Try Premium free", opening: "Opening the store…", free: "Free version: today's prayer times" },
  es: { big: "Pruébalo gratis por {n} días", t: "Adhani Premium", sub: "Todo lo que necesitas para rezar a tiempo", f: ["Azan completo en cada oración, aunque la app esté cerrada", "El Corán completo con 21 recitadores y traducción", "Brújula de Qibla, Tasbih y súplicas diarias", "Registro de rezos y modo Ramadán", "Sin anuncios, nunca"],
    year: "Anual", month: "Mensual", trial: "{n} días gratis", perMo: "{p}/mes", best: "Mejor precio", cta: "Empezar prueba gratis", ctaMo: "Suscribirme",
    fine: "{n} días gratis, después {p} por año. Se renueva automáticamente. Cancela cuando quieras en Ajustes, al menos 24 horas antes de que termine la prueba.", fineY: "{p} por año. Se renueva automáticamente. Cancela cuando quieras en Ajustes.", fineM: "{p} por mes. Se renueva automáticamente. Cancela cuando quieras en Ajustes.",
    restore: "Restaurar", terms: "Términos", privacy: "Privacidad", restored: "Compras restauradas", nothing: "No encontramos compras anteriores.", failed: "La compra no se completó. No se te cobró nada.", owned: "Eres Premium. ¡Gracias!", ok: "¡Bienvenido a Adhani Premium!",
    web: "Disponible en la app", manage: "Administrar suscripción", tryP: "Probar Premium gratis", opening: "Abriendo la tienda…", free: "Versión gratis: horarios de hoy" },
  ar: { big: "جرّبه مجانًا لمدة {n} أيام", t: "أذاني بريميوم", sub: "كل ما تحتاجه لتصلي في وقتها", f: ["أذان كامل عند كل صلاة حتى والتطبيق مغلق", "القرآن الكريم كاملًا مع 21 قارئًا والترجمة", "بوصلة القبلة والسبحة والأدعية اليومية", "متابعة الصلوات ووضع رمضان", "بدون إعلانات أبدًا"],
    year: "سنوي", month: "شهري", trial: "{n} أيام مجانًا", perMo: "{p}/شهريًا", best: "أفضل قيمة", cta: "ابدأ التجربة المجانية", ctaMo: "اشترك",
    fine: "{n} أيام مجانًا، ثم {p} سنويًا. يتجدد تلقائيًا. يمكنك الإلغاء في أي وقت من الإعدادات قبل 24 ساعة على الأقل من نهاية التجربة.", fineY: "{p} سنويًا. يتجدد تلقائيًا. يمكنك الإلغاء في أي وقت من الإعدادات.", fineM: "{p} شهريًا. يتجدد تلقائيًا. يمكنك الإلغاء في أي وقت من الإعدادات.",
    restore: "استعادة", terms: "الشروط", privacy: "الخصوصية", restored: "تمت استعادة المشتريات", nothing: "لم يتم العثور على مشتريات سابقة.", failed: "لم تكتمل عملية الشراء. لم يتم خصم أي مبلغ.", owned: "أنت مشترك في بريميوم. شكرًا لك!", ok: "مرحبًا بك في أذاني بريميوم!",
    web: "متاح في التطبيق", manage: "إدارة الاشتراك", tryP: "جرّب بريميوم مجانًا", opening: "جارٍ فتح المتجر…", free: "النسخة المجانية: مواقيت اليوم" },
  tr: { big: "{n} gün ücretsiz dene", t: "Adhani Premium", sub: "Namazını vaktinde kılman için her şey", f: ["Uygulama kapalıyken bile her vakitte tam ezan", "21 hafız ve meal ile Kur'an-ı Kerim'in tamamı", "Kıble pusulası, tesbih ve günlük dualar", "Namaz takibi ve Ramazan modu", "Asla reklam yok"],
    year: "Yıllık", month: "Aylık", trial: "{n} gün ücretsiz", perMo: "{p}/ay", best: "En avantajlı", cta: "Ücretsiz denemeyi başlat", ctaMo: "Abone ol",
    fine: "{n} gün ücretsiz, sonra yıllık {p}. Otomatik yenilenir. Deneme bitmeden en az 24 saat önce Ayarlar'dan istediğin zaman iptal edebilirsin.", fineY: "Yıllık {p}. Otomatik yenilenir. Ayarlar'dan istediğin zaman iptal edebilirsin.", fineM: "Aylık {p}. Otomatik yenilenir. Ayarlar'dan istediğin zaman iptal edebilirsin.",
    restore: "Geri yükle", terms: "Koşullar", privacy: "Gizlilik", restored: "Satın alımlar geri yüklendi", nothing: "Önceki satın alım bulunamadı.", failed: "Satın alma tamamlanmadı. Ücret alınmadı.", owned: "Premium'sun. Teşekkürler!", ok: "Adhani Premium'a hoş geldin!",
    web: "Uygulamada mevcut", manage: "Aboneliği yönet", tryP: "Premium'u ücretsiz dene", opening: "Mağaza açılıyor…", free: "Ücretsiz sürüm: bugünün vakitleri" },
  id: { big: "Coba gratis selama {n} hari", t: "Adhani Premium", sub: "Semua yang kamu butuhkan untuk sholat tepat waktu", f: ["Adzan lengkap di setiap waktu sholat, meski aplikasi ditutup", "Al-Qur'an lengkap dengan 21 qari dan terjemahan", "Kompas kiblat, tasbih dan doa harian", "Pantau sholat dan mode Ramadhan", "Tanpa iklan, selamanya"],
    year: "Tahunan", month: "Bulanan", trial: "Gratis {n} hari", perMo: "{p}/bulan", best: "Paling hemat", cta: "Mulai coba gratis", ctaMo: "Berlangganan",
    fine: "Gratis {n} hari, lalu {p} per tahun. Diperpanjang otomatis. Batalkan kapan saja di Pengaturan paling lambat 24 jam sebelum masa coba berakhir.", fineY: "{p} per tahun. Diperpanjang otomatis. Batalkan kapan saja di Pengaturan.", fineM: "{p} per bulan. Diperpanjang otomatis. Batalkan kapan saja di Pengaturan.",
    restore: "Pulihkan", terms: "Ketentuan", privacy: "Privasi", restored: "Pembelian dipulihkan", nothing: "Tidak ada pembelian sebelumnya.", failed: "Pembelian tidak selesai. Kamu tidak dikenai biaya.", owned: "Kamu sudah Premium. Terima kasih!", ok: "Selamat datang di Adhani Premium!",
    web: "Tersedia di aplikasi", manage: "Kelola langganan", tryP: "Coba Premium gratis", opening: "Membuka toko…", free: "Versi gratis: jadwal sholat hari ini" },
  ms: { big: "Cuba percuma selama {n} hari", t: "Adhani Premium", sub: "Semua yang anda perlukan untuk solat tepat pada waktunya", f: ["Azan penuh pada setiap waktu solat, walaupun aplikasi ditutup", "Al-Quran lengkap dengan 21 qari dan terjemahan", "Kompas kiblat, tasbih dan doa harian", "Jejak solat dan mod Ramadan", "Tiada iklan, selama-lamanya"],
    year: "Tahunan", month: "Bulanan", trial: "Percuma {n} hari", perMo: "{p}/bulan", best: "Paling jimat", cta: "Mula percubaan percuma", ctaMo: "Langgan",
    fine: "Percuma {n} hari, kemudian {p} setahun. Diperbaharui secara automatik. Batalkan bila-bila masa dalam Tetapan sekurang-kurangnya 24 jam sebelum percubaan tamat.", fineY: "{p} setahun. Diperbaharui secara automatik. Batalkan bila-bila masa dalam Tetapan.", fineM: "{p} sebulan. Diperbaharui secara automatik. Batalkan bila-bila masa dalam Tetapan.",
    restore: "Pulihkan", terms: "Terma", privacy: "Privasi", restored: "Pembelian dipulihkan", nothing: "Tiada pembelian terdahulu ditemui.", failed: "Pembelian tidak selesai. Anda tidak dicaj.", owned: "Anda Premium. Terima kasih!", ok: "Selamat datang ke Adhani Premium!",
    web: "Tersedia dalam aplikasi", manage: "Urus langganan", tryP: "Cuba Premium percuma", opening: "Membuka kedai…", free: "Versi percuma: waktu solat hari ini" },
  ur: { big: "{n} دن مفت آزمائیں", t: "اذانی پریمیم", sub: "وقت پر نماز کے لیے آپ کی ہر ضرورت", f: ["ہر نماز پر مکمل اذان، چاہے ایپ بند ہو", "21 قاریوں اور ترجمے کے ساتھ مکمل قرآن", "قبلہ کمپاس، تسبیح اور روزانہ کی دعائیں", "نمازوں کا ریکارڈ اور رمضان موڈ", "کبھی کوئی اشتہار نہیں"],
    year: "سالانہ", month: "ماہانہ", trial: "{n} دن مفت", perMo: "{p}/ماہ", best: "بہترین قیمت", cta: "مفت آزمائش شروع کریں", ctaMo: "سبسکرائب کریں",
    fine: "{n} دن مفت، پھر {p} سالانہ۔ خودکار طور پر تجدید ہوتی ہے۔ آزمائش ختم ہونے سے کم از کم 24 گھنٹے پہلے سیٹنگز سے کبھی بھی منسوخ کریں۔", fineY: "{p} سالانہ۔ خودکار طور پر تجدید ہوتی ہے۔ سیٹنگز سے کبھی بھی منسوخ کریں۔", fineM: "{p} ماہانہ۔ خودکار طور پر تجدید ہوتی ہے۔ سیٹنگز سے کبھی بھی منسوخ کریں۔",
    restore: "بحال کریں", terms: "شرائط", privacy: "رازداری", restored: "خریداریاں بحال ہو گئیں", nothing: "کوئی پچھلی خریداری نہیں ملی۔", failed: "خریداری مکمل نہیں ہوئی۔ آپ سے کوئی رقم نہیں لی گئی۔", owned: "آپ پریمیم ہیں۔ شکریہ!", ok: "اذانی پریمیم میں خوش آمدید!",
    web: "ایپ میں دستیاب", manage: "سبسکرپشن کا انتظام", tryP: "پریمیم مفت آزمائیں", opening: "اسٹور کھل رہا ہے…", free: "مفت ورژن: آج کے اوقات" },
  fr: { big: "Essayez-le gratuitement {n} jours", t: "Adhani Premium", sub: "Tout ce qu'il faut pour prier à l'heure", f: ["Adhan complet à chaque prière, même application fermée", "Le Coran complet avec 21 récitateurs et la traduction", "Boussole de Qibla, tasbih et invocations quotidiennes", "Suivi des prières et mode Ramadan", "Aucune publicité, jamais"],
    year: "Annuel", month: "Mensuel", trial: "{n} jours gratuits", perMo: "{p}/mois", best: "Meilleur prix", cta: "Commencer l'essai gratuit", ctaMo: "S'abonner",
    fine: "{n} jours gratuits, puis {p} par an. Renouvellement automatique. Annulez à tout moment dans Réglages au moins 24 heures avant la fin de l'essai.", fineY: "{p} par an. Renouvellement automatique. Annulez à tout moment dans Réglages.", fineM: "{p} par mois. Renouvellement automatique. Annulez à tout moment dans Réglages.",
    restore: "Restaurer", terms: "Conditions", privacy: "Confidentialité", restored: "Achats restaurés", nothing: "Aucun achat précédent trouvé.", failed: "L'achat n'a pas abouti. Vous n'avez pas été débité.", owned: "Vous êtes Premium. Merci !", ok: "Bienvenue dans Adhani Premium !",
    web: "Disponible dans l'app", manage: "Gérer l'abonnement", tryP: "Essayer Premium gratuitement", opening: "Ouverture de la boutique…", free: "Version gratuite : horaires du jour" },
  de: { big: "{n} Tage gratis testen", t: "Adhani Premium", sub: "Alles, um pünktlich zu beten", f: ["Voller Adhan zu jedem Gebet, auch bei geschlossener App", "Der vollständige Koran mit 21 Rezitatoren und Übersetzung", "Qibla-Kompass, Tasbih und tägliche Bittgebete", "Gebetsprotokoll und Ramadan-Modus", "Niemals Werbung"],
    year: "Jährlich", month: "Monatlich", trial: "{n} Tage gratis", perMo: "{p}/Monat", best: "Bester Preis", cta: "Gratis testen", ctaMo: "Abonnieren",
    fine: "{n} Tage gratis, danach {p} pro Jahr. Verlängert sich automatisch. Jederzeit in den Einstellungen kündbar, spätestens 24 Stunden vor Ende des Tests.", fineY: "{p} pro Jahr. Verlängert sich automatisch. Jederzeit in den Einstellungen kündbar.", fineM: "{p} pro Monat. Verlängert sich automatisch. Jederzeit in den Einstellungen kündbar.",
    restore: "Wiederherstellen", terms: "Bedingungen", privacy: "Datenschutz", restored: "Käufe wiederhergestellt", nothing: "Keine früheren Käufe gefunden.", failed: "Der Kauf wurde nicht abgeschlossen. Es wurde nichts abgebucht.", owned: "Du bist Premium. Danke!", ok: "Willkommen bei Adhani Premium!",
    web: "In der App verfügbar", manage: "Abo verwalten", tryP: "Premium gratis testen", opening: "Store wird geöffnet…", free: "Gratis-Version: heutige Gebetszeiten" },
  bn: { big: "{n} দিন বিনামূল্যে ব্যবহার করুন", t: "Adhani প্রিমিয়াম", sub: "সময়মতো নামাজের জন্য যা কিছু দরকার", f: ["অ্যাপ বন্ধ থাকলেও প্রতিটি নামাজে পূর্ণ আজান", "২১ জন কারী ও অনুবাদসহ সম্পূর্ণ কুরআন", "কিবলা কম্পাস, তাসবিহ ও দৈনিক দোয়া", "নামাজের হিসাব ও রমজান মোড", "কখনো কোনো বিজ্ঞাপন নেই"],
    year: "বার্ষিক", month: "মাসিক", trial: "{n} দিন বিনামূল্যে", perMo: "{p}/মাস", best: "সেরা মূল্য", cta: "বিনামূল্যে ট্রায়াল শুরু করুন", ctaMo: "সাবস্ক্রাইব করুন",
    fine: "{n} দিন বিনামূল্যে, তারপর বছরে {p}। স্বয়ংক্রিয়ভাবে নবায়ন হয়। ট্রায়াল শেষ হওয়ার অন্তত ২৪ ঘণ্টা আগে সেটিংস থেকে যেকোনো সময় বাতিল করুন।", fineY: "বছরে {p}। স্বয়ংক্রিয়ভাবে নবায়ন হয়। সেটিংস থেকে যেকোনো সময় বাতিল করুন।", fineM: "মাসে {p}। স্বয়ংক্রিয়ভাবে নবায়ন হয়। সেটিংস থেকে যেকোনো সময় বাতিল করুন।",
    restore: "পুনরুদ্ধার", terms: "শর্তাবলি", privacy: "গোপনীয়তা", restored: "কেনাকাটা পুনরুদ্ধার হয়েছে", nothing: "আগের কোনো কেনাকাটা পাওয়া যায়নি।", failed: "কেনাকাটা সম্পূর্ণ হয়নি। কোনো টাকা কাটা হয়নি।", owned: "আপনি প্রিমিয়াম। ধন্যবাদ!", ok: "Adhani প্রিমিয়ামে স্বাগতম!",
    web: "অ্যাপে পাওয়া যায়", manage: "সাবস্ক্রিপশন পরিচালনা", tryP: "বিনামূল্যে প্রিমিয়াম চেষ্টা করুন", opening: "স্টোর খুলছে…", free: "বিনামূল্যের সংস্করণ: আজকের নামাজের সময়" }
};
const L = () => TX[document.documentElement.lang] || TX.en;

let A = {};
try { A = JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) {}
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(A)); } catch (e) {} };
const test = /[?&]premium=prueba/.test(location.search);
const C = () => window.Capacitor;
const isNative = () => { try { return C().isNativePlatform() && C().getPlatform() === "ios"; } catch (e) { return false; } };
const PU = () => { try { return isNative() && C().Plugins.Purchases ? C().Plugins.Purchases : null; } catch (e) { return null; } };
const wait = (p, ms) => Promise.race([Promise.resolve(p), new Promise((_, no) => setTimeout(() => no(new Error("timeout")), ms))]);
const tick = () => { try { navigator.vibrate && navigator.vibrate(12); } catch (e) {} };
const $ = s => document.querySelector(s);

function toast(msg) {
  let el = document.getElementById("adsToast");
  if (!el) { el = document.createElement("div"); el.id = "adsToast"; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add("on");
  clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 3200);
}

/* ---------- RevenueCat ---------- */
let rcReady = false, pk = { year: null, month: null }, trialOk = true;
async function initPay() {
  const P = PU(); if (!P) return;
  try {
    if (!rcReady) { await wait(P.configure({ apiKey: RC_KEY }), 8000); rcReady = true; }
    try { const r = await wait(P.getCustomerInfo(), 8000); apply(r.customerInfo); } catch (e) {}
    const off = await wait(P.getOfferings(), 8000);
    const o = (off && off.all && off.all[OFFERING]) || (off && off.current);
    const list = (o && o.availablePackages) || [];
    pk.year = list.find(p => p.product && p.product.identifier === IDS.year) || list.find(p => p.packageType === "ANNUAL") || null;
    pk.month = list.find(p => p.product && p.product.identifier === IDS.month) || list.find(p => p.packageType === "MONTHLY") || null;
    if (pk.year && P.checkTrialOrIntroductoryPriceEligibility) {
      try {
        const el = await wait(P.checkTrialOrIntroductoryPriceEligibility({ productIdentifiers: [pk.year.product.identifier] }), 6000);
        const st = el && el[pk.year.product.identifier] && el[pk.year.product.identifier].status;
        trialOk = st !== 1; // 1 = ya usó la prueba
      } catch (e) {}
    }
    paintSheet(); refreshMore();
  } catch (e) {}
}
function apply(info) {
  const own = !!(info && info.entitlements && info.entitlements.active && info.entitlements.active[ENT]);
  if (own !== !!A.owned) { A.owned = own; keep(); afterChange(); }
}
function afterChange() {
  document.body.classList.toggle("pw-locked", locked());
  if (A.owned) closeSheet();
  refreshMore();
  try { window.__adhaniResched && window.__adhaniResched(); } catch (e) {}
}
const price = k => (pk[k] && pk[k].product && pk[k].product.priceString) || FALLBACK[k];
const perMonth = () => { const p = pk.year && pk.year.product; return p && p.pricePerMonthString ? p.pricePerMonthString : null; };
const days = () => {
  const ip = pk.year && pk.year.product && pk.year.product.introPrice;
  if (ip && ip.periodNumberOfUnits) { const u = String(ip.periodUnit || "DAY").toUpperCase(); return u === "WEEK" ? ip.periodNumberOfUnits * 7 : ip.periodNumberOfUnits; }
  return FALLBACK.days;
};
const hasTrial = () => trialOk && (!pk.year || !!(pk.year.product && pk.year.product.introPrice));

async function buy(k) {
  if (test && !isNative()) { await new Promise(r => setTimeout(r, 900)); A.owned = true; keep(); afterChange(); toast(L().ok); return; }
  if (!isNative()) { toast(L().web); return; }
  const P = PU(); if (!P) { toast(L().failed); return; }
  if (!rcReady || !pk[k]) { try { await wait(initPay(), 9000); } catch (e) {} }
  if (!pk[k]) { toast(L().failed); return; }
  try {
    const r = await P.purchasePackage({ aPackage: pk[k] }); apply(r.customerInfo);
    if (A.owned) toast(L().ok);
  } catch (e) { if (!(e && (e.userCancelled || e.code === "1" || e.code === 1))) toast(L().failed); }
}
async function restore() {
  if (test && !isNative()) { toast(A.owned ? L().restored : L().nothing); return; }
  if (!isNative()) { toast(L().web); return; }
  const P = PU(); if (!P) { toast(L().failed); return; }
  if (!rcReady) { try { await wait(initPay(), 9000); } catch (e) {} }
  try { const r = await wait(P.restorePurchases(), 20000); apply(r.customerInfo); toast(A.owned ? L().restored : L().nothing); } catch (e) { toast(L().failed); }
}

/* ---------- pantalla de Premium ---------- */
let sel = "year";
function closeSheet() { const s = $("#pwSheet"); if (s) { s.classList.add("out"); setTimeout(() => s.remove(), 220); } }
function sheetHTML() {
  const T = L(), tr = hasTrial(), n = days(), pm = perMonth();
  const fine = sel === "year" ? (tr ? T.fine.replace("{n}", n) : T.fineY).replace("{p}", price("year")) : T.fineM.replace("{p}", price("month"));
  return `<div class="pw-card" role="dialog" aria-modal="true" aria-labelledby="pwT">
    <button class="pw-x" data-pw="close" aria-label="✕">✕</button>
    <img src="img/icon.png" alt="" class="pw-ic"><h2 id="pwT">${T.t}</h2>
    ${tr ? `<div class="pw-big">${T.big.replace("{n}", `<b>${n}</b>`)}</div>` : ""}<p class="pw-sub">${T.sub}</p>
    <ul class="pw-f">${T.f.map(x => `<li><span>✓</span>${x}</li>`).join("")}</ul>
    <div class="pw-plans">
      <button class="pw-plan${sel === "year" ? " on" : ""}" data-pw="year"><em>${tr ? T.trial.replace("{n}", n) : T.best}</em>
        <b>${T.year}</b><span>${price("year")}</span>${pm ? `<small>${T.perMo.replace("{p}", pm)}</small>` : ""}</button>
      <button class="pw-plan${sel === "month" ? " on" : ""}" data-pw="month"><b>${T.month}</b><span>${price("month")}</span><small>&nbsp;</small></button>
    </div>
    <button class="pw-cta" data-pw="buy">${sel === "year" && tr ? T.cta + `<small>${T.trial.replace("{n}", n)}</small>` : T.ctaMo}</button>
    <p class="pw-fine">${fine}</p>
    <div class="pw-links"><button data-pw="restore">${T.restore}</button><a href="${TERMS}" target="_blank" rel="noopener">${T.terms}</a><a href="privacy.html">${T.privacy}</a></div>
  </div>`;
}
function paintSheet() { const s = $("#pwSheet"); if (s && !s.classList.contains("busy")) s.innerHTML = sheetHTML(); }
function offer() {
  if (A.owned || $("#pwSheet")) return;
  const s = document.createElement("div"); s.id = "pwSheet"; s.innerHTML = sheetHTML();
  document.body.appendChild(s);
  setTimeout(() => s.classList.add("xon"), 1500); // la cruz aparece al segundo y medio
  s.addEventListener("click", async e => {
    const b = e.target.closest("[data-pw]"); if (!b || s.classList.contains("busy")) return;
    tick(); const a = b.dataset.pw;
    if (a === "close") { closeSheet(); goHome(); }
    else if (a === "year" || a === "month") { sel = a; paintSheet(); }
    else if (a === "buy") {
      s.classList.add("busy"); b.textContent = L().opening;
      try { await buy(sel); } finally { s.classList.remove("busy"); if (document.body.contains(s)) paintSheet(); }
    } else if (a === "restore") {
      s.classList.add("busy");
      try { await restore(); } finally { s.classList.remove("busy"); }
    }
  });
}
function goHome() { const h = $(".tabs button[data-tab=home]"); if (h && !h.classList.contains("on")) h.click(); }

/* ---------- qué queda bloqueado ---------- */
const locked = () => !A.owned;
window.__adhaniLocked = locked;
document.addEventListener("click", e => {
  if (!locked() || !e.target.closest) return;
  if (e.target.closest(FREE)) return;
  const onHome = e.target.closest("#s-home");
  if (onHome && !e.target.closest("button, a, [data-go], [role=button], input, select")) return; // mirar Inicio es libre
  e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
  offer();
}, true);

/* ---------- filas en "Más" ---------- */
function moreHTML() {
  const T = L();
  if (A.owned) return `<div class="set ads-set"><div><span class="k">${T.owned}</span><span class="v">✓</span></div>
    ${isNative() ? `<a href="${MANAGE}" target="_blank" rel="noopener"><span class="k">${T.manage}</span><span class="v">›</span></a>` : ""}</div>`;
  return `<div class="set ads-set">
    <button data-pwm="offer"><span class="k">⭐ ${T.tryP}<small class="ads-left">${T.free}</small></span><span class="v">›</span></button>
    <button data-pwm="restore"><span class="k">${T.restore}</span><span class="v">›</span></button></div>`;
}
function refreshMore() { const el = document.getElementById("adsMore"); if (el) el.innerHTML = moreHTML(); }
document.addEventListener("click", e => {
  const b = e.target.closest && e.target.closest("[data-pwm]"); if (!b) return;
  tick(); if (b.dataset.pwm === "offer") offer(); else restore();
});
function onShow() { refreshMore(); }

window.AdhaniAds = { onShow, moreHTML, refreshMore, restore, buy: () => offer(), state: () => Object.assign({}, A, { locked: locked() }) };

/* ---------- arranque: al abrir la app, Premium aparece apenas termina la bienvenida ---------- */
let shown = false;
function maybeOffer() {
  if (shown || A.owned) return;
  const onb = $("#onb"), tabs = $("#tabs");
  if ((onb && !onb.hidden) || !tabs || tabs.hidden) return;
  shown = true; goHome(); setTimeout(offer, 700);
}
function boot() {
  document.body.classList.toggle("pw-locked", locked());
  initPay().finally(() => { document.body.classList.toggle("pw-locked", locked()); maybeOffer(); });
  new MutationObserver(maybeOffer).observe(document.body, { attributes: true, subtree: true, attributeFilter: ["hidden"] });
  setTimeout(maybeOffer, 1200);
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
