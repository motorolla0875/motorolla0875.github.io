// "Descubrí bandas emergentes": bandas nuevas que nos ceden sus temas para jugarlos.
// Para sumar una banda: agregar un objeto a BANDS (foto en img/bandas/, mp3 en dmith.app/piano3/music/bandas/, charts en charts/).
(function () {
  const BANDS = [
    {
      id: 'borrascosos', name: 'Los Borrascosos', color: '#e3262b',
      photo: 'img/bandas/borrascosos.jpg', cover: 'img/bandas/borrascosos_tapa.jpg', genre: 'Rock', city: 'Buenos Aires, Argentina',
      bio: {
        es: 'Banda de rock de Buenos Aires. Santiago Guzmán (guitarras y voz), Sebastián Cardaci (teclados y coros), Horacio Cardama (bajo), Diego Schmid (batería y coros) y Luciano Cristóbal (guitarras). Jugá su disco completo: 11 temas.',
        en: 'Rock band from Buenos Aires, Argentina. Santiago Guzmán (guitars, vocals), Sebastián Cardaci (keys, backing vocals), Horacio Cardama (bass), Diego Schmid (drums, backing vocals) and Luciano Cristóbal (guitars). Play their full album: 11 songs.',
        pt: 'Banda de rock de Buenos Aires, Argentina. Santiago Guzmán (guitarras e voz), Sebastián Cardaci (teclados e coros), Horacio Cardama (baixo), Diego Schmid (bateria e coros) e Luciano Cristóbal (guitarras). Jogue o álbum completo: 11 músicas.'
      },
      links: {
        spotify: 'https://open.spotify.com/artist/5rZmzXdOcnmdK1WT0L9uVJ',
        youtube: 'https://www.youtube.com/@losborrascosos762',
        instagram: 'https://www.instagram.com/losborrascosos/',
        facebook: 'https://www.facebook.com/NiuEra/',
        soundcloud: 'https://soundcloud.com/losborrascosos'
      },
      videos: [
        { title: 'Creer · 33|45 Live Sessions', url: 'https://www.youtube.com/watch?v=z57bMjUbOZ4' },
        { title: 'Skate Rock · Gravedad Zero TV', url: 'https://www.youtube.com/watch?v=Wfhd9MLqhGo' },
        { title: 'Full Album', url: 'https://www.youtube.com/watch?v=jcmJfFUQH0c' }
      ],
      songs: [
        {"id": "bor_alguien", "title": "Alguien te está esperando", "audio": "music/bandas/bor_alguien.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_alguien.json", "dur": 186.0, "bpm": 129.0, "unit": 0.465116, "phase": 0.326, "level": 3, "color": "#e3262b"},
        {"id": "bor_comenzar", "title": "Comenzar", "audio": "music/bandas/bor_comenzar.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_comenzar.json", "dur": 336.7, "bpm": 122.0, "unit": 0.491803, "phase": 0.375, "level": 3, "color": "#2f6fd6"},
        {"id": "bor_creer", "title": "Creer", "audio": "music/bandas/bor_creer.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_creer.json", "dur": 238.9, "bpm": 108.0, "unit": 0.555556, "phase": 0.539, "level": 3, "color": "#ffffff"},
        {"id": "bor_entumente", "title": "En tu mente", "audio": "music/bandas/bor_entumente.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_entumente.json", "dur": 210.2, "bpm": 106.0, "unit": 0.566038, "phase": 0.016, "level": 3, "color": "#e3262b"},
        {"id": "bor_esavieja", "title": "Esa vieja canción", "audio": "music/bandas/bor_esavieja.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_esavieja.json", "dur": 239.5, "bpm": 120.0, "unit": 0.5, "phase": 0.053, "level": 3, "color": "#2f6fd6"},
        {"id": "bor_lasluces", "title": "Las luces", "audio": "music/bandas/bor_lasluces.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_lasluces.json", "dur": 245.8, "bpm": 128.0, "unit": 0.46875, "phase": 0.07, "level": 3, "color": "#ffd24a"},
        {"id": "bor_nuestro", "title": "Nuestro tiempo", "audio": "music/bandas/bor_nuestro.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_nuestro.json", "dur": 334.0, "bpm": 129.0, "unit": 0.465116, "phase": 0.294, "level": 3, "color": "#e3262b"},
        {"id": "bor_sojai", "title": "Sojai", "audio": "music/bandas/bor_sojai.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_sojai.json", "dur": 284.4, "bpm": 116.0, "unit": 0.517241, "phase": 0.046, "level": 2, "color": "#2f6fd6"},
        {"id": "bor_uninstante", "title": "Un instante", "audio": "music/bandas/bor_uninstante.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_uninstante.json", "dur": 223.8, "bpm": 132.0, "unit": 0.454545, "phase": 0.044, "level": 3, "color": "#ff7b29"},
        {"id": "bor_vidareal", "title": "Una vida real", "audio": "music/bandas/bor_vidareal.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_vidareal.json", "dur": 185.7, "bpm": 126.0, "unit": 0.47619, "phase": 0.027, "level": 3, "color": "#e3262b"},
        {"id": "bor_unavoz", "title": "Una voz que me sigue", "audio": "music/bandas/bor_unavoz.mp3", "remote": true, "bundled": false, "chartUrl": "charts/bor_unavoz.json", "dur": 231.3, "bpm": 135.0, "unit": 0.444444, "phase": 0.15, "level": 3, "color": "#2f6fd6"}
      ]
    }
  ];
  const S = window.PG3_SONGS || [];
  const worlds = [];
  // arma el mundo de una banda (también lo usa el juego para las bandas que llegan del servidor)
  function makeBandWorld(b) {
    const ids = [];
    b.songs.forEach(t => {
      const base = t.base ? S.find(s => s.id === t.base) : null; if (!base && !t.audio) return;
      if (S.some(s => s.id === t.id)) { ids.push(t.id); return; }
      const s = Object.assign({}, base || {}, t, { titles: {}, author: b.name, band: b.id, cover: t.cover || b.cover || b.photo, hue: 0 });
      delete s.base; S.push(s); ids.push(s.id);
    });
    return { id: 'banda_' + b.id, band: b, name: { es: b.name, en: b.name }, need: 0, cost: 0, color: b.color, section: 'bandas', songs: ids };
  }
  BANDS.forEach(b => worlds.push(makeBandWorld(b)));
  window.PG3_makeBandWorld = makeBandWorld;
  window.PG3_BANDS = BANDS;
  window.PG3_BAND_WORLDS = worlds;
  window.PG3_BANDS_URL = 'https://dmith.app/bandas/';
})();
