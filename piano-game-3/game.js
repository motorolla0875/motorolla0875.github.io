// Piano Game 3: Music Game — prototipo web
// Modo 1: teclas que bajan en 4 columnas (estilo Magic Tiles). Modo 2: pista con perspectiva (estilo Guitar Hero).
(function () {
  'use strict';
  const $ = s => document.querySelector(s);
  const cv = $('#cv'), ctx = cv.getContext('2d');
  const SONGS = window.PG3_SONGS;
  const COLORS = ['#ff3df0', '#3cf0ff', '#ffd24a', '#7dff6b'];
  const GCOL = ['#ff3b3b', '#35e05a', '#38b6ff', '#ffd23a']; // modo guitarra (sección bandas)
  const PCOL = ['#ffcf4a', '#8fe3ff', '#b47cff', '#ff7eb6']; // sección Piano (notas de cristal)
  function LC(i) { return G && (G.gtr || G.metal) ? GCOL[i] : G && G.piano ? PCOL[i] : COLORS[i]; }
  let gtrPrevMode = null;
  const GEM_LANE = ['pink', 'cyan', 'amber', 'lime'], GEM = {};
  ['pink', 'cyan', 'amber', 'lime', 'gold'].forEach(k => { const im = new Image(); im.src = 'img/gem_' + k + '.png'; GEM[k] = im; });
  // margen de audio más grande: evita que la música se corte en tablets y celus lentos
  try { Tone.setContext(new Tone.Context({ latencyHint: 'balanced', lookAhead: 0.12 })); } catch (e) {}
  const LEAD = 3.4;                       // segundos antes de la primera nota (entra la cuenta 3-2-1-GO)
  const CD_GO = 2.918, CD_AT = [0, 0.986, 1.872, 2.918];
  const WIN = { perfect: 0.055, great: 0.1, good: 0.16 };
  const AUTO = /[?&]auto=1/.test(location.search); // juega solo (para capturas y pruebas)

  // ---------- idioma ----------
  // idioma automático según el teléfono; si no está, inglés
  const LANGS = ['es', 'en', 'pt', 'fr', 'de', 'it', 'ru', 'tr', 'ar', 'id', 'ko'];
  const L = (() => { try { const f = JSON.parse(localStorage.getItem('pg3_lang') || 'null'); if (f && LANGS.includes(f)) return f; } catch (e) {}
    const ls = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'en']);
    for (const x of ls) { let c = String(x || '').toLowerCase().slice(0, 2); if (c === 'in') c = 'id'; if (LANGS.includes(c)) return c; } return 'en'; })();
  try { document.documentElement.lang = L; } catch (e) {}
  const LANG_NAMES = [['es', 'Español'], ['en', 'English'], ['pt', 'Português'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'], ['ru', 'Русский'], ['tr', 'Türkçe'], ['ar', 'العربية'], ['id', 'Bahasa Indonesia'], ['ko', '한국어']];
  const TX = {
    es: { mode1: 'Modo 1 · Teclas', mode2: 'Modo 2 · Pista', mode3: 'Modo 3 · Espacio', play: 'JUGAR', loading: 'Cargando piano…', download: 'Descargando canción', clearShort: '¡CANCIÓN COMPLETADA!', failShort: '¡CASI! PROBÁ OTRA VEZ', next: 'Siguiente', music: 'Música', secRitmo: '🎵 RITMO', secPiano: '🎹 PIANO', noNet: 'No se pudo descargar. Revisá tu conexión a internet.', retry: 'Otra vez', menu: 'Canciones',
      perfect: 'PERFECTO', great: 'GENIAL', good: 'BIEN', miss: 'FALLO', combo: 'COMBO', fail: '¡Casi! Probá otra vez', clear: '¡Canción completada!',
      maxc: 'Combo máximo', credit: 'Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)', tap: 'Tocá para empezar', d: ['Fácil', 'Normal', 'Difícil'], power: 'PODER', fever: 'FEVER', worlds: 'Mundos', soon: 'Próximamente', need: 'Necesitás {n} ★', daily: 'Desafío del día', dailyGoal: 'Conseguí {n} ★ en', dailyDone: '¡Desafío cumplido! +100', reward: 'Premio', fullCombo: '¡Sin fallos!', newBest: '¡Nuevo récord!', pause: 'Pausa', cont: 'Seguir', revive: '¿Seguir jugando?', video: 'Ver video', coins50: '50 monedas', noThanks: 'No, gracias', ad: 'Anuncio…', settings: 'Configuración', vib: 'Vibración', vibOpts: ['Apagada', 'Baja', 'Media', 'Alta'], sfxVol: 'Efectos', musVol: 'Música', kickVol: 'Bombo', modeL: 'Estilo de juego', close: 'Listo', unlockFor: 'Abrir por {n}' },
    en: { mode1: 'Mode 1 · Tiles', mode2: 'Mode 2 · Track', mode3: 'Mode 3 · Space', play: 'PLAY', loading: 'Loading piano…', download: 'Downloading song', clearShort: 'SONG COMPLETE!', failShort: 'SO CLOSE! TRY AGAIN', next: 'Next', music: 'Music', secRitmo: '🎵 RHYTHM', secPiano: '🎹 PIANO', noNet: 'Could not download. Check your internet connection.', retry: 'Retry', menu: 'Songs',
      perfect: 'PERFECT', great: 'GREAT', good: 'GOOD', miss: 'MISS', combo: 'COMBO', fail: 'So close! Try again', clear: 'Song cleared!',
      maxc: 'Max combo', credit: 'Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)', tap: 'Tap to start', d: ['Easy', 'Normal', 'Hard'], power: 'POWER', fever: 'FEVER', worlds: 'Worlds', soon: 'Coming soon', need: 'Need {n} ★', daily: 'Daily challenge', dailyGoal: 'Get {n} ★ on', dailyDone: 'Challenge done! +100', reward: 'Reward', fullCombo: 'Full combo!', newBest: 'New record!', pause: 'Paused', cont: 'Continue', revive: 'Keep playing?', video: 'Watch video', coins50: '50 coins', noThanks: 'No, thanks', ad: 'Ad…', settings: 'Settings', vib: 'Vibration', vibOpts: ['Off', 'Low', 'Medium', 'High'], sfxVol: 'Effects', musVol: 'Music', kickVol: 'Kick drum', modeL: 'Game style', close: 'Done', unlockFor: 'Unlock for {n}' },
    pt: { mode1: 'Modo 1 · Teclas', mode2: 'Modo 2 · Pista', mode3: 'Modo 3 · Espaço', play: 'JOGAR', loading: 'Carregando piano…', download: 'Baixando música', clearShort: 'MÚSICA COMPLETA!', failShort: 'QUASE! TENTE DE NOVO', next: 'Próxima', music: 'Música', secRitmo: '🎵 RITMO', secPiano: '🎹 PIANO', noNet: 'Não foi possível baixar. Verifique sua conexão com a internet.', retry: 'De novo', menu: 'Músicas',
      perfect: 'PERFEITO', great: 'ÓTIMO', good: 'BOM', miss: 'ERROU', combo: 'COMBO', fail: 'Quase! Tente de novo', clear: 'Música concluída!',
      maxc: 'Combo máximo', credit: 'Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)', tap: 'Toque para começar', d: ['Fácil', 'Normal', 'Difícil'], power: 'PODER', fever: 'FEVER', worlds: 'Mundos', soon: 'Em breve', need: 'Precisa de {n} ★', daily: 'Desafio do dia', dailyGoal: 'Consiga {n} ★ em', dailyDone: 'Desafio cumprido! +100', reward: 'Prêmio', fullCombo: 'Sem erros!', newBest: 'Novo recorde!', pause: 'Pausa', cont: 'Continuar', revive: 'Continuar jogando?', video: 'Ver vídeo', coins50: '50 moedas', noThanks: 'Não, obrigado', ad: 'Anúncio…', settings: 'Configurações', vib: 'Vibração', vibOpts: ['Desligada', 'Baixa', 'Média', 'Alta'], sfxVol: 'Efeitos', musVol: 'Música', kickVol: 'Bumbo', modeL: 'Estilo de jogo', close: 'Pronto', unlockFor: 'Abrir por {n}' },
    fr: {"mode1": "Mode 1 · Touches", "mode2": "Mode 2 · Piste", "mode3": "Mode 3 · Espace", "play": "JOUER", "loading": "Chargement du piano…", "download": "Téléchargement de la chanson", "clearShort": "CHANSON TERMINÉE !", "failShort": "PRESQUE ! RÉESSAIE", "next": "Suivante", "music": "Musique", "secRitmo": "🎵 RYTHME", "secPiano": "🎹 PIANO", "noNet": "Téléchargement impossible. Vérifie ta connexion internet.", "retry": "Réessayer", "menu": "Chansons", "perfect": "PARFAIT", "great": "SUPER", "good": "BIEN", "miss": "RATÉ", "combo": "COMBO", "fail": "Presque ! Réessaie", "clear": "Chanson terminée !", "maxc": "Combo max", "tap": "Touche pour commencer", "d": ["Facile", "Normal", "Difficile"], "power": "POUVOIR", "fever": "FEVER", "worlds": "Mondes", "soon": "Bientôt", "need": "Il faut {n} ★", "daily": "Défi du jour", "dailyGoal": "Obtiens {n} ★ sur", "dailyDone": "Défi réussi ! +100", "reward": "Récompense", "fullCombo": "Sans faute !", "newBest": "Nouveau record !", "pause": "Pause", "cont": "Continuer", "revive": "Continuer à jouer ?", "video": "Voir la vidéo", "coins50": "50 pièces", "noThanks": "Non, merci", "ad": "Pub…", "settings": "Paramètres", "vib": "Vibration", "vibOpts": ["Désactivée", "Faible", "Moyenne", "Forte"], "sfxVol": "Effets", "musVol": "Musique", "kickVol": "Grosse caisse", "modeL": "Style de jeu", "close": "OK", "unlockFor": "Débloquer pour {n}", "credit": "Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)"},
    de: {"mode1": "Modus 1 · Tasten", "mode2": "Modus 2 · Strecke", "mode3": "Modus 3 · Weltraum", "play": "SPIELEN", "loading": "Klavier wird geladen…", "download": "Song wird geladen", "clearShort": "SONG GESCHAFFT!", "failShort": "FAST! VERSUCH ES NOCHMAL", "next": "Weiter", "music": "Musik", "secRitmo": "🎵 RHYTHMUS", "secPiano": "🎹 KLAVIER", "noNet": "Download fehlgeschlagen. Prüfe deine Internetverbindung.", "retry": "Erneut versuchen", "menu": "Songs", "perfect": "PERFEKT", "great": "SUPER", "good": "GUT", "miss": "DANEBEN", "combo": "COMBO", "fail": "Fast! Versuch es nochmal", "clear": "Song geschafft!", "maxc": "Max. Combo", "tap": "Tippen zum Starten", "d": ["Leicht", "Normal", "Schwer"], "power": "POWER", "fever": "FEVER", "worlds": "Welten", "soon": "Demnächst", "need": "{n} ★ nötig", "daily": "Tagesaufgabe", "dailyGoal": "Hol dir {n} ★ in", "dailyDone": "Aufgabe geschafft! +100", "reward": "Belohnung", "fullCombo": "Fehlerfrei!", "newBest": "Neuer Rekord!", "pause": "Pause", "cont": "Weiter", "revive": "Weiterspielen?", "video": "Video ansehen", "coins50": "50 Münzen", "noThanks": "Nein, danke", "ad": "Werbung…", "settings": "Einstellungen", "vib": "Vibration", "vibOpts": ["Aus", "Schwach", "Mittel", "Stark"], "sfxVol": "Effekte", "musVol": "Musik", "kickVol": "Bassdrum", "modeL": "Spielstil", "close": "Fertig", "unlockFor": "Freischalten für {n}", "credit": "Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)"},
    it: {"mode1": "Modalità 1 · Tasti", "mode2": "Modalità 2 · Pista", "mode3": "Modalità 3 · Spazio", "play": "GIOCA", "loading": "Caricamento piano…", "download": "Download della canzone", "clearShort": "CANZONE COMPLETATA!", "failShort": "QUASI! RIPROVA", "next": "Avanti", "music": "Musica", "secRitmo": "🎵 RITMO", "secPiano": "🎹 PIANO", "noNet": "Download non riuscito. Controlla la connessione a internet.", "retry": "Riprova", "menu": "Canzoni", "perfect": "PERFETTO", "great": "OTTIMO", "good": "BENE", "miss": "MANCATO", "combo": "COMBO", "fail": "Quasi! Riprova", "clear": "Canzone completata!", "maxc": "Combo massima", "tap": "Tocca per iniziare", "d": ["Facile", "Normale", "Difficile"], "power": "POTERE", "fever": "FEVER", "worlds": "Mondi", "soon": "Prossimamente", "need": "Servono {n} ★", "daily": "Sfida del giorno", "dailyGoal": "Ottieni {n} ★ in", "dailyDone": "Sfida completata! +100", "reward": "Premio", "fullCombo": "Nessun errore!", "newBest": "Nuovo record!", "pause": "Pausa", "cont": "Continua", "revive": "Continuare a giocare?", "video": "Guarda il video", "coins50": "50 monete", "noThanks": "No, grazie", "ad": "Pubblicità…", "settings": "Impostazioni", "vib": "Vibrazione", "vibOpts": ["Spenta", "Bassa", "Media", "Alta"], "sfxVol": "Effetti", "musVol": "Musica", "kickVol": "Grancassa", "modeL": "Stile di gioco", "close": "Fatto", "unlockFor": "Sblocca per {n}", "credit": "Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)"},
    ru: {"mode1": "Режим 1 · Плитки", "mode2": "Режим 2 · Трасса", "mode3": "Режим 3 · Космос", "play": "ИГРАТЬ", "loading": "Загрузка пианино…", "download": "Загрузка песни", "clearShort": "ПЕСНЯ ПРОЙДЕНА!", "failShort": "ПОЧТИ! ПОПРОБУЙ ЕЩЁ", "next": "Далее", "music": "Музыка", "secRitmo": "🎵 РИТМ", "secPiano": "🎹 ПИАНИНО", "noNet": "Не удалось загрузить. Проверь подключение к интернету.", "retry": "Повторить", "menu": "Песни", "perfect": "ИДЕАЛЬНО", "great": "ОТЛИЧНО", "good": "ХОРОШО", "miss": "МИМО", "combo": "КОМБО", "fail": "Почти! Попробуй ещё", "clear": "Песня пройдена!", "maxc": "Макс. комбо", "tap": "Нажми, чтобы начать", "d": ["Легко", "Нормально", "Сложно"], "power": "СИЛА", "fever": "FEVER", "worlds": "Миры", "soon": "Скоро", "need": "Нужно {n} ★", "daily": "Задание дня", "dailyGoal": "Получи {n} ★ в", "dailyDone": "Задание выполнено! +100", "reward": "Награда", "fullCombo": "Без ошибок!", "newBest": "Новый рекорд!", "pause": "Пауза", "cont": "Продолжить", "revive": "Продолжить игру?", "video": "Смотреть видео", "coins50": "50 монет", "noThanks": "Нет, спасибо", "ad": "Реклама…", "settings": "Настройки", "vib": "Вибрация", "vibOpts": ["Выкл.", "Слабая", "Средняя", "Сильная"], "sfxVol": "Эффекты", "musVol": "Музыка", "kickVol": "Бочка", "modeL": "Стиль игры", "close": "Готово", "unlockFor": "Открыть за {n}", "credit": "Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)"},
    tr: {"mode1": "Mod 1 · Tuşlar", "mode2": "Mod 2 · Pist", "mode3": "Mod 3 · Uzay", "play": "OYNA", "loading": "Piyano yükleniyor…", "download": "Şarkı indiriliyor", "clearShort": "ŞARKI TAMAMLANDI!", "failShort": "ÇOK YAKLAŞTIN! TEKRAR DENE", "next": "Sonraki", "music": "Müzik", "secRitmo": "🎵 RİTİM", "secPiano": "🎹 PİYANO", "noNet": "İndirilemedi. İnternet bağlantını kontrol et.", "retry": "Tekrar dene", "menu": "Şarkılar", "perfect": "MÜKEMMEL", "great": "HARİKA", "good": "İYİ", "miss": "KAÇTI", "combo": "KOMBO", "fail": "Çok yaklaştın! Tekrar dene", "clear": "Şarkı tamamlandı!", "maxc": "Maks. kombo", "tap": "Başlamak için dokun", "d": ["Kolay", "Normal", "Zor"], "power": "GÜÇ", "fever": "FEVER", "worlds": "Dünyalar", "soon": "Yakında", "need": "{n} ★ gerekli", "daily": "Günün görevi", "dailyGoal": "Şu şarkıda {n} ★ al:", "dailyDone": "Görev tamam! +100", "reward": "Ödül", "fullCombo": "Hatasız!", "newBest": "Yeni rekor!", "pause": "Duraklatıldı", "cont": "Devam", "revive": "Oynamaya devam?", "video": "Video izle", "coins50": "50 jeton", "noThanks": "Hayır, teşekkürler", "ad": "Reklam…", "settings": "Ayarlar", "vib": "Titreşim", "vibOpts": ["Kapalı", "Düşük", "Orta", "Yüksek"], "sfxVol": "Efektler", "musVol": "Müzik", "kickVol": "Bas davul", "modeL": "Oyun stili", "close": "Tamam", "unlockFor": "{n} ile aç", "credit": "Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)"},
    ar: {"mode1": "الوضع 1 · المفاتيح", "mode2": "الوضع 2 · المسار", "mode3": "الوضع 3 · الفضاء", "play": "العب", "loading": "جارٍ تحميل البيانو…", "download": "جارٍ تنزيل الأغنية", "clearShort": "اكتملت الأغنية!", "failShort": "اقتربت! حاول مجددًا", "next": "التالي", "music": "الموسيقى", "secRitmo": "🎵 إيقاع", "secPiano": "🎹 بيانو", "noNet": "تعذّر التنزيل. تحقّق من اتصالك بالإنترنت.", "retry": "إعادة المحاولة", "menu": "الأغاني", "perfect": "ممتاز", "great": "رائع", "good": "جيد", "miss": "فاتتك", "combo": "كومبو", "fail": "اقتربت! حاول مجددًا", "clear": "اكتملت الأغنية!", "maxc": "أعلى كومبو", "tap": "انقر للبدء", "d": ["سهل", "عادي", "صعب"], "power": "القوة", "fever": "FEVER", "worlds": "العوالم", "soon": "قريبًا", "need": "تحتاج {n} ★", "daily": "تحدي اليوم", "dailyGoal": "احصل على {n} ★ في", "dailyDone": "تم التحدي! +100", "reward": "الجائزة", "fullCombo": "بدون أخطاء!", "newBest": "رقم قياسي جديد!", "pause": "إيقاف مؤقت", "cont": "متابعة", "revive": "هل تريد مواصلة اللعب؟", "video": "شاهد الفيديو", "coins50": "50 عملة", "noThanks": "لا، شكرًا", "ad": "إعلان…", "settings": "الإعدادات", "vib": "الاهتزاز", "vibOpts": ["إيقاف", "منخفض", "متوسط", "عالٍ"], "sfxVol": "المؤثرات", "musVol": "الموسيقى", "kickVol": "الطبل", "modeL": "أسلوب اللعب", "close": "تم", "unlockFor": "افتح مقابل {n}", "credit": "Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)"},
    id: {"mode1": "Mode 1 · Tuts", "mode2": "Mode 2 · Lintasan", "mode3": "Mode 3 · Luar Angkasa", "play": "MAIN", "loading": "Memuat piano…", "download": "Mengunduh lagu", "clearShort": "LAGU SELESAI!", "failShort": "HAMPIR! COBA LAGI", "next": "Berikutnya", "music": "Musik", "secRitmo": "🎵 RITME", "secPiano": "🎹 PIANO", "noNet": "Gagal mengunduh. Periksa koneksi internetmu.", "retry": "Coba lagi", "menu": "Lagu", "perfect": "SEMPURNA", "great": "HEBAT", "good": "BAGUS", "miss": "MELESET", "combo": "KOMBO", "fail": "Hampir! Coba lagi", "clear": "Lagu selesai!", "maxc": "Kombo maks", "tap": "Ketuk untuk mulai", "d": ["Mudah", "Normal", "Sulit"], "power": "KEKUATAN", "fever": "FEVER", "worlds": "Dunia", "soon": "Segera hadir", "need": "Butuh {n} ★", "daily": "Tantangan harian", "dailyGoal": "Dapatkan {n} ★ di", "dailyDone": "Tantangan selesai! +100", "reward": "Hadiah", "fullCombo": "Tanpa salah!", "newBest": "Rekor baru!", "pause": "Jeda", "cont": "Lanjut", "revive": "Lanjut main?", "video": "Tonton video", "coins50": "50 koin", "noThanks": "Tidak, terima kasih", "ad": "Iklan…", "settings": "Pengaturan", "vib": "Getaran", "vibOpts": ["Mati", "Rendah", "Sedang", "Tinggi"], "sfxVol": "Efek", "musVol": "Musik", "kickVol": "Bass drum", "modeL": "Gaya bermain", "close": "Selesai", "unlockFor": "Buka dengan {n}", "credit": "Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)"},
    ko: {"mode1": "모드 1 · 타일", "mode2": "모드 2 · 트랙", "mode3": "모드 3 · 우주", "play": "플레이", "loading": "피아노 불러오는 중…", "download": "노래 다운로드 중", "clearShort": "노래 클리어!", "failShort": "아깝다! 다시 도전", "next": "다음", "music": "음악", "secRitmo": "🎵 리듬", "secPiano": "🎹 피아노", "noNet": "다운로드하지 못했어요. 인터넷 연결을 확인하세요.", "retry": "다시 시도", "menu": "노래", "perfect": "퍼펙트", "great": "그레이트", "good": "굿", "miss": "미스", "combo": "콤보", "fail": "아깝다! 다시 도전", "clear": "노래 클리어!", "maxc": "최대 콤보", "tap": "터치해서 시작", "d": ["쉬움", "보통", "어려움"], "power": "파워", "fever": "FEVER", "worlds": "월드", "soon": "곧 공개", "need": "별 {n}개 필요", "daily": "오늘의 도전", "dailyGoal": "별 {n}개 획득:", "dailyDone": "도전 완료! +100", "reward": "보상", "fullCombo": "노미스!", "newBest": "신기록!", "pause": "일시정지", "cont": "계속", "revive": "계속 플레이할까요?", "video": "영상 보기", "coins50": "코인 50개", "noThanks": "괜찮아요", "ad": "광고…", "settings": "설정", "vib": "진동", "vibOpts": ["끔", "약하게", "보통", "강하게"], "sfxVol": "효과음", "musVol": "음악", "kickVol": "킥 드럼", "modeL": "게임 스타일", "close": "완료", "unlockFor": "{n}에 잠금 해제", "credit": "Piano: Salamander Grand Piano (Alexander Holm, CC BY 3.0)"}
  }[L];
  const WN = {"Neon City": {"fr": "Ville Néon", "de": "Neonstadt", "it": "Città Neon", "ru": "Неоновый город", "tr": "Neon Şehir", "ar": "مدينة النيون", "id": "Kota Neon", "ko": "네온 시티"}, "Crystal Classics": {"fr": "Classiques de Cristal", "de": "Kristall-Klassiker", "it": "Classici di Cristallo", "ru": "Хрустальная классика", "tr": "Kristal Klasikler", "ar": "كلاسيكيات الكريستال", "id": "Klasik Kristal", "ko": "크리스털 클래식"}, "Pop Avenue": {"fr": "Avenue Pop", "de": "Pop-Allee", "it": "Viale Pop", "ru": "Поп-авеню", "tr": "Pop Caddesi", "ar": "شارع البوب", "id": "Jalan Pop", "ko": "팝 애비뉴"}, "Laser Club": {"fr": "Laser Club", "de": "Laser Club", "it": "Laser Club", "ru": "Лазерный клуб", "tr": "Lazer Kulüp", "ar": "نادي الليزر", "id": "Klub Laser", "ko": "레이저 클럽"}, "Latin Fiesta": {"fr": "Fiesta Latina", "de": "Latin Fiesta", "it": "Fiesta Latina", "ru": "Латинская фиеста", "tr": "Latin Fiesta", "ar": "فييستا لاتينية", "id": "Fiesta Latin", "ko": "라틴 피에스타"}, "Garage Rock": {"fr": "Garage Rock", "de": "Garage Rock", "it": "Garage Rock", "ru": "Гаражный рок", "tr": "Garaj Rock", "ar": "روك الكراج", "id": "Garage Rock", "ko": "개러지 록"}, "Big Festival": {"fr": "Grand Festival", "de": "Großes Festival", "it": "Grande Festival", "ru": "Большой фестиваль", "tr": "Büyük Festival", "ar": "المهرجان الكبير", "id": "Festival Besar", "ko": "빅 페스티벌"}, "Summer Party": {"fr": "Fête d'Été", "de": "Sommerparty", "it": "Festa d'Estate", "ru": "Летняя вечеринка", "tr": "Yaz Partisi", "ar": "حفلة الصيف", "id": "Pesta Musim Panas", "ko": "썸머 파티"}, "Hip Hop Street": {"fr": "Rue Hip Hop", "de": "Hip-Hop-Straße", "it": "Strada Hip Hop", "ru": "Хип-хоп улица", "tr": "Hip Hop Sokağı", "ar": "شارع الهيب هوب", "id": "Jalan Hip Hop", "ko": "힙합 스트리트"}, "Carnival": {"fr": "Carnaval", "de": "Karneval", "it": "Carnevale", "ru": "Карнавал", "tr": "Karnaval", "ar": "الكرنفال", "id": "Karnaval", "ko": "카니발"}, "Rock Arena": {"fr": "Arène Rock", "de": "Rock-Arena", "it": "Arena Rock", "ru": "Рок-арена", "tr": "Rock Arena", "ar": "ساحة الروك", "id": "Arena Rock", "ko": "록 아레나"}, "Steel Forge": {"fr": "Forge d'Acier", "de": "Stahlschmiede", "it": "Forgia d'Acciaio", "ru": "Стальная кузница", "tr": "Çelik Demirhane", "ar": "مصهر الفولاذ", "id": "Tempa Baja", "ko": "강철 대장간"}, "Galaxy": {"fr": "Galaxie", "de": "Galaxie", "it": "Galassia", "ru": "Галактика", "tr": "Galaksi", "ar": "المجرة", "id": "Galaksi", "ko": "갤럭시"}, "Pop Star": {"fr": "Pop Star", "de": "Popstar", "it": "Pop Star", "ru": "Поп-звезда", "tr": "Pop Yıldızı", "ar": "نجم البوب", "id": "Bintang Pop", "ko": "팝스타"}, "Urban Rooftop": {"fr": "Toit Urbain", "de": "Stadtdach", "it": "Tetto Urbano", "ru": "Городская крыша", "tr": "Şehir Çatısı", "ar": "سطح المدينة", "id": "Atap Kota", "ko": "어반 루프탑"}, "Volcano Rock": {"fr": "Rock Volcan", "de": "Vulkan-Rock", "it": "Rock Vulcano", "ru": "Вулканический рок", "tr": "Volkan Rock", "ar": "روك البركان", "id": "Rock Gunung Api", "ko": "볼케이노 록"}, "Thunder Mountain": {"fr": "Montagne du Tonnerre", "de": "Donnerberg", "it": "Monte del Tuono", "ru": "Гора грома", "tr": "Gök Gürültüsü Dağı", "ar": "جبل الرعد", "id": "Gunung Petir", "ko": "천둥 산"}, "Night Beach": {"fr": "Plage de Nuit", "de": "Nachtstrand", "it": "Spiaggia di Notte", "ru": "Ночной пляж", "tr": "Gece Plajı", "ar": "شاطئ الليل", "id": "Pantai Malam", "ko": "나이트 비치"}, "Dragon Fire": {"fr": "Feu de Dragon", "de": "Drachenfeuer", "it": "Fuoco di Drago", "ru": "Драконий огонь", "tr": "Ejderha Ateşi", "ar": "نار التنين", "id": "Api Naga", "ko": "드래곤 파이어"}, "First Notes": {"fr": "Premières Notes", "de": "Erste Noten", "it": "Prime Note", "ru": "Первые ноты", "tr": "İlk Notalar", "ar": "النغمات الأولى", "id": "Nada Pertama", "ko": "첫 음표"}, "Little Pianists": {"fr": "Petits Pianistes", "de": "Kleine Pianisten", "it": "Piccoli Pianisti", "ru": "Юные пианисты", "tr": "Küçük Piyanistler", "ar": "عازفون صغار", "id": "Pianis Cilik", "ko": "꼬마 피아니스트"}, "Great Classics": {"fr": "Grands Classiques", "de": "Große Klassiker", "it": "Grandi Classici", "ru": "Великая классика", "tr": "Büyük Klasikler", "ar": "الكلاسيكيات الكبرى", "id": "Klasik Hebat", "ko": "위대한 클래식"}, "Romantic Night": {"fr": "Nuit Romantique", "de": "Romantische Nacht", "it": "Notte Romantica", "ru": "Романтическая ночь", "tr": "Romantik Gece", "ar": "ليلة رومانسية", "id": "Malam Romantis", "ko": "로맨틱 나이트"}, "Virtuoso": {"fr": "Virtuose", "de": "Virtuose", "it": "Virtuoso", "ru": "Виртуоз", "tr": "Virtüöz", "ar": "البارع", "id": "Virtuoso", "ko": "비르투오소"}};
  document.querySelectorAll('[data-t]').forEach(e => { if (TX[e.dataset.t]) e.textContent = TX[e.dataset.t]; });

  // ---------- guardado ----------
  const store = {
    get(k, d) { try { const v = localStorage.getItem('pg3_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('pg3_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  let mode = 2; // un solo estilo de juego: la pista de Ritmo (Teclas y Espacio se sacaron); bandas usa el diapasón de guitarra
  const settings = Object.assign({ vib: 2, sfx: 0.9, music: 1, kick: 0.8, pads: 1 }, store.get('settings', {}));
  function saveSettings() { store.set('settings', settings); }
  const prog = Object.assign({ coins: 0, songs: {}, daily: '', unlocked: {} }, store.get('prog', {}));
  function saveProg() { store.set('prog', prog); }
  let VIP = !!(store.get('ads', {}) || {}).vip; // suscripción "todo desbloqueado"
  if (!prog.open) prog.open = {}; if (!prog.chest) prog.chest = {}; if (!prog.nuevo) prog.nuevo = {};
  function bestOf(id) { const p = prog.songs[id] || {}; return Math.max(0, ...['easy', 'normal', 'hard'].map(d => (p[d] && p[d].score) || 0)); }
  function worldOf(id) { return WORLDS.find(w => w.songs.includes(id)); }
  function freeCount(w) { const first = WORLDS.find(x => x.section === w.section); return first && first.id === w.id ? 5 : 3; }
  // la canción está abierta si está entre las primeras libres, si ya la jugaste, si la abriste con video o si pasaste la anterior
  function songOpen(id) {
    if (VIP) return true;
    const w = worldOf(id); if (!w) return true; const i = w.songs.indexOf(id);
    return i < 3 || !!prog.open[id] || bestOf(id) > 0; // los 3 primeros de cada mundo/banda abiertos; el resto con monedas o video
  }
  function worldDone(w) { const ids = w.songs.filter(id => SONGS.some(s => s.id === id)); return ids.length > 0 && ids.every(id => bestOf(id) > 0); }
  function chestCoins(w) { const ws = WORLDS.filter(x => x.section === w.section); return 150 + 50 * Math.max(0, ws.indexOf(w)); }
  const rkPos = store.get('rkpos', {}); // "cancion|dif": { r: puesto, t: total, d: cambio (+ bajaste, - subiste) }
  const WORLDS = (window.PG3_WORLDS || [
    { id: 'neon', name: { es: 'Ciudad Neón', en: 'Neon City', pt: 'Cidade Neon' }, need: 0, cost: 0, songs: ['dance', 'neon'], color: '#ff3df0' },
    { id: 'cristal', name: { es: 'Clásicos de Cristal', en: 'Crystal Classics', pt: 'Clássicos de Cristal' }, need: 4, cost: 300, songs: ['estrellita', 'alegria', 'elisa', 'canon'], color: '#3cf0ff' }
  ]).filter(w => w.id !== 'cristal').map(w => Object.assign({ section: 'ritmo' }, w)).concat(window.PG3_PIANO_WORLDS || []).concat(window.PG3_BAND_WORLDS || [])
    .filter(w => w.songs.some(id => SONGS.some(s => s.id === id)));
  let section = store.get('section', 'ritmo');
  function songStars(id) { const p = prog.songs[id] || {}; return Math.max(0, ...['easy', 'normal', 'hard'].map(d => (p[d] && p[d].stars) || 0)); }
  function songCrown(id) { const p = prog.songs[id] || {}; return ['normal', 'hard'].some(d => p[d] && p[d].crown); }
  function totalStars() { return SONGS.reduce((a, s) => a + songStars(s.id), 0); }
  function worldOpen(w) { return VIP || w.need <= totalStars() || !!prog.unlocked[w.id]; }
  function dailyInfo() {
    const d = new Date(), key = d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
    const pool = WORLDS.filter(w => w.section === 'ritmo' && worldOpen(w)).flatMap(w => w.songs).filter(id => SONGS.some(s => s.id === id) && songOpen(id));
    let h = 0; for (const c of key) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    const id = pool[h % pool.length], diff = ['easy', 'normal', 'normal', 'hard'][(h >> 3) % 4];
    return { key, id, diff, goal: diff === 'hard' ? 2 : 3, done: prog.daily === key };
  }

  // ---------- canvas ----------
  let W = 0, H = 0, DPR = 1, OX = 0, LOWQ = false, QL = 0; // QL: 0 alta, 1 media, 2 baja (se ajusta sola)
  let BAN_H = 0; // alto del banner de abajo (solo mientras se juega)
  function resize() {
    H = window.innerHeight - BAN_H; W = Math.min(window.innerWidth, Math.round(H * 0.6));
    // cantidad máxima de píxeles a dibujar por cuadro: así anda igual de fluido en un celular chico o en una tablet grande
    const budget = [1.3e6, 0.85e6, 0.55e6][QL];
    DPR = Math.max(1, Math.min(window.devicePixelRatio || 1, [1.75, 1.35, 1][QL], Math.sqrt(budget / Math.max(1, W * H))));
    OX = Math.round((window.innerWidth - W) / 2);
    cv.style.width = W + 'px'; cv.style.height = H + 'px'; cv.style.left = OX + 'px';
    const hud = document.getElementById('hud'); hud.style.left = OX + 'px'; hud.style.right = OX + 'px';
    cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    bgCache = null; kick();
  }
  let bgCache = null, bgKey = '';
  window.addEventListener('resize', resize);

  // ---------- audio ----------
  let buffers = null, lead = null, reverb = null, master = null;
  const SAMPLE_NOTES = ['A0', 'C1', 'D#1', 'F#1', 'A1', 'C2', 'D#2', 'F#2', 'A2', 'C3', 'D#3', 'F#3', 'A3', 'C4', 'D#4', 'F#4', 'A4',
    'C5', 'D#5', 'F#5', 'A5', 'C6', 'D#6', 'F#6', 'A6', 'C7'];
  const NATIVE = !!(window.Capacitor && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform());
  const IOS = (() => { try { return NATIVE && window.Capacitor.getPlatform() === 'ios'; } catch (e) { return false; } })();
  const BASE = NATIVE ? 'samples/' : 'https://tonejs.github.io/audio/salamander/';
  function loadAudio() {
    if (buffers) return Promise.resolve();
    return new Promise((res, rej) => {
      const urls = {}; SAMPLE_NOTES.forEach(n => urls[n] = localAudio(n.replace('#', 's') + '.mp3'));
      master = new Tone.Gain(0.9).toDestination();
      reverb = new Tone.Reverb({ decay: 1.8, wet: 0.22 }).connect(master);
      buffers = new Tone.ToneAudioBuffers({ urls, baseUrl: BASE, onload: () => {
        lead = makeSampler(-2); setTimeout(applyVolumes, 0);
        res();
      }, onerror: rej });
    });
  }
  // rehace el audio con un contexto nuevo, reutilizando todo lo ya descargado (pianos, sonidos, canción)
  function rebuildAudio() {
    try {
      const old = Tone.getContext();
      Tone.setContext(new Tone.Context({ latencyHint: 'interactive' }));
      try { old.dispose(); } catch (e) {}
      if (buffers) {
        master = new Tone.Gain(0.9).toDestination();
        reverb = new Tone.Reverb({ decay: 1.8, wet: 0.22 }).connect(master);
        lead = makeSampler(-2);
      }
      sndGain = null; fxBus = null; hitSfx = null; clk = null;
      loadSnd(); applyVolumes();
      try { Tone.start(); } catch (e) {}
    } catch (e) {}
  }
  // antes de arrancar o seguir (siempre después de un toque): despierta el audio y verifica que el reloj avance;
  // si no avanza (o venimos de un anuncio), lo rehace. Nunca se rehace fuera de un toque (en Android quedaría mudo).
  let needRebuild = false;
  const waitMs = ms => new Promise(r => setTimeout(r, ms));
  async function ensureAudio() {
    clearTimeout(idleT);
    if (!needRebuild) {
      const r = Tone.getContext().rawContext;
      try { await Promise.race([r.resume(), waitMs(500)]); } catch (e) {}
      if (r.state === 'running') { const a = r.currentTime; await waitMs(120); if (r.currentTime - a > 0.05) return; }
    }
    needRebuild = false; rebuildAudio();
    try { await Promise.race([Tone.start(), waitMs(700)]); } catch (e) {}
  }
  function makeSampler(vol) {
    const urls = {}; SAMPLE_NOTES.forEach(n => urls[n] = buffers.get(n));
    const s = new Tone.Sampler({ urls, release: 1.2 }); s.volume.value = vol; s.connect(reverb); return s;
  }

  // ---------- vibración ----------
  const HAP_WEB = { perfect: 22, great: 12, good: 7, miss: [35, 40, 35], fever: [25, 35, 25, 35, 70], milestone: [15, 45, 15], hold: 6, power: [60, 40, 90], star: 25, lost: [50, 30, 20] };
  function hapLevel() {
    try { const HP = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.HapticsPro; if (HP) HP.setLevel({ level: [0, 0.45, 0.75, 1][settings.vib] }); } catch (e) {}
  }
  function hap(kind) {
    if (!settings.vib) return;
    try {
      const HP = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.HapticsPro;
      if (HP) { HP.play({ type: kind }); return; }
      const H_ = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Haptics;
      if (H_) {
        if (kind === 'perfect') H_.impact({ style: 'HEAVY' });
        else if (kind === 'great') H_.impact({ style: 'MEDIUM' });
        else if (kind === 'good' || kind === 'star') H_.impact({ style: 'LIGHT' });
        else if (kind === 'hold') H_.selectionChanged();
        else if (kind === 'miss' || kind === 'lost') H_.notification({ type: 'ERROR' });
        else if (kind === 'milestone') H_.notification({ type: 'WARNING' });
        else H_.notification({ type: 'SUCCESS' });
        return;
      }
      if (navigator.vibrate) navigator.vibrate(HAP_WEB[kind] || 10);
    } catch (e) {}
  }
  function buzz(ms) { hap(ms > 14 ? 'perfect' : 'great'); }

  // ---------- menú ----------
  function songTitle(s) { return (s.titles && (s.titles[L] || (L !== 'es' && s.titles.en))) || s.title; }
  function songAuthor(s) { return (s.authors && (s.authors[L] || (L !== 'es' && s.authors.en))) || s.author; }
  const BT = ({
    es: { tab: '🎸 BANDAS', t: 'Descubrí bandas emergentes', s: 'Jugá los temas de bandas nuevas y conocé música distinta', send: '¿Tenés una banda? Enviá tus temas', songs: 'temas', from: 'De' },
    en: { tab: '🎸 BANDS', t: 'Discover emerging bands', s: 'Play songs by new bands and find fresh music', send: 'Got a band? Send us your songs', songs: 'songs', from: 'From' },
    pt: { tab: '🎸 BANDAS', t: 'Descubra bandas emergentes', s: 'Jogue as músicas de bandas novas e conheça música diferente', send: 'Tem uma banda? Envie suas músicas', songs: 'músicas', from: 'De' },
    fr: { tab: '🎸 GROUPES', t: 'Découvre des groupes émergents', s: 'Joue les chansons de nouveaux groupes', send: 'Tu as un groupe ? Envoie tes chansons', songs: 'chansons', from: 'De' },
    de: { tab: '🎸 BANDS', t: 'Entdecke neue Bands', s: 'Spiele Songs von neuen Bands und entdecke neue Musik', send: 'Hast du eine Band? Schick uns deine Songs', songs: 'Songs', from: 'Aus' },
    it: { tab: '🎸 BAND', t: 'Scopri band emergenti', s: 'Suona i brani di nuove band e scopri musica diversa', send: 'Hai una band? Inviaci i tuoi brani', songs: 'brani', from: 'Da' },
    ru: { tab: '🎸 ГРУППЫ', t: 'Открой новые группы', s: 'Играй песни молодых групп и находи новую музыку', send: 'У тебя есть группа? Пришли свои песни', songs: 'песен', from: 'Из' },
    tr: { tab: '🎸 GRUPLAR', t: 'Yeni grupları keşfet', s: 'Yeni grupların şarkılarını çal, farklı müzik keşfet', send: 'Grubun mu var? Şarkılarını gönder', songs: 'şarkı', from: '' },
    ar: { tab: '🎸 فرق', t: 'اكتشف فرقًا صاعدة', s: 'العب أغاني فرق جديدة واكتشف موسيقى مختلفة', send: 'لديك فرقة؟ أرسل لنا أغانيك', songs: 'أغانٍ', from: 'من' },
    id: { tab: '🎸 BAND', t: 'Temukan band baru', s: 'Mainkan lagu dari band baru dan temukan musik berbeda', send: 'Punya band? Kirim lagumu', songs: 'lagu', from: 'Dari' },
    ko: { tab: '🎸 밴드', t: '신인 밴드를 만나보세요', s: '새로운 밴드의 노래를 플레이하고 새 음악을 발견하세요', send: '밴드가 있나요? 노래를 보내주세요', songs: '곡', from: '' }
  })[L] || { tab: '🎸 BANDS', t: 'Discover emerging bands', s: 'Play songs by new bands and find fresh music', send: 'Got a band? Send us your songs', songs: 'songs', from: 'From' };
  // ---------- bandas que llegan del servidor (las que aprueba Diego en dmith.app/bandas/admin), sin compilar ----------
  const BANDAS_LISTA = 'https://dmith.app/bandas-media/lista.json', BANDAS_API = 'https://dmith.app/api/bandas';
  const BCOL = ['#ff3df0', '#3cf0ff', '#ffc93a', '#7dff6b', '#ff7b29', '#b47cff'];
  function bandasServidor(lista, avisar) {
    if (!lista || !Array.isArray(lista.bandas)) return false;
    let cambio = false; const vivas = new Set(lista.bandas.map(b => 'banda_' + b.id));
    for (let i = WORLDS.length - 1; i >= 0; i--) if (WORLDS[i].band && WORLDS[i].band.dyn && !vivas.has(WORLDS[i].id)) { WORLDS.splice(i, 1); cambio = true; } // quitadas del juego
    lista.bandas.forEach(b => {
      if (!b || !b.id || !Array.isArray(b.songs)) return;
      const wid = 'banda_' + b.id, color = BCOL[[...b.id].reduce((a, c) => a + c.charCodeAt(0), 0) % BCOL.length];
      const songs = b.songs.filter(t => t && t.bpm && t.audio && t.chart).map(t => ({ id: t.id, title: t.title, audio: t.audio, remote: true, bundled: false, chartUrl: t.chart, dur: t.dur || 0, bpm: t.bpm,
        unit: 60 / t.bpm, phase: t.phase || 0, level: t.nps > 3.2 ? 3 : t.nps > 2.2 ? 2 : 1, color, explicit: !!t.explicit }));
      const old = WORLDS.find(w => w.id === wid);
      if (old && old.songs.length === songs.length) return;
      if (old) WORLDS.splice(WORLDS.indexOf(old), 1);
      const band = { id: b.id, name: b.name, color, photo: b.photo || b.cover, cover: b.cover || b.photo, genre: b.genre || '', city: b.city || '', bio: b.bio || {}, links: b.links || {}, videos: [], dyn: true, nueva: b.nueva || 0, songs };
      const w = window.PG3_makeBandWorld ? window.PG3_makeBandWorld(band) : null;
      if (w && w.songs.length) {
        WORLDS.push(Object.assign({ section: 'bandas' }, w)); cambio = true;
        // aviso en la campanita: una sola vez por banda nueva
        if (avisar && band.nueva && Date.now() - band.nueva < 14 * 86400000 && !store.get('bavisada_' + b.id, false)) {
          store.set('bavisada_' + b.id, true);
          const NBT = ({ es: '🎸 Nueva banda: {n}. ¡Jugá su disco!', en: '🎸 New band: {n}. Play their album!', pt: '🎸 Banda nova: {n}. Jogue o álbum!' })[L] || '🎸 New band: {n}. Play their album!';
          try { avAgregar(NBT.replace('{n}', b.name), 'banda'); } catch (e) {}
        }
      }
    });
    return cambio;
  }
  try { bandasServidor(store.get('bandasLista', null)); } catch (e) {}
  function cargarBandasServidor() {
    fetch(BANDAS_LISTA + '?t=' + Math.floor(Date.now() / 60000), { cache: 'no-store' }).then(r => r.ok ? r.json() : null).then(l => {
      if (!l) return; store.set('bandasLista', l);
      if (bandasServidor(l, true) && !$('#menu').classList.contains('hidden') && section === 'bandas') buildMenu();
    }).catch(() => {});
  }
  const bandaNueva = w => w.band && w.band.dyn && w.band.nueva && Date.now() - w.band.nueva < 14 * 86400000 && !store.get('bvista_' + w.id, false);
  function bandaAviso(tipo, s) { try { if (!s || !(worldOf(s.id) || {}).band || !worldOf(s.id).band.dyn) return; const body = JSON.stringify({ cancion: s.id, tipo }); if (navigator.sendBeacon) navigator.sendBeacon(BANDAS_API + '/jugada', body); else fetch(BANDAS_API + '/jugada', { method: 'POST', body, keepalive: true }); } catch (e) {} }
  const RPT = ({ es: ['Reportar', '¿Qué problema tiene esta banda o tema?', '¡Gracias! Lo vamos a revisar'], en: ['Report', 'What is wrong with this band or song?', 'Thanks! We will review it'], pt: ['Denunciar', 'Qual é o problema com esta banda ou música?', 'Obrigado! Vamos analisar'] })[L] || ['Report', 'What is wrong with this band or song?', 'Thanks! We will review it'];
  function bandSend() { const b = document.createElement('button'); b.className = 'bsend'; b.textContent = '📩 ' + BT.send; b.onclick = () => { click(); try { window.open((window.PG3_BANDS_URL || 'https://dmith.app/bandas/') + '?l=' + L, '_blank'); } catch (e) {} }; return b; }
  function bandCard(b) {
    const d = document.createElement('div'); d.className = 'bcard'; d.style.setProperty('--c', b.color || '#ff7b29');
    const ic = { spotify: 'Spotify', youtube: 'YouTube', instagram: 'Instagram', facebook: 'Facebook', soundcloud: 'SoundCloud', bandcamp: 'Bandcamp', tiktok: 'TikTok', web: 'Web' };
    d.innerHTML = `<div class="bph"></div><div class="bin"><div class="bmeta"></div><p class="bbio"></p><button class="blisten"><span class="blcov"></span><span class="bltx"><b></b><small></small></span><i>${IC.play}</i></button><div class="blinks"></div><div class="bvids"></div></div>`;
    d.querySelector('.blcov').style.backgroundImage = `url(${b.cover || b.photo})`;
    d.querySelector('.bltx b').textContent = PT[0]; d.querySelector('.bltx small').textContent = PT[1] + ' · ' + ((WORLDS.find(w => w.band === b) || { songs: [] }).songs.length) + ' ' + BT.songs;
    d.querySelector('.blisten').onclick = () => plOpen(b);
    if (b.dyn) { const rp = document.createElement('button'); rp.className = 'breport'; rp.textContent = '⚑ ' + RPT[0]; rp.onclick = () => { click(); const m = prompt(RPT[1]); if (!m) return; try { fetch(BANDAS_API + '/reportar', { method: 'POST', body: JSON.stringify({ cancion: b.id, motivo: m }) }); } catch (e) {} toast(RPT[2]); }; d.querySelector('.bin').appendChild(rp); }
    d.querySelector('.bph').style.backgroundImage = `url(${b.photo})`;
    d.querySelector('.bmeta').textContent = [b.genre, (BT.from ? BT.from + ' ' : '') + (b.city || '')].filter(Boolean).join(' · ');
    d.querySelector('.bbio').textContent = (b.bio && (b.bio[L] || b.bio.en || b.bio.es)) || '';
    const lk = d.querySelector('.blinks');
    Object.entries(b.links || {}).forEach(([k, u]) => { const a = document.createElement('button'); a.className = 'blink b_' + k; a.textContent = ic[k] || k; a.onclick = () => { click(); try { window.open(u, '_blank'); } catch (e) {} }; lk.appendChild(a); });
    const bv = d.querySelector('.bvids');
    (b.videos || []).forEach(v => { const a = document.createElement('button'); a.className = 'bvid'; a.textContent = '▶ ' + v.title; a.onclick = () => { click(); try { window.open(v.url, '_blank'); } catch (e) {} }; bv.appendChild(a); });
    return d;
  }
  function worldName(w) { return w.name[L] || (WN[w.name.en] || {})[L] || w.name.en; }
  const DIFFS = ['easy', 'normal', 'hard'];
  const WT = {"es": {"nw": "NUEVO", "vid": "Abrir", "pass": "Pasá la anterior", "chest": "¡Mundo completo! +{n}", "unl": "🔓 Nueva canción", "songs": "{a}/{b} canciones"}, "en": {"nw": "NEW", "vid": "Unlock", "pass": "Clear the previous song", "chest": "World complete! +{n}", "unl": "🔓 New song", "songs": "{a}/{b} songs"}, "pt": {"nw": "NOVO", "vid": "Abrir", "pass": "Passe a anterior", "chest": "Mundo completo! +{n}", "unl": "🔓 Nova música", "songs": "{a}/{b} músicas"}, "fr": {"nw": "NOUVEAU", "vid": "Débloquer", "pass": "Termine la précédente", "chest": "Monde terminé ! +{n}", "unl": "🔓 Nouvelle chanson", "songs": "{a}/{b} chansons"}, "de": {"nw": "NEU", "vid": "Freischalten", "pass": "Schaffe den vorherigen Song", "chest": "Welt geschafft! +{n}", "unl": "🔓 Neuer Song", "songs": "{a}/{b} Songs"}, "it": {"nw": "NUOVO", "vid": "Sblocca", "pass": "Supera la precedente", "chest": "Mondo completato! +{n}", "unl": "🔓 Nuova canzone", "songs": "{a}/{b} canzoni"}, "ru": {"nw": "НОВОЕ", "vid": "Открыть", "pass": "Пройди предыдущую", "chest": "Мир пройден! +{n}", "unl": "🔓 Новая песня", "songs": "Песен: {a}/{b}"}, "tr": {"nw": "YENİ", "vid": "Aç", "pass": "Öncekini geç", "chest": "Dünya tamamlandı! +{n}", "unl": "🔓 Yeni şarkı", "songs": "{a}/{b} şarkı"}, "ar": {"nw": "جديد", "vid": "افتح", "pass": "اجتز الأغنية السابقة", "chest": "اكتمل العالم! +{n}", "unl": "🔓 أغنية جديدة", "songs": "{a}/{b} أغنية"}, "id": {"nw": "BARU", "vid": "Buka", "pass": "Selesaikan lagu sebelumnya", "chest": "Dunia selesai! +{n}", "unl": "🔓 Lagu baru", "songs": "{a}/{b} lagu"}, "ko": {"nw": "NEW", "vid": "열기", "pass": "이전 곡을 깨세요", "chest": "월드 완료! +{n}", "unl": "🔓 새 노래", "songs": "{a}/{b}곡"}}[L] || null;
  const WTX = WT || {"nw": "NEW", "vid": "Unlock", "pass": "Clear the previous song", "chest": "World complete! +{n}", "unl": "\ud83d\udd13 New song", "songs": "{a}/{b} songs"};
  // en iPhone los audios incluidos en la app van con extensión .bin (el visor de iOS corta los .mp3 que se piden con fetch)
  const AEXT = IOS ? '.bin' : null;
  const localAudio = p => AEXT ? p.replace(/\.(mp3|wav)$/, AEXT) : p;
  function audioUrl(s) { if (/^https?:\/\//.test(s.audio || '')) return s.audio; return s.remote && !(NATIVE && s.bundled) ? 'https://dmith.app/piano3/' + s.audio : localAudio(s.audio); }
  function coverOf(s) { return s.cover || ('img/c_' + s.id + '.jpg'); }
  function songById(id) { return SONGS.find(s => s.id === id); }
  function starsHtml(n, crown) { return [0, 1, 2].map(i => `<img class="${i < n ? 'on' : ''}" src="img/ic_star.png">`).join('') + (crown ? '<img class="crown" src="img/ic_crown.png">' : ''); }
  function songCard(s, locked, slock) {
    const diff = store.get('diff_' + s.id, 'normal');
    const best = (prog.songs[s.id] || {})[diff];
    const el = document.createElement('div'); el.className = 'song' + (locked ? ' locked' : '') + (slock ? ' slock' : '') + (!locked && !slock && prog.nuevo[s.id] ? ' isnew' : ''); el.style.setProperty('--c', s.color);
    if (slock && !locked) {
      el.innerHTML = `<div class="disc"><img class="dlk" src="img/ic_lock.png"></div><div class="info"><div class="t"></div><div class="a"></div><div class="need"></div></div><div class="ubtns"><button class="buy btnimg gold"><img src="img/ic_coin.png"> ${SONG_COST}</button><button class="vid btnimg pink">▶ ${TX.video}</button></div>`;
      el.querySelector('.disc').style.backgroundImage = `url(${coverOf(s)})`;
      el.querySelector('.t').textContent = songTitle(s); el.querySelector('.a').textContent = songAuthor(s) + ' · ' + '♪'.repeat(s.level || 1);
      el.querySelector('.need').textContent = '🔒 ' + UNL.how;
      el.querySelector('.vid').onclick = () => abrirConVideo(s);
      el.querySelector('.buy').onclick = () => abrirConMonedas(s);
      return el;
    }
    el.innerHTML = `<div class="disc"><span class="rkb" data-k="${s.id}|${diff}"></span></div><div class="info"><div class="t"></div><div class="a"></div>
      <div class="st">${starsHtml(songStars(s.id), songCrown(s.id))}<span class="sc">${best && best.score ? best.score.toLocaleString() : ''}</span></div></div>
      ${locked ? '<img class="lk" src="img/ic_lock.png">' : `<button class="play btnimg cyan">${TX.play}</button>`}
      ${locked ? '' : '<div class="diffs">' + DIFFS.map((d, i) => `<b data-d="${d}" class="${d === diff ? 'on' : ''}">${TX.d[i]}</b>`).join('') + '</div>'}`;
    const disc = el.querySelector('.disc'); disc.style.backgroundImage = `url(${coverOf(s)})`; if (s.hue) disc.style.filter = `hue-rotate(${s.hue}deg) saturate(1.15)`;
    { const rb = el.querySelector('.rkb'); if (rb) { const h = rkBadge(rb.dataset.k); rb.innerHTML = h; rb.classList.toggle('on', !!h); rb.classList.toggle('gold', !!rkPos[rb.dataset.k] && rkPos[rb.dataset.k].r === 1); } }
    el.querySelector('.disc').onclick = () => { const k = s.id + '|' + store.get('diff_' + s.id, 'normal'); if (rkPos[k]) rankingEnVivo(s, store.get('diff_' + s.id, 'normal')); };
    el.querySelector('.t').textContent = songTitle(s);
    if (!locked && prog.nuevo[s.id]) { const nb = document.createElement('em'); nb.className = 'newtag'; nb.textContent = WTX.nw; el.querySelector('.t').prepend(nb); }
    el.querySelector('.a').textContent = songAuthor(s) + ' · ' + '♪'.repeat(s.level || 1);
    if (!locked) {
      el.querySelector('.play').onclick = () => { click(); startSong(s, store.get('diff_' + s.id, 'normal')); };
      el.querySelectorAll('.diffs b').forEach(b => b.onclick = () => { click(); store.set('diff_' + s.id, b.dataset.d); el.replaceWith(songCard(s, false)); });
    }
    return el;
  }
  // reproductor del disco de la banda (escuchar sin jugar, estilo Spotify)
  const PT = ({ es: ['Escuchar disco', 'Disco completo', 'Sonando'], en: ['Listen to album', 'Full album', 'Now playing'], pt: ['Ouvir álbum', 'Álbum completo', 'Tocando'],
    fr: ["Écouter l'album", 'Album complet', 'En cours'], de: ['Album anhören', 'Ganzes Album', 'Läuft gerade'], it: ["Ascolta l'album", 'Album completo', 'In riproduzione'],
    ru: ['Слушать альбом', 'Весь альбом', 'Сейчас играет'], tr: ['Albümü dinle', 'Tüm albüm', 'Çalıyor'], ar: ['استمع إلى الألبوم', 'الألبوم كاملًا', 'قيد التشغيل'],
    id: ['Dengarkan album', 'Album lengkap', 'Sedang diputar'], ko: ['앨범 듣기', '전체 앨범', '재생 중'] })[L] || ['Listen to album', 'Full album', 'Now playing'];
  const PL = { band: null, list: [], i: -1, a: null };
  const fmtT = t => !isFinite(t) ? '0:00' : Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
  const IC = { play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>', pause: '<svg viewBox="0 0 24 24"><path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M6 5h2.4v14H6zM19 5.5v13L9.5 12z"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M15.6 5H18v14h-2.4zM5 5.5v13L14.5 12z"/></svg>' };
  function plSong() { return PL.list[PL.i]; }
  function plPlaying() { return PL.a && !PL.a.paused; }
  function plLoad(i, go) {
    PL.i = (i + PL.list.length) % PL.list.length; const s = plSong();
    if (PL.a) { PL.a.pause(); PL.a.src = ''; }
    PL.a = new Audio(audioUrl(s)); PL.a.preload = 'auto';
    PL.a.onended = () => plLoad(PL.i + 1, true); PL.a.ontimeupdate = plProg; PL.a.onplay = PL.a.onpause = plUI; PL.a.onloadedmetadata = plProg;
    if (go) { PL.a.play().catch(() => {}); bandaAviso('escucha', s); }
    plUI();
  }
  function plToggle() { if (!PL.a) return plLoad(0, true); if (PL.a.paused) PL.a.play().catch(() => {}); else PL.a.pause(); }
  function plStop() { if (PL.a) PL.a.pause(); }
  function plProg() {
    const a = PL.a; if (!a) return; const p = a.duration ? a.currentTime / a.duration : 0;
    document.querySelectorAll('.bpbar i, .bmbar i').forEach(e => e.style.width = (p * 100).toFixed(2) + '%');
    const t = document.querySelector('#bplayer .bptime'); if (t) t.innerHTML = `<span>${fmtT(a.currentTime)}</span><span>${fmtT(a.duration)}</span>`;
  }
  function plUI() {
    const s = plSong(), on = plPlaying();
    const ov = $('#bplayer');
    if (ov) {
      ov.querySelector('.bpt').textContent = s ? songTitle(s) : PL.band.name;
      ov.querySelector('.bpgo').innerHTML = on ? IC.pause : IC.play;
      ov.querySelector('.bpcov').classList.toggle('spin', on);
      ov.querySelectorAll('.bprow').forEach((r, k) => { r.classList.toggle('on', k === PL.i); r.querySelector('.bpn').innerHTML = k === PL.i && on ? '<i class="eq"><b></b><b></b><b></b></i>' : String(k + 1); });
    }
    let m = $('#bmini');
    if (s && !ov) {
      if (!m) { m = document.createElement('div'); m.id = 'bmini'; document.body.appendChild(m);
        m.innerHTML = `<div class="bmcov"></div><div class="bminf"><b></b><span></span></div><button class="bmgo"></button><button class="bmx">✕</button><div class="bmbar"><i></i></div>`;
        m.onclick = e => { if (e.target.closest('.bmgo')) { hap('good'); plToggle(); } else if (e.target.closest('.bmx')) { plStop(); m.remove(); } else plOpen(PL.band); }; }
      m.querySelector('.bmcov').style.backgroundImage = `url(${PL.band.cover || PL.band.photo})`;
      m.querySelector('b').textContent = songTitle(s); m.querySelector('span').textContent = PL.band.name;
      m.querySelector('.bmgo').innerHTML = on ? IC.pause : IC.play;
      m.classList.toggle('hid', !!(G && !G.over));
    } else if (m && ov) m.remove();
    plProg();
  }
  function plOpen(b) {
    click();
    if (PL.band !== b) { plStop(); PL.band = b; PL.list = (WORLDS.find(w => w.band === b) || { songs: [] }).songs.map(songById).filter(Boolean); PL.i = -1; PL.a = null; }
    const old = $('#bplayer'); if (old) old.remove(); const mm = $('#bmini'); if (mm) mm.remove();
    const ov = document.createElement('div'); ov.id = 'bplayer'; ov.style.setProperty('--c', b.color || '#ff3df0');
    ov.innerHTML = `<div class="bp"><button class="bpx" aria-label="Cerrar">⌄</button>
      <div class="bpcov"></div><div class="bpt"></div><div class="bpa"></div>
      <div class="bpbar"><i></i></div><div class="bptime"><span>0:00</span><span>0:00</span></div>
      <div class="bpctl"><button class="bpprev">${IC.prev}</button><button class="bpgo">${IC.play}</button><button class="bpnext">${IC.next}</button></div>
      <button class="bpall">${IC.play} ${PT[1]}</button><div class="bplist"></div></div>`;
    ov.querySelector('.bpcov').style.backgroundImage = `url(${b.cover || b.photo})`;
    ov.querySelector('.bpa').textContent = b.name;
    const li = ov.querySelector('.bplist');
    PL.list.forEach((s, k) => { const r = document.createElement('button'); r.className = 'bprow'; r.innerHTML = `<span class="bpn"></span><span class="bpnm"></span>`; r.querySelector('.bpnm').textContent = songTitle(s); r.onclick = () => { hap('good'); plLoad(k, true); }; li.appendChild(r); });
    ov.querySelector('.bpx').onclick = () => { click(); ov.remove(); plUI(); };
    ov.querySelector('.bpgo').onclick = () => { hap('good'); plToggle(); };
    ov.querySelector('.bpprev').onclick = () => { hap('good'); if (PL.a && PL.a.currentTime > 3) { PL.a.currentTime = 0; return; } plLoad(PL.i - 1, true); };
    ov.querySelector('.bpnext').onclick = () => { hap('good'); plLoad(PL.i + 1, true); };
    ov.querySelector('.bpall').onclick = () => { hap('good'); plLoad(0, true); };
    ov.querySelector('.bpbar').onclick = e => { if (!PL.a || !PL.a.duration) return; const r = e.currentTarget.getBoundingClientRect(); PL.a.currentTime = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * PL.a.duration; };
    document.body.appendChild(ov); plUI();
  }
  function buildMenu() {
    const mp = $('#modePick'); if (mp) mp.remove(); if (false) { mp.innerHTML = ''; [2, 1, 3].forEach(v => { const b = document.createElement('b'); b.textContent = TX['mode' + v].split('·').pop().trim(); b.className = mode === v ? 'on' : ''; b.onclick = () => { click(); mode = v; store.set('modo', v); buildMenu(); }; mp.appendChild(b); }); }
    $('#totStars').textContent = totalStars(); $('#totCoins').textContent = prog.coins.toLocaleString();
    // desafío del día
    const d = dailyInfo(), ds = songById(d.id), dbox = $('#daily');
    dbox.innerHTML = ds ? `<div class="dl"><div class="dt">${TX.daily}</div><div class="dg">${TX.dailyGoal.replace('{n}', d.goal)} <b></b> · ${TX.d[DIFFS.indexOf(d.diff)]}</div>
      <div class="dr">${TX.reward}: <img src="img/ic_coin.png"> 100</div></div>${d.done ? '<div class="ddone">✔</div>' : `<button class="btnimg gold">${TX.play}</button>`}` : '';
    if (ds) { dbox.querySelector('.dg b').textContent = songTitle(ds); const b = dbox.querySelector('button'); if (b) b.onclick = () => { click(); startSong(ds, d.diff, { daily: true }); }; }
    // mundos: grilla de tarjetas; al tocar una se entra a ese mundo solo
    const box = $('#worlds'); box.innerHTML = '';
    document.querySelectorAll('#secTabs b').forEach(b => b.classList.toggle('on', b.dataset.s === section));
    const list = WORLDS.filter(w => w.section === section);
    let cur = curWorld && list.find(w => w.id === curWorld);
    $('#daily').classList.toggle('hidden', section !== 'ritmo' || !!cur);
    $('#menu').classList.toggle('inworld', !!cur);
    $('#menu').classList.toggle('secband', section === 'bandas' && !cur);
    if (!cur) {
      box.className = 'wgrid';
      if (section === 'bandas') { const h = document.createElement('div'); h.className = 'bhead'; h.innerHTML = '<div class="bht"></div><div class="bhs"></div>'; h.querySelector('.bht').textContent = BT.t; h.querySelector('.bhs').textContent = BT.s; box.appendChild(h); }
      list.forEach(w => {
        const open = worldOpen(w), soon = !w.songs.length, ids = w.songs.filter(id => songById(id));
        const got = ids.reduce((a, id) => a + songStars(id), 0), max = ids.length * 3, done = ids.filter(id => bestOf(id) > 0).length;
        const t = document.createElement('div'); t.className = 'wtile' + (open ? '' : ' closed') + (worldDone(w) && !prog.chest[w.id] ? ' ready' : ''); t.style.setProperty('--c', w.color);
        const c0 = songById(ids[0]);
        t.style.backgroundImage = w.band ? `url(${w.band.photo})` : w.id === 'neon' ? 'url(img/bg2.jpg)' : `url(img/w/${w.id}.jpg), url(${c0 ? coverOf(c0) : 'img/bg2.jpg'})`;
        t.innerHTML = `<div class="wtn"></div><div class="wts">${soon ? TX.soon : `<span><img src="img/ic_star.png"> ${got}/${max}</span><span>${WTX.songs.replace('{a}', done).replace('{b}', ids.length)}</span>`}</div>
          <div class="wtbar"><i style="width:${ids.length ? Math.round(done / ids.length * 100) : 0}%"></i></div>${open ? '' : `<div class="wtlock"><img src="img/ic_lock.png"><b>${TX.need.replace('{n}', w.need)}</b></div>`}${worldDone(w) && !prog.chest[w.id] ? '<img class="wtchest" src="img/chest.svg">' : ''}`;
        t.querySelector('.wtn').textContent = worldName(w);
        if (bandaNueva(w)) { const nb = document.createElement('em'); nb.className = 'newtag wtnew'; nb.textContent = WTX.nw; t.appendChild(nb); }
        t.onclick = () => { if (soon) return; click(); if (w.band && w.band.dyn) store.set('bvista_' + w.id, true); curWorld = w.id; store.set('curWorld_' + section, w.id); buildMenu(); $('#menu').scrollTop = 0; };
        box.appendChild(t);
      });
      if (section === 'bandas') box.appendChild(bandSend());
      return;
    }
    box.className = 'wone';
    const w = cur, open = worldOpen(w), ids = w.songs.filter(id => songById(id));
    const got = ids.reduce((a, id) => a + songStars(id), 0), done = ids.filter(id => bestOf(id) > 0).length;
    $('#menu').style.setProperty('--wbg', w.band ? `url(${w.band.photo})` : `url(img/w/${w.id}.jpg)`);
    const head = document.createElement('div'); head.className = 'whead'; head.style.setProperty('--c', w.color);
    head.innerHTML = `<button class="wback">‹</button><div class="whn"><div class="wn"></div><div class="wst"><img src="img/ic_star.png"> ${got}/${ids.length * 3} · ${WTX.songs.replace('{a}', done).replace('{b}', ids.length)}</div>
      <div class="wtbar"><i style="width:${ids.length ? Math.round(done / ids.length * 100) : 0}%"></i></div></div><button class="wchest${worldDone(w) && !prog.chest[w.id] ? ' ready' : prog.chest[w.id] ? ' got' : ''}"><img src="img/chest.svg"></button>`;
    head.querySelector('.wn').textContent = worldName(w);
    head.querySelector('.wback').onclick = () => { click(); curWorld = null; store.set('curWorld_' + section, null); buildMenu(); $('#menu').scrollTop = 0; };
    head.querySelector('.wchest').onclick = () => abrirCofre(w);
    box.appendChild(head);
    if (!open) {
      const lock = document.createElement('div'); lock.className = 'wlock';
      lock.innerHTML = `<img src="img/ic_lock.png"><span>${TX.need.replace('{n}', w.need)}</span><div class="ubtns"><button class="buy btnimg gold"><img src="img/ic_coin.png"> ${WORLD_COST} · ${UNL.all}</button><button class="vid btnimg pink">▶ ${UNL.v3}</button></div>`;
      lock.querySelector('.buy').onclick = () => { if (pagar(WORLD_COST)) abrirMundo(w, true); };
      lock.querySelector('.vid').onclick = async () => { click(); if (await verVideo()) abrirMundo(w, false); };
      box.appendChild(lock);
    }
    if (w.band) box.appendChild(bandCard(w.band));
    ids.forEach(id => { const s = songById(id); box.appendChild(songCard(s, !open, open && !songOpen(id))); });
    if (w.band) box.appendChild(bandSend());
  }
  let curWorld = store.get('curWorld_' + section, null);
  async function abrirCofre(w) {
    if (!worldDone(w) || prog.chest[w.id]) { click(); return; }
    const n = chestCoins(w); prog.chest[w.id] = 1; prog.coins += n; saveProg();
    hap('fever'); try { play('levelup'); } catch (e) {}
    const b = document.querySelector('.wchest'); if (b) { b.classList.add('opening'); }
    setTimeout(() => { toast(WTX.chest.replace('{n}', n)); buildMenu(); }, 700);
  }
  const SONG_COST = 150, WORLD_COST = 600;
  const UNL = ({ es: { v3: '3 temas', all: 'Todo', lack: 'Te faltan {n} monedas', noad: 'No hay video ahora, probá en un rato', how: 'Abrilo con monedas o mirando un video' },
    en: { v3: '3 songs', all: 'All', lack: 'You need {n} more coins', noad: 'No video right now, try again later', how: 'Unlock it with coins or by watching a video' },
    pt: { v3: '3 músicas', all: 'Tudo', lack: 'Faltam {n} moedas', noad: 'Sem vídeo agora, tente mais tarde', how: 'Desbloqueie com moedas ou assistindo a um vídeo' },
    fr: { v3: '3 chansons', all: 'Tout', lack: 'Il te manque {n} pièces', noad: 'Pas de vidéo pour le moment, réessaie plus tard', how: 'Débloque-le avec des pièces ou une vidéo' },
    de: { v3: '3 Songs', all: 'Alles', lack: 'Dir fehlen {n} Münzen', noad: 'Gerade kein Video, versuch es später', how: 'Mit Münzen oder einem Video freischalten' },
    it: { v3: '3 brani', all: 'Tutto', lack: 'Ti mancano {n} monete', noad: 'Nessun video ora, riprova più tardi', how: 'Sbloccalo con monete o guardando un video' },
    ru: { v3: '3 песни', all: 'Всё', lack: 'Не хватает {n} монет', noad: 'Сейчас нет видео, попробуй позже', how: 'Открой за монеты или за просмотр видео' },
    tr: { v3: '3 şarkı', all: 'Hepsi', lack: '{n} jeton daha lazım', noad: 'Şu an video yok, sonra dene', how: 'Jetonla ya da video izleyerek aç' },
    ar: { v3: '3 أغانٍ', all: 'الكل', lack: 'ينقصك {n} عملة', noad: 'لا يوجد فيديو الآن، حاول لاحقًا', how: 'افتحه بالعملات أو بمشاهدة فيديو' },
    id: { v3: '3 lagu', all: 'Semua', lack: 'Kurang {n} koin', noad: 'Belum ada video, coba lagi nanti', how: 'Buka dengan koin atau menonton video' },
    ko: { v3: '3곡', all: '전체', lack: '코인이 {n}개 부족해요', noad: '지금은 영상이 없어요. 잠시 후 다시 시도하세요', how: '코인이나 영상 시청으로 열기' } })[L] || { v3: '3 songs', all: 'All', lack: 'You need {n} more coins', noad: 'No video right now, try again later', how: 'Unlock it with coins or by watching a video' };
  async function verVideo() { // video con premio; devuelve true si se vio entero
    let ok;
    if (!AM() && !adTest) { $('#adSim').classList.remove('hidden'); await new Promise(r => setTimeout(r, 1800)); $('#adSim').classList.add('hidden'); ok = true; }
    else { $('#adSim').classList.remove('hidden'); const r = await rewardAd(); $('#adSim').classList.add('hidden'); if (r === 'noad') { toast(UNL.noad); return false; } ok = r === true; }
    return ok;
  }
  function pagar(n) { if (prog.coins < n) { click(); toast(UNL.lack.replace('{n}', (n - prog.coins).toLocaleString())); return false; } prog.coins -= n; saveProg(); return true; }
  function abrirCancion(s) { prog.open[s.id] = 1; prog.nuevo[s.id] = 1; saveProg(); hap('fever'); try { play('bonus'); } catch (e) {} buildMenu(); }
  function abrirConMonedas(s) { if (pagar(SONG_COST)) abrirCancion(s); }
  function abrirMundo(w, todo) { prog.unlocked[w.id] = true; if (todo) w.songs.forEach(id => { prog.open[id] = 1; }); saveProg(); hap('fever'); try { play('bonus'); } catch (e) {} buildMenu(); }
  async function abrirConVideo(s) {
    click();
    const ok = await verVideo();
    if (!ok) return;
    prog.open[s.id] = 1; prog.nuevo[s.id] = 1; saveProg(); hap('fever'); try { play('bonus'); } catch (e) {} buildMenu();
  }
  // deslizar a los costados para pasar de mundo
  (function () {
    let x0 = null, y0 = 0;
    $('#worlds').addEventListener('touchstart', e => { if (!curWorld) return; x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    $('#worlds').addEventListener('touchend', e => {
      if (x0 == null || !curWorld) return; const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) < 70 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      const list = WORLDS.filter(w => w.section === section && w.songs.length), i = list.findIndex(w => w.id === curWorld), nx = list[i + (dx < 0 ? 1 : -1)];
      if (nx) { click(); curWorld = nx.id; store.set('curWorld_' + section, nx.id); buildMenu(); $('#menu').scrollTop = 0; }
    }, { passive: true });
  })();
  { const tb = document.querySelector('#secTabs b[data-s="bandas"] span'); if (tb) tb.textContent = BT.tab; }
  document.querySelectorAll('#secTabs b').forEach(b => b.onclick = () => { click(); section = b.dataset.s; if (section === 'bandas') cargarBandasServidor(); store.set('section', section); curWorld = store.get('curWorld_' + section, null); buildMenu(); $('#menu').scrollTop = 0; });
  // pantalla de suscripción: al volver al menú después de jugar; la primera vez de cada apertura y después cada 10 minutos
  var pwJugadas = 0, pwUlt = -Infinity;
  function showMenu() { try { if (PL.i >= 0) setTimeout(plUI, 50); } catch (e) {} if (gtrPrevMode != null) { mode = gtrPrevMode; gtrPrevMode = null; } hideAll(); bannerOff(); buildMenu(); $('#menu').classList.remove('hidden'); idleAudio(); setTimeout(() => { try { rkActualizar(); } catch (e) {} }, 600);
    if (pwJugadas > 0 && !AD.vip && Date.now() - pwUlt >= 600000) { pwUlt = Date.now(); setTimeout(() => { if (!$('#menu').classList.contains('hidden')) abrirPaywall(false); }, 450); }
  }
  // el audio se duerme en el menú (el reverb consume batería aunque no suene nada)
  let idleT = 0;
  function idleAudio() { clearTimeout(idleT); idleT = setTimeout(() => { if (!G || G.over || G.paused) { try { Tone.getContext().rawContext.suspend(); } catch (e) {} } }, 5000); }
  function wakeAudio() { try { const c = Tone.getContext().rawContext; if (c.state === 'suspended') c.resume(); } catch (e) {} }
  function hideAll() { try { padsShow(false); } catch (e) {} ['#menu', '#result', '#pause', '#revive', '#settings', '#adSim'].forEach(q => $(q).classList.add('hidden')); $('#hud').classList.add('hidden'); }
  function click() { try { wakeAudio(); if (Tone.context.state !== 'running') Tone.start(); loadSnd(); } catch (e) {} play('button', 0.8); hap('good'); idleAudio(); }
  function feverSoundMenu() { arp(['A5', 'C#6', 'E6', 'A6'], 0.06); }
  // ajustes
  function buildSettings() {
    const box = $('#setBody');
    box.innerHTML = `      <div class="row"><div class="lb">${TX.vib}</div><div class="seg" id="segVib">${TX.vibOpts.map((o, i) => `<b data-v="${i}">${o}</b>`).join('')}</div></div>
      <div class="row"><div class="lb">${TX.sfxVol}</div><input type="range" id="rgSfx" min="0" max="1" step="0.05"></div>
      <div class="row"><div class="lb">${TX.musVol}</div><input type="range" id="rgMus" min="0" max="1" step="0.05"></div>
      <div class="row"><div class="lb">${TX.kickVol}</div><input type="range" id="rgKick" min="0" max="1" step="0.05"></div>
      <div class="row"><div class="lb">🌐 ${({ es: 'Idioma', en: 'Language', pt: 'Idioma', fr: 'Langue', de: 'Sprache', it: 'Lingua', ru: 'Язык', tr: 'Dil', ar: 'اللغة', id: 'Bahasa', ko: '언어' })[L] || 'Language'}</div><select id="selLang" class="selLang">${LANG_NAMES.map(([c, n]) => `<option value="${c}"${c === L ? ' selected' : ''}>${n}</option>`).join('')}</select></div>
      ${adsRow()}
      <div class="credit2">${TX.credit}<br>${TX.music}: Pixabay — ${[...new Set(SONGS.filter(x => x.audio).map(x => x.author))].join(', ')}</div>`;
    const seg = (id, val, fn) => { const el = $(id); el.querySelectorAll('b').forEach(b => { b.classList.toggle('on', +b.dataset.v === val); b.onclick = () => { fn(+b.dataset.v); buildSettings(); }; }); };
    seg('#segVib', settings.vib, v => { settings.vib = v; saveSettings(); hapLevel(); hap('perfect'); });
    $('#rgSfx').value = settings.sfx; $('#rgSfx').oninput = e => { settings.sfx = +e.target.value; saveSettings(); applyVolumes(); };
    $('#rgSfx').onchange = () => click();
    $('#rgKick').value = settings.kick; $('#rgKick').oninput = e => { settings.kick = +e.target.value; saveSettings(); };
    $('#rgKick').onchange = () => { if (settings.kick > 0) play('kick', 1.1 * settings.kick); };
    const ba = $('#setBuy'); if (ba) ba.onclick = () => { click(); buyNoAds(); };
    const br = $('#setRestore'); if (br) br.onclick = () => { click(); restoreNoAds(); };
    $('#selLang').onchange = e => { store.set('lang', e.target.value); location.reload(); };
    $('#rgMus').value = settings.music; $('#rgMus').oninput = e => { settings.music = +e.target.value; saveSettings(); applyVolumes(); };
  }
  function applyVolumes() { try { if (sndGain) sndGain.gain.value = settings.sfx; if (fxBus) fxBus.gain.value = 0.9 * settings.sfx; if (lead) lead.volume.value = -2 + 20 * Math.log10(Math.max(0.05, settings.music)); } catch (e) {} }
  { const bb = $('#btnAvisos'); if (bb) bb.onclick = avAbrir; } setTimeout(() => { try { avPintar(); } catch (e) {} }, 0);
  $('#btnSettings').onclick = () => { click(); buildSettings(); $('#settings').classList.remove('hidden'); };
  $('#setClose').onclick = () => { click(); $('#settings').classList.add('hidden'); buildMenu(); };
  document.querySelectorAll('[data-t]').forEach(e => { if (TX[e.dataset.t]) e.textContent = TX[e.dataset.t]; });
  buildMenu(); setTimeout(() => { try { rkActualizar(); } catch (e) {} }, 2500);

  // ---------- partida ----------
  let G = null; // estado de la partida
  const songBufs = {};
  let hitSfx = null;
  function gtrChart(song, diff) { // bandas: charts de guitarra con respiros y notas largas (g_easy/g_normal/g_hard, generados de la canción)
    if (song.charts && song.charts['g_' + diff]) return chart(song, 'g_' + diff);
    const base = chart(song, diff === 'hard' ? 'normal' : 'easy');
    const gap = diff === 'hard' ? 0.2 : diff === 'normal' ? 0.32 : 0.55;
    const out = []; let last = -9;
    for (const n of base) { if (n.t - last < gap) continue; if (diff === 'easy') { n.hold = n.dur > 0.6; if (!n.hold) n.dur = 0; } out.push(n); last = n.t + (n.hold ? n.dur : 0); }
    return out;
  }
  function chart(song, diff) {
    diff = diff || 'normal';
    if (song.charts) {
      return song.charts[diff].map(n => ({ t: n[0], dur: n[2], lane: n[1], hold: n[2] > 0, name: null, judged: null, holding: null, holdDone: false, hitAt: 0 }))
        .sort((a, b) => a.t - b.t);
    }
    const nm = window.PG3_nm;
    const notes = song.notes.map(n => ({ t: n[0] * song.unit, dur: n[2] * song.unit, name: n[1], midi: nm(n[1]) }))
      .sort((a, b) => a.t - b.t);
    let lane = 1, prev = null;
    notes.forEach(n => {
      if (prev) {
        const d = n.midi - prev.midi;
        if (d > 0) lane += d > 4 ? 2 : 1; else if (d < 0) lane -= d < -4 ? 2 : 1;
        if (lane > 3) lane = d > 0 ? 2 : 3; if (lane < 0) lane = d < 0 ? 1 : 0;
        if (prev.hold && prev.lane === lane && n.t < prev.t + prev.dur) lane = lane === 3 ? 2 : lane + 1;
      }
      n.hold = n.dur >= 0.7;
      n.lane = lane; n.judged = null; n.holding = null; n.holdDone = false; n.hitAt = 0;
      prev = n;
    });
    // fácil: las notas muy seguidas las toca el piano solo; normal: igual pero con menos separación
    const gapMin = diff === 'easy' ? 0.45 : diff === 'normal' ? 0.2 : 0;
    if (!gapMin) return notes;
    const keep = [], auto = []; let last = -9;
    notes.forEach(n => { if (n.t - last >= gapMin) { keep.push(n); last = n.t; } else auto.push(n); });
    keep.auto = auto;
    return keep;
  }

  function minGap(notes) {
    const gaps = []; for (let i = 1; i < notes.length; i++) { const g = notes[i].t - notes[i - 1].t; if (g > 0.01) gaps.push(g); }
    gaps.sort((a, b) => a - b); return gaps[Math.floor(gaps.length * 0.05)] || 0.4;
  }
  function travelFor(notes) {
    const gaps = []; for (let i = 1; i < notes.length; i++) { const g = notes[i].t - notes[i - 1].t; if (g > 0.01) gaps.push(g); }
    gaps.sort((a, b) => a - b); const gap = gaps[Math.floor(gaps.length * 0.2)] || 0.4;
    // que dos notas seguidas queden separadas ~13% de la pantalla (modo 1) o algo menos (modo 2)
    const T = (mode === 1 ? 0.8 : 1) * gap / (mode === 1 ? 0.13 : 0.1);
    return Math.max(0.95, Math.min(2.1, T));
  }
  // programa la música desde el segundo "from" de la canción (para empezar, seguir después de pausa o revivir)
  function scheduleMusic(g, from) {
    const song = g.song;
    g.acc = makeSampler(-11);
    // batería: golpes ya grabados que se programan de a poco (no sintetizadores en vivo). En la sección Piano no hay batería.
    g.drums = null;
    if (song.drums && !g.piano) {
      if (!g.drumList) g.drumList = song.drums.map(d => [d[0] * song.unit, d[1]]).sort((a, b) => a[0] - b[0]);
      g.drumIdx = 0; while (g.drumIdx < g.drumList.length && g.drumList[g.drumIdx][0] < from - 0.01) g.drumIdx++;
      try { const raw = Tone.getContext().rawContext; g.drumOut = raw.createGain(); g.drumOut.gain.value = settings.music; g.drumOut.connect(master ? master.input : raw.destination); } catch (e) { g.drumOut = null; }
      g.drumSrcs = [];
    }
    // el acompañamiento se programa de a poco (1,5 s adelante), no todo junto: así no se traba en obras largas
    if (!g.accList) g.accList = (song.acc || []).map(a => [a[0] * song.unit, a[1], a[2] * song.unit + 0.2, a[3] || 0.75])
      .concat((g.notes.auto || []).map(n => [n.t, n.name, n.dur + 0.15, 0.85])).sort((a, b) => a[0] - b[0]);
    g.accIdx = 0; while (g.accIdx < g.accList.length && g.accList[g.accIdx][0] < from - 0.01) g.accIdx++;
    pumpAcc(g);
    if (song.audio) {
      g.music = new Tone.Gain(settings.music).connect(master);
      g.player = new Tone.Player(songBufs[song.id]).connect(g.music);
      const off = Math.max(0, from); g.player.start(g.t0 + off, off);
    }
    if (g.acc) g.acc.volume.value = -11 + 20 * Math.log10(Math.max(0.05, settings.music));
  }
  function pumpAcc(g) {
    if (!g || !g.acc || !g.accList) return;
    const lim = Tone.now() + 1.5;
    if (g.drumOut && g.drumList) {
      const raw = Tone.getContext().rawContext;
      while (g.drumIdx < g.drumList.length && g.t0 + g.drumList[g.drumIdx][0] < lim) {
        const d = g.drumList[g.drumIdx++], b = FX['drum_' + d[1]]; if (!b) continue;
        try { const src = raw.createBufferSource(); src.buffer = b; src.connect(g.drumOut); src.start(Math.max(raw.currentTime, g.t0 + d[0])); g.drumSrcs.push(src); if (g.drumSrcs.length > 40) g.drumSrcs.shift(); } catch (e) {}
      }
    }
    while (g.accIdx < g.accList.length && g.t0 + g.accList[g.accIdx][0] < lim) {
      const a = g.accList[g.accIdx++]; const t = Math.max(Tone.now(), g.t0 + a[0]);
      try { g.acc.triggerAttackRelease(a[1], a[2], t, a[3]); } catch (e) {}
    }
  }
  function stopMusic(g) {
    if (!g) return;
    if (g === G) { stopCountdown(); g.notes.forEach(holdStop); }
    crowdOff(g);
    if (g.player) { try { g.player.stop(); g.player.dispose(); g.music.dispose(); } catch (e) {} g.player = null; }
    if (g.acc) { try { g.acc.releaseAll(); g.acc.dispose(); } catch (e) {} g.acc = null; }
    if (g.drums) { Object.values(g.drums).forEach(d => { try { d.dispose(); } catch (e) {} }); g.drums = null; }
    if (g.drumSrcs) { g.drumSrcs.forEach(x => { try { x.stop(); } catch (e) {} }); g.drumSrcs = []; }
    if (g.drumOut) { try { g.drumOut.disconnect(); } catch (e) {} g.drumOut = null; }
  }

  const LOADC = ({ es: 'Cargando canciones…', en: 'Loading songs…', pt: 'Carregando músicas…', fr: 'Chargement des chansons…', de: 'Songs werden geladen…', it: 'Caricamento brani…', ru: 'Загрузка песен…', tr: 'Şarkılar yükleniyor…', ar: 'جارٍ تحميل الأغاني…', id: 'Memuat lagu…', ko: '노래 불러오는 중…' })[L] || 'Loading songs…';
  function loadMsg(song) { return (WORLDS.find(w => w.songs.includes(song.id)) || {}).section === 'piano' ? TX.loading : LOADC; } // Piano: "Cargando piano…"; Ritmo y Bandas: "Cargando canciones…"
  async function startSong(song, diff, opts) {
    bandaAviso('partida', song);
    try { plStop(); const mm = $('#bmini'); if (mm) mm.classList.add('hid'); } catch (e) {}
    pwJugadas++;
    if (song.band) { if (gtrPrevMode == null) gtrPrevMode = mode; mode = 2; } else if (gtrPrevMode != null) { mode = gtrPrevMode; gtrPrevMode = null; }
    { const a = document.getElementById('rkAlert'); if (a) { a.classList.remove('on'); clearTimeout(a._t); } }
    diff = diff || store.get('diff_' + song.id, 'normal');
    store.set('diff_' + song.id, diff);
    if (prog.nuevo[song.id]) { delete prog.nuevo[song.id]; saveProg(); }
    hideAll(); hapLevel(); loadSnd();
    bannerOn(); // al dar play nunca hay anuncio de pantalla completa, solo el banner de abajo
    await ensureAudio();
    if (!buffers) {
      $('#loading').classList.remove('hidden'); $('#loadTxt').textContent = loadMsg(song);
      try { await loadAudio(); } catch (e) { $('#loadTxt').textContent = 'Error: ' + e; return; }
      try { await reverb.ready; } catch (e) {}
      try { await renderFx(); } catch (e) {}
      $('#loading').classList.add('hidden');
    }
    if (song.dataUrl && !song.notes) {
      $('#loading').classList.remove('hidden'); $('#loadTxt').textContent = loadMsg(song);
      try { const d = await fetch(song.dataUrl).then(r => r.json()); song.notes = d.notes; song.acc = d.acc; }
      catch (e) { $('#loadTxt').textContent = TX.noNet; setTimeout(() => { $('#loading').classList.add('hidden'); showMenu(); }, 2200); return; }
      $('#loading').classList.add('hidden');
    }
    if (song.audio && !songBufs[song.id]) {
      $('#loading').classList.remove('hidden'); $('#loadTxt').textContent = loadMsg(song);
      // solo guardamos en memoria la canción actual (cada canción ocupa mucha memoria)
      Object.keys(songBufs).forEach(k => { try { songBufs[k].dispose(); } catch (e) {} delete songBufs[k]; });
      try {
        if (song.chartUrl && !song.charts) song.charts = await fetch(song.chartUrl).then(r => r.json());
        // primero el archivo incluido en la app; si falla, se baja de dmith.app (y al revés)
        const remoteUrl = song.remote ? 'https://dmith.app/piano3/' + song.audio : null;
        const tries = [audioUrl(song)]; if (remoteUrl && !tries.includes(remoteUrl)) tries.push(remoteUrl);
        let ab = null, dec = null, lastErr = null;
        for (const url of tries) {
          try {
            const r = await fetch(url); if (!r.ok) throw new Error('http ' + r.status);
            const total = +r.headers.get('content-length') || 0, reader = r.body && r.body.getReader ? r.body.getReader() : null;
            if (reader && total) {
              const parts = []; let got = 0;
              for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); got += value.length; $('#loadTxt').textContent = loadMsg(song).replace('…', '') + ' ' + Math.min(99, Math.round(got / total * 100)) + '%'; }
              const all = new Uint8Array(got); let o = 0; parts.forEach(p => { all.set(p, o); o += p.length; }); ab = all.buffer;
            } else ab = await r.arrayBuffer();
            if (!ab || ab.byteLength < 1000) throw new Error('corto ' + (ab ? ab.byteLength : 0));
            $('#loadTxt').textContent = loadMsg(song);
            dec = await Tone.getContext().rawContext.decodeAudioData(ab);
            break;
          } catch (e) { lastErr = e; ab = null; dec = null; }
        }
        if (!dec) throw lastErr || new Error('sin audio');
        songBufs[song.id] = new Tone.ToneAudioBuffer(dec);
      } catch (e) {
        $('#loadTxt').textContent = TX.noNet + (NATIVE ? ' (' + String((e && e.message) || e).slice(0, 60) + ')' : ''); setTimeout(() => { $('#loading').classList.add('hidden'); showMenu(); }, 3500); return;
      }
      $('#loading').classList.add('hidden');
    }
    const notes = song.band ? gtrChart(song, diff) : chart(song, diff);
    const end = Math.max(song.dur || 0, ...notes.map(n => n.t + n.dur)) + 1.6;
    G = { wbg: worldBg(song), wdT: performance.now() + 3000, song, diff, daily: !!(opts && opts.daily), notes, t0: Tone.now() + 0.15 + LEAD, end, score: 0, combo: 0, maxCombo: 0, health: 100,
      cnt: { perfect: 0, great: 0, good: 0, miss: 0 }, fx: [], pops: [], keyGlow: [0, 0, 0, 0], laneErr: [0, 0, 0, 0],
      travel: travelFor(notes) * (diff === 'hard' ? 0.85 : diff === 'easy' ? 1.12 : 1), gap: minGap(notes), over: false, pulse: 0, lastBeat: -1, shake: 0,
      energy: 0, power: 0, fever: false, punch: 0, beams: [], banner: null, flash: 0, holdTick: 0, lastPulseBeat: -1,
      paused: false, resumeAt: -1e9, revived: false, gtr: !!song.band, gbg: song.band ? fondoBanda(song) : null, gflame: [0, 0, 0, 0], metal: false, rate: 1, slow: 0, gflame: [0, 0, 0, 0],
      piano: (WORLDS.find(w => w.songs.includes(song.id)) || {}).section === 'piano' };
    scheduleMusic(G, -LEAD);
    startCountdown(G);
    padsShow(false); // pads de batería probados y descartados
    kick();
    updatePowerBtn();
    updateHud();
    $('#hud').classList.remove('hidden');
  }

  // ---------- pausa, seguir y revivir ----------
  function pauseGame(reason) {
    if (!G || G.over || G.paused) return;
    G.pauseSt = songTime(); G.paused = true; stopMusic(G); stopCountdown();
    touches.clear(); G.notes.forEach(n => { if (n.holding) { n.holding = null; n.holdDone = true; } holdStop(n); });
    if (reason !== 'revive') $('#pause').classList.remove('hidden');
  }
  function resumeGame() {
    if (!G || !G.paused) return;
    G.wdT = performance.now() + 3000;
    clearTimeout(idleT); wakeAudio();
    const from = Math.max(-1, G.pauseSt - 3); // vuelve 3 segundos para que veas lo que viene
    G.rate = 1; G.slow = 0; G.t0 = Tone.now() + 0.12 - from; G.resumeAt = G.pauseSt; G.paused = false;
    scheduleMusic(G, from); kick();
    if (G.gtr) crowdOn(G, false);
    $('#pause').classList.add('hidden'); $('#revive').classList.add('hidden');
  }
  function tryRevive() {
    if (G.revived) return false;
    pauseGame('revive');
    const r = $('#revive'); r.classList.remove('hidden');
    $('#revCoins').classList.toggle('off', prog.coins < 50);
    let left = 8; $('#revTime').textContent = left;
    clearInterval(G.revTimer);
    G.revTimer = setInterval(() => { left--; $('#revTime').textContent = left; if (left <= 0) { clearInterval(G.revTimer); declineRevive(); } }, 1000);
    return true;
  }
  function doRevive() {
    clearInterval(G.revTimer); G.revived = true; G.health = 60; updateHud(); hap('power'); resumeGame();
  }
  function declineRevive() {
    clearInterval(G.revTimer); $('#revive').classList.add('hidden'); G.paused = false; endSong(true, true);
  }

  /* ---------- Google Play Juegos: logros y marcadores (solo en la app de Android) ---------- */
  const PGS_ACH = {"first_song": "CgkI6rmc1OEIEAIQFA", "three_stars": "CgkI6rmc1OEIEAIQFw", "full_combo": "CgkI6rmc1OEIEAIQBQ", "grade_s": "CgkI6rmc1OEIEAIQAw", "combo50": "CgkI6rmc1OEIEAIQCQ", "combo100": "CgkI6rmc1OEIEAIQAg", "combo250": "CgkI6rmc1OEIEAIQDQ", "combo500": "CgkI6rmc1OEIEAIQGQ", "stars25": "CgkI6rmc1OEIEAIQDg", "stars100": "CgkI6rmc1OEIEAIQBg", "stars250": "CgkI6rmc1OEIEAIQDw", "stars500": "CgkI6rmc1OEIEAIQEA", "songs25": "CgkI6rmc1OEIEAIQAA", "songs100": "CgkI6rmc1OEIEAIQFg", "worlds5": "CgkI6rmc1OEIEAIQGw", "worlds10": "CgkI6rmc1OEIEAIQHA", "worlds_all": "CgkI6rmc1OEIEAIQDA", "piano_first": "CgkI6rmc1OEIEAIQEw", "piano10": "CgkI6rmc1OEIEAIQGg", "virtuoso": "CgkI6rmc1OEIEAIQHQ", "daily3": "CgkI6rmc1OEIEAIQEQ", "daily7": "CgkI6rmc1OEIEAIQBw", "daily30": "CgkI6rmc1OEIEAIQFQ", "power10": "CgkI6rmc1OEIEAIQCA", "fever50": "CgkI6rmc1OEIEAIQCg", "hard_clear": "CgkI6rmc1OEIEAIQGA", "coins1000": "CgkI6rmc1OEIEAIQBA", "coins10000": "CgkI6rmc1OEIEAIQCw", "perfect100": "CgkI6rmc1OEIEAIQEg", "tiles_mode": "CgkI6rmc1OEIEAIQAQ"};
  const PGS_LB = {"total": "CgkI6rmc1OEIEAIQHg", "stars": "CgkI6rmc1OEIEAIQHw", "combo": "CgkI6rmc1OEIEAIQIA", "piano": "CgkI6rmc1OEIEAIQIQ", "neon": "CgkI6rmc1OEIEAIQIg", "popave": "CgkI6rmc1OEIEAIQIw", "club": "CgkI6rmc1OEIEAIQJA", "latina": "CgkI6rmc1OEIEAIQJQ", "garaje": "CgkI6rmc1OEIEAIQJg", "festival": "CgkI6rmc1OEIEAIQJw", "verano": "CgkI6rmc1OEIEAIQKA", "calle": "CgkI6rmc1OEIEAIQKQ", "carnaval": "CgkI6rmc1OEIEAIQKg", "arena": "CgkI6rmc1OEIEAIQKw", "forja": "CgkI6rmc1OEIEAIQLA", "galaxia": "CgkI6rmc1OEIEAIQLQ", "popstar": "CgkI6rmc1OEIEAIQLg", "azotea": "CgkI6rmc1OEIEAIQLw", "volcan": "CgkI6rmc1OEIEAIQMA", "trueno": "CgkI6rmc1OEIEAIQMQ", "playa": "CgkI6rmc1OEIEAIQMg", "dragon": "CgkI6rmc1OEIEAIQMw", "p_inicio": "CgkI6rmc1OEIEAIQNA", "p_peques": "CgkI6rmc1OEIEAIQNQ", "p_clasicos": "CgkI6rmc1OEIEAIQNg", "p_romanticos": "CgkI6rmc1OEIEAIQNw", "p_virtuoso": "CgkI6rmc1OEIEAIQOA"};
  const st = Object.assign({ power: 0, fever: 0, daily: 0, coinsWon: 0, bestCombo: 0, ach: {} }, store.get('stats', {}));
  function saveStats() { store.set('stats', st); }
  const PGS = () => { try { const C = window.Capacitor; return C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && (IOS ? C.Plugins.GameCenter : C.Plugins.PlayGames) || null; } catch (e) { return null; } };
  // en iPhone (Game Center) los logros se llaman pg3_<clave> y los rankings pg3lb_<clave>
  if (IOS) { for (const k in PGS_ACH) PGS_ACH[k] = 'pg3_' + k; for (const k in PGS_LB) PGS_LB[k] = 'pg3lb_' + k; }
  let pgsOk = false;
  function logro(k) {
    if (!PGS_ACH[k]) return;
    if (!st.ach[k]) { st.ach[k] = 1; saveStats(); }
    const P = PGS(); if (P && pgsOk) P.unlockAchievement({ id: PGS_ACH[k] }).catch(() => {});
  }
  function bestScore(id) { const p = prog.songs[id] || {}; return Math.max(0, ...['easy', 'normal', 'hard'].map(d => (p[d] && p[d].score) || 0)); }
  function worldScore(w) { return w.songs.reduce((a, id) => a + bestScore(id), 0); }
  function boards(onlyWorld) {
    const out = [], ws = WORLDS.filter(w => w.songs.length);
    out.push(['total', SONGS.reduce((a, s) => a + bestScore(s.id), 0)]);
    out.push(['stars', totalStars()]);
    out.push(['combo', st.bestCombo]);
    out.push(['piano', ws.filter(w => w.section === 'piano').reduce((a, w) => a + worldScore(w), 0)]);
    ws.forEach(w => { if (!onlyWorld || w.id === onlyWorld) out.push([w.id, worldScore(w)]); });
    return out;
  }
  function subirMarcadores(onlyWorld) {
    const P = PGS(); if (!P || !pgsOk) return;
    boards(onlyWorld).forEach(([k, v]) => { if (PGS_LB[k] && v > 0) P.submitScore({ id: PGS_LB[k], score: Math.round(v) }).catch(() => {}); });
  }
  function revisarLogros() {
    const played = SONGS.filter(s => bestScore(s.id) > 0), ts = totalStars();
    const ws = WORLDS.filter(w => w.songs.length), open = ws.filter(worldOpen).length;
    const pianoIds = new Set(ws.filter(w => w.section === 'piano').flatMap(w => w.songs));
    const virt = ws.find(w => w.id === 'p_virtuoso');
    if (played.length >= 1) logro('first_song');
    if (SONGS.some(s => songStars(s.id) >= 3)) logro('three_stars');
    if (SONGS.some(s => songCrown(s.id))) logro('full_combo');
    [[50, 'combo50'], [100, 'combo100'], [250, 'combo250'], [500, 'combo500']].forEach(([n, k]) => { if (st.bestCombo >= n) logro(k); });
    [[25, 'stars25'], [100, 'stars100'], [250, 'stars250'], [500, 'stars500']].forEach(([n, k]) => { if (ts >= n) logro(k); });
    [[25, 'songs25'], [100, 'songs100']].forEach(([n, k]) => { if (played.length >= n) logro(k); });
    if (open >= 5) logro('worlds5'); if (open >= 10) logro('worlds10'); if (open >= ws.length) logro('worlds_all');
    const pn = played.filter(s => pianoIds.has(s.id)).length;
    if (pn >= 1) logro('piano_first'); if (pn >= 10) logro('piano10');
    if (virt && virt.songs.some(id => songStars(id) >= 3)) logro('virtuoso');
    [[3, 'daily3'], [7, 'daily7'], [30, 'daily30']].forEach(([n, k]) => { if (st.daily >= n) logro(k); });
    if (st.power >= 10) logro('power10'); if (st.fever >= 50) logro('fever50');
    if (st.coinsWon >= 1000) logro('coins1000'); if (st.coinsWon >= 10000) logro('coins10000');
  }
  function subirTodo() { const P = PGS(); if (!P || !pgsOk) return; revisarLogros(); for (const k in st.ach) if (PGS_ACH[k]) P.unlockAchievement({ id: PGS_ACH[k] }).catch(() => {}); subirMarcadores(); }
  function contar(k) { st[k] = (st[k] || 0) + 1; saveStats(); if (k === 'power' && st.power >= 10) logro('power10'); if (k === 'fever' && st.fever >= 50) logro('fever50'); }
  function pgsTrasCancion(r) {
    st.bestCombo = Math.max(st.bestCombo, r.maxCombo); st.coinsWon += r.coins; if (r.dailyWon) st.daily++;
    saveStats();
    if (r.grade === 'S') logro('grade_s');
    if (!r.failed && r.diff === 'hard') logro('hard_clear');
    if (!r.failed && r.mode === 1) logro('tiles_mode');
    if (r.perfect >= 100) logro('perfect100');
    revisarLogros();
    const w = WORLDS.find(w => w.songs.includes(r.id));
    subirMarcadores(w ? w.id : '__none');
  }
  async function conectarPGS(forzar) {
    const P = PGS(); if (!P) return false;
    try { const r = forzar ? await P.signIn() : await P.check(); pgsOk = !!(r && r.signedIn); } catch (e) { pgsOk = false; }
    if (pgsOk) { subirTodo(); rkWho = null; rkUlt = 0; setTimeout(() => { try { rkActualizar(); } catch (e) {} }, 300); } return pgsOk;
  }
  async function abrirPGS(que) {
    const P = PGS(); if (!P) return; click();
    if (!pgsOk && !(await conectarPGS(true))) return;
    try { que === 'ranking' ? await P.showLeaderboard() : await P.showAchievements(); } catch (e) {}
  }
  if (PGS()) {
    $('#btnRank').classList.remove('hidden'); $('#btnAch').classList.remove('hidden');
    $('#btnRank').onclick = () => abrirPGS('ranking');
    $('#btnAch').onclick = () => abrirPGS('logros');
    setTimeout(() => conectarPGS(false).then(ok => { if (!ok) conectarPGS(true); }), 1200);
  }

  /* ---------- Ranking mundial por canción (servidor propio en dmith.app; nombre de Google Play Juegos o Game Center) ---------- */
  const RK = {
    es: { t: 'Ranking mundial', top: '¡Tenés el mejor puntaje del mundo en esta canción!', up: '¡Subiste {n} puestos!', top10: '¡Estás en el Top 10 del mundo!', of: '{n} jugadores', ps: "¡Te pasaron en {s}! Ahora estás #{n}", sh: "Compartir", dare: "¿Me ganás en {s}?", w: "DEL MUNDO", reto: "{n} te desafía en {s}", goal: "Superá {p} puntos", cp: "Link copiado", p: 'Jugador' },
    en: { t: 'World ranking', top: 'You have the best score in the world on this song!', up: 'You climbed {n} places!', top10: "You're in the world Top 10!", of: '{n} players', ps: "Someone passed you on {s}! You're now #{n}", sh: "Share", dare: "Can you beat me on {s}?", w: "IN THE WORLD", reto: "{n} challenges you on {s}", goal: "Beat {p} points", cp: "Link copied", p: 'Player' },
    pt: { t: 'Ranking mundial', top: 'Você tem a melhor pontuação do mundo nesta música!', up: 'Você subiu {n} posições!', top10: 'Você está no Top 10 mundial!', of: '{n} jogadores', ps: "Te passaram em {s}! Agora você está em #{n}", sh: "Compartilhar", dare: "Consegue me vencer em {s}?", w: "DO MUNDO", reto: "{n} te desafia em {s}", goal: "Supere {p} pontos", cp: "Link copiado", p: 'Jogador' },
    fr: { t: 'Classement mondial', top: 'Tu as le meilleur score du monde sur cette chanson !', up: 'Tu as gagné {n} places !', top10: 'Tu es dans le Top 10 mondial !', of: '{n} joueurs', ps: "On t'a dépassé sur {s} ! Tu es maintenant #{n}", sh: "Partager", dare: "Tu peux me battre sur {s} ?", w: "DU MONDE", reto: "{n} te défie sur {s}", goal: "Bats {p} points", cp: "Lien copié", p: 'Joueur' },
    de: { t: 'Weltrangliste', top: 'Du hast die beste Punktzahl der Welt in diesem Song!', up: 'Du bist {n} Plätze aufgestiegen!', top10: 'Du bist in den weltweiten Top 10!', of: '{n} Spieler', ps: "Du wurdest in {s} überholt! Jetzt bist du #{n}", sh: "Teilen", dare: "Schlägst du mich in {s}?", w: "DER WELT", reto: "{n} fordert dich in {s} heraus", goal: "Schlage {p} Punkte", cp: "Link kopiert", p: 'Spieler' },
    it: { t: 'Classifica mondiale', top: 'Hai il punteggio migliore del mondo in questa canzone!', up: 'Sei salito di {n} posizioni!', top10: 'Sei nella Top 10 mondiale!', of: '{n} giocatori', ps: "Ti hanno superato in {s}! Ora sei #{n}", sh: "Condividi", dare: "Riesci a battermi in {s}?", w: "DEL MONDO", reto: "{n} ti sfida in {s}", goal: "Supera {p} punti", cp: "Link copiato", p: 'Giocatore' },
    ru: { t: 'Мировой рейтинг', top: 'У тебя лучший результат в мире в этой песне!', up: 'Ты поднялся на {n} мест!', top10: 'Ты в мировой десятке!', of: 'Игроков: {n}', ps: "Тебя обогнали в «{s}»! Теперь ты #{n}", sh: "Поделиться", dare: "Обгонишь меня в «{s}»?", w: "В МИРЕ", reto: "{n} бросает тебе вызов в «{s}»", goal: "Набери больше {p}", cp: "Ссылка скопирована", p: 'Игрок' },
    tr: { t: 'Dünya sıralaması', top: 'Bu şarkıda dünyanın en iyi puanı sende!', up: '{n} sıra yükseldin!', top10: "Dünya ilk 10'undasın!", of: '{n} oyuncu', ps: "{s} şarkısında geçildin! Şimdi #{n} sıradasın", sh: "Paylaş", dare: "{s} şarkısında beni geçebilir misin?", w: "DÜNYADA", reto: "{n} sana {s} şarkısında meydan okuyor", goal: "{p} puanı geç", cp: "Bağlantı kopyalandı", p: 'Oyuncu' },
    ar: { t: 'الترتيب العالمي', top: 'لديك أفضل نتيجة في العالم في هذه الأغنية!', up: 'تقدمت {n} مراكز!', top10: 'أنت ضمن أفضل 10 في العالم!', of: '{n} لاعب', ps: "تجاوزك أحدهم في {s}! أنت الآن #{n}", sh: "مشاركة", dare: "هل تستطيع هزيمتي في {s}؟", w: "في العالم", reto: "{n} يتحداك في {s}", goal: "تجاوز {p} نقطة", cp: "تم نسخ الرابط", p: 'لاعب' },
    id: { t: 'Peringkat dunia', top: 'Kamu punya skor terbaik di dunia di lagu ini!', up: 'Kamu naik {n} peringkat!', top10: 'Kamu masuk 10 besar dunia!', of: '{n} pemain', ps: "Kamu disalip di {s}! Sekarang kamu #{n}", sh: "Bagikan", dare: "Bisa kalahkan aku di {s}?", w: "DI DUNIA", reto: "{n} menantangmu di {s}", goal: "Kalahkan {p} poin", cp: "Tautan disalin", p: 'Pemain' },
    ko: { t: '세계 순위', top: '이 노래에서 세계 최고 점수를 가지고 있어요!', up: '{n}계단 올랐어요!', top10: '세계 10위 안에 들었어요!', of: '플레이어 {n}명', ps: "{s}에서 추월당했어요! 지금 #{n}위", sh: "공유", dare: "{s}에서 나를 이길 수 있어?", w: "세계", reto: "{n}님이 {s}에서 도전했어요", goal: "{p}점을 넘어보세요", cp: "링크 복사됨", p: '플레이어' }
  }[L] || null;
  const RKT = RK || { t: 'World ranking', top: 'You have the best score in the world on this song!', up: 'You climbed {n} places!', top10: "You're in the world Top 10!", of: '{n} players', p: 'Player', ps: "Someone passed you on {s}! You're now #{n}", sh: "Share", dare: "Can you beat me on {s}?", w: "IN THE WORLD", reto: "{n} challenges you on {s}", goal: "Beat {p} points", cp: "Link copied" };
  const RANK_URL = 'https://dmith.app/api/piano3/puntaje';
  let rkWho = null;
  async function quienSoy() { // Google Play Juegos / Game Center; si no hay cuenta, un jugador anónimo de este aparato
    const P = PGS();
    if (P && pgsOk && P.getPlayer) {
      try { const r = await P.getPlayer(); if (r && r.id) return (rkWho = { id: (IOS ? 'a:' : 'g:') + r.id, name: r.name || RKT.p }); } catch (e) {}
    }
    if (rkWho) return rkWho;
    let w = store.get('rkw', null);
    if (!w) { w = { id: 'w:' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10), name: RKT.p + ' ' + (1000 + Math.floor(Math.random() * 9000)) }; store.set('rkw', w); }
    return w;
  }
  const miPais = (() => { // país del teléfono (para la bandera)
    try { for (const x of [...(navigator.languages || []), navigator.language, Intl.DateTimeFormat().resolvedOptions().locale]) {
      const m = String(x || '').match(/[-_]([A-Za-z]{2})\b/); if (m) return m[1].toUpperCase(); } } catch (e) {}
    return ''; })();
  const bandera = cc => /^[A-Z]{2}$/.test(cc || '') ? String.fromCodePoint(...[...cc].map(c => 0x1F1E6 + c.charCodeAt(0) - 65)) : '🌐';
  function rkFirma(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); }
  async function pedirRanking(song, diff, score, notes) {
    try {
      const me = await quienSoy(); score = Math.max(0, Math.round(score));
      const q = { song: song.id, diff, id: me.id, name: me.name, score, notes, cc: miPais };
      q.sig = rkFirma([q.song, diff, me.id, score, notes, 'pg3-ranking-2026'].join('|'));
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 7000);
      const r = await fetch(RANK_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(q), signal: ctl.signal });
      clearTimeout(to); if (!r.ok) return null;
      const d = await r.json(); return d && d.rank ? d : null;
    } catch (e) { return null; }
  }
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let rkUlt_d = null, rkUlt_s = null, rkUlt_df = 'normal';
  function mostrarRanking(d, song, diff, rapido) {
    const box = $('#rank'); if (!box || !d) return;
    rkPos[song.id + '|' + diff] = Object.assign(rkPos[song.id + '|' + diff] || {}, { r: d.rank, t: d.total, d: 0 }); rkGuardar(); rkUlt_d = d; rkUlt_s = song; rkUlt_df = diff;
    const start = Math.max(d.rank, d.prev || Math.min(d.total, d.list[d.list.length - 1].r));
    $('#rkTitle').textContent = RKT.t;
    $('#rkSong').textContent = songTitle(song) + ' · ' + TX.d[['easy', 'normal', 'hard'].indexOf(diff)];
    $('#rkOf').textContent = RKT.of.replace('{n}', d.total.toLocaleString());
    $('#rkMsg').textContent = ''; $('#rkMsg').className = '';
    const list = $('#rkList');
    list.innerHTML = d.list.map((e, i) => `<div class="rkrow${e.me ? ' me' : ''}${e.r <= 3 ? ' p' + e.r : ''}" style="animation-delay:${i * 45}ms"><b>#${e.r}</b><span><em>${bandera(e.c)}</em>${esc(e.n)}</span><i>${e.s.toLocaleString()}</i></div>`).join('');
    const rows = [...list.children], mi = d.list.findIndex(e => e.me);
    const cur = $('#rkCur'), num = $('#rkNum');
    box.classList.remove('hidden', 'gold'); box.onclick = null;
    // la barra sube desde abajo hasta tu fila mientras el número cuenta hasta tu puesto
    const from = rapido ? mi : rows.length - 1, t0 = performance.now(), dur = rapido ? 1 : start > d.rank ? 1700 : 700;
    let lastN = -1;
    (function step() {
      if (box.classList.contains('hidden')) return;
      const k = Math.min(1, (performance.now() - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      const n = Math.round(start - (start - d.rank) * e);
      num.textContent = '#' + n.toLocaleString();
      if (n !== lastN) { if (lastN !== -1 && !rapido) { try { arp([['E6']], 0); } catch (er) {} } lastN = n; }
      const row = rows[Math.round(from - (from - mi) * e)];
      if (row) { cur.style.top = row.offsetTop + 'px'; cur.style.height = row.offsetHeight + 'px'; }
      if (k < 1) return requestAnimationFrame(step);
      rows[mi].classList.add('hit'); if (!rapido) hap('star');
      let msg = '';
      if (rapido) { if (d.rank === 1) { box.classList.add('gold'); msg = '🏆 ' + RKT.top; } }
      else if (d.rank === 1) { msg = '🏆 ' + RKT.top; box.classList.add('gold'); box.appendChild($('#confetti')); confetti(110); try { play('record', 1); } catch (er) {} }
      else if (d.prev && d.rank < d.prev) msg = RKT.up.replace('{n}', (d.prev - d.rank).toLocaleString());
      else if (d.rank <= 10) msg = RKT.top10;
      if (d.rank > 1 && msg && !rapido) { try { arp([['C6'], ['E6'], ['G6']], 0); } catch (er) {} }
      $('#rkMsg').textContent = msg; $('#rkMsg').className = msg ? 'show' : '';
    })();
    const chip = $('#rkChip'); if (chip) chip.textContent = '🌍 #' + d.rank.toLocaleString();
  }
  // ---- tus puestos en la lista de canciones ----
  function rkGuardar() { store.set('rkpos', rkPos); }
  function rkBadge(k) {
    const p = rkPos[k]; if (!p || !p.r) return '';
    const ic = p.r === 1 ? 'rk_1' : p.r === 2 ? 'rk_2' : p.r === 3 ? 'rk_3' : p.r <= 10 ? 'rk_top' : '';
    const ar = p.d > 0 ? '<u class="dn">▼</u>' : p.d < 0 ? '<u class="up">▲</u>' : '';
    return (ic ? `<img src="img/${ic}.svg" alt="">` : '') + `<b>#${p.r.toLocaleString()}</b>` + ar;
  }
  function rkPintar() { document.querySelectorAll('.rkb').forEach(e => { const h = rkBadge(e.dataset.k); e.innerHTML = h; e.classList.toggle('gold', !!rkPos[e.dataset.k] && rkPos[e.dataset.k].r === 1); e.classList.toggle('on', !!h); }); }
  let rkUlt = 0;
  async function rkActualizar() {
    if (Date.now() - rkUlt < 30000) return; rkUlt = Date.now();
    const keys = []; for (const id in prog.songs) for (const d of ['easy', 'normal', 'hard']) { const x = prog.songs[id][d]; if (x && x.score > 0) keys.push(id + '|' + d); }
    if (!keys.length) return;
    try {
      const me = await quienSoy();
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 7000);
      const r = await fetch(RANK_URL.replace('puntaje', 'puestos'), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: me.id, keys }), signal: ctl.signal });
      clearTimeout(to); if (!r.ok) return; const d = (await r.json()).r || {};
      const nuevos = [];
      for (const k in d) {
        const [nr, nt] = d[k], old = rkPos[k];
        if (old && old.r && nr !== old.r) { old.d = nr - old.r; if (old.d > 0 && old.r <= 10) nuevos.push({ k, r: nr, was: old.r }); }
        rkPos[k] = Object.assign(rkPos[k] || { d: 0 }, { r: nr, t: nt });
      }
      rkGuardar(); rkPintar();
      nuevos.forEach(x => { const [sid, df] = x.k.split('|'), s = songById(sid); if (s) avAgregar(RKT.ps.replace('{s}', songTitle(s) + ' (' + TX.d[['easy', 'normal', 'hard'].indexOf(df)] + ')').replace('{n}', x.r.toLocaleString()), x.k); });
    } catch (e) {}
  }
  // avisos (campanita al lado de la ruedita): te pasaron estando en el top 10, etc. No interrumpen el juego.
  const AVT = ({ es: ['Avisos', 'No tenés avisos nuevos.', 'Cerrar'], en: ['Notifications', 'No new notifications.', 'Close'], pt: ['Avisos', 'Nenhum aviso novo.', 'Fechar'], fr: ['Notifications', 'Aucune nouvelle notification.', 'Fermer'], de: ['Mitteilungen', 'Keine neuen Mitteilungen.', 'Schließen'], it: ['Notifiche', 'Nessuna nuova notifica.', 'Chiudi'], ru: ['Уведомления', 'Новых уведомлений нет.', 'Закрыть'], tr: ['Bildirimler', 'Yeni bildirim yok.', 'Kapat'], ar: ['الإشعارات', 'لا توجد إشعارات جديدة.', 'إغلاق'], id: ['Notifikasi', 'Tidak ada notifikasi baru.', 'Tutup'], ko: ['알림', '새 알림이 없습니다.', '닫기'] })[L] || ['Notifications', 'No new notifications.', 'Close'];
  let avisos = store.get('avisos', []) || [];
  function avGuardar() { avisos = avisos.slice(0, 30); store.set('avisos', avisos); avPintar(); }
  function avAgregar(t, k) { avisos.unshift({ t, k: k || '', ts: Date.now(), nv: 1 }); avGuardar(); try { hap('good'); } catch (e) {} }
  function avPintar() { const b = $('#avBadge'); if (!b) return; const n = avisos.filter(a => a.nv).length; b.textContent = n > 9 ? '9+' : String(n); b.classList.toggle('on', n > 0); }
  function avAbrir() {
    click(); let m = $('#avisos');
    if (!m) { m = document.createElement('div'); m.id = 'avisos'; m.className = 'screen modal hidden'; m.innerHTML = '<div class="panel"><div class="ptitle"></div><div id="avList"></div><button class="btnimg cyan" id="avClose"></button></div>'; document.body.appendChild(m); m.querySelector('#avClose').onclick = () => { click(); m.classList.add('hidden'); }; m.onclick = e => { if (e.target === m) m.classList.add('hidden'); }; }
    m.querySelector('.ptitle').textContent = '🔔 ' + AVT[0]; m.querySelector('#avClose').textContent = AVT[2];
    const lst = m.querySelector('#avList');
    lst.innerHTML = avisos.length ? avisos.map(a => `<div class="avrow${a.nv ? ' nv' : ''}"><b></b><i>${new Date(a.ts).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} ${new Date(a.ts).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</i></div>`).join('') : `<div class="avnone">${AVT[1]}</div>`;
    [...lst.querySelectorAll('.avrow b')].forEach((e, i) => e.textContent = avisos[i].t);
    m.classList.remove('hidden'); avisos.forEach(a => a.nv = 0); avGuardar();
  }
  function rkAviso(t) {
    let e = $('#rkAlert'); if (!e) { e = document.createElement('div'); e.id = 'rkAlert'; document.body.appendChild(e); e.onclick = () => e.classList.remove('on'); }
    e.innerHTML = '<span>⚠️</span><b></b><i class="rkx" aria-label="close">✕</i>'; e.querySelector('b').textContent = t; e.classList.add('on'); try { hap('great'); } catch (er) {}
    clearTimeout(e._t); e._t = setTimeout(() => e.classList.remove('on'), 5500);
  }
  async function rankingEnVivo(song, diff) {
    const k = song.id + '|' + diff, p = rkPos[k]; if (!p) return;
    click(); const d = await pedirRanking(song, diff, 0, p.n || 1);
    if (d) mostrarRanking(d, song, diff, true); else toast(TX.noNet.split('.')[0]);
  }
  const RETO_URL = 'https://dmith.app/piano3/r/';
  function linkReto(d, song, diff, me) {
    const q = new URLSearchParams({ s: song.id, t: songTitle(song), d: diff, n: (me && me.name) || '', p: String(d.best || 0), r: String(d.rank), c: miPais || '' });
    return RETO_URL + '?' + q.toString();
  }
  function cargarImg(src) { return new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; }); }
  async function tarjeta(d, song, diff, me) {
    if (!CanvasRenderingContext2D.prototype.roundRect) CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); };
    const W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a0f5e'); g.addColorStop(.55, '#140636'); g.addColorStop(1, '#07031a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 70; i++) { x.fillStyle = `rgba(255,255,255,${Math.random() * .5})`; x.fillRect(Math.random() * W, Math.random() * H * .6, 3, 3); }
    const gold = d.rank === 1, ac = gold ? '#ffd24a' : '#3cf0ff';
    x.strokeStyle = ac; x.lineWidth = 8; x.shadowColor = ac; x.shadowBlur = 30; x.beginPath(); x.roundRect(30, 30, W - 60, H - 60, 48); x.stroke(); x.shadowBlur = 0;
    const F = '"Avenir Next", system-ui, sans-serif'; x.textAlign = 'center';
    const logo = await cargarImg('img/logo.png'); if (logo) { const lw = 620, lh = logo.height * lw / logo.width; x.drawImage(logo, (W - lw) / 2, 70, lw, lh); }
    const cov = await cargarImg(coverOf(song)); const cs = 300, cy = 330;
    if (cov) { x.save(); x.shadowColor = ac; x.shadowBlur = 40; x.beginPath(); x.roundRect((W - cs) / 2, cy, cs, cs, 40); x.clip(); x.drawImage(cov, (W - cs) / 2, cy, cs, cs); x.restore(); }
    if (d.rank <= 3) { const ic = await cargarImg('img/rk_' + d.rank + '.svg'); if (ic) x.drawImage(ic, (W + cs) / 2 - 70, cy - 50, 130, 130); }
    x.fillStyle = '#fff'; x.font = `900 52px ${F}`; x.fillText(songTitle(song), W / 2, cy + cs + 80);
    x.fillStyle = '#b9b0e8'; x.font = `700 34px ${F}`; x.fillText(TX.d[['easy', 'normal', 'hard'].indexOf(diff)], W / 2, cy + cs + 128);
    x.fillStyle = ac; x.shadowColor = gold ? '#ff9d00' : '#ff3df0'; x.shadowBlur = 40; x.font = `900 210px ${F}`; x.fillText('#' + d.rank.toLocaleString(), W / 2, cy + cs + 330); x.shadowBlur = 0;
    x.fillStyle = '#fff'; x.font = `900 46px ${F}`; x.fillText(RKT.w, W / 2, cy + cs + 395);
    x.font = `800 44px ${F}`; x.fillText(bandera(miPais) + '  ' + ((me && me.name) || ''), W / 2, cy + cs + 480);
    x.fillStyle = '#fff35c'; x.font = `900 60px ${F}`; x.fillText((d.best || 0).toLocaleString(), W / 2, cy + cs + 555);
    x.fillStyle = '#7dff6b'; x.font = `900 44px ${F}`; x.fillText(RKT.dare.replace('{s}', songTitle(song)), W / 2, H - 90);
    return c;
  }
  async function compartir(d, song, diff) {
    if (!d) return; click();
    const me = await quienSoy(), link = linkReto(d, song, diff, me);
    const txt = '🏆 #' + d.rank + ' ' + RKT.w.toLowerCase() + ' — ' + RKT.dare.replace('{s}', songTitle(song));
    let png = null; try { png = (await tarjeta(d, song, diff, me)).toDataURL('image/png'); } catch (e) {}
    const P = window.Capacitor && window.Capacitor.Plugins;
    if (NATIVE && P && P.Share) {
      try {
        let files;
        if (png && P.Filesystem) { const w = await P.Filesystem.writeFile({ path: 'pg3-ranking.png', data: png.split(',')[1], directory: 'CACHE' }); files = [w.uri]; }
        await P.Share.share(Object.assign({ title: 'Piano Game 3', text: txt + '\n' + link, dialogTitle: RKT.sh }, files ? { files } : { url: link }));
        return;
      } catch (e) { if (String(e && e.message || e).toLowerCase().includes('cancel')) return; }
    }
    try {
      if (png && navigator.canShare) { const b = await (await fetch(png)).blob(), f = new File([b], 'piano-game-3.png', { type: 'image/png' });
        if (navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: txt + '\n' + link }); return; } }
      if (navigator.share) { await navigator.share({ text: txt, url: link }); return; }
    } catch (e) { return; }
    try { await navigator.clipboard.writeText(txt + '\n' + link); toast(RKT.cp); } catch (e) { toast(link); }
  }
  // desafío recibido por link: pianogame3://cancion?s=...  (en la web: ?s=...)
  function abrirReto(url) {
    try {
      const q = new URL(String(url).replace(/^pianogame3:\/\/[^?]*/, 'https://x/')).searchParams;
      const song = songById(q.get('s') || ''); if (!song) return;
      const diff = ['easy', 'normal', 'hard'].includes(q.get('d')) ? q.get('d') : 'normal';
      const n = (q.get('n') || '').slice(0, 22), pts = parseInt(q.get('p') || '0', 10) || 0, cc = (q.get('c') || '').toUpperCase();
      let e = $('#rkReto'); if (!e) { e = document.createElement('div'); e.id = 'rkReto'; document.body.appendChild(e); }
      e.innerHTML = `<div class="rtc"></div><div class="rtt"><b></b><span></span></div><button class="btnimg gold">${TX.play}</button><i>✕</i>`;
      e.querySelector('.rtc').style.backgroundImage = `url(${coverOf(song)})`;
      e.querySelector('b').textContent = RKT.reto.replace('{n}', (bandera(cc) + ' ' + (n || RKT.p)).trim()).replace('{s}', songTitle(song));
      e.querySelector('span').textContent = RKT.goal.replace('{p}', pts.toLocaleString()) + ' · ' + TX.d[['easy', 'normal', 'hard'].indexOf(diff)];
      e.querySelector('button').onclick = () => { e.classList.remove('on'); store.set('diff_' + song.id, diff); click(); startSong(song, diff); };
      e.querySelector('i').onclick = () => e.classList.remove('on');
      e.classList.add('on'); try { hap('fever'); } catch (er) {}
    } catch (e) {}
  }
  try {
    const AppP = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App;
    if (NATIVE && AppP) {
      AppP.addListener('appUrlOpen', ev => { if (ev && ev.url && ev.url.startsWith('pianogame3:')) setTimeout(() => abrirReto(ev.url), 400); });
      AppP.getLaunchUrl && AppP.getLaunchUrl().then(r => { if (r && r.url && r.url.startsWith('pianogame3:')) setTimeout(() => abrirReto(r.url), 1500); }).catch(() => {});
    } else if (/[?&]s=/.test(location.search)) setTimeout(() => abrirReto('pianogame3://cancion' + location.search), 1500);
  } catch (e) {}
  function cerrarRanking() { click(); $('#rank').classList.add('hidden'); $('#result').prepend($('#confetti')); }
  $('#rkOk').onclick = cerrarRanking;
  $('#rkShare').onclick = () => compartir(rkUlt_d, rkUlt_s, rkUlt_df);
  $('#rkShare').textContent = '📤 ' + RKT.sh;

  function endSong(failed, final) {
    if (!G || G.over) return;
    if (failed && !final && tryRevive()) return;
    G.over = true; padsShow(false);
    updatePowerBtn();
    stopMusic(G);
    const total = G.notes.length;
    const acc = (G.cnt.perfect + G.cnt.great * 0.7 + G.cnt.good * 0.4) / total;
    const stars = failed ? 0 : acc >= 0.93 ? 3 : acc >= 0.8 ? 2 : acc >= 0.6 ? 1 : 0;
    const grade = failed ? 'F' : acc >= 0.95 ? 'S' : acc >= 0.85 ? 'A' : acc >= 0.7 ? 'B' : 'C';
    // progreso, corona, monedas y desafío diario
    const openBefore = WORLDS.filter(w => w.songs.length && worldOpen(w)).length;
    const wSong = worldOf(G.song.id), nextId = wSong ? wSong.songs[wSong.songs.indexOf(G.song.id) + 1] : null, nextWasOpen = nextId ? songOpen(nextId) : true;
    const crown = !failed && G.cnt.miss === 0 && G.diff !== 'easy';
    const ps = prog.songs[G.song.id] || (prog.songs[G.song.id] = {});
    const pb = ps[G.diff] || { score: 0, stars: 0, crown: false };
    const newBest = !failed && G.score > pb.score;
    ps[G.diff] = { score: Math.max(pb.score, failed ? 0 : G.score), stars: Math.max(pb.stars, stars), crown: pb.crown || crown };
    let coins = failed ? Math.floor(G.score / 4000) : Math.floor(G.score / 2000) + stars * 10 + (crown ? 25 : 0);
    let dailyWon = false;
    if (G.daily && !failed) { const d = dailyInfo(); if (!d.done && stars >= d.goal) { prog.daily = d.key; coins += 100; dailyWon = true; } }
    const newSongOpen = nextId && !nextWasOpen && songOpen(nextId) && songById(nextId); if (newSongOpen) prog.nuevo[nextId] = 1;
    const chestReady = wSong && worldDone(wSong) && !prog.chest[wSong.id];
    prog.coins += coins; saveProg();
    const rkProm = !failed && G.score > 0 ? pedirRanking(G.song, G.diff, G.score, G.notes.length) : null;
    try { pgsTrasCancion({ id: G.song.id, failed, stars, crown, dailyWon, coins, grade, diff: G.diff, mode, maxCombo: G.maxCombo, perfect: G.cnt.perfect }); } catch (e) {}
    const newWorld = WORLDS.filter(w => w.songs.length && worldOpen(w)).length > openBefore ? WORLDS.filter(w => w.songs.length && worldOpen(w)).pop() : null;
    const g = G;
    adEnds++;
    setTimeout(() => breakAd().then(() => {
      if (G !== g) return; // ya empezó otra partida o salió al menú
      bannerOff();
      $('#hud').classList.add('hidden');
      $('#resTitle').textContent = failed ? TX.failShort : TX.clearShort;
      $('#resSong').textContent = songTitle(G.song); $('#resAuthor').textContent = songAuthor(G.song);
      const disc = $('#resDisc'); disc.style.backgroundImage = `url(${coverOf(G.song)})`; disc.style.filter = G.song.hue ? `hue-rotate(${G.song.hue}deg)` : '';
      $('#resGrade').textContent = grade;
      const med = $('#resMedal'); med.src = 'img/medal_' + ({ S: 's', A: 'a', B: 'b', C: 'c' }[grade] || 'c') + '.png'; med.classList.toggle('fail', failed);
      ['#resGrade', '#resMedal', '.rbanner'].forEach(q => { const e = $(q); e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; });
      const nx = nextSong(G.song); $('#btnNext').classList.toggle('hidden', !nx || failed); $('#btnNext').dataset.id = nx ? nx.id : '';
      if (!failed && stars >= 2) confetti(stars === 3 ? 90 : 45);
      [...$('#resStars').children].forEach(s => s.classList.remove('on', 'drop'));
      // estrellas una por una con sonido y vibración
      for (let i = 0; i < stars; i++) setTimeout(() => {
        if (G !== g) return; const el = $('#resStars').children[i]; el.classList.add('on', 'drop');
        arp([['A5'], ['C#6'], ['E6']][i], 0); hap('star');
      }, 450 + i * 380);
      // voz y festejo después de las estrellas
      const tEnd = 450 + stars * 380 + 250;
      setTimeout(() => {
        if (G !== g) return;
        if (crown) voice('unimaginable', true); else if (stars === 3) voice('magnificent', true);
      }, tEnd);
      setTimeout(() => {
        if (G !== g) return;
        if (newWorld) play('levelup'); else if (dailyWon) play('daily'); else if (newBest) play('record', 0.9); else if (coins > 0) play('coins', 0.7);
      }, tEnd + (crown || stars === 3 ? 1300 : 0));
      // puntaje que sube contando
      const target = G.score, t0c = performance.now();
      (function count() { if (G !== g) return; const k = Math.min(1, (performance.now() - t0c) / 1300);
        $('#resScore').textContent = Math.round(target * (1 - Math.pow(1 - k, 3))).toLocaleString(); if (k < 1) requestAnimationFrame(count); })();
      $('#resStats').innerHTML = [['perfect', G.cnt.perfect], ['great', G.cnt.great], ['good', G.cnt.good], ['miss', G.cnt.miss], ['maxc', G.maxCombo]]
        .map(([k, v]) => `<div class="k">${TX[k]}</div><div class="v">${v}</div>`).join('');
      $('#resExtra').innerHTML = (crown ? `<span class="crownwin"><img src="img/ic_crown.png"> ${TX.fullCombo}</span>` : '') +
        (newBest ? `<span class="nb">${TX.newBest}</span>` : '') +
        (newWorld ? `<span class="nb">🔓 ${worldName(newWorld)}</span>` : '') +
        (newSongOpen ? `<span class="nb">${WTX.unl}</span>` : '') + (chestReady ? `<span class="nb">🎁 ${worldName(wSong)}</span>` : '') +
        `<span class="coinwin"><img src="img/ic_coin.png"> +${coins}</span>` + (dailyWon ? `<span class="nb">${TX.dailyDone}</span>` : '');
      paintPromo();
      $('#result').classList.remove('hidden');
      if (rkProm) { const song = G.song, diff = G.diff, rkNotas = G.notes.length; rkProm.then(d => { if (d) { rkPos[song.id + '|' + diff] = { r: d.rank, t: d.total, d: 0, n: rkNotas }; rkGuardar(); } if (!d || G !== g) return;
        const ex = $('#resExtra'); const c = document.createElement('span'); c.id = 'rkChip'; c.className = 'rkchip'; ex.appendChild(c);
        c.onclick = () => { click(); mostrarRanking(d, song, diff); };
        setTimeout(() => { if (G === g && !$('#result').classList.contains('hidden')) mostrarRanking(d, song, diff); else c.textContent = '🌍 #' + d.rank.toLocaleString(); }, Math.max(1600, tEnd + 500));
      }); }
      setTimeout(idleAudio, 4000);
    }), failed ? 700 : 1100);
  }
  $('#btnRetry').onclick = () => { $('#rank').classList.add('hidden'); const s = G.song, d = G.diff, daily = G.daily; G = null; startSong(s, d, { daily }); };
  $('#btnMenu').onclick = () => { $('#rank').classList.add('hidden'); G = null; showMenu(); };
  $('#btnNext').onclick = () => { $('#rank').classList.add('hidden'); const s = songById($('#btnNext').dataset.id); if (!s) return; G = null; click(); startSong(s, store.get('diff_' + s.id, 'normal')); };
  function nextSong(song) { // la siguiente canción abierta del mismo mundo, o la primera del mundo siguiente
    const ws = WORLDS.filter(w => w.section === (song.piano ? 'piano' : 'ritmo'));
    const wi = ws.findIndex(w => w.songs.includes(song.id)); if (wi < 0) return null;
    const list = ws.slice(wi).filter(worldOpen).flatMap(w => w.songs).map(songById).filter(Boolean);
    const i = list.findIndex(s => s.id === song.id), nx = list[i + 1]; return nx && songOpen(nx.id) ? nx : null;
  }
  function confetti(n) {
    const box = $('#confetti'); box.innerHTML = ''; const cols = ['#ff3df0', '#3cf0ff', '#ffd24a', '#7dff6b', '#ffffff'];
    for (let i = 0; i < (LOWQ ? n / 2 : n); i++) { const e = document.createElement('i');
      e.style.left = Math.random() * 100 + '%'; e.style.background = cols[i % cols.length];
      e.style.animationDuration = (2.2 + Math.random() * 2.2) + 's'; e.style.animationDelay = (Math.random() * 1.2) + 's';
      e.style.transform = `rotate(${Math.random() * 360}deg)`; box.appendChild(e); }
    setTimeout(() => { box.innerHTML = ''; }, 5500);
  }
  $('#btnPower').onclick = () => activatePower();
  $('#btnExit').onclick = () => { pauseGame(); idleAudio(); };
  $('#pContinue').onclick = async () => { const b = $('#pContinue'); if (b.dataset.busy) return; b.dataset.busy = '1'; try { await ensureAudio(); } finally { delete b.dataset.busy; } resumeGame(); };
  $('#pRetry').onclick = () => { const s = G.song, d = G.diff, daily = G.daily; stopMusic(G); G = null; startSong(s, d, { daily }); };
  $('#pMenu').onclick = () => { stopMusic(G); G = null; updatePowerBtn(); showMenu(); };
  $('#revVideo').onclick = async () => { // video con premio (AdMob); en la web se simula
    clearInterval(G.revTimer); $('#revive').classList.add('hidden');
    if (!AM() && !adTest) { $('#adSim').classList.remove('hidden'); setTimeout(() => { $('#adSim').classList.add('hidden'); doRevive(); }, 1800); return; }
    $('#adSim').classList.remove('hidden');
    const r = await rewardAd(); $('#adSim').classList.add('hidden');
    if (r === true || r === 'noad') { G.revived = true; G.health = 60; updateHud(); $('#pause').classList.remove('hidden'); } else declineRevive();
  };
  $('#revCoins').onclick = () => { if (prog.coins < 50) return; prog.coins -= 50; saveProg(); doRevive(); };
  $('#revNo').onclick = () => declineRevive();
  document.addEventListener('visibilitychange', () => { if (document.hidden && !adBusy) { pauseGame(); try { Tone.getContext().rawContext.suspend(); } catch (e) {} } });

  function updateHud() {
    $('#score').textContent = G.score.toLocaleString();
    $('#health i').style.width = Math.max(0, G.health) + '%';
  }

  // ---------- geometría ----------
  const P = { // modo 2
    K: 6.5,
    horizon: () => { if (mode === 3) return H * 0.07; const i = IMG.bg2; if (i && i.naturalWidth) { const c = cover(i, true); return c.y + c.h * BG2_HORIZON; } return H * 0.24; }, hitY: () => H * 0.84, half: () => Math.min(W * 0.47, H * 0.32)
  };
  function proj(z) { // z: 0 en la línea de golpe, 1 en el horizonte → {y, s}
    const p = 1 / (1 + P.K * Math.max(-0.2, z)), pmin = 1 / (1 + P.K);
    const hy = P.hitY(), ho = P.horizon();
    return { y: ho + (hy - ho) * (p - pmin) / (1 - pmin), s: p };
  }
  function laneX2(lane, s) { const hw = P.half() * s; return W / 2 - hw + (lane + 0.5) * (2 * hw / 4); }
  function hitY1() { return H * 0.8; }
  // modo 3: pista curva en el espacio
  let curA = 0;
  function off3(z) { return curA * W * Math.max(0, z) * Math.max(0, z); }
  function x3(f, z) { const p = proj(z), hw = P.half() * p.s; return W / 2 + off3(z) - hw + f * hw / 2; }

  function laneFromX(x) {
    if (mode === 1) return Math.max(0, Math.min(3, Math.floor(x / (W / 4))));
    const hw = P.half(); const l = Math.floor((x - (W / 2 - hw)) / (2 * hw / 4));
    return Math.max(0, Math.min(3, l));
  }
  function hitPoint(lane) {
    if (mode === 1) return { x: (lane + 0.5) * W / 4, y: hitY1() };
    return { x: laneX2(lane, 1), y: P.hitY() };
  }

  // ---------- toques ----------
  const touches = new Map();
  function heardNow() { // el momento que realmente se está escuchando (descuenta la demora del parlante)
    const r = Tone.getContext().rawContext; return r.currentTime - (r.outputLatency || r.baseLatency || 0);
  }
  let clk = null;
  function smoothNow() {
    const a = heardNow(), p = performance.now() / 1000;
    if (!clk) clk = { off: a - p };
    const err = a - (p + clk.off);
    if (Math.abs(err) > 0.12) clk.off = a - p; else clk.off += err * 0.08;
    return p + clk.off;
  }
  function songTime() { return G.paused ? G.pauseSt : (smoothNow() - G.t0) * (G.rate || 1); }
  function setRate(r) { // modo guitarra: al fallar el tema se "traba" (baja la velocidad y el tono) y vuelve
    if (!G || !G.player || G.paused) return;
    r = Math.max(0.5, Math.min(1, r)); if (Math.abs(r - G.rate) < 0.002) return;
    const cur = songTime(); G.rate = r; G.t0 = smoothNow() - cur / r;
    try { G.player.playbackRate = r; } catch (e) {}
  }
  function press(id, x) {
    if (!G || G.over || G.paused) return;
    const lane = laneFromX(x), st = songTime();
    if (st < G.resumeAt - 0.15) return; // después de una pausa, los 3 segundos de repaso no cuentan
    G.keyGlow[lane] = 1; heldLane.set(id, lane);
    if (st < -0.25) return; // durante la cuenta 3-2-1 los toques no cuentan
    let best = null, bd = 1e9;
    for (const n of G.notes) {
      if (n.judged || n.lane !== lane) continue;
      const d = Math.abs(n.t - st);
      if (d < bd) { bd = d; best = n; }
      if (n.t - st > WIN.good * 1.45) break;
    }
    const wk = G.gtr ? 1.45 : 1;
    if (best && bd <= WIN.good * wk) {
      const j = bd <= WIN.perfect * wk ? 'perfect' : bd <= WIN.great * wk ? 'great' : 'good';
      judge(best, j);
      if (best.name) lead.triggerAttackRelease(best.name, Math.max(best.dur, 0.35) + 0.4, Tone.now(), j === 'good' ? 0.7 : 0.95);
      
      if (best.hold) { best.holding = id; touches.set(id, best); holdStart(best); } else playKick(noteAt(best));
    } else {
      // toque en el vacío: corta el combo y suena una nota apagada
      playKick();
      G.laneErr[lane] = 1; if (G.combo >= 10) G.shake = 0.25;
      if (G.combo >= 30) feverLost(); else { missSound(); hap('good'); }
      if (G.gtr) gtrTraba(0.5);
      G.combo = 0; G.health -= G.gtr ? 1.5 : 3; updateHud();
      if (!G.song.audio) lead.triggerAttackRelease(['C3', 'D3', 'E3', 'F3'][lane], 0.15, Tone.now(), 0.25);
      if (G.health <= 0) endSong(true);
    }
  }
  const heldLane = new Map(); // qué carril tiene apretado cada dedo/tecla (para hundir la tecla de piano)
  const laneHeld = i => { for (const l of heldLane.values()) if (l === i) return true; return false; };
  function release(id) {
    heldLane.delete(id);
    const n = touches.get(id); touches.delete(id);
    if (n && n.holding === id && !n.holdDone) n.holding = null;
    if (n) holdStop(n);
  }
  function judge(n, j) {
    n.judged = j; n.hitAt = performance.now();
    G.cnt[j]++;
    if (j === 'miss') {
      if (G.combo >= 10) G.shake = 0.3;
      if (G.combo >= 30) feverLost(); else { missSound(); hap('miss'); }
      G.combo = 0; G.health -= G.gtr ? 3 : 6;
      if (G.gtr) gtrTraba(1); else duck();
      G.laneErr[n.lane] = 1;
      pop(TX.miss, n.lane, '#ff4d6d');
      if (G.health <= 0) endSong(true);
    } else {
      G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo);
      if (G.gtr || G.metal) { G.gflame[n.lane] = 1; flames(n.lane); }
      if (G.piano) { G.gflame[n.lane] = 1; pnoSparks(n.lane); }
      const mult = Math.min(4, 1 + Math.floor(G.combo / 10)) * (G.power > 0 ? 2 : 1);
      G.score += { perfect: 300, great: 200, good: 100 }[j] * mult;
      G.energy = Math.min(1, G.energy + (j === 'perfect' ? 0.022 : j === 'great' ? 0.012 : 0.004));
      G.punch = Math.max(G.punch, j === 'perfect' ? 1 : j === 'great' ? 0.55 : 0.25);
      G.beams.push({ lane: n.lane, t: 0, j });
      shards(n.lane, j === 'perfect' ? 14 : 8);
      hitSound(j, n.lane); hap(j);
      if (G.combo === 30) feverOn();
      else if (G.combo % 10 === 0) { milestoneSound(G.combo / 10); hap('milestone'); G.banner = { text: G.combo + '!', t: 0, small: true }; }
      if (VOICE_AT[G.combo]) voice(VOICE_AT[G.combo]);
      G.health = Math.min(100, G.health + (j === 'perfect' ? 2 : 1));
      pop(TX[j], n.lane, j === 'perfect' ? '#fff35c' : j === 'great' ? '#5cf6ff' : '#b9ff8a');
      burst(n.lane, j === 'perfect' ? 30 : 16);
    }
    updateHud();
  }
  function tick(j) { // golpecito suave al acertar en canciones con audio
    try {
      if (!hitSfx) { hitSfx = new Tone.MembraneSynth({ pitchDecay: 0.008, octaves: 2, envelope: { attack: 0.001, decay: 0.06, sustain: 0 } }).connect(master); hitSfx.volume.value = -22; }
      hitSfx.triggerAttackRelease(j === 'perfect' ? 'G5' : 'D5', 0.03, Tone.now());
    } catch (e) {}
  }
  function gtrTraba(k) { // modo guitarra: la canción se frena un poco (como un disco que se traba) y suena la cuerda desafinada
    G.slow = Math.min(1, Math.max(G.slow, k)); G.shake = Math.max(G.shake, 0.18 * k);
    try { const n = Tone.now(); gtrBad.triggerAttackRelease('E2', 0.35, n, 0.5 * k); gtrBad.frequency.setValueAtTime(82, n); gtrBad.frequency.exponentialRampToValueAtTime(58, n + 0.35); } catch (e) {}
  }
  function duck() { // al fallar, la música se apaga un instante
    if (!G || !G.music) return;
    const g = G.music.gain, now = Tone.now();
    try { g.cancelScheduledValues(now); g.setValueAtTime(g.value, now); g.linearRampToValueAtTime(0.35, now + 0.04); g.linearRampToValueAtTime(1, now + 0.45); } catch (e) {}
  }
  // ---------- efectos de sonido (poder) ----------
  // ---------- efectos: se graban UNA vez al cargar y después se reproducen como sonidos cortos ----------
  // (antes eran sintetizadores en vivo: en tablets y celus lentos trababan la música)
  const LANE_TONES = ['A4', 'D5', 'E5', 'A5'];
  let gtrBad = null; try { gtrBad = new Tone.MonoSynth({ oscillator: { type: 'sawtooth' }, envelope: { attack: 0.005, decay: 0.3, sustain: 0, release: 0.1 }, filterEnvelope: { attack: 0.001, decay: 0.25, sustain: 0, baseFrequency: 300, octaves: 3 }, volume: -10 }).toDestination(); } catch (e) {}
  const FX = {}; let fxBus = null, fxReady = null;
  function renderFx() {
    if (fxReady) return fxReady;
    const jobs = [];
    const rec = (name, dur, fn) => jobs.push([name, dur, fn]);
    const bellSynth = () => { const verb = new Tone.Freeverb({ roomSize: 0.6, dampening: 3000, wet: 0.2 }).toDestination(); const b = new Tone.FMSynth({ harmonicity: 3.01, modulationIndex: 7,
      envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.4 }, modulationEnvelope: { attack: 0.001, decay: 0.2, sustain: 0, release: 0.2 } }).connect(verb); b.volume.value = -15; return b; };
    ['A4', 'D5', 'E5', 'A5', 'C#6', 'E6', 'A6', 'E5'].filter((v, k, a) => a.indexOf(v) === k).forEach(n => rec('bell_' + n, 1.3, () => bellSynth().triggerAttackRelease(n, 0.2, 0.01, 1)));
    rec('clap', 0.25, () => { const c = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.09, sustain: 0 } }); const f = new Tone.Filter(1600, 'bandpass').toDestination(); c.chain(f); c.volume.value = -16; c.triggerAttackRelease(0.06, 0.005); });
    rec('spark', 0.3, () => { const m = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.15, release: 0.05 }, harmonicity: 12, resonance: 7000, octaves: 1 }).toDestination(); m.volume.value = -31; m.triggerAttackRelease('C7', 0.05, 0.005, 0.6); });
    ['A1', 'E1'].forEach(n => rec('boom_' + n, 1.0, () => { const b = new Tone.MembraneSynth({ pitchDecay: 0.09, octaves: 7, envelope: { attack: 0.001, decay: 0.7, sustain: 0 } }).toDestination(); b.volume.value = -6; b.triggerAttackRelease(n, 0.5, 0.005); }));
    const sw = (name, from, to, dur, vol) => rec(name, dur + 0.05, () => { const nf = new Tone.Filter(from, 'lowpass').toDestination(), g = new Tone.Gain(0); const nz = new Tone.Noise('pink').chain(g, nf); nz.start(0);
      nf.frequency.setValueAtTime(from, 0); nf.frequency.exponentialRampToValueAtTime(to, dur); g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(vol, dur * 0.6); g.gain.linearRampToValueAtTime(0, dur); });
    rec('drum_k', 0.4, () => { const k = new Tone.MembraneSynth({ pitchDecay: 0.03, octaves: 6, envelope: { attack: 0.001, decay: 0.35, sustain: 0, release: 0.1 } }).toDestination(); k.volume.value = -6; k.triggerAttackRelease('C1', 0.2, 0.005); });
    rec('drum_s', 0.25, () => { const n = new Tone.NoiseSynth({ noise: { type: 'white' }, envelope: { attack: 0.001, decay: 0.16, sustain: 0 } }).toDestination(); n.volume.value = -20; n.triggerAttackRelease(0.12, 0.005); });
    rec('drum_h', 0.1, () => { const h = new Tone.MetalSynth({ envelope: { attack: 0.001, decay: 0.05, release: 0.01 }, harmonicity: 5.1, resonance: 4000, octaves: 1.5 }).toDestination(); h.volume.value = -34; h.triggerAttackRelease('C6', 0.03, 0.005, 0.5); });
    for (let l = 1; l <= 6; l++) sw('mile' + l, 300, 2500 + l * 600, 0.35, 0.22);
    sw('swFever', 200, 9000, 0.5, 0.35); sw('swOff', 6000, 300, 0.35, 0.25); sw('swMiss', 3500, 180, 0.2, 0.3); sw('swPower', 150, 12000, 0.7, 0.4);
    // de a uno (Tone.Offline cambia el contexto de audio mientras graba)
    fxReady = (async () => { for (const [name, dur, fn] of jobs) { try { FX[name] = (await Tone.Offline(fn, dur)).get(); } catch (e) {} } })();
    return fxReady;
  }
  // Sección Piano: mientras tocás solo suena el piano (sin bombo, láser, efectos, voces ni cuenta hablada)
  function pianoQuiet() { return !!(G && G.piano && !G.over && $('#menu').classList.contains('hidden')); }
  function fx(name, vol, delay) {
    const b = FX[name]; if (!b || pianoQuiet()) return;
    try {
      const raw = Tone.getContext().rawContext;
      if (!fxBus) { fxBus = raw.createGain(); fxBus.gain.value = 0.9 * settings.sfx; fxBus.connect(master ? master.input : raw.destination); }
      const src = raw.createBufferSource(); src.buffer = b;
      if (vol != null && vol !== 1) { const g = raw.createGain(); g.gain.value = vol; src.connect(g); g.connect(fxBus); } else src.connect(fxBus);
      src.start(raw.currentTime + (delay || 0));
    } catch (e) {}
  }
  function hitSound(j, lane) {
    const v = j === 'perfect' ? 1 : j === 'great' ? 0.7 : 0.4;
    // al tocar suena el bombo; acá solo queda un brillito suave cuando es PERFECT (sin campanita ni aplauso)
    if (j === 'perfect') fx('spark', 0.6);
  }
  function arp(notes, step) { notes.forEach((n, i) => fx('bell_' + n, 0.9, i * step)); }
  function milestoneSound(level) { fx('mile' + Math.min(6, Math.max(1, level))); }
  function feverOnSound() {
    fx('boom_A1'); fx('swFever'); arp(['A5', 'C#6', 'E6', 'A6'], 0.06);
    if (G.music) { try { G.music.gain.rampTo(1.25 * settings.music, 0.2); } catch (e) {} }
  }
  function feverOffSound() {
    for (let i = 0; i < 5; i++) fx('spark', 1, i * 0.03); fx('swOff');
    if (G.music) { try { G.music.gain.rampTo(settings.music, 0.3); } catch (e) {} }
  }
  function missSound() { fx('swMiss'); }
  function powerSound() { fx('boom_E1'); fx('swPower'); arp(['E5', 'A5', 'C#6', 'E6', 'A6'], 0.05); }

  // ---------- sonidos grabados y voces (Pixabay) ----------
  const SND = {}, SND_LIST = ['kick', 'laser', 'countdown', 'palillo', 'estadio', 'pad_snare', 'pad_crash', 'pad_scratch', 'button', 'record', 'levelup', 'bonus', 'daily', 'coins', 'voz/great', 'voz/awesome', 'voz/insane', 'voz/superb', 'voz/epic', 'voz/crazy', 'voz/magnificent', 'voz/unimaginable'];
  let sndGain = null, lastVoice = 0;
  const sndPend = {};
  function loadSnd() { // carga los efectos que falten (si alguno falló, lo reintenta la próxima vez)
    try {
      if (!sndGain) sndGain = new Tone.Gain(settings.sfx).toDestination();
      const raw = Tone.getContext().rawContext;
      SND_LIST.filter(n => !SND[n] && !sndPend[n]).forEach(n => { sndPend[n] = 1; fetch(localAudio('sfx/' + n + (n === 'laser' ? '.wav' : '.mp3'))).then(r => r.arrayBuffer()).then(b => raw.decodeAudioData(b)).then(d => { SND[n] = d; }).catch(() => {}).finally(() => { delete sndPend[n]; }); });
    } catch (e) {}
  }
  function play(n, vol, delay) {
    const d = SND[n]; if (!d || !sndGain || (pianoQuiet() && n !== 'button')) return;
    try {
      const raw = Tone.getContext().rawContext, src = raw.createBufferSource(), g = raw.createGain();
      src.buffer = d; g.gain.value = vol == null ? 1 : vol; src.connect(g); g.connect(sndGain.input);
      src.start(raw.currentTime + (delay || 0));
    } catch (e) {}
  }
  function playH(n, vol, at, loop, force) { // como play(), pero devuelve la manija para poder cortarlo
    const d = SND[n]; if (!d || !sndGain || (pianoQuiet() && !force)) return null;
    try {
      const raw = Tone.getContext().rawContext, src = raw.createBufferSource(), g = raw.createGain();
      const t = Math.max(raw.currentTime, at == null ? 0 : at);
      src.buffer = d; src.loop = !!loop; src.connect(g); g.connect(sndGain.input);
      if (loop) { g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); } else g.gain.value = vol;
      src.start(t); return { src, g };
    } catch (e) { return null; }
  }
  function fadeOut(h, tau) {
    if (!h) return;
    try { const raw = Tone.getContext().rawContext, now = raw.currentTime; h.g.gain.cancelScheduledValues(now); h.g.gain.setValueAtTime(h.g.gain.value, now);
      h.g.gain.setTargetAtTime(0, now, tau || 0.06); h.src.stop(now + 0.6); } catch (e) {}
  }
  // bombo al tocar: suena justo en el golpe de la canción (el momento exacto de la nota), aunque el dedo llegue un poquito antes.
  // En la sección Piano no hay bombo. Mientras sostenés una nota larga suena el láser hasta que soltás.
  function noteAt(n) { return G.t0 + n.t; } // momento de la nota en el reloj del audio (mismo que la música)
  function playKick(at) { if (settings.kick > 0 && !(G && (G.piano || G.gtr))) playH('kick', 1.1 * settings.kick, at); }
  function holdStart(n) { if (settings.kick > 0 && !(G && G.gtr)) n.hs = playH('laser', 0.55 * settings.kick, noteAt(n), true); }
  function holdStop(n) { if (n && n.hs) { fadeOut(n.hs, n.holdDone ? 0.12 : 0.05); n.hs = null; } }
  // cuenta 3-2-1-GO: el "GO" cae justo cuando arranca la canción
  let cdSrc = null;
  function crowdOn(g, intro) { // multitud de estadio (bandas): fuerte antes de las baquetas, después bajita y en loop
    crowdOff(g); const h = playH('estadio', intro ? 0.85 : 0.2, null, true, true); if (!h) return; g.crowd = h;
    if (intro) { try { const raw = Tone.getContext().rawContext, now = raw.currentTime, t0 = Math.max(now + 0.5, g.t0 - 0.4);
      h.g.gain.setValueAtTime(0.85, t0); h.g.gain.linearRampToValueAtTime(0.2, t0 + 1.6); } catch (e) {} }
  }
  function crowdOff(g) { if (g && g.crowd) { try { fadeOut(g.crowd, 0.25); } catch (e) {} g.crowd = null; } }
  // ---- pads de batería al costado (solo Ritmo): tocás para darle tu onda; si cae a tiempo, suma "GROOVE" ----
  const PADS = [['crash', 'pad_crash', 0.8], ['snare', 'pad_snare', 0.9], ['kick', 'kick', 1.0], ['scratch', 'pad_scratch', 0.9]];
  const PADT = ({ es: ['¡GROOVE!', '¡Tu solo!'], en: ['GROOVE!', 'Your solo!'], pt: ['GROOVE!', 'Seu solo!'], fr: ['GROOVE !', 'Ton solo !'], de: ['GROOVE!', 'Dein Solo!'], it: ['GROOVE!', 'Il tuo assolo!'], ru: ['ГРУВ!', 'Твоё соло!'], tr: ['GROOVE!', 'Senin solon!'], ar: ['!جروف', '!دورك المنفرد'], id: ['GROOVE!', 'Solo kamu!'], ko: ['그루브!', '너의 솔로!'] })[L] || ['GROOVE!', 'Your solo!'];
  function padsBuild() {
    let box = $('#drumPads'); if (box) return box;
    box = document.createElement('div'); box.id = 'drumPads'; box.className = 'hidden';
    box.innerHTML = PADS.map(([k]) => `<button class="dpad dp_${k}" data-k="${k}"><img src="img/gtr/pad_${k}.png" alt=""></button>`).join('') + '<div id="dpSolo"></div>';
    document.body.appendChild(box);
    box.querySelectorAll('.dpad').forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); padHit(b); }, { passive: false }));
    return box;
  }
  function padsShow(on) { const b = on ? padsBuild() : $('#drumPads'); if (!b) return; b.classList.toggle('hidden', !on); if (on && G) { G.padLast = null; G.padStreak = 0; G.pIdx = 0; } }
  function restNow(st) { // ¿la canción está en un respiro? (no hay notas cerca)
    if (!G) return false; let i = G.pIdx || 0; const N = G.notes;
    while (i < N.length && N[i].t + (N[i].hold ? N[i].dur : 0) < st - 0.05) i++; G.pIdx = i;
    const next = i < N.length ? N[i].t : 1e9, prev = i > 0 ? N[i - 1].t + (N[i - 1].hold ? N[i - 1].dur : 0) : -1e9;
    return next - st > 1.1 && st - prev > 0.25;
  }
  function padFloat(txt, b, col) {
    const f = document.createElement('i'); f.className = 'dpf'; f.textContent = txt; f.style.color = col;
    const r = b.getBoundingClientRect(); f.style.left = (r.right + 6) + 'px'; f.style.top = (r.top + r.height / 2 - 12) + 'px';
    document.body.appendChild(f); setTimeout(() => f.remove(), 800);
  }
  function padHit(b) {
    if (!G || G.over || G.paused) return;
    const def = PADS.find(p => p[0] === b.dataset.k); try { loadSnd(); playH(def[1], def[2] * (def[1] === 'kick' ? Math.max(0.4, settings.kick || 0.8) : 1), null, false, true); } catch (e) {}
    b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit');
    if (def[0] === 'scratch') { b.classList.remove('scr'); void b.offsetWidth; b.classList.add('scr'); }
    const st = songTime(); if (st < 0) return;
    const half = (G.song.unit || 0.5) / 2, ph = G.song.phase || 0, pos = (st - ph) / half, slot = Math.round(pos), err = Math.abs(pos - slot) * half;
    if (err <= 0.075) {
      if (slot === G.padLast) return; // un golpe por tiempo: apretar sin parar no suma
      G.padLast = slot; G.padStreak = (G.padStreak || 0) + 1;
      const solo = restNow(st), mult = 1 + Math.min(4, Math.floor(G.padStreak / 4));
      const pts = 40 * mult * (solo ? 2 : 1); G.score += pts; updateHud();
      padFloat((solo ? '🔥 ' : '') + PADT[0] + ' +' + pts, b, solo ? '#ffd23f' : '#7dff6b'); hap('good');
    } else if (slot !== G.padLast) G.padStreak = 0;
  }
  let bqSynth = null;
  function baquetaAt(at) { // golpe de baqueta: el sonido grabado si ya cargó; si no, uno sintetizado para que nunca falte
    const h = playH('palillo', 1.0, at, false, true); if (h) return h;
    try {
      if (!bqSynth) bqSynth = new Tone.MetalSynth({ frequency: 520, envelope: { attack: 0.001, decay: 0.07, release: 0.02 }, harmonicity: 3.1, modulationIndex: 12, resonance: 3200, octaves: 0.6, volume: -8 }).toDestination();
      bqSynth.triggerAttackRelease(0.05, Math.max(Tone.now(), at));
    } catch (e) {}
    return null;
  }
  function startCountdown(g) {
    stopCountdown(); g.cdIdx = -1;
    const bq = !!(g.song && g.song.band);
    if (bq) { // bandas: 4 golpes de baqueta al tempo del tema; el tema entra en el tiempo siguiente
      let u = g.song.unit || 0.5; while (u < 0.4) u *= 2; while (u * 4 > LEAD - 0.2) u /= 2;
      const ph = ((g.song.phase || 0) % u + u) % u;
      g.bqAt = [4, 3, 2, 1].map(k => ph - k * u);
      try { loadSnd(); } catch (e) {}
      crowdOn(g, true);
      g.bqH = g.bqAt.map(t => baquetaAt(g.t0 + t));
      cdSrc = null; return;
    }
    cdSrc = playH('countdown', 1.0, g.t0 - CD_GO, false, true);
  }
  function stopCountdown() { if (cdSrc) { fadeOut(cdSrc, 0.03); cdSrc = null; } if (G && G.bqH) { G.bqH.forEach(h => { try { if (h) fadeOut(h, 0.02); } catch (e) {} }); G.bqH = null; } if (G) G.cdIdx = 9; }
  function voice(n, force) { // las voces no se pisan entre ellas
    const now = performance.now(); if (!force && now - lastVoice < 1300) return; lastVoice = now; play('voz/' + n, 1.1);
  }
  const VOICE_AT = { 25: 'great', 50: 'awesome', 100: 'insane', 200: 'superb' };

  function pop(text, lane, color) { G.pops.push({ text, lane, color, t: 0 }); if (G.pops.length > 4) G.pops.shift(); }
  function feverOn() {
    G.fever = true; G.banner = { text: TX.fever + ' ×4', t: 0 }; G.flash = 1;
    feverOnSound(); hap('fever'); voice('epic', true);
    contar('fever');
  }
  function feverLost() {
    G.fever = false; feverOffSound(); hap('lost');
    if (false) for (let i = 0; i < 60; i++) G.fx.push({ shard: true, x: Math.random() * W, y: Math.random() * H * 0.8, vx: (Math.random() - 0.5) * 500, vy: -100 - Math.random() * 300,
      life: 0.7 + Math.random() * 0.5, t: 0, c: '#dff6ff', r: 4 + Math.random() * 9, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 20 });
  }
  function shards(lane, k) {
    if (LOWQ) k = Math.ceil(k / 2); if (G.fx.length > 240) k = Math.min(k, 3);
    const p = hitPoint(lane), c = LC(lane);
    for (let i = 0; i < k; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.6, v = 250 + Math.random() * 550;
      G.fx.push({ shard: true, x: p.x + (Math.random() - 0.5) * 30, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.45 + Math.random() * 0.35, t: 0,
        c: Math.random() < 0.3 ? '#ffffff' : c, r: 3 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 30 });
    }
  }
  function activatePower() {
    if (!G || G.over || G.energy < 1 || G.power > 0) return;
    G.energy = 0; G.power = 10; G.flash = 1; G.banner = { text: '⚡ ' + TX.power + ' ×2', t: 0 };
    powerSound(); hap('power'); voice('crazy', true); updatePowerBtn();
    contar('power');
    for (let i = 0; i < 4; i++) burst(i, 24);
  }
  function updatePowerBtn() {
    const b = document.getElementById('btnPower'); if (!b) return;
    b.classList.toggle('hidden', !(G && !G.over && G.energy >= 1 && !(G.power > 0)));
  }
  function flames(lane) { // llamas que suben del botón (modo guitarra)
    const p = hitPoint(lane), c = GCOL[lane], n = LOWQ ? 6 : 12;
    for (let i = 0; i < n; i++) G.fx.push({ up: true, x: p.x + (Math.random() - 0.5) * 26, y: p.y - 6, vx: (Math.random() - 0.5) * 50, vy: -260 - Math.random() * 260, life: 0.35 + Math.random() * 0.25, t: 0, c: Math.random() < 0.45 ? '#ffb02e' : Math.random() < 0.5 ? '#fff3c0' : c, r: 5 + Math.random() * 7 });
  }
  function burst(lane, k) {
    if (LOWQ) k = Math.ceil(k / 2); if (G.fx.length > 240) k = Math.min(k, 4);
    const p = hitPoint(lane), c = LC(lane);
    for (let i = 0; i < k; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.3, v = 180 + Math.random() * 420;
      G.fx.push({ x: p.x, y: p.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.5 + Math.random() * 0.4, t: 0, c, r: 2 + Math.random() * 3 });
    }
    G.fx.push({ ring: true, x: p.x, y: p.y, t: 0, life: 0.35, c });
  }

  cv.addEventListener('touchstart', e => { e.preventDefault(); for (const t of e.changedTouches) press(t.identifier, t.clientX - OX); }, { passive: false });
  cv.addEventListener('touchend', e => { e.preventDefault(); for (const t of e.changedTouches) release(t.identifier); }, { passive: false });
  cv.addEventListener('touchcancel', e => { for (const t of e.changedTouches) release(t.identifier); });
  cv.addEventListener('mousedown', e => press('m', e.clientX - OX));
  window.addEventListener('mouseup', () => release('m'));
  const KEYS = { d: 0, f: 1, j: 2, k: 3, ArrowLeft: 0, ArrowDown: 1, ArrowUp: 2, ArrowRight: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
  window.addEventListener('keydown', e => {
    if (e.repeat || !(e.key in KEYS) || !G) return;
    const lane = KEYS[e.key], x = mode === 1 ? (lane + 0.5) * W / 4 : laneX2(lane, 1);
    press('k' + e.key, x);
  });
  window.addEventListener('keyup', e => release('k' + e.key));

  // ---------- fondo ----------
  const IMG = {}; ['bg1', 'bg2'].forEach(k => { const i = new Image(); let tries = 0; i.onerror = () => { if (tries++ < 3) setTimeout(() => { i.src = 'img/' + k + '.jpg?r=' + Date.now(); }, 1500); }; i.src = 'img/' + k + '.jpg'; IMG[k] = i; });
  const BG2_HORIZON = 410 / 1456; // altura del horizonte en bg2
  // fondo propio de cada mundo (img/w/<mundo>.jpg); si no hay, el de Ciudad Neón
  const WBG = {};
  function worldBg(song) {
    const w = worldOf(song.id); if (!w) return null;
    if (!(w.id in WBG)) { const i = new Image(); i.onerror = () => { WBG[w.id] = null; }; i.src = 'img/w/' + w.id + '.jpg'; WBG[w.id] = i; }
    return WBG[w.id];
  }
  function cover(img, alignTop) {
    const s = Math.max(W / img.naturalWidth, H / img.naturalHeight), w = img.naturalWidth * s, h = img.naturalHeight * s;
    return { x: (W - w) / 2, y: alignTop ? 0 : (H - h) / 2, w, h, s };
  }
  const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random() }));
  function drawBg(dt, beatPulse) {
    if (G && G.gtr) { drawGtrBg(beatPulse); return; }
    if (G && G.piano) { drawPnoBg(beatPulse); return; }
    if (G && mode === 3) { drawSpace(dt, beatPulse); return; }
    const wb = G && G.wbg && G.wbg.complete && G.wbg.naturalWidth ? G.wbg : null;
    const img = G ? (wb || (mode === 1 ? IMG.bg1 : IMG.bg2)) : null;
    if (img && img.complete && img.naturalWidth) {
      const key = mode + ':' + W + 'x' + H + ':' + DPR + ':' + img.src;
      if (!bgCache || bgKey !== key) { // escalar la imagen una sola vez (no en cada cuadro)
        const c = cover(img, mode === 2); bgCache = document.createElement('canvas');
        bgCache.width = Math.round(W * DPR); bgCache.height = Math.round(H * DPR);
        const bx = bgCache.getContext('2d'); bx.setTransform(DPR, 0, 0, DPR, 0, 0); bx.drawImage(img, c.x, c.y, c.w, c.h); bgKey = key;
      }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(bgCache, 0, 0); ctx.restore();
      ctx.fillStyle = `rgba(6,2,18,${mode === 1 ? 0.42 - beatPulse * 0.12 : 0.12 - beatPulse * 0.08})`; ctx.fillRect(0, 0, W, H);
      if (G && G.combo >= 30) { ctx.fillStyle = 'rgba(255,80,40,0.08)'; ctx.fillRect(0, 0, W, H); }
      if (G && beatPulse > 0.01) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const hy = mode === 2 ? P.horizon() : H * 0.05, warm = G.fever ? '255,110,40' : G.power > 0 ? '80,150,255' : '255,60,220';
        const rg2 = ctx.createRadialGradient(W / 2, hy, 0, W / 2, hy, W * 0.9);
        rg2.addColorStop(0, `rgba(${warm},${beatPulse * (G.fever || G.power > 0 ? 0.45 : 0.28)})`); rg2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg2; ctx.fillRect(0, 0, W, H); ctx.restore();
      }
      drawStars(dt, 0.5); return;
    }
    const g = ctx.createLinearGradient(0, 0, 0, H);
    const fire = G && G.combo >= 30;
    g.addColorStop(0, fire ? '#2a0636' : '#0b0526'); g.addColorStop(0.55, fire ? '#3b0a2a' : '#1a0844'); g.addColorStop(1, '#05020f');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // brillo que late con el ritmo
    const rg = ctx.createRadialGradient(W / 2, H * 0.25, 0, W / 2, H * 0.25, H * 0.7);
    const a = 0.12 + beatPulse * 0.18;
    rg.addColorStop(0, `rgba(${fire ? '255,90,60' : '155,60,255'},${a})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(0, 0, W, H);
    drawStars(dt, 1);
  }
  let spaceCache = null, spaceKey = '';
  function drawSpace(dt, beatPulse) {
    const key = W + 'x' + H + ':' + DPR;
    if (!spaceCache || spaceKey !== key) {
      spaceCache = document.createElement('canvas'); spaceCache.width = Math.round(W * DPR); spaceCache.height = Math.round(H * DPR);
      const b = spaceCache.getContext('2d'); b.setTransform(DPR, 0, 0, DPR, 0, 0);
      const g = b.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#040b3a'); g.addColorStop(0.45, '#0d1f8a'); g.addColorStop(0.8, '#3a1290'); g.addColorStop(1, '#8a1a9a');
      b.fillStyle = g; b.fillRect(0, 0, W, H);
      let seed = 7; const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
      // nebulosas
      [[0.55, 0.18, 0.55, '90,140,255', 0.35], [0.2, 0.45, 0.5, '200,80,255', 0.22], [0.85, 0.6, 0.45, '60,220,255', 0.18], [0.5, 0.9, 0.6, '255,70,200', 0.25]].forEach(([x, y, r, c, a]) => {
        const rg = b.createRadialGradient(W * x, H * y, 0, W * x, H * y, Math.max(W, H) * r); rg.addColorStop(0, `rgba(${c},${a})`); rg.addColorStop(1, 'rgba(0,0,0,0)'); b.fillStyle = rg; b.fillRect(0, 0, W, H);
      });
      // vía láctea
      b.save(); b.translate(W * 0.6, H * 0.15); b.rotate(-0.9);
      for (let i = 0; i < 900; i++) { const x = (R() - 0.5) * H * 1.2, y = (R() + R() + R() - 1.5) * W * 0.12; b.fillStyle = `rgba(220,230,255,${0.15 + R() * 0.5})`; const s = R() * 1.4 + 0.3; b.fillRect(x, y, s, s); }
      b.restore();
      for (let i = 0; i < 260; i++) { const s = R() * 1.8 + 0.4; b.fillStyle = `rgba(255,255,255,${0.3 + R() * 0.7})`; b.fillRect(R() * W, R() * H, s, s); }
      // planetas
      const planet = (x, y, r, c1, c2, ring) => {
        const gl = b.createRadialGradient(x, y, r * 0.8, x, y, r * 1.8); gl.addColorStop(0, hexA(c1, 0.35)); gl.addColorStop(1, hexA(c1, 0)); b.fillStyle = gl; b.beginPath(); b.arc(x, y, r * 1.8, 0, 7); b.fill();
        const pg = b.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r); pg.addColorStop(0, c1); pg.addColorStop(1, c2);
        b.globalAlpha = 0.85; b.fillStyle = pg; b.beginPath(); b.arc(x, y, r, 0, 7); b.fill(); b.globalAlpha = 1;
        if (ring) { b.save(); b.translate(x, y); b.rotate(-0.25); b.strokeStyle = hexA(c1, 0.55); b.lineWidth = r * 0.07; b.beginPath(); b.ellipse(0, 0, r * 1.9, r * 0.42, 0, 0, 7); b.stroke(); b.restore(); }
      };
      const m = Math.min(W, H);
      planet(W * 0.62, H * 0.34, m * 0.2, '#d78cff', '#5a2aa8', true);
      planet(W * 0.68, H * 0.17, m * 0.07, '#ffd0d8', '#c06080', false);
      planet(W * 0.86, H * 0.3, m * 0.075, '#6ff0ff', '#1a70b0', false);
      planet(W * 0.12, H * 0.5, m * 0.09, '#ff7ad8', '#6a2090', false);
      planet(W * 0.85, H * 0.12, m * 0.035, '#ffe58a', '#b08a20', false);
      planet(W * 0.25, H * 0.16, m * 0.05, '#a0b8d8', '#3a4a80', false);
      spaceKey = key;
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(spaceCache, 0, 0); ctx.restore();
    // estrellas fugaces
    const t = performance.now() / 1000;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 4; i++) {
      const k = ((t * 0.25 + i * 0.37) % 1.6); if (k > 1) continue;
      const sx = W * (0.15 + ((i * 0.31) % 0.8)) + k * W * 0.35, sy = H * (0.05 + i * 0.13) + k * H * 0.25, l = 60 + i * 15;
      const sg = ctx.createLinearGradient(sx, sy, sx - l, sy - l * 0.7); const c = i % 2 ? '120,240,255' : '255,230,120';
      sg.addColorStop(0, `rgba(${c},${0.9 * (1 - k)})`); sg.addColorStop(1, `rgba(${c},0)`);
      ctx.strokeStyle = sg; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - l, sy - l * 0.7); ctx.stroke();
    }
    if (beatPulse > 0.01) {
      const warm = G.fever ? '255,110,40' : G.power > 0 ? '80,150,255' : '120,160,255';
      const rg2 = ctx.createRadialGradient(W / 2, H * 0.3, 0, W / 2, H * 0.3, W); rg2.addColorStop(0, `rgba(${warm},${beatPulse * 0.25})`); rg2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg2; ctx.fillRect(0, 0, W, H);
    }
    ctx.restore();
    drawStars(dt, 0.6);
  }
  function drawStars(dt, alpha) {
    const speed = G && !G.over ? 0.06 + Math.min(G.combo, 60) * 0.002 : 0.02;
    ctx.fillStyle = '#fff';
    stars.forEach(s => {
      s.y += dt * speed * (0.4 + s.z); if (s.y > 1) { s.y -= 1; s.x = Math.random(); }
      ctx.globalAlpha = (0.25 + s.z * 0.6) * alpha; ctx.fillRect(s.x * W, s.y * H, 1 + s.z * 1.6, 1 + s.z * 1.6);
    });
    ctx.globalAlpha = 1;
  }

  // ---------- dibujo modo 1 ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x, y, w, h, r) : ctx.rect(x, y, w, h); }
  function drawMode1(st) {
    const lw = W / 4, hy = hitY1(), T = G.travel, pxs = hy / T, tileH = Math.max(60, Math.min(H * 0.15, (G.gap || 0.4) * pxs * 0.92));
    // columnas
    for (let i = 0; i < 4; i++) {
      const gg = ctx.createLinearGradient(0, 0, 0, H);
      gg.addColorStop(0, 'rgba(255,255,255,0)'); gg.addColorStop(1, hexA(COLORS[i], 0.07 + G.keyGlow[i] * 0.2));
      ctx.fillStyle = gg; ctx.fillRect(i * lw, 0, lw, H);
      if (G.laneErr[i] > 0) { ctx.fillStyle = `rgba(255,40,80,${G.laneErr[i] * 0.35})`; ctx.fillRect(i * lw, 0, lw, H); }
      if (i) { ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fillRect(i * lw - 0.5, 0, 1, H); }
    }
    // notas
    ctx.save(); ctx.globalCompositeOperation = 'source-over';
    for (const n of G.notes) {
      const dtop = n.t - st;
      if (dtop > T * 1.1) break;
      const yb = hy - dtop * pxs; // borde inferior
      const len = n.hold ? Math.max(tileH, n.dur * pxs) : tileH;
      if (yb - len > H) continue;
      const x = n.lane * lw + 4, w = lw - 8, c = COLORS[n.lane];
      if (n.judged && n.judged !== 'miss' && !n.hold) {
        const k = (performance.now() - n.hitAt) / 260; if (k > 1) continue;
        ctx.globalAlpha = 1 - k; ctx.fillStyle = hexA(c, 0.85);
        rr(x - k * 10, hy - tileH - k * 10, w + k * 20, tileH + k * 20, 14); ctx.fill(); ctx.globalAlpha = 1; continue;
      }
      if (n.judged === 'miss') ctx.globalAlpha = 0.35;
      let top = yb - len, bottom = yb;
      if (n.hold && n.judged && n.judged !== 'miss') { bottom = Math.min(yb, hy); if (bottom - top < 6) continue; }
      // brillo exterior
      ctx.fillStyle = hexA(c, 0.18); rr(x - 5, top - 5, w + 10, bottom - top + 10, 18); ctx.fill();
      const g = ctx.createLinearGradient(0, top, 0, bottom);
      g.addColorStop(0, hexA(c, n.hold ? 0.35 : 0.55)); g.addColorStop(1, '#140a2e');
      ctx.fillStyle = g; rr(x, top, w, bottom - top, 14); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = c; ctx.stroke();
      if (n.hold) { // rayo central
        ctx.fillStyle = hexA(c, n.holding ? 0.95 : 0.6); ctx.fillRect(x + w / 2 - 3, top + 10, 6, bottom - top - 20);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.75)'; rr(x + 10, bottom - 14, w - 20, 5, 3); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    // línea y teclas
    const kh = H - hy;
    for (let i = 0; i < 4; i++) {
      const c = COLORS[i], gl = G.keyGlow[i];
      const g = ctx.createLinearGradient(0, hy, 0, H);
      g.addColorStop(0, hexA(c, 0.25 + gl * 0.6)); g.addColorStop(1, 'rgba(10,4,30,0.9)');
      ctx.fillStyle = g; rr(i * lw + 5, hy + 6 + gl * 4, lw - 10, kh - 16, 16); ctx.fill();
      ctx.lineWidth = 2 + gl * 2; ctx.strokeStyle = hexA(c, 0.6 + gl * 0.4); ctx.stroke();
    }
    const lg = ctx.createLinearGradient(0, 0, W, 0);
    COLORS.forEach((c, i) => lg.addColorStop(i / 3, c));
    ctx.fillStyle = lg; ctx.globalAlpha = 0.9; ctx.fillRect(0, hy - 2, W, 4); ctx.globalAlpha = 0.25; ctx.fillRect(0, hy - 8, W, 16); ctx.globalAlpha = 1;
  }

  // ---------- dibujo modo 2 ----------
  function drawMode2(st) {
    const T = G.travel, ho = P.horizon(), hy = P.hitY(), hw = P.half();
    const top = proj(1), bot = proj(0), ext = proj(-0.12);
    // pista
    const twTop = hw * top.s, twBot = hw * ext.s;
    ctx.beginPath(); ctx.moveTo(W / 2 - twTop, top.y); ctx.lineTo(W / 2 + twTop, top.y); ctx.lineTo(W / 2 + twBot, ext.y); ctx.lineTo(W / 2 - twBot, ext.y); ctx.closePath();
    const tg = ctx.createLinearGradient(0, top.y, 0, ext.y); tg.addColorStop(0, 'rgba(30,10,70,0.2)'); tg.addColorStop(1, 'rgba(20,6,50,0.92)');
    ctx.fillStyle = tg; ctx.fill();
    // carriles iluminados al tocar
    for (let i = 0; i < 4; i++) {
      const gl = G.keyGlow[i] * 0.5 + G.laneErr[i] * 0.4; if (gl < 0.02) continue;
      const l0 = W / 2 - twTop + i * twTop / 2, l1 = W / 2 - twBot + i * twBot / 2;
      ctx.beginPath(); ctx.moveTo(l0, top.y); ctx.lineTo(l0 + twTop / 2, top.y); ctx.lineTo(l1 + twBot / 2, ext.y); ctx.lineTo(l1, ext.y); ctx.closePath();
      const lg = ctx.createLinearGradient(0, top.y, 0, ext.y); const c = G.laneErr[i] > G.keyGlow[i] ? '#ff2850' : LC(i);
      lg.addColorStop(0, hexA(c, 0)); lg.addColorStop(1, hexA(c, gl)); ctx.fillStyle = lg; ctx.fill();
    }
    // líneas de tiempo que vienen hacia vos (sensación de velocidad)
    const beat = G.song.unit * (G.song.unit < 0.3 ? 4 : 1);
    ctx.strokeStyle = 'rgba(160,120,255,0.25)';
    for (let k = Math.floor(st / beat); k < st / beat + T / beat + 1; k++) {
      const z = (k * beat - st) / T; if (z < -0.12 || z > 1) continue;
      const p = proj(z); const w = hw * p.s; ctx.lineWidth = 1 + p.s * 2; ctx.beginPath(); ctx.moveTo(W / 2 - w, p.y); ctx.lineTo(W / 2 + w, p.y); ctx.stroke();
    }
    // divisiones y bordes neón
    for (let i = 0; i <= 4; i++) {
      const x0 = W / 2 - twTop + i * twTop / 2, x1 = W / 2 - twBot + i * twBot / 2;
      const edge = i === 0 || i === 4;
      ctx.strokeStyle = edge ? (i === 0 ? '#ff3df0' : '#3cf0ff') : 'rgba(255,255,255,0.14)';
      ctx.lineWidth = edge ? 3 : 1.2;
      ctx.beginPath(); ctx.moveTo(x0, top.y); ctx.lineTo(x1, ext.y); ctx.stroke();
      if (edge) { ctx.globalAlpha = 0.25; ctx.lineWidth = 10; ctx.stroke(); ctx.globalAlpha = 1; }
    }
    // notas (de atrás hacia adelante)
    const vis = [];
    for (const n of G.notes) { const z = (n.t - st) / T; if (z > 1.02) break; if (z + n.dur / T < -0.15) continue; vis.push(n); }
    for (let i = vis.length - 1; i >= 0; i--) {
      const n = vis[i], c = LC(n.lane);
      let z = (n.t - st) / T;
      if (n.judged && n.judged !== 'miss' && !n.hold) {
        const k = (performance.now() - n.hitAt) / 220; if (k > 1) continue;
        const p = proj(0), x = laneX2(n.lane, 1), w = (hw / 2) * 0.9;
        ctx.globalAlpha = 1 - k; ctx.fillStyle = hexA(c, 0.8); ctx.beginPath(); ctx.ellipse(x, p.y, w * (0.6 + k), 14 + k * 30, 0, 0, Math.PI * 2); ctx.fill(); ctx.globalAlpha = 1; continue;
      }
      if (n.judged === 'miss') ctx.globalAlpha = 0.3;
      if (n.hold) { // rayo de nota larga
        let z0 = z, z1 = (n.t + n.dur - st) / T;
        if (n.judged && n.judged !== 'miss') z0 = Math.max(0, z0);
        z1 = Math.min(z1, 1);
        if (z1 > z0) {
          const a = proj(z0), b = proj(z1), wa = hw / 2 * a.s * 0.32, wb = hw / 2 * b.s * 0.32, xa = laneX2(n.lane, a.s), xb = laneX2(n.lane, b.s);
          ctx.beginPath(); ctx.moveTo(xa - wa, a.y); ctx.lineTo(xa + wa, a.y); ctx.lineTo(xb + wb, b.y); ctx.lineTo(xb - wb, b.y); ctx.closePath();
          ctx.fillStyle = hexA(c, n.holding ? 0.95 : 0.55); ctx.fill();
        }
        if (n.judged && n.judged !== 'miss') { ctx.globalAlpha = 1; continue; }
      }
      if (z < -0.15) { ctx.globalAlpha = 1; continue; }
      const p = proj(z), x = laneX2(n.lane, p.s), w = (hw / 2) * p.s * 0.86, h = Math.max(8, 38 * p.s);
      const cc = G.power > 0 ? '#9fd4ff' : G.fever ? '#ffcf4a' : c;
      const mi = G.metal ? GIMG['note' + n.lane] : null; // notas de metal (arte de Gemini) en la sección Ritmo
      if (mi && gok(mi)) { const mw = w * 0.95, mh = mw * mi.naturalHeight / mi.naturalWidth; if (G.power > 0 || G.fever) { ctx.fillStyle = hexA(cc, 0.3); ctx.beginPath(); ctx.ellipse(x, p.y, mw * 0.6, mh * 0.6, 0, 0, Math.PI * 2); ctx.fill(); } ctx.drawImage(mi, x - mw / 2, p.y - mh * 0.55, mw, mh); ctx.globalAlpha = 1; continue; }
      // gema
      const gi = GEM[G.power > 0 ? 'cyan' : G.fever ? 'gold' : GEM_LANE[n.lane]];
      if (gi.complete && gi.naturalWidth) {
        const gh = w * 0.52;
        ctx.fillStyle = hexA(cc, 0.22); rr(x - w / 2 - 5 * p.s, p.y - gh / 2 - 5 * p.s, w + 10 * p.s, gh + 10 * p.s, 12 * p.s); ctx.fill();
        ctx.drawImage(gi, x - w / 2, p.y - gh / 2, w, gh);
      } else {
        ctx.fillStyle = hexA(cc, 0.25); rr(x - w / 2 - 6 * p.s, p.y - h / 2 - 6 * p.s, w + 12 * p.s, h + 12 * p.s, 10 * p.s); ctx.fill();
        const g = ctx.createLinearGradient(0, p.y - h / 2, 0, p.y + h / 2);
        g.addColorStop(0, '#ffffff'); g.addColorStop(0.35, cc); g.addColorStop(1, hexA(cc, 0.6));
        ctx.fillStyle = g; rr(x - w / 2, p.y - h / 2, w, h, 8 * p.s); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // teclas de golpe
    if (G.metal && gok(GIMG.btn0)) { // botones de metal (arte de Gemini)
      for (let i = 0; i < 4; i++) {
        const x = laneX2(i, 1), im = GIMG['btn' + i], w = hw / 2 * 0.92, gl = G.keyGlow[i], h = w * im.naturalHeight / im.naturalWidth, dy = gl * 3;
        if (gok(im)) ctx.drawImage(im, x - w / 2, hy - h * 0.55 + dy, w, h);
        if (gl > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x, hy - h * 0.1 + dy, 2, x, hy - h * 0.1 + dy, w * 0.7); rg.addColorStop(0, hexA(GCOL[i], 0.9 * gl)); rg.addColorStop(1, hexA(GCOL[i], 0)); ctx.fillStyle = rg; ctx.fillRect(x - w, hy - h, w * 2, h * 2); ctx.restore(); }
      }
      return;
    }
    for (let i = 0; i < 4; i++) {
      const x = laneX2(i, 1), w = hw / 2 * 0.86, c = COLORS[i], gl = G.keyGlow[i];
      ctx.fillStyle = hexA(c, 0.15 + gl * 0.5); ctx.beginPath(); ctx.ellipse(x, hy, w / 2 + 8 + gl * 6, 22 + gl * 8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = c; ctx.beginPath(); ctx.ellipse(x, hy, w / 2, 16 + gl * 4, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = hexA(c, 0.35 + gl * 0.6); ctx.beginPath(); ctx.ellipse(x, hy + 2 * gl, w / 2 - 6, 11, 0, 0, Math.PI * 2); ctx.fill();
    }
  }

  // ---------- modo guitarra (sección bandas) — arte de Gemini en img/gtr ----------
  const GIMG = {}; ['bg.jpg', 'fret.jpg', 'fret_nb.jpg', 'mesh_nb.jpg', 'pad0.png', 'pad1.png', 'pad2.png', 'pad3.png', 'guitar.png', 'btn0.png', 'btn1.png', 'btn2.png', 'btn3.png', 'note0.png', 'note1.png', 'note2.png', 'note3.png']
    .forEach(f => { const i = new Image(); i.src = 'img/gtr/' + f; GIMG[f.split('.')[0]] = i; });
  function gok(i) { return i && i.complete && i.naturalWidth; }
  // efectos de show en vivo para bandas: reflectores que barren, chispas que suben, destellos con el ritmo
  const GSPK = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), v: 0.4 + Math.random(), r: Math.random(), c: Math.random() }));
  const GDUST = Array.from({ length: 50 }, () => ({ x: Math.random(), y: Math.random(), z: Math.random(), ph: Math.random() * 7 }));
  let gtrFire = [], gfxC = null, gbgC = null, gbgK = '';
  // cada banda tiene su escenario (siempre el mismo para la misma banda)
  const GFONDOS = ['', 'estadio', 'festival', 'bar', 'terraza'], GFIMG = {};
  function fondoBanda(song) {
    const w = worldOf(song.id), id = (w && w.id) || song.id; let h = 0;
    for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
    const n = GFONDOS[h % GFONDOS.length]; if (!n) return null;
    if (!GFIMG[n]) { const i = new Image(); i.src = 'img/gtr/fondos/' + n + '.jpg'; GFIMG[n] = i; }
    return GFIMG[n];
  }
  function drawGtrBg(pulse) {
    const bg = gok(G.gbg) ? G.gbg : GIMG.bg, dt = Math.min(0.05, G.__dt || 0.016), t = performance.now() / 1000;
    if (gok(bg)) {
      const k = W + 'x' + H + ':' + DPR + ':' + bg.src;
      if (!gbgC || gbgK !== k) { const c = cover(bg, true); gbgC = document.createElement('canvas'); gbgC.width = Math.round(W * DPR); gbgC.height = Math.round(H * DPR); const b = gbgC.getContext('2d'); b.setTransform(DPR, 0, 0, DPR, 0, 0); b.drawImage(bg, c.x, c.y, c.w, c.h); gbgK = k; }
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(gbgC, 0, 0); ctx.restore();
      ctx.fillStyle = `rgba(10,0,30,${0.25 - pulse * 0.12})`; ctx.fillRect(0, 0, W, H);
    } else { ctx.fillStyle = '#12052a'; ctx.fillRect(0, 0, W, H); }
    const fuego = G.combo >= 30 || G.fever, ritmo = Math.min(1, (G.combo || 0) / 40);
    // las luces (reflectores y destello) se dibujan en un lienzo chico (1/4 del tamaño) y se agrandan:
    // como son suaves se ven igual, pero cuestan ~16 veces menos que pintarlas a tamaño completo
    const q = 0.25, fw = Math.max(1, Math.round(W * q)), fh = Math.max(1, Math.round(H * q));
    if (!gfxC || gfxC.width !== fw || gfxC.height !== fh) { gfxC = document.createElement('canvas'); gfxC.width = fw; gfxC.height = fh; }
    const x = gfxC.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, fw, fh); x.setTransform(q, 0, 0, q, 0, 0);
    x.globalCompositeOperation = 'lighter';
    const COLS = fuego ? ['255,120,40', '255,60,140', '255,200,80', '255,90,60'] : ['255,60,220', '70,220,255', '170,90,255', '255,90,200'];
    for (let i = 0; i < 4; i++) {
      const ox = W * (0.12 + i * 0.25), oy = -H * 0.02, ang = Math.sin(t * (0.5 + i * 0.13) + i * 1.7) * 0.55, len = H * 0.95, ww = W * 0.11;
      const a = 0.07 + pulse * 0.13 + ritmo * 0.04;
      x.save(); x.translate(ox, oy); x.rotate(ang);
      const lg = x.createLinearGradient(0, 0, 0, len); lg.addColorStop(0, `rgba(${COLS[i]},${a * 2.2})`); lg.addColorStop(1, `rgba(${COLS[i]},0)`);
      x.fillStyle = lg; x.beginPath(); x.moveTo(-4, 0); x.lineTo(4, 0); x.lineTo(ww, len); x.lineTo(-ww, len); x.closePath(); x.fill();
      x.restore();
      const fg = x.createRadialGradient(ox, 4, 0, ox, 4, 26 + pulse * 18); fg.addColorStop(0, `rgba(255,255,255,${0.5 + pulse * 0.4})`); fg.addColorStop(0.3, `rgba(${COLS[i]},${0.4 + pulse * 0.3})`); fg.addColorStop(1, `rgba(${COLS[i]},0)`);
      x.fillStyle = fg; x.fillRect(ox - 50, -40, 100, 100);
    }
    if (pulse > 0.01) { // destello del escenario con cada golpe
      const c = fuego ? '255,110,40' : (Math.floor(t * 0.5) % 2 ? '70,200,255' : '255,60,220');
      const rg = x.createRadialGradient(W / 2, H * 0.22, 0, W / 2, H * 0.22, W * 0.95); rg.addColorStop(0, `rgba(${c},${pulse * 0.3})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = rg; x.fillRect(0, 0, W, H);
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(gfxC, 0, 0, W, H);
    // polvo y humo con luz flotando
    GDUST.forEach(d => {
      d.y -= dt * (0.01 + d.z * 0.02); d.x += Math.sin(t * 0.6 + d.ph) * dt * 0.01; if (d.y < -0.05) { d.y = 1.05; d.x = Math.random(); }
      ctx.fillStyle = `rgba(220,200,255,${(0.12 + d.z * 0.3) * (0.7 + pulse * 0.6)})`; const r = 0.8 + d.z * 1.8; ctx.fillRect(d.x * W, d.y * H, r, r);
    });
    // chispas que suben desde abajo (más rápidas y más con el combo)
    const nsp = Math.round(25 + ritmo * 45);
    for (let k = 0; k < nsp; k++) {
      const p = GSPK[k]; p.y -= dt * p.v * (0.12 + ritmo * 0.18 + pulse * 0.08); p.x += Math.sin(t * 2 + p.r * 9) * dt * 0.02;
      if (p.y < 0.25) { p.y = 1 + Math.random() * 0.1; p.x = Math.random(); }
      const life = Math.min(1, (p.y - 0.25) / 0.35), col = fuego || p.c < 0.4 ? '255,170,70' : p.c < 0.7 ? '255,90,220' : '110,230,255';
      const sz = 1 + p.r * 2.2; ctx.fillStyle = `rgba(${col},${0.85 * life})`;
      ctx.fillRect(p.x * W, p.y * H, sz, sz * 2.4);
    }
    // con racha grande: fuegos artificiales a los costados
    if (fuego && pulse > 0.9 && Math.random() < 0.35) gtrFire.push({ x: Math.random() < 0.5 ? W * 0.08 : W * 0.92, t: 0 });
    gtrFire = gtrFire.filter(f => (f.t += dt) < 0.7);
    gtrFire.forEach(f => {
      for (let j = 0; j < 14; j++) { const h = f.t * H * 0.55 * (0.6 + (j % 5) * 0.1), sx = f.x + Math.sin(j * 1.9) * 18 * f.t * 3; ctx.fillStyle = `rgba(255,${150 + j * 6},60,${0.9 * (1 - f.t / 0.7)})`; ctx.fillRect(sx, H * 0.62 - h, 2.5, 6); }
    });
    ctx.restore();
    if (G.slow > 0.05) { ctx.fillStyle = `rgba(255,20,40,${G.slow * 0.16})`; ctx.fillRect(0, 0, W, H); }
  }
  const FMIPS = {};
  function fretMips(key) { // versiones de la textura del diapasón cada vez más chicas y suaves (como hacen los juegos 3D)
    key = key || 'fret'; if (FMIPS[key]) return FMIPS[key]; const tex = key === 'lane_pno' ? PIMG.lane : GIMG[key]; if (!gok(tex)) return null;
    const M = FMIPS[key] = []; let src = tex, w = tex.naturalWidth, h = tex.naturalHeight;
    for (let k = 0; k < 5; k++) {
      const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const x = c.getContext('2d');
      x.imageSmoothingEnabled = true; try { x.imageSmoothingQuality = 'high'; } catch (e) {}
      if (k === 0) { try { x.filter = 'blur(0.6px)'; } catch (e) {} }
      x.drawImage(src, 0, 0, c.width, c.height); M.push(c); src = c; w /= 2; h /= 2;
    }
    return M;
  }
  function zOfY(y) { // inversa de proj(): de la altura en pantalla a la profundidad
    const pmin = 1 / (1 + P.K), ho = P.horizon(), hy = P.hitY();
    const p = pmin + (y - ho) / (hy - ho) * (1 - pmin); return { p, z: (1 / p - 1) / P.K };
  }
  function drawGuitar(st) {
    const neon = !G.gtr; // sección Ritmo: mismo diapasón pero con bordes de neón que cambian de color
    const T = G.travel, hy = P.hitY(), hw = P.half(), ho = P.horizon(), beat = G.song.unit, BW = 1.12;
    const top = proj(1);
    // diapasón: la textura de Gemini en perspectiva, una franja por fila; un traste por tiempo
    const mips = fretMips(neon ? 'mesh_nb' : 'fret');
    if (mips) {
      // cada fila toma de la textura justo el pedazo que le corresponde (y de una versión más chica si está lejos): así la malla no hace "rayas" al ir rápido
      const step = LOWQ ? 3 : 2; ctx.imageSmoothingEnabled = true; try { ctx.imageSmoothingQuality = 'high'; } catch (e) {}
      for (let y = Math.floor(top.y); y < H; y += step) {
        const q = zOfY(y + step / 2), q2 = zOfY(y + step), w = hw * q.p * (neon ? 1 : BW);
        const m = mips.find(c => c.width <= w * 2.2) || mips[mips.length - 1], tw = m.width, th = m.height;
        let v = ((st + q.z * T) / beat) % 1; if (v < 0) v += 1;
        const span = Math.min(th * 0.5, Math.max(1, Math.abs(q.z - q2.z) * T / beat * th));
        let sy = (1 - v) * th - span / 2; if (sy < 0) sy += th; if (sy + span > th) sy = th - span;
        ctx.globalAlpha = Math.min(1, Math.max(0, (1 - q.z) * 2.2)); ctx.drawImage(m, 0, sy, tw, span, W / 2 - w, y, w * 2, step + 0.6);
      }
      ctx.globalAlpha = 1;
    }
    if (neon) { // bordes de neón que van cambiando de color
      const pb = zOfY(H).p, hue = (performance.now() / 25) % 360;
      for (const sg of [-1, 1]) {
        const col = `hsl(${(hue + (sg > 0 ? 160 : 0)) % 360},100%,60%)`;
        const x0 = W / 2 + sg * hw * top.s, x1 = W / 2 + sg * hw * pb;
        ctx.save(); ctx.strokeStyle = col; ctx.lineCap = 'round';
        ctx.globalAlpha = 0.25; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x0, top.y); ctx.lineTo(x1, H); ctx.stroke();
        ctx.globalAlpha = 0.5; ctx.lineWidth = 6; ctx.stroke();
        ctx.globalAlpha = 1; ctx.lineWidth = 3; ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1; ctx.stroke(); ctx.restore();
      }
    }
    // carril iluminado al tocar / rojo al fallar
    for (let i = 0; i < 4; i++) {
      const gl = G.keyGlow[i] * 0.3 + G.laneErr[i] * 0.35; if (gl < 0.02) continue;
      const t0 = top.y, w0 = hw * top.s, w1 = hw * 1.25, y1 = H;
      const l0 = W / 2 - w0 + i * w0 / 2, l1 = W / 2 - w1 + i * w1 / 2;
      ctx.beginPath(); ctx.moveTo(l0, t0); ctx.lineTo(l0 + w0 / 2, t0); ctx.lineTo(l1 + w1 / 2, y1); ctx.lineTo(l1, y1); ctx.closePath();
      const lg = ctx.createLinearGradient(0, t0, 0, hy); const c = G.laneErr[i] > G.keyGlow[i] ? '#ff2850' : GCOL[i];
      lg.addColorStop(0, hexA(c, 0)); lg.addColorStop(1, hexA(c, gl)); ctx.fillStyle = lg; ctx.fill();
    }
    // sección Ritmo: sin cuerdas, solo las divisiones finas entre carriles (como antes)
    if (neon) {
      const pb = zOfY(H).p;
      for (let i = 1; i < 4; i++) {
        const x0 = W / 2 - hw * top.s + i * (2 * hw * top.s / 4), x1 = W / 2 - hw * pb + i * (2 * hw * pb / 4);
        const lg = ctx.createLinearGradient(0, top.y, 0, H); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(1, 'rgba(255,255,255,0.22)');
        ctx.strokeStyle = lg; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, top.y); ctx.lineTo(x1, H); ctx.stroke();
      }
    }
    // cuerdas de metal que vibran al tocar (onda estacionaria) — solo en bandas
    const now = performance.now() / 1000;
    for (let i = 0; i < (neon ? 0 : 4); i++) {
      const A = G.gflame[i], thick = 1.6 + i * 0.7, seg = 24;
      const pts = [];
      for (let k = 0; k <= seg; k++) {
        const u = k / seg, y = top.y + (H - top.y) * u, q = zOfY(y), x = W / 2 - hw * q.p + (i + 0.5) * (2 * hw * q.p / 4);
        const vib = A * Math.sin(Math.PI * u) * Math.sin(now * 95 + i) * (4 + 10 * q.p);
        pts.push([x + vib, y, q.p]);
      }
      const drawLine = (lw, col) => { ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
      if (A > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; drawLine(thick * 5, hexA(GCOL[i], 0.25 * A)); drawLine(thick * 2.2, hexA(GCOL[i], 0.7 * A)); ctx.restore(); }
      drawLine(thick + 1.2, 'rgba(20,20,25,0.7)');
      const sg = ctx.createLinearGradient(0, top.y, 0, H); sg.addColorStop(0, 'rgba(150,150,160,0.6)'); sg.addColorStop(0.6, '#f4f4fa'); sg.addColorStop(1, '#ffffff');
      drawLine(thick, sg);
    }
    // notas (de atrás hacia adelante)
    const vis = [];
    for (const n of G.notes) { const z = (n.t - st) / T; if (z > 1.02) break; if (z + n.dur / T < -0.1) continue; vis.push(n); }
    for (let i = vis.length - 1; i >= 0; i--) {
      const n = vis[i], c = GCOL[n.lane];
      const z = (n.t - st) / T;
      if (n.judged && n.judged !== 'miss' && !n.hold) continue;
      if (n.judged === 'miss') ctx.globalAlpha = 0.3;
      if (n.hold) { // estela de luz de la nota larga
        let z0 = z; const z1 = Math.min((n.t + n.dur - st) / T, 1);
        if (n.judged && n.judged !== 'miss') z0 = Math.max(0, z0);
        if (z1 > z0) {
          const a = proj(z0), b = proj(z1), wa = hw / 2 * a.s * 0.13, wb = hw / 2 * b.s * 0.13, xa = laneX2(n.lane, a.s), xb = laneX2(n.lane, b.s);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const lg = ctx.createLinearGradient(0, b.y, 0, a.y); lg.addColorStop(0, hexA(c, 0.15)); lg.addColorStop(1, hexA(c, n.holding ? 1 : 0.75));
          ctx.beginPath(); ctx.moveTo(xa - wa * 2.2, a.y); ctx.lineTo(xa + wa * 2.2, a.y); ctx.lineTo(xb + wb * 2.2, b.y); ctx.lineTo(xb - wb * 2.2, b.y); ctx.closePath(); ctx.fillStyle = hexA(c, 0.18); ctx.fill();
          ctx.beginPath(); ctx.moveTo(xa - wa, a.y); ctx.lineTo(xa + wa, a.y); ctx.lineTo(xb + wb, b.y); ctx.lineTo(xb - wb, b.y); ctx.closePath(); ctx.fillStyle = lg; ctx.fill();
          ctx.restore();
        }
        if (n.judged && n.judged !== 'miss') { ctx.globalAlpha = 1; continue; }
      }
      if (z < -0.1) { ctx.globalAlpha = 1; continue; }
      const p = proj(z), x = laneX2(n.lane, p.s), im = GIMG['note' + n.lane], w = (hw / 2) * p.s * 0.82;
      if (gok(im)) { const h = w * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, x - w / 2, p.y - h * 0.55, w, h); }
      else { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(x, p.y, w / 2, w / 4, 0, 0, Math.PI * 2); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    // botones de golpe (Gemini): en bandas los de metal, en Ritmo los pads de máquina de ritmo
    for (let i = 0; i < 4; i++) {
      const x = laneX2(i, 1), im = GIMG[(neon ? 'pad' : 'btn') + i], w = hw / 2 * (neon ? 0.96 : 0.92), gl = Math.max(G.keyGlow[i], G.gflame[i]);
      if (gok(im)) {
        const h = w * im.naturalHeight / im.naturalWidth * (neon ? 0.72 : 1), dy = gl * 3;
        ctx.drawImage(im, x - w / 2, hy - h * 0.55 + dy, w, h);
        if (gl > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x, hy - h * 0.1 + dy, 2, x, hy - h * 0.1 + dy, w * 0.7); rg.addColorStop(0, hexA(GCOL[i], 0.9 * gl)); rg.addColorStop(1, hexA(GCOL[i], 0)); ctx.fillStyle = rg; ctx.fillRect(x - w, hy - h, w * 2, h * 2); ctx.restore(); }
      }
    }
    // guitarra eléctrica arriba a la izquierda
    const gi = GIMG.guitar; if (!neon && gok(gi)) { const h = Math.min(H * 0.17, 150), w = h * gi.naturalWidth / gi.naturalHeight; ctx.save(); ctx.translate(16 + h * 0.3, top.y + h * 0.55); ctx.rotate(0.38); ctx.drawImage(gi, -w / 2, -h / 2, w, h); ctx.restore(); }
  }

  // ---------- sección Piano: teclas de marfil, madera laqueada con oro y notas de cristal (arte de Gemini en img/pno) ----------
  const PIMG = {}; ['bg.jpg', 'lane.jpg', 'key0.png', 'key1.png', 'key2.png', 'key3.png', 'keyp0.png', 'keyp1.png', 'keyp2.png', 'keyp3.png', 'note0.png', 'note1.png', 'note2.png', 'note3.png']
    .forEach(f => { const i = new Image(); i.src = 'img/pno/' + f; PIMG[f.split('.')[0]] = i; });
  function pnoSparks(lane) { // chispas doradas al tocar
    const p = hitPoint(lane), n = LOWQ ? 6 : 12;
    for (let i = 0; i < n; i++) G.fx.push({ up: true, x: p.x + (Math.random() - 0.5) * 40, y: p.y - 10, vx: (Math.random() - 0.5) * 120, vy: -180 - Math.random() * 220, life: 0.45 + Math.random() * 0.3, t: 0, c: Math.random() < 0.6 ? '#ffe9a8' : PCOL[lane], r: 3 + Math.random() * 4 });
  }
  const PKB = {}; // límites horizontales opacos por fila de cada imagen de tecla
  function keyRows(im) {
    const k = im.src; if (PKB[k]) return PKB[k];
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, c.width, c.height).data, rows = [];
    for (let y = 0; y < c.height; y++) { let a = -1, b = -1; for (let xx = 0; xx < c.width; xx++) { if (d[(y * c.width + xx) * 4 + 3] > 60) { if (a < 0) a = xx; b = xx; } } rows.push([a, b]); }
    let gold = Math.round(c.height * 0.74); for (let y = Math.round(c.height * 0.5); y < c.height; y++) { const o = (y * c.width + (c.width >> 1)) * 4; if (d[o] > 170 && d[o + 1] > 120 && d[o + 2] < 110) { gold = y; break; } }
    return (PKB[k] = { rows, gold, c });
  }
  function rPoly(pts, r) { // polígono con esquinas redondeadas
    ctx.beginPath();
    for (let k = 0; k < pts.length; k++) {
      const p0 = pts[(k + pts.length - 1) % pts.length], p1 = pts[k], p2 = pts[(k + 1) % pts.length];
      const m0 = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2];
      if (k === 0) ctx.moveTo(m0[0], m0[1]);
      ctx.arcTo(p1[0], p1[1], p2[0], p2[1], r);
    }
    ctx.closePath();
  }
  function drawPKeysWarp(hy, hw) { // teclas de marfil dibujadas en perspectiva: ocupan todo el carril y se hunden hasta abajo al presionar
    const topH = hw * 0.30, botOff = hw * 0.12, frontH = hw * 0.15, gap = Math.max(4, hw * 0.034), r = Math.max(5, hw * 0.045);
    const laneAt = (i, y) => { const w = hw * zOfY(y).p; return [W / 2 - w + i * w / 2, W / 2 - w + (i + 1) * w / 2]; };
    for (let i = 0; i < 4; i++) {
      const gl = Math.max(G.keyGlow[i], G.gflame[i]), down = laneHeld(i) || gl > 0.6;
      const sink = down ? frontH * 0.82 : 0, fh = frontH - sink;
      const y0 = hy - topH + sink, y1 = hy + botOff + sink;
      const [a0, b0] = laneAt(i, hy - topH), [a1, b1] = laneAt(i, hy + botOff);
      const tl = [a0 + gap, y0], tr = [b0 - gap, y0], br = [b1 - gap, y1], bl = [a1 + gap, y1];
      // sombra sobre la pista
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.filter = 'blur(6px)';
      ctx.fillRect(bl[0] + 2, y1 + fh - 4, br[0] - bl[0] - 4, 12); ctx.restore();
      // frente de la tecla
      if (fh > 0.5) {
        const fg = ctx.createLinearGradient(0, y1, 0, y1 + fh);
        fg.addColorStop(0, '#e4ddd2'); fg.addColorStop(0.5, '#d3cabd'); fg.addColorStop(1, '#b5aa9a');
        ctx.fillStyle = fg; rPoly([[bl[0], y1 - r], [br[0], y1 - r], [br[0], y1 + fh], [bl[0], y1 + fh]], r * 0.8); ctx.fill();
      }
      // cara de arriba
      const tg = ctx.createLinearGradient(0, y0, 0, y1);
      if (down) { tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#fff3d4'); }
      else { tg.addColorStop(0, '#f6f1e6'); tg.addColorStop(0.6, '#fbf8f1'); tg.addColorStop(1, '#efe8da'); }
      ctx.fillStyle = tg; rPoly([tl, tr, br, bl], r); ctx.fill();
      // brillo suave arriba y borde fino
      ctx.save(); rPoly([tl, tr, br, bl], r); ctx.clip();
      const hg = ctx.createLinearGradient(tl[0], 0, tr[0], 0);
      hg.addColorStop(0, 'rgba(255,255,255,0)'); hg.addColorStop(0.5, 'rgba(255,255,255,0.35)'); hg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hg; ctx.fillRect(tl[0], y0, tr[0] - tl[0], (y1 - y0) * 0.35); ctx.restore();
      ctx.strokeStyle = 'rgba(120,100,70,0.35)'; ctx.lineWidth = 1; rPoly([tl, tr, br, bl], r); ctx.stroke();
      // filo dorado entre la cara de arriba y el frente
      const gg = ctx.createLinearGradient(bl[0], 0, br[0], 0);
      gg.addColorStop(0, '#9c7430'); gg.addColorStop(0.5, '#f3d27a'); gg.addColorStop(1, '#9c7430');
      ctx.fillStyle = gg; ctx.fillRect(bl[0] + r * 0.5, y1 - 1, br[0] - bl[0] - r, Math.max(2, hw * 0.012));
      if (gl > 0.05) { const x = (a1 + b1) / 2, kw = b1 - a1; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x, hy, 2, x, hy, kw * 0.8); rg.addColorStop(0, hexA(PCOL[i], 0.5 * gl)); rg.addColorStop(1, hexA(PCOL[i], 0)); ctx.fillStyle = rg; ctx.fillRect(x - kw, hy - kw, kw * 2, kw * 2); ctx.restore(); }
    }
  }
  function drawPnoBg(pulse) {
    const bg = PIMG.bg;
    if (gok(bg)) { const c = cover(bg, true); ctx.drawImage(bg, c.x, c.y, c.w, c.h); ctx.fillStyle = `rgba(8,4,0,${0.18 - pulse * 0.1})`; ctx.fillRect(0, 0, W, H); }
    else { ctx.fillStyle = '#140a04'; ctx.fillRect(0, 0, W, H); }
  }
  function drawPianoTrack(st) {
    const T = G.travel, hy = P.hitY(), hw = P.half(), beat = G.song.unit;
    const top = proj(1);
    const mips = fretMips('lane_pno');
    if (mips) {
      const step = LOWQ ? 3 : 2; ctx.imageSmoothingEnabled = true; try { ctx.imageSmoothingQuality = 'high'; } catch (e) {}
      for (let y = Math.floor(top.y); y < H; y += step) {
        const q = zOfY(y + step / 2), q2 = zOfY(y + step), w = hw * q.p;
        const m = mips.find(c => c.width <= w * 2.2) || mips[mips.length - 1], tw = m.width, th = m.height;
        let v = ((st + q.z * T) / (beat * 4)) % 1; if (v < 0) v += 1;
        const span = Math.min(th * 0.5, Math.max(1, Math.abs(q.z - q2.z) * T / (beat * 4) * th));
        let sy = (1 - v) * th - span / 2; if (sy < 0) sy += th; if (sy + span > th) sy = th - span;
        ctx.globalAlpha = Math.min(1, Math.max(0, (1 - q.z) * 2.2)); ctx.drawImage(m, 0, sy, tw, span, W / 2 - w, y, w * 2, step + 0.6);
      }
      ctx.globalAlpha = 1;
    }
    // reflejo cálido en el carril que tocás
    for (let i = 0; i < 4; i++) {
      const gl = G.keyGlow[i] * 0.3 + G.laneErr[i] * 0.3; if (gl < 0.02) continue;
      const w0 = hw * top.s, w1 = hw * zOfY(hy).p, l0 = W / 2 - w0 + i * w0 / 2, l1 = W / 2 - w1 + i * w1 / 2;
      ctx.beginPath(); ctx.moveTo(l0, top.y); ctx.lineTo(l0 + w0 / 2, top.y); ctx.lineTo(l1 + w1 / 2, hy); ctx.lineTo(l1, hy); ctx.closePath();
      const lg = ctx.createLinearGradient(0, top.y, 0, hy), c = G.laneErr[i] > G.keyGlow[i] ? '#ff2850' : PCOL[i];
      lg.addColorStop(0, hexA(c, 0)); lg.addColorStop(1, hexA(c, gl)); ctx.fillStyle = lg; ctx.fill();
    }
    // notas de cristal
    const vis = [];
    for (const n of G.notes) { const z = (n.t - st) / T; if (z > 1.02) break; if (z + n.dur / T < -0.1) continue; vis.push(n); }
    for (let i = vis.length - 1; i >= 0; i--) {
      const n = vis[i], c = PCOL[n.lane], z = (n.t - st) / T;
      if (n.judged && n.judged !== 'miss' && !n.hold) continue;
      if (n.judged === 'miss') ctx.globalAlpha = 0.3;
      if (n.hold) { // barra de luz que se va consumiendo
        let z0 = z; const z1 = Math.min((n.t + n.dur - st) / T, 1);
        if (n.judged && n.judged !== 'miss') z0 = Math.max(0, z0);
        if (z1 > z0) {
          const a = proj(z0), b = proj(z1), wa = hw / 2 * a.s * 0.22, wb = hw / 2 * b.s * 0.22, xa = laneX2(n.lane, a.s), xb = laneX2(n.lane, b.s);
          ctx.save(); ctx.globalCompositeOperation = 'lighter';
          const lg = ctx.createLinearGradient(0, b.y, 0, a.y); lg.addColorStop(0, hexA(c, 0.1)); lg.addColorStop(1, hexA(c, n.holding ? 0.95 : 0.6));
          ctx.beginPath(); ctx.moveTo(xa - wa, a.y); ctx.lineTo(xa + wa, a.y); ctx.lineTo(xb + wb, b.y); ctx.lineTo(xb - wb, b.y); ctx.closePath(); ctx.fillStyle = lg; ctx.fill();
          ctx.fillStyle = hexA('#ffffff', n.holding ? 0.7 : 0.35); ctx.beginPath(); ctx.moveTo(xa - wa * 0.25, a.y); ctx.lineTo(xa + wa * 0.25, a.y); ctx.lineTo(xb + wb * 0.25, b.y); ctx.lineTo(xb - wb * 0.25, b.y); ctx.closePath(); ctx.fill();
          ctx.restore();
        }
        if (n.judged && n.judged !== 'miss') { ctx.globalAlpha = 1; continue; }
      }
      if (z < -0.1) { ctx.globalAlpha = 1; continue; }
      const p = proj(z), x = laneX2(n.lane, p.s), im = PIMG['note' + n.lane], w = (hw / 2) * p.s * 0.9;
      if (gok(im)) { const h = w * im.naturalHeight / im.naturalWidth; ctx.drawImage(im, x - w / 2, p.y - h / 2, w, h); }
      else { ctx.fillStyle = c; ctx.fillRect(x - w / 2, p.y - w / 8, w, w / 4); }
      ctx.globalAlpha = 1;
    }
    // teclado: 4 teclas de marfil (se hunden al tocar) y teclas negras de adorno
    const kw = hw / 2 * 0.96, keys = [];
    for (let i = 0; i < 4; i++) {
      const down = Math.max(G.keyGlow[i], G.gflame[i]) > 0.35, im = PIMG[(down ? 'keyp' : 'key') + i];
      if (!gok(im)) continue; const h = kw * im.naturalHeight / im.naturalWidth; keys.push([i, im, h, down]);
    }
    drawPKeysWarp(hy, hw); return;
    const edge = hw * zOfY(hy).p; // borde de la pista a la altura de las teclas
    for (const [i, im, h, down] of keys) {
      let x = laneX2(i, 1), w = kw;
      if (i === 0 || i === 3) { const eb = hw * zOfY(hy + h * 0.5).p, outer = i === 0 ? W / 2 - eb : W / 2 + eb, inner = x + (i === 0 ? kw / 2 : -kw / 2); w = Math.abs(inner - outer) * 0.98; x = (inner + outer) / 2; } // las de los costados llegan hasta el borde de la pista
      const hh = h * w / kw, dy = down ? 5 : 0;
      ctx.drawImage(im, x - w / 2, hy - hh * 0.42 + dy, w, hh);
      const gl = Math.max(G.keyGlow[i], G.gflame[i]);
      if (gl > 0.05) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(x, hy, 2, x, hy, kw * 0.8); rg.addColorStop(0, hexA(PCOL[i], 0.55 * gl)); rg.addColorStop(1, hexA(PCOL[i], 0)); ctx.fillStyle = rg; ctx.fillRect(x - kw, hy - kw, kw * 2, kw * 2); ctx.restore(); }
    }
    // (teclas negras de adorno sacadas: quedaban raras)
  }

  // ---------- dibujo modo 3 ----------
  function drawMode3(st) {
    const T = G.travel, hy = P.hitY();
    curA = 0.36 * Math.sin(st * 0.32 + 0.9) + 0.1 * Math.sin(st * 0.83);
    const N = 36, zs = []; for (let i = 0; i <= N; i++) zs.push(-0.14 + (1.14 * i) / N);
    const L = zs.map(z => ({ x: x3(0, z), y: proj(z).y })), Rr = zs.map(z => ({ x: x3(4, z), y: proj(z).y }));
    const path = (a, b) => { ctx.beginPath(); ctx.moveTo(a[0].x, a[0].y); a.forEach(p => ctx.lineTo(p.x, p.y)); for (let i = b.length - 1; i >= 0; i--) ctx.lineTo(b[i].x, b[i].y); ctx.closePath(); };
    // halo y pista
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = 'rgba(80,220,255,0.18)'; ctx.lineWidth = 26;
    [L, Rr].forEach(E => { ctx.beginPath(); E.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); }); ctx.restore();
    path(L, Rr);
    const tg = ctx.createLinearGradient(0, proj(1).y, 0, H); tg.addColorStop(0, 'rgba(40,90,255,0.95)'); tg.addColorStop(0.55, 'rgba(45,60,225,0.95)'); tg.addColorStop(1, 'rgba(120,30,170,0.97)');
    ctx.fillStyle = tg; ctx.fill();
    // carriles iluminados
    for (let i = 0; i < 4; i++) {
      const gl = G.keyGlow[i] * 0.55 + G.laneErr[i] * 0.4; if (gl < 0.02) continue;
      const a = zs.map(z => ({ x: x3(i, z), y: proj(z).y })), b = zs.map(z => ({ x: x3(i + 1, z), y: proj(z).y }));
      path(a, b); const c = G.laneErr[i] > G.keyGlow[i] ? '#ff2850' : '#7ff6ff';
      const lg = ctx.createLinearGradient(0, proj(0.7).y, 0, hy); lg.addColorStop(0, hexA(c, 0)); lg.addColorStop(1, hexA(c, gl * 0.7)); ctx.fillStyle = lg; ctx.fill();
    }
    // divisiones
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); zs.forEach((z, k) => { const x = x3(i, z), y = proj(z).y; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }); ctx.stroke(); }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4;
    [L, Rr].forEach(E => { ctx.beginPath(); E.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); });
    // línea de golpe
    const hl = x3(0, 0), hr = x3(4, 0);
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const hg = ctx.createLinearGradient(0, hy - 18, 0, hy + 18); hg.addColorStop(0, 'rgba(120,240,255,0)'); hg.addColorStop(0.5, `rgba(160,250,255,${0.45 + (G.pulse || 0) * 0.4})`); hg.addColorStop(1, 'rgba(120,240,255,0)');
    ctx.fillStyle = hg; ctx.fillRect(hl, hy - 18, hr - hl, 36); ctx.restore();
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(hl, hy - 1.5, hr - hl, 3);
    // losas (de atrás hacia adelante)
    const tileZ = Math.min(0.2, Math.max(0.09, (G.gap || 0.4) / T * 0.85));
    const vis = [];
    for (const n of G.notes) { const z = (n.t - st) / T; if (z > 1.05) break; if (z + Math.max(tileZ, n.dur / T) < -0.16) continue; vis.push(n); }
    for (let i = vis.length - 1; i >= 0; i--) {
      const n = vis[i];
      let z0 = (n.t - st) / T, z1 = z0 + (n.hold ? Math.max(tileZ, n.dur / T) : tileZ);
      if (n.judged && n.judged !== 'miss' && !n.hold) {
        const k = (performance.now() - n.hitAt) / 240; if (k > 1) continue;
        const a = x3(n.lane + 0.05, 0), b = x3(n.lane + 0.95, 0), w = b - a;
        const cx = (a + b) / 2, rg = ctx.createRadialGradient(cx, hy, 0, cx, hy, w * (0.6 + k * 0.5));
        rg.addColorStop(0, `rgba(190,252,255,${0.8 * (1 - k)})`); rg.addColorStop(1, 'rgba(120,240,255,0)');
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = rg; ctx.beginPath(); ctx.ellipse(cx, hy, w * (0.6 + k * 0.5), 26 + k * 20, 0, 0, 7); ctx.fill(); ctx.restore(); continue;
      }
      if (n.hold && n.judged && n.judged !== 'miss') z0 = Math.max(0, z0);
      z1 = Math.min(z1, 1.05); if (z1 <= z0) continue;
      if (n.judged === 'miss') ctx.globalAlpha = 0.35;
      if (n.hold) { drawHold3(n, z0, z1, tileZ); ctx.globalAlpha = 1; continue; }
      const S = 5, fz = k => z0 + (z1 - z0) * k / S, f0 = n.lane + 0.06, f1 = n.lane + 0.94;
      const pts = []; for (let k = 0; k <= S; k++) pts.push({ x: x3(f0, fz(k)), y: proj(fz(k)).y });
      for (let k = S; k >= 0; k--) pts.push({ x: x3(f1, fz(k)), y: proj(fz(k)).y });
      const yN = proj(z0).y, yF = proj(z1).y, sN = proj(z0).s, th = Math.max(2, 13 * sN);
      const xa = x3(f0, z0), xb = x3(f1, z0);
      // sombra y grosor
      ctx.fillStyle = 'rgba(10,20,120,0.55)'; ctx.fillRect(xa + 4 * sN, yN + th, xb - xa, th * 0.9);
      ctx.fillStyle = '#e6fbff'; ctx.beginPath(); ctx.moveTo(xa, yN); ctx.lineTo(xb, yN); ctx.lineTo(xb, yN + th); ctx.lineTo(xa, yN + th); ctx.closePath(); ctx.fill();
      ctx.beginPath(); pts.forEach((p, k) => k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
      const top = G.power > 0 ? '#9fd4ff' : G.fever ? '#ffe27a' : '#3ef4f6', bot = G.power > 0 ? '#3a7bff' : G.fever ? '#ff7a2a' : '#d22cff';
      const g = ctx.createLinearGradient(0, yF, 0, yN); g.addColorStop(0, top); g.addColorStop(0.45, n.hold ? hexA(top, 0.9) : '#5fb0ff'); g.addColorStop(1, bot);
      ctx.fillStyle = g; ctx.fill();
      if (n.holding) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(160,250,255,0.35)'; ctx.fill(); ctx.restore(); }
      ctx.globalAlpha = 1;
    }
  }

  // nota larga del modo 3: cuerpo de cristal con riel brillante y flechas, cabeza dorada
  function strip3(fa, fb, za, zb, S) { ctx.beginPath(); for (let k = 0; k <= S; k++) { const z = za + (zb - za) * k / S; const x = x3(fa, z), y = proj(z).y; k ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } for (let k = S; k >= 0; k--) { const z = za + (zb - za) * k / S; ctx.lineTo(x3(fb, z), proj(z).y); } ctx.closePath(); }
  function drawHold3(n, z0, z1, tileZ) {
    const L = n.lane, held = n.holding, gold = G.power > 0 ? '#9fd4ff' : '#ffd23f', gold2 = G.power > 0 ? '#3a7bff' : '#ff8a1f';
    const hz = Math.min(z1, z0 + tileZ * 0.8), S = 10, t = performance.now() / 1000;
    // cuerpo de cristal
    if (z1 > hz) {
      strip3(L + 0.12, L + 0.88, z0, z1, S);
      const g = ctx.createLinearGradient(0, proj(z1).y, 0, proj(z0).y); g.addColorStop(0, 'rgba(255,210,80,0.3)'); g.addColorStop(1, held ? 'rgba(255,200,80,0.55)' : 'rgba(255,190,60,0.45)');
      ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = hexA(gold, 0.9); ctx.stroke();
      // riel central
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      strip3(L + 0.42, L + 0.58, z0, z1, S); ctx.fillStyle = held ? 'rgba(255,255,220,0.95)' : 'rgba(255,230,150,0.7)'; ctx.fill();
      strip3(L + 0.36, L + 0.64, z0, z1, S); ctx.fillStyle = hexA(gold, held ? 0.45 : 0.22); ctx.fill();
      // flechas que suben
      const step = 0.06, ph = (t * (held ? 0.25 : 0.12)) % step;
      ctx.strokeStyle = held ? '#ffffff' : hexA('#fff4c0', 0.85);
      for (let z = hz + ph; z < z1 - 0.01; z += step) {
        const p = proj(z), y = p.y, xl = x3(L + 0.3, z), xc = x3(L + 0.5, z + 0.012), xr = x3(L + 0.7, z), yc = proj(z + 0.012).y;
        ctx.lineWidth = Math.max(1.5, 4 * p.s); ctx.beginPath(); ctx.moveTo(xl, y); ctx.lineTo(xc, yc); ctx.lineTo(xr, y); ctx.stroke();
      }
      ctx.restore();
      // tapa final
      const pe = proj(z1); ctx.fillStyle = gold; ctx.beginPath(); ctx.arc(x3(L + 0.5, z1), pe.y, Math.max(3, 9 * pe.s), 0, 7); ctx.fill();
    }
    // cabeza dorada (donde se aprieta)
    if (!(n.judged && n.judged !== 'miss')) {
      const yN = proj(z0).y, yF = proj(hz).y, sN = proj(z0).s, th = Math.max(2, 13 * sN), xa = x3(L + 0.06, z0), xb = x3(L + 0.94, z0);
      ctx.fillStyle = '#fff1c4'; ctx.fillRect(xa, yN, xb - xa, th);
      strip3(L + 0.06, L + 0.94, z0, hz, 3);
      const g = ctx.createLinearGradient(0, yF, 0, yN); g.addColorStop(0, gold); g.addColorStop(1, gold2); ctx.fillStyle = g; ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
      // ícono de mantener: dos rayitas
      const cy = (yN + yF) / 2, cx = x3(L + 0.5, (z0 + hz) / 2), r = Math.max(4, 16 * sN);
      ctx.lineWidth = Math.max(2, 3 * sN); ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(cx, cy, r * 0.45, 0, 7); ctx.fill();
    } else if (held) { // chispas en la línea mientras se mantiene
      const x = x3(L + 0.5, 0), y = proj(0).y; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const rg = ctx.createRadialGradient(x, y, 0, x, y, 60); rg.addColorStop(0, 'rgba(255,230,140,0.9)'); rg.addColorStop(1, 'rgba(255,160,40,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(x, y, 60, 0, 7); ctx.fill(); ctx.restore();
    }
  }

  // ---------- efectos ----------
  function drawFx(dt) {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    G.fx = G.fx.filter(f => (f.t += dt) < f.life); if (G.fx.length > 300) G.fx.splice(0, G.fx.length - 300);
    for (const f of G.fx) {
      const k = f.t / f.life;
      if (f.ring) {
        ctx.strokeStyle = hexA(f.c, 1 - k); ctx.lineWidth = 4 * (1 - k) + 1;
        ctx.beginPath(); ctx.ellipse(f.x, f.y, 20 + k * 90, (20 + k * 90) * (mode !== 1 ? 0.45 : 0.7), 0, 0, Math.PI * 2); ctx.stroke(); continue;
      }
      f.vy += (f.up ? -60 : 900) * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.shard) { // pedacitos que giran
        f.rot += f.vr * dt; ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); ctx.fillStyle = hexA(f.c, 1 - k);
        ctx.fillRect(-f.r / 2, -f.r / 4, f.r, f.r / 2); ctx.restore(); continue;
      }
      ctx.fillStyle = hexA(f.c, 1 - k); ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1 - k * 0.5), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // textos de calificación
    G.pops = G.pops.filter(p => (p.t += dt) < 0.6);
    for (const p of G.pops) {
      const hp = hitPoint(p.lane), k = p.t / 0.6, s = k < 0.15 ? 0.6 + k / 0.15 * 0.6 : 1.2 - (k - 0.15) * 0.3;
      ctx.save(); ctx.translate(hp.x, hp.y - 70 - k * 40); ctx.scale(s, s); ctx.globalAlpha = 1 - Math.max(0, k - 0.5) * 2;
      ctx.font = '900 22px "Avenir Next", system-ui, sans-serif'; ctx.textAlign = 'center';
      ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = LOWQ ? 0 : 14; ctx.fillText(p.text, 0, 0); ctx.restore();
    }
    // combo
    if (G.combo >= 5) {
      const fire = G.combo >= 30, mult = Math.min(4, 1 + Math.floor(G.combo / 10));
      const fs = Math.min(64, W * 0.15);
      if (!G.comboY || G.comboYW !== W + 'x' + H) { // debajo del puntaje, sin taparlo (iPhone con isla, Android con barra)
        let hb = 0; try { const h = $('#score').getBoundingClientRect(), c = $('#cv').getBoundingClientRect(); hb = h.bottom - c.top; } catch (e) {}
        G.comboY = Math.max(mode === 1 ? H * 0.22 : H * 0.13, hb + fs * 0.8 + 14); G.comboYW = W + 'x' + H;
      }
      const y = G.comboY;
      ctx.save(); ctx.textAlign = 'center';
      ctx.font = `900 ${fs}px "Avenir Next", system-ui, sans-serif`;
      ctx.fillStyle = fire ? '#ffb347' : '#ffffff'; ctx.shadowColor = fire ? '#ff5a1f' : '#9b5cff'; ctx.shadowBlur = LOWQ ? 0 : 22;
      ctx.globalAlpha = 0.9; ctx.fillText(G.combo, W / 2, y);
      ctx.font = '800 15px "Avenir Next", system-ui, sans-serif'; ctx.shadowBlur = LOWQ ? 0 : 8;
      ctx.fillText(TX.combo + (mult > 1 ? '  ×' + mult : ''), W / 2, y + 24); ctx.restore();
    }
  }

  function drawBeams() {
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (const b of G.beams) {
      const k = b.t / 0.32, a = (1 - k) * (b.j === 'perfect' ? 0.85 : 0.5), c = COLORS[b.lane];
      if (mode === 1) {
        const lw = W / 4, x = b.lane * lw, hy = hitY1();
        const g = ctx.createLinearGradient(0, hy, 0, 0); g.addColorStop(0, hexA(c, a)); g.addColorStop(1, hexA(c, 0));
        ctx.fillStyle = g; ctx.fillRect(x + lw * 0.2 * k, 0, lw * (1 - 0.4 * k), hy);
      } else if (mode === 3) {
        const g = ctx.createLinearGradient(0, P.hitY(), 0, proj(0.8).y); g.addColorStop(0, hexA('#9ffaff', a)); g.addColorStop(1, hexA('#9ffaff', 0));
        const zs = [0, 0.1, 0.2, 0.35, 0.5, 0.65, 0.8], sh = 0.25 + 0.2 * k;
        ctx.fillStyle = g; ctx.beginPath(); zs.forEach((z, i) => { const x = x3(b.lane + sh, z), y = proj(z).y; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
        for (let i = zs.length - 1; i >= 0; i--) ctx.lineTo(x3(b.lane + 1 - sh, zs[i]), proj(zs[i]).y); ctx.closePath(); ctx.fill();
      } else {
        const top = proj(1), hw = P.half(), w0 = hw / 2 * 0.5 * (1 - k * 0.6), w1 = w0 * top.s;
        const x0 = laneX2(b.lane, 1), x1 = laneX2(b.lane, top.s);
        const g = ctx.createLinearGradient(0, P.hitY(), 0, top.y); g.addColorStop(0, hexA(c, a)); g.addColorStop(1, hexA(c, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x0 - w0, P.hitY()); ctx.lineTo(x1 - w1, top.y); ctx.lineTo(x1 + w1, top.y); ctx.lineTo(x0 + w0, P.hitY()); ctx.closePath(); ctx.fill();
      }
    }
    ctx.restore();
  }
  function drawOverlay(dt) {
    const t = performance.now() / 1000;
    // fiebre: llamas en los bordes
    if (G.fever || G.power > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const col = G.power > 0 ? [80, 160, 255] : [255, 120, 30];
      for (const side of [0, 1]) {
        const x = side ? W : 0, g = ctx.createLinearGradient(x, 0, side ? W - 70 : 70, 0);
        const fl = 0.35 + 0.15 * Math.sin(t * 13 + side) + 0.25 * (G.pulse || 0);
        g.addColorStop(0, `rgba(${col},${fl})`); g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g; ctx.fillRect(side ? W - 70 : 0, 0, 70, H);
      }
      for (let i = 0; i < 3; i++) if (Math.random() < 0.6) {
        const side = Math.random() < 0.5; G.fx.push({ x: side ? Math.random() * 30 : W - Math.random() * 30, y: H * (0.3 + Math.random() * 0.7), vx: (side ? 1 : -1) * 20, vy: -260 - Math.random() * 200,
          life: 0.6, t: 0, c: G.power > 0 ? '#7fc4ff' : '#ff9a3c', r: 2 + Math.random() * 3, up: true });
      }
      ctx.restore();
    }
    // destello de pantalla
    // (sin destello de pantalla: molestaba a la vista)
    // medidor de energía (derecha)
    const mx = W - 12, my0 = H * 0.32, mh = H * 0.36, e = G.power > 0 ? G.power / 10 : G.energy;
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; rr(mx - 4, my0, 8, mh, 4); ctx.fill();
    const full = G.energy >= 1 && !(G.power > 0);
    const eg = ctx.createLinearGradient(0, my0 + mh, 0, my0); eg.addColorStop(0, '#3cf0ff'); eg.addColorStop(1, G.power > 0 ? '#7fc4ff' : '#ff3df0');
    ctx.fillStyle = eg; rr(mx - 4, my0 + mh * (1 - e), 8, mh * e, 4); ctx.fill();
    if (full || G.power > 0) { ctx.save(); ctx.globalAlpha = 0.35 + 0.35 * Math.sin(t * 8); ctx.fillStyle = '#ffffff'; rr(mx - 7, my0 - 3, 14, mh + 6, 7); ctx.fill(); ctx.restore(); }
    // letrero
    if (G.banner) { // letrero simple: solo letra con un zoom suave, arriba, sin luces
      const b = G.banner, dur = b.small ? 0.8 : b.cd ? 0.9 : 1.6, k = b.t / dur;
      const sc = k < 0.18 ? 0.7 + k / 0.18 * 0.3 : 1;
      ctx.save(); ctx.translate(W / 2, b.cd ? H * 0.4 : H * 0.2); ctx.scale(sc, sc); ctx.globalAlpha = k > 0.7 ? (1 - k) / 0.3 : Math.min(1, k / 0.12);
      ctx.textAlign = 'center'; ctx.font = `800 ${b.cd ? Math.min(90, W * 0.22) : b.small ? 26 : Math.min(34, W * 0.08)}px "Avenir Next", system-ui, sans-serif`;
      ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(10,6,40,0.55)'; ctx.strokeText(b.text, 0, 0);
      ctx.fillStyle = '#ffffff'; ctx.fillText(b.text, 0, 0); ctx.restore();
    }
  }
  function hexA(hex, a) {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${Math.max(0, Math.min(1, a))})`;
  }

  // ---------- bucle ----------
  let last = performance.now(), looping = false, slow = 0, fast = 0;
  // el dibujo corre solo durante la partida: en el menú, en pausa o en resultados no gasta batería
  function kick() { if (!looping) { looping = true; last = performance.now(); requestAnimationFrame(frame); } }
  function frame(now) {
    const raw = now - last;
    const dt = Math.min(0.05, raw / 1000); last = now;
    const active = G && !G.paused && !(G.over && !$('#result').classList.contains('hidden'));
    if (!active) { looping = false; if (G) drawFrame(0); return; }
    // calidad automática: si el celu no llega a ~45 cuadros por segundo, bajar resolución y efectos
    // calidad automática: si no llega a ~45 cuadros por segundo, baja un nivel (menos resolución y sin brillos caros)
    if (QL < 2 && raw > 22 && raw < 200) { if (++slow > 75) { QL++; LOWQ = true; slow = 0; resize(); } } else if (raw < 18) slow = Math.max(0, slow - 1);
    watchAudio(now);
    drawFrame(dt);
    requestAnimationFrame(frame);
  }
  let wa = null, waBad = 0;
  function watchAudio(now) {
    if (!G || G.over || G.paused || now < (G.wdT || 0)) { wa = null; waBad = 0; return; }
    const a = Tone.getContext().rawContext.currentTime;
    if (!wa) { wa = { a, p: now }; return; }
    if (now - wa.p < 1000) return;
    const rate = (a - wa.a) / ((now - wa.p) / 1000); wa = { a, p: now };
    if (rate < 0.85 || rate > 1.2) { if (++waBad >= 3) { waBad = 0; wa = null; needRebuild = true; pauseGame(); } } else waBad = 0;
  }
  function drawFrame(dt) {
    let pulse = 0;
    if (G && !G.over && !G.paused) {
      const st = songTime();
      pumpAcc(G);
      // pulso del ritmo
      const beat = G.song.unit * (G.song.unit < 0.3 ? 4 : 1);
      const sp = st - (G.song.phase || 0);
      if (sp > 0 && beat > 0) {
        const ph = (sp % beat) / beat; pulse = Math.exp(-ph * 5);
        const bi = Math.floor(sp / beat);
        if (bi !== G.lastPulseBeat) { G.lastPulseBeat = bi; if (G.fever || G.power > 0) G.punch = Math.max(G.punch, 0.35); }
      }
      G.pulse = pulse;
      // poder, golpe de cámara, destello
      if (G.power > 0) { G.power -= dt; if (G.power <= 0) { G.power = 0; updatePowerBtn(); } }
      G.punch = Math.max(0, G.punch - dt * 6); G.flash = Math.max(0, G.flash - dt * 2.5);
      if (G.cdIdx != null && G.cdIdx < 3 && st < 0.5) { // cuenta 3-2-1-GO en pantalla, sincronizada con la voz
        let k = -1; for (let i = 0; i < 4; i++) if (G.gtr && G.bqAt ? st >= G.bqAt[i] - 0.01 : st >= CD_AT[i] - CD_GO) k = i;
        if (k > G.cdIdx) { G.cdIdx = k; G.banner = { text: (G.gtr ? ['1', '2', '3', '4'] : ['3', '2', '1', 'GO!'])[k], t: 0, cd: true }; if (k === 3) G.flash = 0.6; hap(k === 3 ? 'milestone' : 'good'); }
      }
      if (G.banner) { G.banner.t += dt; if (G.banner.t > (G.banner.small ? 0.8 : G.banner.cd ? 0.9 : 1.6)) G.banner = null; }
      G.beams = G.beams.filter(b => (b.t += dt) < 0.32);
      if (G.energy >= 1 && !(G.power > 0)) updatePowerBtn();
      if (AUTO) for (const n of G.notes) {
        if (n.t - st > 0.02) break;
        if (!n.judged && st >= n.t) press('a' + n.lane, mode === 1 ? (n.lane + 0.5) * W / 4 : laneX2(n.lane, 1));
        if (n.hold && n.holding && st >= n.t + n.dur - 0.02) release(n.holding);
      }
      // notas que pasaron sin tocar
      for (const n of G.notes) {
        if (n.t - st > 0.2) break;
        if (!n.judged && st - n.t > WIN.good * (G.gtr ? 1.45 : 1)) judge(n, 'miss');
        if (n.hold && n.judged && n.judged !== 'miss' && !n.holdDone) {
          if (n.holding != null) {
            G.score += Math.round(dt * 400); G.keyGlow[n.lane] = Math.max(G.keyGlow[n.lane], 0.8);
            G.holdTick -= dt; if (G.holdTick <= 0) { G.holdTick = 0.09; hap('hold'); }
            if (Math.random() < dt * 30) burst(n.lane, 2);
            if (st >= n.t + n.dur) { n.holdDone = true; holdStop(n); burst(n.lane, 22); shards(n.lane, 10); hitSound('perfect', n.lane); hap('great'); G.punch = 0.7; updateHud(); }
          } else if (st > n.t + 0.2) n.holdDone = true;
        }
      }
      if (G.gtr) { G.slow = Math.max(0, G.slow - dt * 2.2); setRate(1 - 0.16 * G.slow); }
      if (G.gtr || G.metal || G.piano) for (let i = 0; i < 4; i++) G.gflame[i] = Math.max(0, G.gflame[i] - dt * 2.2);
      if (false && (G.soloT = (G.soloT || 0) + dt) > 0.2) { G.soloT = 0; const dp = $('#drumPads'); if (dp && !dp.classList.contains('hidden')) { const on = st > 0 && restNow(st); dp.classList.toggle('solo', on); const sl = $('#dpSolo'); if (sl) sl.textContent = on ? PADT[1] : ''; } }
      if (st > G.end) endSong(false);
      for (let i = 0; i < 4; i++) { G.keyGlow[i] = Math.max(0, G.keyGlow[i] - dt * 4); G.laneErr[i] = Math.max(0, G.laneErr[i] - dt * 3); }
      if (Math.random() < 0.2) updateHud();
    }
    ctx.save();
    if (G && G.shake > 0) { G.shake -= dt; const m = G.shake * 30; ctx.translate((Math.random() - 0.5) * m, (Math.random() - 0.5) * m); }
    if (G) G.__dt = dt;
    drawBg(dt, pulse);
    if (G) {
      const st = songTime();
      const hy = mode === 1 ? hitY1() : P.hitY(), z = 1 + (G.punch || 0) * 0.028;
      ctx.save(); ctx.translate(W / 2, hy); ctx.scale(z, z); ctx.translate(-W / 2, -hy);
      if (G.gtr || G.metal) drawGuitar(st); else if (G.piano) drawPianoTrack(st); else if (mode === 1) drawMode1(st); else if (mode === 3) drawMode3(st); else drawMode2(st);
      drawBeams();
      drawFx(dt);
      ctx.restore();
      drawOverlay(dt);
      const cd = st < 0 ? -st : (!G.paused && st < G.resumeAt) ? G.resumeAt - st : 0;
      if (cd > 0 && !G.over && !(G.gtr && st < 0)) { // cuenta regresiva (en bandas, al empezar cuentan las baquetas 1-2-3-4) (al empezar y al volver de una pausa)
        const n = Math.ceil(cd), st_ = -cd;
        if (n <= 3) {
          const k = 1 - ((-st_) % 1);
          ctx.save(); ctx.textAlign = 'center'; ctx.font = `900 ${90 + k * 40}px "Avenir Next", system-ui, sans-serif`;
          ctx.globalAlpha = 1 - k * 0.6; ctx.fillStyle = '#fff'; ctx.shadowColor = '#ff3df0'; ctx.shadowBlur = LOWQ ? 0 : 30;
          ctx.fillText(n, W / 2, H * 0.45); ctx.restore();
        }
      }
    }
    ctx.restore();
  }

  /* ---------- anuncios (AdMob) y "Quitar anuncios" (pago único) — solo en la app de Android ----------
     - Intersticial cada vez que termina una canción, Piano o Ritmo (antes de la pantalla de resultado). Al dar play, nunca.
       Si no terminó de cargar, se espera hasta 4 s con "Cargando…".
     - Al volver del anuncio se rehace el audio (en Android el anuncio puede dejarlo mudo o lento).
     - Banner abajo solo mientras se juega (la pista se achica para que no tape nada).
     - En el resultado siempre aparece "Calificar el juego" y, si hay anuncios, "Quitar anuncios".
     En la web no hay anuncios; con ?anuncios=prueba se simula todo para probarlo. */
  const ADS = IOS ? { app: 'ca-app-pub-2217401957684585~1649121295', inter: 'ca-app-pub-2217401957684585/5686081993',
    banner: 'ca-app-pub-2217401957684585/8431664834', premio: 'ca-app-pub-2217401957684585/7827516835' }
    : { app: 'ca-app-pub-2217401957684585~4211549928', inter: 'ca-app-pub-2217401957684585/9563114804',
    banner: 'ca-app-pub-2217401957684585/1541154552', premio: 'ca-app-pub-2217401957684585/9517370004' };
  const PRODUCT = 'piano3_sin_anuncios';
  const PLAY_URL = IOS ? 'https://apps.apple.com/app/id6853229339?action=write-review' : 'https://play.google.com/store/apps/details?id=music.games.piano3';
  const AX = {
    es: ['Calificar el juego', '¿Te gusta el juego?', 'Quitar anuncios', '{p} · pago único, para siempre', 'Restaurar compra', '¡Gracias! Ya no vas a ver anuncios', 'No se completó la compra', 'No hay compras para restaurar', 'Disponible en la app', 'Sin anuncios ✓'],
    en: ['Rate the game', 'Enjoying the game?', 'Remove ads', '{p} · one-time payment, forever', 'Restore purchase', 'Thank you! No more ads', "The purchase wasn't completed", 'No purchases to restore', 'Available in the app', 'Ad-free ✓'],
    pt: ['Avaliar o jogo', 'Está gostando do jogo?', 'Remover anúncios', '{p} · pagamento único, para sempre', 'Restaurar compra', 'Obrigado! Você não verá mais anúncios', 'A compra não foi concluída', 'Nenhuma compra para restaurar', 'Disponível no app', 'Sem anúncios ✓'],
    fr: ['Noter le jeu', 'Le jeu te plaît ?', 'Supprimer les pubs', '{p} · paiement unique, pour toujours', "Restaurer l'achat", 'Merci ! Plus de pubs', "L'achat n'a pas abouti", 'Aucun achat à restaurer', "Disponible dans l'appli", 'Sans pubs ✓'],
    de: ['Spiel bewerten', 'Gefällt dir das Spiel?', 'Werbung entfernen', '{p} · einmalig, für immer', 'Kauf wiederherstellen', 'Danke! Keine Werbung mehr', 'Der Kauf wurde nicht abgeschlossen', 'Keine Käufe zum Wiederherstellen', 'In der App verfügbar', 'Werbefrei ✓'],
    it: ['Valuta il gioco', 'Ti piace il gioco?', 'Rimuovi pubblicità', '{p} · pagamento unico, per sempre', 'Ripristina acquisto', 'Grazie! Niente più pubblicità', "L'acquisto non è stato completato", 'Nessun acquisto da ripristinare', "Disponibile nell'app", 'Senza pubblicità ✓'],
    ru: ['Оценить игру', 'Нравится игра?', 'Убрать рекламу', '{p} · один раз и навсегда', 'Восстановить покупку', 'Спасибо! Рекламы больше не будет', 'Покупка не завершена', 'Нет покупок для восстановления', 'Доступно в приложении', 'Без рекламы ✓'],
    tr: ['Oyunu değerlendir', 'Oyunu beğendin mi?', 'Reklamları kaldır', '{p} · tek seferlik, süresiz', 'Satın alımı geri yükle', 'Teşekkürler! Artık reklam yok', 'Satın alma tamamlanmadı', 'Geri yüklenecek satın alım yok', 'Uygulamada mevcut', 'Reklamsız ✓'],
    ar: ['قيّم اللعبة', 'هل أعجبتك اللعبة؟', 'إزالة الإعلانات', '{p} · دفعة واحدة، للأبد', 'استعادة الشراء', 'شكرًا! لا مزيد من الإعلانات', 'لم تكتمل عملية الشراء', 'لا توجد مشتريات لاستعادتها', 'متاح في التطبيق', 'بدون إعلانات ✓'],
    id: ['Beri nilai game', 'Suka game ini?', 'Hapus iklan', '{p} · sekali bayar, selamanya', 'Pulihkan pembelian', 'Terima kasih! Tidak ada iklan lagi', 'Pembelian tidak selesai', 'Tidak ada pembelian untuk dipulihkan', 'Tersedia di aplikasi', 'Tanpa iklan ✓'],
    ko: ['게임 평가하기', '게임이 마음에 드시나요?', '광고 제거', '{p} · 한 번 결제로 영구 적용', '구매 복원', '감사합니다! 이제 광고가 없습니다', '구매가 완료되지 않았습니다', '복원할 구매가 없습니다', '앱에서 이용 가능', '광고 없음 ✓']
  };
  const AXK = ['rate', 'likeT', 'remove', 'once', 'restore', 'bought', 'failed', 'nothing', 'web', 'owned'];
  const ax = (k, v) => { const i = AXK.indexOf(k); let t = (AX[L] || AX.en)[i] || AX.en[i]; if (v) for (const x in v) t = t.replace('{' + x + '}', v[x]); return t; };
  const AD = Object.assign({ owned: false }, store.get('ads', {}));
  const adSave = () => store.set('ads', AD);
  let adEnds = 0, adBusy = false;
  const adTest = /[?&]anuncios=prueba/.test(location.search);
  const AM = () => { try { return NATIVE && window.Capacitor.Plugins.AdMob || null; } catch (e) { return null; } };
  const adsOn = () => !AD.owned && (!!AM() || adTest);
  const waitP = (p, ms) => Promise.race([Promise.resolve(p), new Promise((_, no) => setTimeout(() => no(new Error('timeout')), ms))]);
  let adReady = false, interOk = false, rewOk = false, price = 'US$ 4.99';

  // ATT: iOS solo muestra el cartel con la app activa y en primer plano; si todavía no lo estaba, espera, reintenta y lo vuelve a pedir al activarse
  const attStatus = async M => { try { const t = await waitP(M.trackingAuthorizationStatus(), 4000); return t && t.status; } catch (e) { return null; } };
  async function askTracking(M) {
    for (let i = 0; i < 3; i++) {
      if (document.visibilityState !== 'visible') await new Promise(r => { const f = () => { if (document.visibilityState === 'visible') { document.removeEventListener('visibilitychange', f); r(); } }; document.addEventListener('visibilitychange', f); });
      await waitMs(900);
      if ((await attStatus(M)) !== 'notDetermined') return;
      try { await waitP(M.requestTrackingAuthorization(), 60000); } catch (e) {}
      if ((await attStatus(M)) !== 'notDetermined') return;
      await waitMs(1500);
    }
  }
  try { const AP = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.App; if (IOS && AP) AP.addListener('appStateChange', st => { const M = AM(); if (st && st.isActive && M) attStatus(M).then(x => { if (x === 'notDetermined') M.requestTrackingAuthorization().catch(() => {}); }); }); } catch (e) {}
  let adStarting = null;
  function adStart() { return adStarting || (adStarting = adStart0().finally(() => { adStarting = null; })); }
  async function adStart0() {
    const M = AM(); if (!M || AD.owned || adReady) return;
    if (IOS) await askTracking(M); // permiso de rastreo de Apple (ATT) antes de cargar cualquier anuncio
    try { const ci = await waitP(M.requestConsentInfo(), 6000); if (ci && ci.isConsentFormAvailable && ci.status === 'REQUIRED') await M.showConsentForm(); } catch (e) {}
    try { await waitP(M.initialize({}), 8000); adReady = true; } catch (e) { return; }
    try {
      // el lugar del banner queda fijo mientras se juega (si el anuncio se recarga o falla, la pista no cambia de tamaño)
      M.addListener('bannerAdSizeChanged', i => { if (banWant && i && i.height > BAN_H) setBanH(Math.ceil(i.height)); });
    } catch (e) {}
    loadInter(); loadRew();
    if (banWant) bannerOn();
  }
  function loadInter() { const M = AM(); if (!M || !adReady || interOk || AD.owned) return; M.prepareInterstitial({ adId: ADS.inter }).then(() => { interOk = true; }).catch(() => setTimeout(loadInter, 15000)); }
  function loadRew() { const M = AM(); if (!M || !adReady || rewOk || AD.owned) return; M.prepareRewardVideoAd({ adId: ADS.premio }).then(() => { rewOk = true; }).catch(() => setTimeout(loadRew, 30000)); }
  function fakeAd(txt) { return new Promise(res => { const o = document.createElement('div'); o.className = 'fake-ad'; o.innerHTML = '<div>' + txt + '</div><button>✕</button>'; document.body.appendChild(o); o.querySelector('button').onclick = () => { o.remove(); res(true); }; }); }

  // si el anuncio todavía no cargó, muestra "Cargando…" y lo espera un ratito; si no llega, sigue sin trabarse
  async function waitInter(ms) {
    if (!adReady) adStart(); else loadInter();
    const box = $('#adSim'); box.classList.remove('hidden');
    const t0 = Date.now();
    while (!interOk && Date.now() - t0 < ms) await waitMs(200);
    box.classList.add('hidden');
    return interOk;
  }
  /* intersticial: devuelve true si se mostró (y ya se cerró) */
  function breakAd() {
    if (!adsOn()) return Promise.resolve(false);
    if (adTest) return fakeAd('Anuncio de prueba (intersticial)').then(r => { needRebuild = true; return r; });
    const M = AM();
    if (!interOk) return waitInter(4000).then(r => r ? breakAd() : false);
    interOk = false; adBusy = true;
    return new Promise(ok => {
      let fin = false; const hs = [];
      const done = r => { if (fin) return; fin = true; hs.forEach(h => { try { h.remove(); } catch (e) {} }); loadInter();
        setTimeout(() => { adBusy = false; if (r) needRebuild = true; ok(r); }, 300); };
      Promise.all([M.addListener('interstitialAdDismissed', () => done(true)), M.addListener('interstitialAdFailedToShow', () => done(false))]).then(a => hs.push(...a)).catch(() => {});
      M.showInterstitial().catch(() => done(false));
      setTimeout(() => done(true), 90000);
    });
  }
  /* video con premio: true si lo vio entero, false si lo cerró antes, 'noad' si no había video */
  async function rewardAd() {
    if (adTest) { await fakeAd('Video de prueba (recompensa)'); return true; }
    const M = AM(); if (!M) return 'noad';
    if (!adReady) await adStart().catch(() => {});
    if (!rewOk) { try { await waitP(M.prepareRewardVideoAd({ adId: ADS.premio }), 8000); rewOk = true; } catch (e) { loadRew(); return 'noad'; } }
    rewOk = false; adBusy = true;
    return new Promise(ok => {
      let got = false, fin = false, shown = false; const hs = [];
      const done = () => { if (fin) return; fin = true; hs.forEach(h => { try { h.remove(); } catch (e) {} }); loadRew();
        setTimeout(() => { adBusy = false; if (shown) needRebuild = true; ok(got ? true : shown ? false : 'noad'); }, 300); };
      Promise.all([M.addListener('onRewardedVideoAdShowed', () => { shown = true; }), M.addListener('onRewardedVideoAdReward', () => { got = true; shown = true; }),
        M.addListener('onRewardedVideoAdDismissed', () => { shown = true; done(); }), M.addListener('onRewardedVideoAdFailedToShow', done)]).then(a => hs.push(...a)).catch(() => {});
      M.showRewardVideoAd().then(r => { if (r) got = true; }).catch(done);
      setTimeout(done, 180000);
    });
  }

  /* banner de abajo: solo en la pantalla de juego */
  let banWant = false, banShown = false;
  function setBanH(h) { if (h === BAN_H) return; BAN_H = h; const fb = document.getElementById('fakeBan'); if (fb) fb.style.height = h + 'px'; resize(); }
  function bannerOn() {
    banWant = true; if (!adsOn()) return;
    if (adTest) { let fb = document.getElementById('fakeBan'); if (!fb) { fb = document.createElement('div'); fb.id = 'fakeBan'; fb.textContent = 'Banner de prueba'; document.body.appendChild(fb); } fb.classList.remove('hidden'); setBanH(56); return; }
    const M = AM(); if (!M || !adReady) return;
    setBanH(BAN_H || 56);
    if (banShown) M.resumeBanner().catch(() => {});
    else { banShown = true; M.showBanner({ adId: ADS.banner, adSize: 'ADAPTIVE_BANNER', position: 'BOTTOM_CENTER', margin: 0 }).catch(() => { banShown = false; }); }
  }
  function bannerOff() {
    banWant = false;
    const fb = document.getElementById('fakeBan'); if (fb) fb.classList.add('hidden');
    const M = AM(); if (M && banShown) { try { M.hideBanner().catch(() => {}); } catch (e) {} }
    if (BAN_H) { BAN_H = 0; resize(); }
  }

  /* suscripciones con RevenueCat (proyecto "Piano Game 3"):
     piano3_vip  -> todo desbloqueado + sin anuncios (4.99/mes)
     piano3_sinads -> solo sin anuncios (2.99/mes)
     piano3_sin_anuncios (pago único viejo) -> sigue valiendo como "sin anuncios" */
  const RC_KEY = IOS ? 'appl_UYXfLCBypPeZvprDfBluiWPrzVM' : 'goog_ElHZFMUuwUJTgiFUWIQedCmKZQS';
  const SUB_VIP = 'piano3_vip', SUB_ADS = 'piano3_sinads';
  const PUR = () => { try { return NATIVE && window.Capacitor.Plugins.Purchases || null; } catch (e) { return null; } };
  let rcOk = false, rcStarting = null;
  const subProd = { vip: null, ads: null }, subPrice = { vip: 'US$ 4.99', ads: 'US$ 2.99' };
  const idIs = (id, base) => { id = String(id || ''); return id === base || id.indexOf(base + ':') === 0 || id.indexOf(base + '.') === 0; };
  function estadoDe(ci) {
    if (!ci) return null;
    const act = (ci.activeSubscriptions || []).concat(Object.values((ci.entitlements && ci.entitlements.active) || {}).map(e => e.productIdentifier));
    const vip = act.some(id => idIs(id, SUB_VIP));
    const viejo = (ci.allPurchasedProductIdentifiers || []).some(id => idIs(id, PRODUCT)) || (ci.nonSubscriptionTransactions || []).some(t => idIs(t.productIdentifier, PRODUCT));
    return { vip, noads: vip || viejo || act.some(id => idIs(id, SUB_ADS)) };
  }
  async function rcLoad() {
    try {
      const r = await PUR().getProducts({ productIdentifiers: [SUB_VIP, SUB_ADS], type: 'SUBSCRIPTION' });
      (r.products || []).forEach(p => { const k = idIs(p.identifier, SUB_VIP) ? 'vip' : idIs(p.identifier, SUB_ADS) ? 'ads' : null; if (k) { subProd[k] = p; if (p.priceString) subPrice[k] = p.priceString; } });
    } catch (e) {}
    pwPrecios();
  }
  function aplicarCI(ci) { const e = estadoDe(ci); if (e) setEstado(e.vip, e.noads); }
  function rcStart() {
    if (rcOk) return Promise.resolve(true);
    if (rcStarting) return rcStarting;
    return rcStarting = (async () => {
      const P = PUR(); if (!P) { rcStarting = null; return false; }
      try { await waitP(P.configure({ apiKey: RC_KEY }), 10000); rcOk = true; } catch (e) {}
      if (rcOk) {
        await rcLoad();
        try { P.addCustomerInfoUpdateListener(ci => aplicarCI(ci)); } catch (e) {}
        try { const r = await P.getCustomerInfo(); aplicarCI(r && r.customerInfo); } catch (e) {}
        paintPromo();
      }
      rcStarting = null; return rcOk;
    })();
  }
  async function billInit() { if (PUR()) await rcStart(); }
  function setEstado(vip, noads) {
    vip = !!vip; noads = !!noads || vip;
    const antes = AD.vip + '|' + AD.owned;
    AD.vip = vip; AD.owned = noads; adSave();
    if (antes === vip + '|' + noads) return;
    if (VIP !== vip) { VIP = vip; try { buildMenu(); } catch (e) {} }
    if (noads) { const M = AM(); if (M && banShown) { try { M.removeBanner().catch(() => {}); } catch (e) {} banShown = false; } bannerOff(); }
    else if (AM()) adStart();
    paintPromo(); if (!$('#settings').classList.contains('hidden')) buildSettings();
  }
  function setOwned(v) { setEstado(AD.vip, v); }
  async function comprar(k) {
    const P = PUR();
    if (!P) { if (adTest) { setEstado(k === 'vip' || AD.vip, true); toast(ax('bought')); cerrarPaywall(); } else toast(ax('web')); return; }
    if (!(await rcStart())) { toast(ax('failed') + ' (RC)'); return; }
    if (!subProd[k]) await rcLoad();
    const prod = subProd[k]; if (!prod) { toast(ax('failed') + ' (sin producto)'); return; }
    try {
      const r = await P.purchaseStoreProduct({ product: prod });
      const e = estadoDe(r && r.customerInfo);
      if (e) setEstado(e.vip, e.noads); else setEstado(k === 'vip' || AD.vip, true);
      toast(ax('bought')); cerrarPaywall();
    } catch (e) { if (!(e && (e.userCancelled || /cancel/i.test(String(e.message || ''))))) toast(ax('failed') + (e && e.message ? ' (' + e.message + ')' : '')); }
  }
  function buyNoAds() { abrirPaywall(true); }
  async function restoreNoAds() {
    const P = PUR(); if (!P) { toast(ax('web')); return; }
    if (!(await rcStart())) { toast(ax('failed')); return; }
    try { const r = await waitP(P.restorePurchases(), 20000); const e = estadoDe(r && r.customerInfo); if (e && e.noads) { setEstado(e.vip, e.noads); toast(ax('bought')); cerrarPaywall(); } else toast(ax('nothing')); } catch (e) { toast(ax('failed')); }
  }
  let toastT = 0;
  function toast(t) { let e = document.getElementById('toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; document.body.appendChild(e); } e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2400); }
  function openPlay() { try { window.open(PLAY_URL, '_blank'); } catch (e) { location.href = PLAY_URL; } }

  /* ---------- pantalla de suscripción ---------- */
  const PW = {
    es: { t: 'Desbloqueá todo', s: 'Todas las canciones, sin anuncios', b: ['Todas las canciones y mundos', 'Sin anuncios', 'Modo piano completo'], vip: 'Todo + sin anuncios', ads: 'Solo sin anuncios', mes: '{p} / mes', best: 'MEJOR OPCIÓN', go: 'CONTINUAR', ren: 'Se renueva cada mes. Cancelá cuando quieras desde la tienda.', terms: 'Términos', priv: 'Privacidad', rest: 'Restaurar', prem: 'Premium', act: 'Premium activo ✓' },
    en: { t: 'Unlock everything', s: 'All songs, no ads', b: ['All songs and worlds', 'No ads', 'Full piano mode'], vip: 'Everything + no ads', ads: 'Ads-free only', mes: '{p} / month', best: 'BEST VALUE', go: 'CONTINUE', ren: 'Renews monthly. Cancel anytime in the store.', terms: 'Terms', priv: 'Privacy', rest: 'Restore', prem: 'Premium', act: 'Premium active ✓' },
    pt: { t: 'Desbloqueie tudo', s: 'Todas as músicas, sem anúncios', b: ['Todas as músicas e mundos', 'Sem anúncios', 'Modo piano completo'], vip: 'Tudo + sem anúncios', ads: 'Só sem anúncios', mes: '{p} / mês', best: 'MELHOR OPÇÃO', go: 'CONTINUAR', ren: 'Renova todo mês. Cancele quando quiser na loja.', terms: 'Termos', priv: 'Privacidade', rest: 'Restaurar', prem: 'Premium', act: 'Premium ativo ✓' },
    fr: { t: 'Tout débloquer', s: 'Toutes les chansons, sans pubs', b: ['Toutes les chansons et mondes', 'Sans pubs', 'Mode piano complet'], vip: 'Tout + sans pubs', ads: 'Sans pubs seulement', mes: '{p} / mois', best: 'MEILLEUR CHOIX', go: 'CONTINUER', ren: "Renouvelé chaque mois. Annule quand tu veux dans la boutique.", terms: 'Conditions', priv: 'Confidentialité', rest: 'Restaurer', prem: 'Premium', act: 'Premium actif ✓' },
    de: { t: 'Alles freischalten', s: 'Alle Songs, keine Werbung', b: ['Alle Songs und Welten', 'Keine Werbung', 'Voller Klaviermodus'], vip: 'Alles + werbefrei', ads: 'Nur werbefrei', mes: '{p} / Monat', best: 'BESTE WAHL', go: 'WEITER', ren: 'Verlängert sich monatlich. Jederzeit im Store kündbar.', terms: 'Bedingungen', priv: 'Datenschutz', rest: 'Wiederherstellen', prem: 'Premium', act: 'Premium aktiv ✓' },
    it: { t: 'Sblocca tutto', s: 'Tutte le canzoni, senza pubblicità', b: ['Tutte le canzoni e i mondi', 'Senza pubblicità', 'Modalità piano completa'], vip: 'Tutto + senza pubblicità', ads: 'Solo senza pubblicità', mes: '{p} / mese', best: 'SCELTA MIGLIORE', go: 'CONTINUA', ren: 'Si rinnova ogni mese. Annulla quando vuoi dallo store.', terms: 'Termini', priv: 'Privacy', rest: 'Ripristina', prem: 'Premium', act: 'Premium attivo ✓' },
    ru: { t: 'Открой всё', s: 'Все песни без рекламы', b: ['Все песни и миры', 'Без рекламы', 'Полный режим пианино'], vip: 'Всё + без рекламы', ads: 'Только без рекламы', mes: '{p} / мес.', best: 'ЛУЧШИЙ ВЫБОР', go: 'ПРОДОЛЖИТЬ', ren: 'Продлевается каждый месяц. Отменить можно в любой момент в магазине.', terms: 'Условия', priv: 'Конфиденциальность', rest: 'Восстановить', prem: 'Премиум', act: 'Премиум активен ✓' },
    tr: { t: 'Her şeyi aç', s: 'Tüm şarkılar, reklamsız', b: ['Tüm şarkılar ve dünyalar', 'Reklam yok', 'Tam piyano modu'], vip: 'Her şey + reklamsız', ads: 'Sadece reklamsız', mes: '{p} / ay', best: 'EN İYİ SEÇİM', go: 'DEVAM', ren: 'Her ay yenilenir. Mağazadan istediğin zaman iptal et.', terms: 'Şartlar', priv: 'Gizlilik', rest: 'Geri yükle', prem: 'Premium', act: 'Premium aktif ✓' },
    ar: { t: 'افتح كل شيء', s: 'كل الأغاني بدون إعلانات', b: ['كل الأغاني والعوالم', 'بدون إعلانات', 'وضع البيانو الكامل'], vip: 'كل شيء + بدون إعلانات', ads: 'بدون إعلانات فقط', mes: '{p} / شهر', best: 'الخيار الأفضل', go: 'متابعة', ren: 'يتجدد شهريًا. ألغِ في أي وقت من المتجر.', terms: 'الشروط', priv: 'الخصوصية', rest: 'استعادة', prem: 'بريميوم', act: 'بريميوم مفعّل ✓' },
    id: { t: 'Buka semuanya', s: 'Semua lagu, tanpa iklan', b: ['Semua lagu dan dunia', 'Tanpa iklan', 'Mode piano lengkap'], vip: 'Semua + tanpa iklan', ads: 'Hanya tanpa iklan', mes: '{p} / bulan', best: 'PILIHAN TERBAIK', go: 'LANJUTKAN', ren: 'Diperpanjang tiap bulan. Batalkan kapan saja di toko.', terms: 'Ketentuan', priv: 'Privasi', rest: 'Pulihkan', prem: 'Premium', act: 'Premium aktif ✓' },
    ko: { t: '모두 잠금 해제', s: '모든 노래, 광고 없음', b: ['모든 노래와 월드', '광고 없음', '전체 피아노 모드'], vip: '전체 + 광고 없음', ads: '광고 제거만', mes: '월 {p}', best: '추천', go: '계속', ren: '매월 자동 갱신됩니다. 스토어에서 언제든 해지할 수 있어요.', terms: '이용약관', priv: '개인정보', rest: '복원', prem: '프리미엄', act: '프리미엄 이용 중 ✓' }
  }[L] || null;
  const PWT = PW || { t: 'Unlock everything', s: 'All songs, no ads', b: ['All songs and worlds', 'No ads', 'Full piano mode'], vip: 'Everything + no ads', ads: 'Ads-free only', mes: '{p} / month', best: 'BEST VALUE', go: 'CONTINUE', ren: 'Renews monthly. Cancel anytime in the store.', terms: 'Terms', priv: 'Privacy', rest: 'Restore', prem: 'Premium', act: 'Premium active ✓' };
  const TERMS_URL = 'https://dmith.app/terminos/', PRIV_URL = 'https://motorolla0875.github.io/piano-game-3/privacy/';
  let pwSel = 'vip', pwXT = 0;
  function pwPrecios() {
    const a = $('#pwVip .pr'), b = $('#pwAds .pr');
    if (a) a.textContent = PWT.mes.replace('{p}', subPrice.vip);
    if (b) b.textContent = PWT.mes.replace('{p}', subPrice.ads);
  }
  function armarPaywall() {
    const e = $('#paywall'); if (!e || e.dataset.ok) return; e.dataset.ok = 1;
    $('#pwTitle').textContent = PWT.t; $('#pwSub').textContent = PWT.s;
    $('#pwList').innerHTML = PWT.b.map(t => `<li><b>✓</b><span></span></li>`).join('');
    $('#pwList').querySelectorAll('span').forEach((s, i) => s.textContent = PWT.b[i]);
    $('#pwVip .nm').textContent = PWT.vip; $('#pwAds .nm').textContent = PWT.ads; $('#pwVip .tag').textContent = PWT.best;
    $('#pwGo').textContent = PWT.go; $('#pwRen').textContent = PWT.ren;
    $('#pwTerms').textContent = PWT.terms; $('#pwPriv').textContent = PWT.priv; $('#pwRest').textContent = PWT.rest;
    pwPrecios();
    const sel = k => { pwSel = k; $('#pwVip').classList.toggle('on', k === 'vip'); $('#pwAds').classList.toggle('on', k === 'ads'); };
    $('#pwVip').onclick = () => { click(); sel('vip'); }; $('#pwAds').onclick = () => { click(); sel('ads'); };
    $('#pwGo').onclick = () => { click(); comprar(pwSel); };
    $('#pwX').onclick = () => { click(); cerrarPaywall(); };
    $('#pwTerms').onclick = () => { try { window.open(TERMS_URL, '_blank'); } catch (er) {} };
    $('#pwPriv').onclick = () => { try { window.open(PRIV_URL, '_blank'); } catch (er) {} };
    $('#pwRest').onclick = () => { click(); restoreNoAds(); };
    sel('vip');
  }
  function abrirPaywall(xYa) {
    armarPaywall(); const e = $('#paywall');
    $('#pwAds').classList.toggle('hidden', !!AD.owned && !AD.vip ? true : false);
    if (AD.owned && !AD.vip) { pwSel = 'vip'; $('#pwVip').classList.add('on'); }
    e.classList.remove('hidden'); requestAnimationFrame(() => e.classList.add('on'));
    const x = $('#pwX'); x.classList.remove('on'); clearTimeout(pwXT);
    pwXT = setTimeout(() => x.classList.add('on'), xYa ? 0 : 3000);
    if (PUR()) rcStart();
  }
  function cerrarPaywall() { const e = $('#paywall'); if (!e || e.classList.contains('hidden')) return; e.classList.remove('on'); setTimeout(() => e.classList.add('hidden'), 250); }

  /* en el resultado: calificar (siempre) y quitar anuncios (si hay anuncios) */
  function paintPromo() {
    const box = $('#resPromo'); if (!box) return;
    const showBuy = adsOn() || !AD.vip && (NATIVE || adTest);
    box.innerHTML = `<button class="prate"><img src="img/ic_star.png" alt=""><span>${ax('rate')}</span></button>` +
      (showBuy ? `<button class="pbuy">${PWT.t}<small>${PWT.s}</small></button>` : '');
    box.querySelector('.prate').onclick = () => { click(); openPlay(); };
    const b = box.querySelector('.pbuy'); if (b) b.onclick = () => { click(); abrirPaywall(true); };
  }
  /* en ajustes: premium y restaurar */
  function adsRow() {
    if (!NATIVE && !adTest) return '';
    if (AD.vip) return `<div class="row adsrow"><div class="lb">${PWT.act}</div></div>`;
    return `<div class="row adsrow">${AD.owned ? `<div class="lb">${ax('owned')}</div>` : ''}<button id="setBuy" class="pbuy">${PWT.prem}<small>${PWT.s}</small></button><button id="setRestore" class="link">${ax('restore')}</button></div>`;
  }
  if (!AD.owned && AM()) adStart(); // AdMob arranca enseguida, sin esperar a la tienda
  billInit();
  /* ---------- intro: logo del estudio -> carga -> suscripción ---------- */
  const TIPS = {
    es: ['Tocá justo en el golpe del bombo para sacar PERFECTO', 'Juntá estrellas para abrir mundos nuevos', 'Mantené apretadas las notas largas hasta el final', 'Completá un mundo entero y abrí su cofre'],
    en: ['Tap right on the kick drum beat to get PERFECT', 'Collect stars to open new worlds', 'Hold long notes until the very end', 'Finish a whole world and open its chest'],
    pt: ['Toque bem na batida do bumbo para tirar PERFEITO', 'Junte estrelas para abrir mundos novos', 'Segure as notas longas até o fim', 'Complete um mundo inteiro e abra o baú'],
    fr: ['Touche pile sur la grosse caisse pour un PARFAIT', 'Gagne des étoiles pour ouvrir de nouveaux mondes', "Maintiens les notes longues jusqu'au bout", 'Termine un monde entier et ouvre son coffre'],
    de: ['Tippe genau auf den Bass-Schlag für PERFEKT', 'Sammle Sterne, um neue Welten zu öffnen', 'Halte lange Noten bis zum Ende', 'Schaffe eine ganze Welt und öffne ihre Truhe'],
    it: ['Tocca proprio sul colpo di cassa per un PERFETTO', 'Raccogli stelle per aprire nuovi mondi', 'Tieni premute le note lunghe fino alla fine', 'Completa un mondo intero e apri il suo forziere'],
    ru: ['Жми точно в удар бочки — получишь ИДЕАЛЬНО', 'Собирай звёзды, чтобы открыть новые миры', 'Держи длинные ноты до самого конца', 'Пройди весь мир и открой его сундук'],
    tr: ['MÜKEMMEL için tam bas vuruşunda dokun', 'Yeni dünyaları açmak için yıldız topla', 'Uzun notaları sonuna kadar basılı tut', 'Bir dünyayı bitir ve sandığını aç'],
    ar: ['اضغط مع ضربة الطبل تمامًا لتحصل على ممتاز', 'اجمع النجوم لفتح عوالم جديدة', 'استمر بالضغط على النغمات الطويلة حتى النهاية', 'أكمل عالمًا كاملًا وافتح صندوقه'],
    id: ['Ketuk tepat di ketukan drum untuk SEMPURNA', 'Kumpulkan bintang untuk membuka dunia baru', 'Tahan nada panjang sampai akhir', 'Selesaikan satu dunia dan buka petinya'],
    ko: ['킥 드럼 박자에 맞춰 누르면 PERFECT!', '별을 모아 새 월드를 열어보세요', '긴 노트는 끝까지 누르고 있으세요', '월드를 모두 깨고 상자를 열어보세요']
  }[L] || ['Tap right on the kick drum beat to get PERFECT', 'Collect stars to open new worlds', 'Hold long notes until the very end', 'Finish a whole world and open its chest'];
  function intro() {
    const e = $('#intro'); if (!e) return;
    const auto = /[?&](sinintro|test)=/.test(location.search) || (navigator.webdriver && !/[?&]conintro=/.test(location.search));
    if (auto) { e.remove(); return; }
    $('#inTip').textContent = TIPS[Math.floor(Math.random() * TIPS.length)];
    const urls = ['img/intro.jpg', 'img/intro2.jpg', 'img/logo.png', 'img/bg2.jpg', 'img/pw.jpg'].concat(WORLDS.map(w => `img/w/${w.id}.jpg`));
    let hechos = 0, shown = 0, listo = false; const t0 = Date.now(), MIN = 4200; // da tiempo a ver el piano y después la banda de rock
    const bar = $('#inBar i'), pct = $('#inPct');
    urls.forEach(u => { const im = new Image(); im.onload = im.onerror = () => { hechos++; }; im.src = u; });
    (function tick() {
      const real = hechos / urls.length, tiempo = Math.min(1, (Date.now() - t0) / MIN);
      const obj = Math.min(real, tiempo); shown += (obj - shown) * 0.12; if (obj >= 1 && shown > 0.995) shown = 1;
      bar.style.width = (shown * 100).toFixed(1) + '%'; pct.textContent = Math.round(shown * 100) + '%';
      if (shown >= 1 || Date.now() - t0 > 9000) {
        if (listo) return; listo = true; bar.style.width = '100%'; pct.textContent = '100%';
        setTimeout(() => { e.classList.add('out'); setTimeout(() => e.remove(), 400); }, 250);
        return;
      }
      requestAnimationFrame(tick);
    })();
  }
  intro();
  cargarBandasServidor(); setInterval(() => { if (!G || G.over) cargarBandasServidor(); }, 300000);

  resize();

  // para pruebas automáticas
  window.__pg3 = { get G() { return G; }, startSong, songs: SONGS, rk: (d, s, df) => mostrarRanking(d, s, df, true), setMode: m => { mode = m; buildMenu(); },
    pgs: { boards, st, revisar: revisarLogros, ach: () => st.ach },
    demoResult: (id, p) => { const song = songById(id || 'dance'); hideAll(); G = { song, diff: 'normal', notes: new Array(100).fill(0), cnt: { perfect: p || 95, great: 4, good: 1, miss: 100 - (p || 95) - 5 > 0 ? 100 - (p || 95) - 5 : 0 }, score: 123456, maxCombo: 88, fx: [], over: false, daily: false, health: 100 }; endSong(false); } };
})();
