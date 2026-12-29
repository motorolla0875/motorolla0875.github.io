// Solo en la extensión de Chrome: los juegos que no vienen acá aparecen con candado
// y al tocarlos invitan a jugar todos en la app de Android.
(() => {
  const BLOQUEADOS = /*BLOQUEADOS*/[];
  const PLAY_URL = /*PLAY_URL*/"";
  const TOTAL = /*N_TOTAL*/0;
  const TX = {
    en: ["More games in the app", "Play all {n} games in the Offline Games app for Android, also without internet.", "Get it on Google Play", "Coming soon to Google Play", "OK"],
    es: ["Más juegos en la app", "Jugá los {n} juegos en la app Offline Games para Android, también sin internet.", "Descargar en Google Play", "Muy pronto en Google Play", "OK"],
    pt: ["Mais jogos no app", "Jogue os {n} jogos no app Offline Games para Android, também sem internet.", "Baixar no Google Play", "Em breve no Google Play", "OK"],
    fr: ["Plus de jeux dans l'appli", "Jouez aux {n} jeux dans l'appli Offline Games pour Android, même sans internet.", "Disponible sur Google Play", "Bientôt sur Google Play", "OK"],
    de: ["Mehr Spiele in der App", "Spiele alle {n} Spiele in der App Offline Games für Android, auch ohne Internet.", "Jetzt bei Google Play", "Bald bei Google Play", "OK"],
    it: ["Altri giochi nell'app", "Gioca a tutti i {n} giochi nell'app Offline Games per Android, anche senza internet.", "Disponibile su Google Play", "Presto su Google Play", "OK"],
    ru: ["Больше игр в приложении", "Играйте во все {n} игр в приложении Offline Games для Android, даже без интернета.", "Скачать в Google Play", "Скоро в Google Play", "OK"],
    tr: ["Uygulamada daha fazla oyun", "{n} oyunun hepsini Android için Offline Games uygulamasında internetsiz oyna.", "Google Play'den indir", "Yakında Google Play'de", "Tamam"],
    ar: ["المزيد من الألعاب في التطبيق", "العب كل الألعاب الـ {n} في تطبيق Offline Games لأندرويد، حتى بدون إنترنت.", "احصل عليه من Google Play", "قريبًا على Google Play", "حسنًا"],
    id: ["Lebih banyak game di aplikasi", "Mainkan semua {n} game di aplikasi Offline Games untuk Android, tanpa internet juga.", "Dapatkan di Google Play", "Segera di Google Play", "OK"],
    ko: ["앱에서 더 많은 게임", "Android용 Offline Games 앱에서 {n}개 게임을 모두 인터넷 없이 즐기세요.", "Google Play에서 다운로드", "Google Play 출시 예정", "확인"],
    ja: ["アプリでもっと遊べる", "Android 用 Offline Games アプリで {n} 種類のゲームをすべて、ネットなしで遊べます。", "Google Play で手に入れよう", "Google Play で近日公開", "OK"],
    zh: ["应用中有更多游戏", "在 Android 版 Offline Games 应用中畅玩全部 {n} 款游戏，无需网络。", "在 Google Play 下载", "即将登陆 Google Play", "好"],
    hi: ["ऐप में और गेम", "Android के लिए Offline Games ऐप में सभी {n} गेम बिना इंटरनेट के खेलें।", "Google Play पर पाएं", "जल्द Google Play पर", "ठीक है"],
  };
  const L = () => { const l = (typeof App !== "undefined" && App.idioma) || navigator.language || "en"; const c = String(l).toLowerCase().slice(0, 2); return TX[c] ? c : "en"; };
  BLOQUEADOS.forEach((j) => App.registrar({ id: j.id, nombre: { en: j.en }, bloqueado: true }));
  window.extPromo = (j) => {
    const t = TX[L()];
    let v = document.getElementById("ext-promo");
    if (!v) { v = document.createElement("div"); v.id = "ext-promo"; document.body.appendChild(v); }
    v.innerHTML = "";
    const caja = document.createElement("div"); caja.className = "ext-caja";
    const ic = document.createElement("img"); ic.src = "img/iconos/" + j.id + ".svg"; ic.className = "ext-ic";
    const h = document.createElement("h3"); h.textContent = j.en;
    const s = document.createElement("p"); s.className = "ext-sub"; s.textContent = t[0];
    const p = document.createElement("p"); p.textContent = t[1].replace("{n}", TOTAL + "+");
    const b = document.createElement("button"); b.className = "ext-play";
    if (PLAY_URL) { b.textContent = t[2]; b.onclick = () => window.open(PLAY_URL, "_blank"); }
    else { b.textContent = t[3]; b.disabled = true; }
    const ok = document.createElement("button"); ok.className = "ext-ok"; ok.textContent = t[4];
    ok.onclick = () => v.classList.remove("ver");
    v.onclick = (e) => { if (e.target === v) v.classList.remove("ver"); };
    caja.append(ic, h, s, p, b, ok); v.appendChild(caja);
    requestAnimationFrame(() => v.classList.add("ver"));
  };
})();
