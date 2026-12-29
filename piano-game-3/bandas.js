// "Descubrí bandas emergentes": bandas nuevas que nos ceden sus temas para jugarlos.
// DATOS DE PRUEBA: Los Borrascosos con temas pop de muestra, foto y redes inventadas.
// Cuando lleguen los temas reales: cambiar "base" por audio/chart propios (audio: 'music/bandas/...mp3').
(function () {
  const BANDS = [
    {
      id: 'borrascosos', name: 'Los Borrascosos', color: '#ff7b29',
      photo: 'img/bandas/borrascosos.jpg', genre: 'Rock / Pop', country: 'AR', city: 'Quilmes, Buenos Aires',
      bio: {
        es: 'Banda de rock nacida en Quilmes. Guitarras con distorsión, estribillos para cantar a los gritos y mucha energía en vivo.',
        en: 'Rock band born in Quilmes, Argentina. Distorted guitars, sing-along choruses and lots of live energy.',
        pt: 'Banda de rock nascida em Quilmes, Argentina. Guitarras distorcidas, refrões para cantar junto e muita energia ao vivo.'
      },
      links: {
        spotify: 'https://open.spotify.com/search/Los%20Borrascosos',
        youtube: 'https://www.youtube.com/results?search_query=Los+Borrascosos',
        instagram: 'https://www.instagram.com/losborrascosos/'
      },
      songs: [
        { id: 'bor_tormenta', title: 'Tormenta de verano', base: 'summerpop' },
        { id: 'bor_buenaonda', title: 'Buena onda', base: 'positive' },
        { id: 'bor_bailando', title: 'Bailando en la terraza', base: 'dancepop' },
        { id: 'bor_dia', title: 'Un gran día', base: 'kpositive' }
      ]
    }
  ];
  const S = window.PG3_SONGS || [];
  const worlds = [];
  BANDS.forEach(b => {
    const ids = [];
    b.songs.forEach(t => {
      const base = S.find(s => s.id === t.base); if (!base && !t.audio) return;
      const s = Object.assign({}, base || {}, t, { id: t.id, title: t.title, titles: {}, author: b.name, band: b.id, cover: t.cover || b.photo });
      delete s.base; S.push(s); ids.push(s.id);
    });
    worlds.push({ id: 'banda_' + b.id, band: b, name: { es: b.name, en: b.name }, need: 0, cost: 0, color: b.color, section: 'bandas', songs: ids });
  });
  window.PG3_BANDS = BANDS;
  window.PG3_BAND_WORLDS = worlds;
  window.PG3_BANDS_URL = 'https://dmith.app/bandas/';
})();
