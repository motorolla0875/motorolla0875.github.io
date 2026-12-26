// Canciones del prototipo. Todas son obras de dominio público (compositores clásicos y tradicionales),
// salvo "Neon Rush", que es una composición propia del juego.
// Formato: unit = segundos por paso; notes = [paso, nota, duración] (las que toca el jugador);
// acc = [paso, nota, duración] (acompañamiento automático); drums opcional.
(function () {
  const S = [];
  const NN = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  window.PG3_nm = n => { const m = /^([A-G]#?)(-?\d)$/.exec(n); return NN.indexOf(m[1]) + (parseInt(m[2]) + 1) * 12; };
  window.PG3_mn = m => NN[m % 12] + (Math.floor(m / 12) - 1);

  // ---------- Para Elisa (Beethoven) — paso = semicorchea ----------
  (function () {
    const A = [ // frase A (paso 0 = anacrusa)
      [0, 'E5', 1], [1, 'D#5', 1],
      [2, 'E5', 1], [3, 'D#5', 1], [4, 'E5', 1], [5, 'B4', 1], [6, 'D5', 1], [7, 'C5', 1],
      [8, 'A4', 3], [11, 'C4', 1], [12, 'E4', 1], [13, 'A4', 1],
      [14, 'B4', 3], [17, 'E4', 1], [18, 'G#4', 1], [19, 'B4', 1],
      [20, 'C5', 3], [23, 'E4', 1], [24, 'E5', 1], [25, 'D#5', 1],
      [26, 'E5', 1], [27, 'D#5', 1], [28, 'E5', 1], [29, 'B4', 1], [30, 'D5', 1], [31, 'C5', 1],
      [32, 'A4', 3], [35, 'C4', 1], [36, 'E4', 1], [37, 'A4', 1],
      [38, 'B4', 3], [41, 'E4', 1], [42, 'C5', 1], [43, 'B4', 1],
      [44, 'A4', 4]
    ];
    const LH = [
      [8, 'A2', 1], [9, 'E3', 1], [10, 'A3', 1], [14, 'E2', 1], [15, 'E3', 1], [16, 'G#3', 1],
      [20, 'A2', 1], [21, 'E3', 1], [22, 'A3', 1], [32, 'A2', 1], [33, 'E3', 1], [34, 'A3', 1],
      [38, 'E2', 1], [39, 'E3', 1], [40, 'G#3', 1], [44, 'A2', 1], [45, 'E3', 1], [46, 'A3', 3]
    ];
    // final alternativo de la segunda vuelta (va a la frase B)
    const B = [
      [44, 'A4', 2], [46, 'B4', 1], [47, 'C5', 1], [48, 'D5', 1],
      [49, 'E5', 3], [52, 'G4', 1], [53, 'F5', 1], [54, 'E5', 1],
      [55, 'D5', 3], [58, 'F4', 1], [59, 'E5', 1], [60, 'D5', 1],
      [61, 'C5', 3], [64, 'E4', 1], [65, 'D5', 1], [66, 'C5', 1],
      [67, 'B4', 2], [69, 'E4', 1], [70, 'E4', 1], [71, 'E5', 1], [72, 'E4', 1], [73, 'E5', 1], [74, 'E5', 1], [75, 'E6', 1],
      [76, 'D#5', 1], [77, 'E5', 1], [78, 'D#5', 1], [79, 'E5', 1], [80, 'D#5', 1], [81, 'E5', 1]
    ];
    const LHB = [
      [44, 'A2', 1], [45, 'E3', 1], [46, 'A3', 1], [49, 'C3', 1], [50, 'G3', 1], [51, 'C4', 1],
      [55, 'G2', 1], [56, 'G3', 1], [57, 'B3', 1], [61, 'A2', 1], [62, 'E3', 1], [63, 'A3', 1],
      [67, 'E2', 1], [68, 'E3', 1]
    ];
    const notes = [], acc = [];
    const add = (arr, dst, off, from, upto) => arr.forEach(n => { if ((from == null || n[0] >= from) && (upto == null || n[0] < upto)) dst.push([n[0] + off, n[1], n[2]]); });
    add(A, notes, 0, null, 44); notes.push([44, 'A4', 2]); add(LH, acc, 0);   // 1ª vuelta
    add(A, notes, 48, null, 44); add(LH, acc, 48, null, 44);                  // repetición
    add(B, notes, 48); add(LHB, acc, 48);                                      // frase B
    add(A, notes, 128, 2); add(LH, acc, 128);                                  // vuelta final
    S.push({ id: 'elisa', title: 'Para Elisa', titles: { en: 'Für Elise', pt: 'Para Elisa' }, author: 'Beethoven', unit: 0.19, notes, acc, level: 2, color: '#ff4fd8' });
  })();

  // ---------- Himno a la Alegría (Beethoven) — paso = negra ----------
  (function () {
    const m = [
      'E4 E4 F4 G4', 'G4 F4 E4 D4', 'C4 C4 D4 E4', 'E4. D4 D4-',
      'E4 E4 F4 G4', 'G4 F4 E4 D4', 'C4 C4 D4 E4', 'D4. C4 C4-',
      'D4 D4 E4 C4', 'D4 E4/ F4/ E4 C4', 'D4 E4/ F4/ E4 D4', 'C4 D4 G3-',
      'E4 E4 F4 G4', 'G4 F4 E4 D4', 'C4 C4 D4 E4', 'D4. C4 C4-'
    ];
    const notes = []; let t = 0;
    m.forEach(bar => bar.split(' ').forEach(tok => {
      let d = 1, n = tok;
      if (n.endsWith('-')) { d = 2; n = n.slice(0, -1); }
      else if (n.endsWith('.')) { d = 1.5; n = n.slice(0, -1); }
      else if (n.endsWith('/')) { d = 0.5; n = n.slice(0, -1); }
      if (tok.endsWith('.')) { notes.push([t, n, 1.5]); t += 1.5; return; }
      notes.push([t, n, d]); t += d;
    }));
    // en los compases con negra con puntillo la siguiente es corchea
    for (let i = 0; i < notes.length - 1; i++) if (notes[i][2] === 1.5) notes[i + 1][2] = 0.5;
    // reacomodar tiempos según duraciones
    t = 0; notes.forEach(n => { n[0] = t; t += n[2]; });
    const chords = ['C', 'G', 'C', 'G', 'C', 'G', 'C', 'G C', 'G', 'C', 'G C', 'G', 'C', 'G', 'C', 'G C'];
    const R = { C: ['C3', 'E3', 'G3'], G: ['G2', 'B2', 'D3'] };
    const acc = [];
    chords.forEach((c, b) => {
      const parts = c.split(' ');
      parts.forEach((p, k) => {
        const beat = b * 4 + k * (4 / parts.length), len = 4 / parts.length;
        acc.push([beat, R[p][0], len]);
        for (let q = 1; q < len; q++) acc.push([beat + q, R[p][1 + (q % 2)], 1]);
      });
    });
    const song = { id: 'alegria', title: 'Himno a la Alegría', titles: { en: 'Ode to Joy', pt: 'Hino à Alegria' }, author: 'Beethoven', unit: 0.5, notes, acc, level: 1, color: '#3cf0ff' };
    // dos vueltas, la segunda una octava arriba
    const n2 = notes.map(n => [n[0] + 64, up(n[1], 12), n[2]]);
    song.notes = notes.concat(n2); song.acc = acc.concat(acc.map(a => [a[0] + 64, a[1], a[2]]));
    S.push(song);
  })();

  // ---------- Canon en Re (Pachelbel) — paso = negra ----------
  (function () {
    const bass = ['D3', 'A2', 'B2', 'F#2', 'G2', 'D2', 'G2', 'A2'];
    const v1 = ['F#5', 'E5', 'D5', 'C#5', 'B4', 'A4', 'B4', 'C#5']; // blancas
    const v2 = ['D5', 'C#5', 'B4', 'A4', 'G4', 'F#4', 'G4', 'E4', 'D4', 'F#4', 'A4', 'G4', 'F#4', 'D4', 'F#4', 'E4']; // negras
    const v3 = ['D4', 'B3', 'D4', 'A4', 'G4', 'B4', 'A4', 'G4', 'F#4', 'D4', 'E4', 'C#5', 'D5', 'F#5', 'A5', 'A4',
      'B4', 'G4', 'A4', 'F#4', 'D4', 'D5', 'D5', 'C#5'];
    const notes = [], acc = [];
    let t = 0;
    for (let rep = 0; rep < 4; rep++) bass.forEach((b, i) => { acc.push([rep * 16 + i * 2, b, 2]); acc.push([rep * 16 + i * 2 + 1, up(b, 12), 1]); });
    v1.forEach((n, i) => notes.push([i * 2, n, 2]));
    t = 16; v2.forEach((n, i) => notes.push([t + i, n, 1]));
    t = 32; v2.forEach((n, i) => notes.push([t + i, up(n, 12), 1]));
    t = 48; v3.forEach((n, i) => notes.push([t + i * (16 / v3.length), n, 16 / v3.length]));
    notes.push([64, 'D5', 4]); acc.push([64, 'D2', 4]); acc.push([64, 'A2', 4]);
    S.push({ id: 'canon', title: 'Canon en Re', titles: { en: 'Canon in D', pt: 'Cânone em Ré' }, author: 'Pachelbel', unit: 0.6, notes, acc, level: 2, color: '#ffd24a' });
  })();

  // ---------- Estrellita (tradicional) — paso = negra ----------
  (function () {
    const m = 'C4 C4 G4 G4 A4 A4 G4- F4 F4 E4 E4 D4 D4 C4- G4 G4 F4 F4 E4 E4 D4- G4 G4 F4 F4 E4 E4 D4- C4 C4 G4 G4 A4 A4 G4- F4 F4 E4 E4 D4 D4 C4-';
    const notes = []; let t = 0;
    m.split(' ').forEach(tok => { const d = tok.endsWith('-') ? 2 : 1; notes.push([t, tok.replace('-', ''), d]); t += d; });
    const ch = ['C', 'C', 'F', 'C', 'F', 'C', 'G', 'C', 'C', 'F', 'C', 'G', 'C', 'F', 'C', 'G', 'C', 'C', 'F', 'C', 'F', 'C', 'G', 'C'];
    const R = { C: 'C3', F: 'F2', G: 'G2' }, R5 = { C: 'G3', F: 'C3', G: 'D3' };
    const acc = []; ch.forEach((c, i) => { acc.push([i * 2, R[c], 1]); acc.push([i * 2 + 1, R5[c], 1]); });
    S.push({ id: 'estrellita', title: 'Estrellita', titles: { en: 'Twinkle Twinkle', pt: 'Brilha Brilha Estrelinha' }, author: 'Tradicional', authors: { en: 'Traditional', pt: 'Tradicional' }, unit: 0.42, notes, acc, level: 1, color: '#7dff6b' });
  })();

  // ---------- Neon Rush (composición propia) — paso = corchea, 128 bpm ----------
  (function () {
    const pat = {
      Am: [[0, 'E5', 2], [2, 'C5', 1], [3, 'A4', 1], [4, 'C5', 2], [6, 'E5', 2]],
      F: [[0, 'F5', 2], [2, 'C5', 1], [3, 'A4', 1], [4, 'C5', 2], [6, 'A5', 2]],
      C: [[0, 'G5', 2], [2, 'E5', 1], [3, 'C5', 1], [4, 'E5', 2], [6, 'G5', 2]],
      G: [[0, 'D5', 2], [2, 'B4', 1], [3, 'G4', 1], [4, 'B4', 2], [6, 'D5', 2]]
    };
    const pat2 = {
      Am: [[0, 'A5', 1], [1, 'E5', 1], [2, 'C5', 1], [3, 'E5', 1], [4, 'A5', 1], [5, 'B5', 1], [6, 'C6', 2]],
      F: [[0, 'A5', 1], [1, 'F5', 1], [2, 'C5', 1], [3, 'F5', 1], [4, 'A5', 1], [5, 'G5', 1], [6, 'F5', 2]],
      C: [[0, 'G5', 1], [1, 'E5', 1], [2, 'C5', 1], [3, 'E5', 1], [4, 'G5', 1], [5, 'A5', 1], [6, 'G5', 2]],
      G: [[0, 'D5', 1], [1, 'B4', 1], [2, 'G4', 1], [3, 'B4', 1], [4, 'D5', 2], [6, 'D5', 2]]
    };
    const root = { Am: 'A1', F: 'F1', C: 'C2', G: 'G1' };
    const prog = ['Am', 'F', 'C', 'G'];
    const notes = [], acc = [], drums = [];
    for (let bar = 0; bar < 20; bar++) {
      const c = prog[bar % 4], o = bar * 8 + 8; // 1 compás de intro
      if (bar < 16) (bar >= 8 ? pat2 : pat)[c].forEach(n => notes.push([o + n[0], n[1], n[2]]));
      else if (bar === 16) notes.push([o, 'A5', 8]);
      for (let k = 0; k < 8; k += 2) acc.push([o + k, root[c], 1.5]);
      for (let k = 0; k < 8; k++) {
        if (k % 2 === 0) drums.push([o + k, 'k']);
        if (k % 4 === 2) drums.push([o + k, 's']);
        drums.push([o + k, 'h']);
      }
      if (bar >= 17) break;
    }
    for (let k = 0; k < 8; k++) { if (k % 2 === 0) drums.push([k, 'k']); drums.push([k, 'h']); }
    S.push({ id: 'neon', title: 'Neon Rush', titles: {}, author: 'Piano Game 3', unit: 60 / 128 / 2, notes, acc, drums, level: 3, color: '#a35bff', cover: 'img/c_w_neon_2.jpg' });
  })();

  function up(n, semis) { return window.PG3_mn(window.PG3_nm(n) + semis); }
  window.PG3_SONGS = S;
})();
