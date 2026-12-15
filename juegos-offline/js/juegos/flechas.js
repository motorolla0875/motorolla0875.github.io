// ── FLECHAS ──
// Líneas con curvas que terminan en una flecha. Al tocar una, avanza hacia donde apunta
// y todo el cuerpo la sigue (como una víbora). Si el camino hasta el borde está libre, sale;
// si choca con otra, vuelve y perdés un corazón. Hay que sacar todas.
// Los niveles se arman al revés: cada flecha nueva tiene la salida libre de las que ya estaban,
// así que siempre hay solución (sacándolas en el orden inverso).

(() => {
  // ── figuras (desde el nivel 5 las flechas forman un dibujo: pájaro, corazón, estrella...) ──
  // figuras: funciones (x,y en 0..1, y hacia abajo) -> true si la celda está adentro
  const el = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const tri = (x, y, a, b, c) => { const s = (p, q, r) => (p[0] - r[0]) * (q[1] - r[1]) - (q[0] - r[0]) * (p[1] - r[1]); const P = [x, y], d1 = s(P, a, b), d2 = s(P, b, c), d3 = s(P, c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
  const pol = (x, y, ps) => { let d = false; for (let i = 0, j = ps.length - 1; i < ps.length; j = i++) { const [xi, yi] = ps[i], [xj, yj] = ps[j]; if (((yi > y) !== (yj > y)) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d; } return d; };
  const FORMAS = {
    pajaro: (x, y) => el(x, y, 0.5, 0.6, 0.24, 0.15) || el(x, y, 0.76, 0.45, 0.11, 0.1) || tri(x, y, [0.84, 0.41], [0.99, 0.47], [0.84, 0.51]) ||
      pol(x, y, [[0.32, 0.56], [0.04, 0.04], [0.28, 0.1], [0.46, 0.2], [0.66, 0.54]]) || pol(x, y, [[0.3, 0.6], [0.02, 0.5], [0.04, 0.78], [0.32, 0.7]]) || pol(x, y, [[0.5, 0.7], [0.4, 0.95], [0.66, 0.72]]),
    corazon: (x, y) => { const X = (x - 0.5) * 2.3, Y = -(y - 0.45) * 2.3; return (X * X + Y * Y - 1) ** 3 - X * X * Y ** 3 <= 0; },
    estrella: (x, y) => { const ps = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.2 : 0.49; ps.push([0.5 + Math.cos(a) * r, 0.53 + Math.sin(a) * r]); } return pol(x, y, ps); },
    pez: (x, y) => el(x, y, 0.45, 0.5, 0.32, 0.22) || tri(x, y, [0.72, 0.5], [0.97, 0.25], [0.97, 0.75]) || tri(x, y, [0.35, 0.3], [0.55, 0.12], [0.6, 0.32]),
    gato: (x, y) => el(x, y, 0.5, 0.58, 0.38, 0.33) || tri(x, y, [0.15, 0.42], [0.18, 0.05], [0.42, 0.3]) || tri(x, y, [0.85, 0.42], [0.82, 0.05], [0.58, 0.3]),
    mariposa: (x, y) => el(x, y, 0.28, 0.33, 0.24, 0.22) || el(x, y, 0.72, 0.33, 0.24, 0.22) || el(x, y, 0.32, 0.7, 0.17, 0.17) || el(x, y, 0.68, 0.7, 0.17, 0.17) || el(x, y, 0.5, 0.5, 0.05, 0.35),
    arbol: (x, y) => tri(x, y, [0.5, 0.02], [0.2, 0.4], [0.8, 0.4]) || tri(x, y, [0.5, 0.2], [0.12, 0.65], [0.88, 0.65]) || tri(x, y, [0.5, 0.4], [0.05, 0.86], [0.95, 0.86]) || (x > 0.42 && x < 0.58 && y > 0.8 && y < 0.99),
    casa: (x, y) => tri(x, y, [0.5, 0.04], [0.02, 0.45], [0.98, 0.45]) || (x > 0.12 && x < 0.88 && y > 0.4 && y < 0.96),
    cohete: (x, y) => el(x, y, 0.5, 0.48, 0.17, 0.4) || tri(x, y, [0.36, 0.6], [0.12, 0.92], [0.4, 0.82]) || tri(x, y, [0.64, 0.6], [0.88, 0.92], [0.6, 0.82]) || tri(x, y, [0.4, 0.82], [0.5, 0.99], [0.6, 0.82]),
    manzana: (x, y) => el(x, y, 0.36, 0.6, 0.3, 0.33) || el(x, y, 0.64, 0.6, 0.3, 0.33) || el(x, y, 0.62, 0.15, 0.13, 0.07) || (x > 0.47 && x < 0.53 && y > 0.12 && y < 0.32),
    corona: (x, y) => (y > 0.55 && y < 0.88 && x > 0.08 && x < 0.92) || tri(x, y, [0.08, 0.6], [0.1, 0.15], [0.3, 0.6]) || tri(x, y, [0.32, 0.6], [0.5, 0.08], [0.68, 0.6]) || tri(x, y, [0.7, 0.6], [0.9, 0.15], [0.92, 0.6]),
    hongo: (x, y) => (el(x, y, 0.5, 0.48, 0.48, 0.42) && y < 0.5) || (x > 0.34 && x < 0.66 && y >= 0.48 && y < 0.96),
    perro: (x, y) => el(x, y, 0.5, 0.55, 0.32, 0.34) || el(x, y, 0.2, 0.42, 0.11, 0.26) || el(x, y, 0.8, 0.42, 0.11, 0.26) || el(x, y, 0.5, 0.8, 0.18, 0.13),
  };
  const NOMBRES_FORMAS = Object.keys(FORMAS);
  const DIRS = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  const TINTA = "#1a1f3d", ROJO = "#ff4d5e";
  let A, L, F, C, flechas, vidas, nivel, raf, mov, ocupado, combo = 0, ultimaSalida = 0, mascara = null;
  let cam = { z: 1, x: 0, y: 0 }, cartel = null, ojo = null, ultimoOjo = 0;

  // Arma el tablero casi lleno de líneas largas con curvas (como Amaze GO) y después
  // lo "juega" solo: saca una por una las que tienen la salida libre. Si se traba, da vuelta
  // alguna flecha (la punta pasa al otro extremo) o, si no hay forma, quita una.
  // Así cada nivel siempre tiene solución, aunque al principio casi todas estén tapadas.
  // prueba varias veces y se queda con el tablero más lleno
  function armar(n) {
    if (n >= 5) {
      // con figura: se prueban algunas y la mejor se "endurece"
      let mejorK = 0, puntaje = -1;
      for (let k = 0; k < 4; k++) { const t = armarFigura(n, k, false); const p = t.resuelto ? t.capas * 1000 + t.flechas.length : -2; if (p > puntaje) { puntaje = p; mejorK = k; } }
      let t = armarFigura(n, mejorK, true);
      // seguridad: si no tiene solución, se prueban otras hasta encontrar una que sí
      for (let k = 4; !t.resuelto && k < 40; k++) t = armarFigura(n, k, true);
      mascara = t.mascara;
      return t.flechas;
    }
    let mejor = null, puntaje = -1;
    const intentos = 8;
    for (let k = 0; k < intentos; k++) {
      const t = armarUno(n, k);
      const lleno = t.flechas.reduce((a, f) => a + f.cuerpo.length, 0);
      // desde el nivel 5 importa más que haya muchas "capas" (flechas que dependen de otras)
      const p = n >= 5 ? t.capas * 1000 + lleno : lleno;
      if (p > puntaje) { puntaje = p; mejor = t; }
    }
    mascara = mejor.mascara;
    return mejor.flechas;
  }
  // Niveles con figura (desde el 5): se arma "de adentro hacia afuera". Cada flecha nueva tiene que
  // tener libre el camino de salida respecto de las que ya estaban; así, sacándolas en orden inverso,
  // siempre hay solución. Las de afuera tapan la salida de las de adentro: eso lo hace difícil.
  function armarFigura(n, k, endurecer) {
    const rnd = Util.semilla(n * 131 + 7 + k * 7717);
    C = F = Math.min(22 + Math.floor((n - 5) * 1.3), 44);
    const forma = FORMAS[NOMBRES_FORMAS[(n * 7 + 3) % NOMBRES_FORMAS.length]];
    const maxLargo = Math.min(10 + Math.floor(n / 4), 24);
    const dentro = (r, c) => r >= 0 && c >= 0 && r < F && c < C;
    const masc = Array.from({ length: F }, (_, r) => Array.from({ length: C }, (_, c) => forma((c + 0.5) / C, (r + 0.5) / F)));
    // distancia de cada celda al borde de la figura
    const dist = Array.from({ length: F }, () => Array(C).fill(-1)), cola = [];
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) if (masc[r][c] && DIRS.some(([a, b]) => !dentro(r + a, c + b) || !masc[r + a][c + b])) { dist[r][c] = 0; cola.push([r, c]); }
    for (let q = 0; q < cola.length; q++) { const [r, c] = cola[q]; for (const [a, b] of DIRS) { const x = r + a, y = c + b; if (dentro(x, y) && masc[x][y] && dist[x][y] < 0) { dist[x][y] = dist[r][c] + 1; cola.push([x, y]); } } }
    const ocup = Array.from({ length: F }, () => Array(C).fill(-1));
    const libre = (r, c) => dentro(r, c) && masc[r][c] && ocup[r][c] < 0;
    // celdas ordenadas de adentro hacia afuera (con un poco de azar)
    const celdas = [];
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) if (masc[r][c]) celdas.push([r, c, dist[r][c] + rnd() * 1.6]);
    celdas.sort((a, b) => b[2] - a[2]);
    const caminos = [];
    const rayoLibre = (p) => {
      const [hr, hc] = p[p.length - 1], [ar, ac] = p[p.length - 2], dr = hr - ar, dc = hc - ac;
      const propio = new Set(p.map(([r, c]) => r * 100 + c));
      let r = hr + dr, c = hc + dc;
      while (dentro(r, c)) { if (ocup[r][c] >= 0 || propio.has(r * 100 + c)) return false; r += dr; c += dc; }
      return true;
    };
    for (const [r0, c0] of celdas) {
      if (!libre(r0, c0)) continue;
      // camino al azar por celdas libres, con curvas
      const p = [[r0, c0]], usado = new Set([r0 * 100 + c0]);
      const meta = Math.max(3, Math.floor(maxLargo * (0.45 + rnd() * 0.55)));
      let d = -1;
      while (p.length < meta) {
        const [r, c] = p[p.length - 1];
        const vs = DIRS.map(([a, b], i) => [r + a, c + b, i]).filter(([x, y]) => libre(x, y) && !usado.has(x * 100 + y));
        if (!vs.length) break;
        let el = d >= 0 && rnd() < 0.35 ? vs.find((v) => v[2] === d) : null;
        if (!el) el = vs[Math.floor(rnd() * vs.length)];
        p.push([el[0], el[1]]); usado.add(el[0] * 100 + el[1]); d = el[2];
      }
      if (p.length < 2) {
        // celda suelta: se pega a una flecha vecina si queda bien
        continue;
      }
      // probar las dos puntas, y si no, ir acortando
      // entre las puntas posibles, se elige la que "mira" hacia más celdas de la figura todavía vacías
      // (después se llenan con otras flechas y esta queda tapada: así hay más que pensar)
      const largoRayo = (q) => { const [hr, hc] = q[q.length - 1], [ar, ac] = q[q.length - 2], dr = hr - ar, dc = hc - ac; let r = hr + dr, c = hc + dc, k = 0; while (dentro(r, c)) { if (masc[r][c]) k++; r += dr; c += dc; } return k; };
      let ok = null;
      for (let largo = p.length; largo >= 2 && !ok; largo--) {
        const q = p.slice(0, largo), v = q.slice().reverse();
        const opc = [q, v].filter(rayoLibre);
        if (opc.length) ok = opc.length === 2 && largoRayo(v) > largoRayo(q) ? v : opc[0];
      }
      if (!ok) continue;
      const i = caminos.length; caminos.push(ok); ok.forEach(([r, c]) => (ocup[r][c] = i));
    }
    const dirDe = (p) => { const [hr, hc] = p[p.length - 1], [ar, ac] = p[p.length - 2]; return DIRS.findIndex(([a, b]) => a === hr - ar && b === hc - ac); };
    // ¿se puede resolver? (sacando siempre las que tienen la salida libre)
    const resoluble = () => {
      const oc = ocup.map((f) => f.slice()), q = new Set(caminos.map((_, i) => i));
      const libreI = (i) => { const p = caminos[i], [dr, dc] = DIRS[dirDe(p)]; let [r, c] = p[p.length - 1]; r += dr; c += dc; while (dentro(r, c)) { if (oc[r][c] >= 0 && oc[r][c] !== i) return false; r += dr; c += dc; } return true; };
      let cambio = true;
      while (q.size && cambio) { cambio = false; for (const i of [...q]) if (libreI(i)) { caminos[i].forEach(([r, c]) => (oc[r][c] = -1)); q.delete(i); cambio = true; } }
      return q.size === 0;
    };
    // celdas que quedaron sueltas: se suman a la cola de una flecha vecina si la salida sigue libre
    for (let pasada = 0; pasada < 2; pasada++) for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) {
      if (!libre(r, c)) continue;
      for (const [a, b] of DIRS) {
        const x = r + a, y = c + b; if (!dentro(x, y) || ocup[x][y] < 0) continue;
        const i = ocup[x][y], q = caminos[i];
        if (q[0][0] === x && q[0][1] === y && q.length < maxLargo + 2) {
          const nuevo = [[r, c], ...q];
          ocup[r][c] = i; caminos[i] = nuevo;
          if (!rayoLibreSin(i) || !resoluble()) { ocup[r][c] = -1; caminos[i] = q; continue; }
          break;
        }
      }
    }
    function rayoLibreSin(i) {
      // la salida de i no debe chocar con flechas puestas ANTES que ella (índice menor)
      const p = caminos[i], [hr, hc] = p[p.length - 1], [ar, ac] = p[p.length - 2], dr = hr - ar, dc = hc - ac;
      const propio = new Set(p.map(([r, c]) => r * 100 + c));
      let r = hr + dr, c = hc + dc;
      while (dentro(r, c)) { const o = ocup[r][c]; if ((o >= 0 && o < i) || propio.has(r * 100 + c)) return false; r += dr; c += dc; }
      return true;
    }
    const libreAhora = (i) => { const p = caminos[i], [dr, dc] = DIRS[dirDe(p)]; let [r, c] = p[p.length - 1]; r += dr; c += dc; while (dentro(r, c)) { if (ocup[r][c] >= 0 && ocup[r][c] !== i) return false; r += dr; c += dc; } return true; };
    if (endurecer) {
      // más difícil: a las que arrancan libres se les da vuelta la punta si así quedan tapadas
      // y el nivel sigue teniendo solución
      for (let pasada = 0; pasada < 2; pasada++) {
        for (const i of Util.mezclar(caminos.map((_, i) => i), rnd)) {
          if (!libreAhora(i)) continue;
          caminos[i].reverse();
          if (libreAhora(i) || !resoluble()) caminos[i].reverse();
        }
      }
    }
    // capas: cuántas vueltas hacen falta sacando todas las libres de una vez
    const quedan = new Set(caminos.map((_, i) => i)), capa = [];
    const sale = (i) => { const p = caminos[i], [dr, dc] = DIRS[dirDe(p)]; let [r, c] = p[p.length - 1]; r += dr; c += dc; while (dentro(r, c)) { if (ocup[r][c] >= 0) return false; r += dr; c += dc; } return true; };
    let vuelta = 0;
    while (quedan.size && vuelta < 500) {
      vuelta++;
      const libres = [...quedan].filter(sale);
      if (!libres.length) break;
      for (const i of libres) { caminos[i].forEach(([r, c]) => (ocup[r][c] = -1)); quedan.delete(i); capa[i] = vuelta; }
    }
    return { mascara: masc, capas: quedan.size ? 0 : vuelta, resuelto: quedan.size === 0, flechas: caminos.map((cuerpo, i) => ({ cuerpo, d: dirDe(cuerpo), fuera: false, capa: capa[i] || 1 })) };
  }

  function armarUno(n, k) {
    const rnd = Util.semilla(n * 131 + 7 + k * 7717);
    const fig = n >= 5;
    let forma = null, maxLargo, recto;
    if (!fig) {
      C = Math.min(5 + Math.floor(n / 3), 10);
      F = Math.min(C + 3 + Math.floor(n / 6), 15);
      maxLargo = Math.min(5 + n, 20); recto = 0.45;
    } else {
      // tablero grande con forma de figura: hay que hacer zoom para ver todas las flechas
      C = F = Math.min(22 + Math.floor((n - 5) * 1.3), 44);
      forma = FORMAS[NOMBRES_FORMAS[(n * 7 + 3) % NOMBRES_FORMAS.length]];
      maxLargo = Math.min(9 + Math.floor(n / 2), 26); recto = 0.3;
    }
    const dentro = (r, c) => r >= 0 && c >= 0 && r < F && c < C;
    const masc = Array.from({ length: F }, (_, r) => Array.from({ length: C }, (_, c) => !forma || forma((c + 0.5) / C, (r + 0.5) / F)));
    const colocable = (r, c) => dentro(r, c) && masc[r][c];
    const libre = Array.from({ length: F }, (_, r) => Array.from({ length: C }, (_, c) => masc[r][c]));
    const caminos = [];
    const celdas = [];
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) if (masc[r][c]) celdas.push([r, c]);
    Util.mezclar(celdas, rnd);
    const vecinos = (r, c) => DIRS.map(([a, b]) => [r + a, c + b]).filter(([x, y]) => colocable(x, y) && libre[x][y]);
    for (const [r0, c0] of celdas) {
      if (!libre[r0][c0]) continue;
      const p = [[r0, c0]];
      libre[r0][c0] = false;
      const meta = Math.max(3, Math.floor(maxLargo * (0.45 + rnd() * 0.55)));
      let d = -1;
      for (let lado = 0; lado < 2 && p.length < meta; lado++) {
        while (p.length < meta) {
          const [r, c] = lado === 0 ? p[p.length - 1] : p[0];
          const vs = vecinos(r, c);
          if (!vs.length) break;
          let elegido = null;
          if (d >= 0 && rnd() < recto) {
            const [a, b] = DIRS[d];
            elegido = vs.find(([x, y]) => x === r + a && y === c + b) || null;
          }
          if (!elegido) {
            // preferir celdas con pocos vecinos libres (así no quedan huecos sueltos)
            vs.sort((u, v) => vecinos(u[0], u[1]).length - vecinos(v[0], v[1]).length + (rnd() - 0.5) * 1.2);
            elegido = vs[0];
          }
          d = DIRS.findIndex(([a, b]) => a === elegido[0] - r && b === elegido[1] - c);
          libre[elegido[0]][elegido[1]] = false;
          if (lado === 0) p.push(elegido); else p.unshift(elegido);
        }
        d = -1;
      }
      if (p.length === 1) {
        // una celda sola: se pega al final de una línea vecina si puede
        const pegado = caminos.find((q) => {
          const [er, ec] = q[q.length - 1];
          return Math.abs(er - r0) + Math.abs(ec - c0) === 1 && q.length < maxLargo + 3;
        });
        if (pegado) pegado.push([r0, c0]); else libre[r0][c0] = true;
        continue;
      }
      if (rnd() < 0.5) p.reverse();
      caminos.push(p);
    }
    // jugarlo solo para asegurar que tiene solución
    const dirDe = (p) => {
      const [hr, hc] = p[p.length - 1], [ar, ac] = p[p.length - 2];
      return DIRS.findIndex(([a, b]) => a === hr - ar && b === hc - ac);
    };
    const quedan = new Set(caminos.map((_, i) => i));
    const ocup = Array.from({ length: F }, () => Array(C).fill(-1));
    caminos.forEach((p, i) => p.forEach(([r, c]) => (ocup[r][c] = i)));
    const sale = (i) => {
      const p = caminos[i], dd = DIRS[dirDe(p)];
      let [r, c] = p[p.length - 1];
      r += dd[0]; c += dd[1];
      while (dentro(r, c)) { if (ocup[r][c] >= 0) return false; r += dd[0]; c += dd[1]; }
      return true;
    };
    const sacar = (i) => { caminos[i].forEach(([r, c]) => (ocup[r][c] = -1)); quedan.delete(i); };
    const borrados = new Set(), capa = [];
    let vuelta = 0;
    while (quedan.size) {
      let avanzo = false;
      vuelta++;
      // se sacan juntas todas las que están libres en esta vuelta
      const libres = [...quedan].filter((i) => sale(i));
      for (const i of libres) { sacar(i); capa[i] = vuelta; avanzo = true; }
      if (avanzo) continue;
      // trabado: dar vuelta alguna
      for (const i of Util.mezclar([...quedan], rnd)) {
        caminos[i].reverse();
        if (sale(i)) { sacar(i); capa[i] = vuelta; avanzo = true; break; }
        caminos[i].reverse();
      }
      if (avanzo) continue;
      const i = [...quedan][Math.floor(rnd() * quedan.size)];
      sacar(i);
      borrados.add(i);
    }
    return {
      mascara: masc, capas: vuelta,
      flechas: caminos.map((cuerpo, i) => ({ cuerpo, d: dirDe(cuerpo), fuera: false, capa: capa[i] || 1 })).filter((_, i) => !borrados.has(i)),
    };
  }

  // textos propios del juego
  const TX = {
    ojo: { es: "¡Ojo de águila!", en: "Eagle eye!", pt: "Olho de águia!" },
    pct: { es: "🔥 Solo el {p}% superó este nivel", en: "🔥 Only {p}% beat this level", pt: "🔥 Só {p}% passou deste nível" },
    pctGana: { es: "¡Estás en el {p}% que lo logró!", en: "You're in the {p}% who made it!", pt: "Você está nos {p}% que conseguiram!" },
    zoom: { es: "🔍 Pellizcá para hacer zoom", en: "🔍 Pinch to zoom", pt: "🔍 Faça pinça para dar zoom" },
  };
  const tx = (k, p) => TX[k][A.idioma] || TX[k].en;
  // porcentaje de "solo el X% lo superó" (fijo para cada nivel, entre 12 y 30)
  const pctNivel = (n) => 12 + ((n * 37 + 11) % 19);

  function ocupacion() {
    const o = Array.from({ length: F }, () => Array(C).fill(-1));
    flechas.forEach((f, i) => { if (!f.fuera) f.cuerpo.forEach(([r, c]) => (o[r][c] = i)); });
    return o;
  }

  // cuántas celdas avanza la punta antes de chocar (Infinity = sale)
  function camino(i) {
    const f = flechas[i], o = ocupacion();
    const [dr, dc] = DIRS[f.d];
    let [r, c] = f.cuerpo[f.cuerpo.length - 1], pasos = 0;
    r += dr; c += dc;
    while (r >= 0 && c >= 0 && r < F && c < C) {
      if (o[r][c] >= 0) return pasos;
      pasos++; r += dr; c += dc;
    }
    return Infinity;
  }

  function medidas() {
    const s = Math.min((L.w - 28) / C, (L.h - 80) / F);
    return { s, x0: (L.w - s * C) / 2, y0: 54 + (L.h - 60 - s * F) / 2 };
  }
  // cámara: zoom y desplazamiento del tablero (pantalla = cam + mundo * z)
  function zMax() { return Math.max(1, 46 / medidas().s); }
  function limitarCam() {
    const m = medidas(), z = cam.z;
    const minX = L.w * 0.5 - (m.x0 + m.s * C) * z, maxX = L.w * 0.5 - m.x0 * z;
    const minY = L.h * 0.5 - (m.y0 + m.s * F) * z, maxY = L.h * 0.5 - m.y0 * z;
    cam.x = Math.min(maxX, Math.max(minX, cam.x)); cam.y = Math.min(maxY, Math.max(minY, cam.y));
  }
  function zoomEn(px, py, z) {
    z = Math.max(1, Math.min(zMax(), z));
    const wx = (px - cam.x) / cam.z, wy = (py - cam.y) / cam.z;
    cam.z = z; cam.x = px - wx * z; cam.y = py - wy * z;
    if (z === 1) { cam.x = 0; cam.y = 0; }
    limitarCam(); pedirCuadro();
  }
  // botones de zoom (abajo a la derecha, en pantalla)
  function botonesZoom() { const r = 22, x = L.w - 34, y = L.h - 34; return [{ k: "fit", x, y, r }, { k: "-", x, y: y - 52, r }, { k: "+", x, y: y - 104, r }]; }
  function pedirCuadro() { if (!raf) raf = requestAnimationFrame(() => { raf = 0; dibujar(); }); }

  // recorrido completo: el cuerpo + la salida hasta afuera de la pantalla
  function recorrido(f, extra) {
    const pts = f.cuerpo.map(([r, c]) => [c, r]);
    const [dr, dc] = DIRS[f.d];
    let [x, y] = pts[pts.length - 1];
    for (let k = 0; k < extra; k++) { x += dc; y += dr; pts.push([x, y]); }
    return pts;
  }
  // tramo del recorrido entre la posición t y t+largo (t puede tener decimales)
  function tramo(pts, t, largo) {
    const punto = (u) => {
      const i = Math.max(0, Math.min(pts.length - 2, Math.floor(u)));
      const k = u - i;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    };
    const out = [punto(t)];
    for (let i = Math.ceil(t + 1e-6); i < t + largo; i++) out.push(pts[i]);
    out.push(punto(t + largo));
    return out;
  }

  function dibujarFlecha(ctx, f, m, avance, color) {
    const L0 = f.cuerpo.length - 1;
    const pts = recorrido(f, F + C + 4);
    const seg = tramo(pts, avance, L0);
    const P = (p) => [m.x0 + (p[0] + 0.5) * m.s, m.y0 + (p[1] + 0.5) * m.s];
    const pp = seg.map(P);
    const [dr, dc] = DIRS[f.d];
    const g = Math.max(3, m.s * 0.17);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = color;
    ctx.lineWidth = g;
    ctx.beginPath();
    ctx.moveTo(pp[0][0], pp[0][1]);
    const ult = pp[pp.length - 1];
    for (let i = 1; i < pp.length; i++) {
      // la línea termina un poco antes de la punta (ahí va el triángulo)
      if (i === pp.length - 1) ctx.lineTo(ult[0] - dc * m.s * 0.2, ult[1] - dr * m.s * 0.2);
      else ctx.lineTo(pp[i][0], pp[i][1]);
    }
    ctx.stroke();
    // punta
    const h = m.s * 0.42, a = m.s * 0.24;
    const tip = [ult[0] + dc * m.s * 0.18, ult[1] + dr * m.s * 0.18];
    ctx.beginPath();
    ctx.moveTo(tip[0], tip[1]);
    ctx.lineTo(tip[0] - dc * h - dr * a, tip[1] - dr * h + dc * a);
    ctx.lineTo(tip[0] - dc * h + dr * a, tip[1] - dr * h - dc * a);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function dibujar() {
    if (!L) return;
    const ctx = L.ctx;
    ctx.clearRect(0, 0, L.w, L.h);
    const m = medidas(), ahora = performance.now();
    let sigue = false;
    // tablero (con zoom)
    ctx.save();
    ctx.translate(cam.x, cam.y); ctx.scale(cam.z, cam.z);
    Util.redondeado(ctx, m.x0 - 12, m.y0 - 8, m.s * C + 24, m.s * F + 24, 22);
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fill();
    Util.redondeado(ctx, m.x0 - 12, m.y0 - 12, m.s * C + 24, m.s * F + 24, 22);
    ctx.fillStyle = "#ffffff"; ctx.fill();
    // puntitos (solo donde está la figura) — con la vista alejada se dibujan sin círculos, más rápido
    ctx.fillStyle = "#d9dcef";
    const rp = m.s * 0.07, chico = rp * cam.z < 1.2;
    for (let r = 0; r < F; r++) for (let c = 0; c < C; c++) {
      if (mascara && !mascara[r][c]) continue;
      const x = m.x0 + (c + 0.5) * m.s, y = m.y0 + (r + 0.5) * m.s;
      if (chico) ctx.fillRect(x - rp, y - rp, rp * 2, rp * 2);
      else { ctx.beginPath(); ctx.arc(x, y, rp, 0, 7); ctx.fill(); }
    }
    ctx.save();
    Util.redondeado(ctx, m.x0 - 12, m.y0 - 12, m.s * C + 24, m.s * F + 24, 22);
    ctx.clip();
    flechas.forEach((f, i) => {
      if (f.fuera) return;
      let avance = 0, color = TINTA;
      if (mov && mov.i === i) {
        const k = Math.min(1, (ahora - mov.t0) / mov.dur);
        if (mov.sale) {
          avance = k * k * (F + C + 2);
        } else {
          const ida = k < 0.5 ? k / 0.5 : (1 - k) / 0.5;
          avance = ida * (mov.pasos + 0.3);
          color = ROJO;
        }
        sigue = true;
        if (k >= 1) {
          if (mov.sale) {
            f.fuera = true;
            // sonido al salir, y combo si salen seguidas
            A.sonido("pop");
            const t = performance.now();
            combo = t - ultimaSalida < 1000 ? combo + 1 : 1;
            ultimaSalida = t;
            if (combo >= 2) { A.sonido("limpiar"); A.aviso("COMBO x" + combo); }
          }
          mov = null;
          ocupado = false;
          revisar();
        }
      }
      if (!f.fuera) dibujarFlecha(ctx, f, m, avance, color);
    });
    ctx.restore();
    ctx.restore();
    // corazones (fijos en pantalla, arriba)
    const corazon = dibujar.img || (dibujar.img = Object.assign(new Image(), { src: "img/corazon.png", onload: () => pedirCuadro() }));
    for (let i = 0; i < 3; i++) {
      ctx.globalAlpha = i < vidas ? 1 : 0.22;
      if (corazon.complete) ctx.drawImage(corazon, L.w / 2 - 66 + i * 46, 4, 40, 40);
    }
    ctx.globalAlpha = 1;
    // botones de zoom (solo en los niveles grandes)
    if (mascara && nivel >= 5) {
      for (const b of botonesZoom()) {
        ctx.beginPath(); ctx.arc(b.x, b.y + 3, b.r, 0, 7); ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fill();
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = TINTA; ctx.stroke();
        ctx.fillStyle = TINTA; ctx.font = "700 24px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(b.k === "fit" ? "⤢" : b.k === "+" ? "+" : "−", b.x, b.y + 1);
      }
    }
    // cartel de arriba ("Solo el 18% superó este nivel" / "Pellizcá para hacer zoom")
    if (cartel) {
      const k = (ahora - cartel.t0) / cartel.dur;
      if (k < 1) {
        const a = Math.min(1, k * 6, (1 - k) * 4);
        ctx.globalAlpha = a; ctx.font = "700 15px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        const w = ctx.measureText(cartel.texto).width + 28;
        Util.redondeado(ctx, L.w / 2 - w / 2, 52, w, 32, 16); ctx.fillStyle = "rgba(26,31,61,.88)"; ctx.fill();
        ctx.fillStyle = "#fff"; ctx.fillText(cartel.texto, L.w / 2, 68.5); ctx.globalAlpha = 1;
        sigue = true;
      } else { cartel = cartel.sig ? Object.assign(cartel.sig, { t0: ahora }) : null; if (cartel) sigue = true; }
    }
    // tarjeta "¡Ojo de águila!" con un festejo chiquito
    if (ojo) {
      const k = (ahora - ojo.t0) / 1700;
      if (k < 1) {
        const ent = Math.min(1, k * 7), sal = Math.min(1, (1 - k) * 5), esc = 0.7 + 0.3 * (1 - (1 - ent) ** 3);
        ctx.save(); ctx.globalAlpha = sal; ctx.translate(L.w / 2, L.h * 0.3); ctx.scale(esc, esc);
        Util.redondeado(ctx, -118, -34 + 5, 236, 68, 20); ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fill();
        Util.redondeado(ctx, -118, -34, 236, 68, 20); ctx.fillStyle = "#ffd84a"; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = TINTA; ctx.stroke();
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.font = "30px system-ui, sans-serif"; ctx.fillText("🦅", -84, 1);
        ctx.font = "800 21px system-ui, sans-serif"; ctx.fillStyle = TINTA; ctx.fillText(tx("ojo"), 18, 1);
        const sb = Math.sin(k * Math.PI * 6) * 4;
        ctx.font = "20px system-ui, sans-serif"; ctx.fillText("🎉", 104, -30 + sb);
        ctx.restore();
        sigue = true;
      } else ojo = null;
    }
    if (sigue) pedirCuadro();
  }

  function revisar() {
    if (flechas.every((f) => f.fuera)) {
      A.sonido("gana");
      A.guardar("nivel", nivel + 1);
      setTimeout(() => A.ventana({
        titulo: A.t("ganaste"), texto: A.t("nivel") + " " + nivel + (nivel >= 5 ? " · " + tx("pctGana").replace("{p}", pctNivel(nivel)) : ""), estrellas: vidas,
        botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }],
      }), 250);
    } else if (vidas <= 0) {
      A.sonido("pierde");
      setTimeout(() => A.ventana({
        titulo: A.t("perdiste"), texto: ({ es: "Te quedaste sin corazones", en: "You ran out of hearts", pt: "Você ficou sem corações" })[A.idioma],
        botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }],
      }), 300);
    }
  }

  function tocar(x, y) {
    if (ocupado || vidas <= 0) return;
    // botones de zoom
    if (mascara && nivel >= 5) for (const b of botonesZoom()) if (Math.hypot(x - b.x, y - b.y) < b.r + 6) {
      A.sonido("toque");
      if (b.k === "fit") { cam = { z: 1, x: 0, y: 0 }; pedirCuadro(); }
      else zoomEn(L.w / 2, L.h / 2, cam.z * (b.k === "+" ? 1.6 : 1 / 1.6));
      return;
    }
    // de pantalla al tablero (sin el zoom)
    x = (x - cam.x) / cam.z; y = (y - cam.y) / cam.z;
    const m = medidas();
    const o = ocupacion();
    // la celda tocada; si está vacía, la flecha más cercana. Los dedos son grandes: si con la vista
    // alejada el dedo cae sobre varias flechas y una de ellas se puede sacar, se toma esa.
    let mejor = -1, md = 1e9, libre = -1, mdl = 1e9;
    const cc = (x - m.x0) / m.s - 0.5, cf = (y - m.y0) / m.s - 0.5;
    const radio = Math.max(1.05, 14 / (m.s * cam.z)), rc = Math.ceil(radio);
    const libres = new Map();
    for (let r = Math.floor(cf) - rc; r <= Math.ceil(cf) + rc; r++) for (let c = Math.floor(cc) - rc; c <= Math.ceil(cc) + rc; c++) {
      if (r < 0 || c < 0 || r >= F || c >= C || o[r][c] < 0) continue;
      const d = (r - cf) ** 2 + (c - cc) ** 2;
      if (d > radio * radio) continue;
      const i = o[r][c];
      if (d < md) { md = d; mejor = i; }
      if (!libres.has(i)) libres.set(i, camino(i) === Infinity);
      if (libres.get(i) && d < mdl) { mdl = d; libre = i; }
    }
    if (mejor < 0) return;
    if (libre >= 0) mejor = libre;
    const p = camino(mejor);
    ocupado = true;
    if (p === Infinity) {
      mov = { i: mejor, sale: true, t0: performance.now(), dur: 520 };
      A.sonido("toque");
      // ¡Ojo de águila!: encontró una de las poquitas flechas que se podían sacar
      // (o sacó una de las flechas "profundas", las que estaban tapadas por muchas otras)
      if (nivel >= 5 && performance.now() - ultimoOjo > 8000) {
        const quedan = flechas.filter((f) => !f.fuera).length, f = flechas[mejor];
        const capaMax = Math.max(...flechas.map((q) => q.capa || 1));
        let dificil = f.capa >= Math.max(5, capaMax * 0.7) && f.cuerpo.length >= 4;
        if (!dificil && quedan >= 10) {
          let libres = 0;
          for (let i = 0; i < flechas.length && libres <= 3; i++) if (!flechas[i].fuera && camino(i) === Infinity) libres++;
          dificil = libres <= 3;
        }
        if (dificil) { ojo = { t0: performance.now() }; ultimoOjo = ojo.t0; setTimeout(() => A.sonido("gana"), 120); }
      }
    } else {
      mov = { i: mejor, sale: false, pasos: p, t0: performance.now(), dur: 420 };
      vidas--;
      A.sonido("error");
      if (navigator.vibrate) navigator.vibrate(60);
    }
    pedirCuadro();
  }

  // gestos: un dedo toca o arrastra (si hay zoom); dos dedos hacen zoom (pellizcar)
  const dedos = new Map();
  let pinza = null, arrastre = null;
  function pos(e) { const rc = L.cv.getBoundingClientRect(); return { x: e.clientX - rc.left, y: e.clientY - rc.top }; }
  function abajo(e) {
    const p = pos(e); dedos.set(e.pointerId, p);
    try { L.cv.setPointerCapture(e.pointerId); } catch (er) {}
    if (dedos.size === 2) {
      const [a, b] = [...dedos.values()];
      pinza = { d0: Math.hypot(a.x - b.x, a.y - b.y) || 1, z0: cam.z, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2, cx: cam.x, cy: cam.y };
      arrastre = null;
    } else if (dedos.size === 1) arrastre = { x0: p.x, y0: p.y, cx: cam.x, cy: cam.y, toque: true };
  }
  function mover(e) {
    if (!dedos.has(e.pointerId)) return;
    const p = pos(e); dedos.set(e.pointerId, p);
    if (pinza && dedos.size >= 2) {
      const [a, b] = [...dedos.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y), mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      const z = Math.max(1, Math.min(zMax(), pinza.z0 * d / pinza.d0));
      const wx = (pinza.mx - pinza.cx) / pinza.z0, wy = (pinza.my - pinza.cy) / pinza.z0;
      cam.z = z; cam.x = mx - wx * z; cam.y = my - wy * z;
      if (z === 1) { cam.x = 0; cam.y = 0; }
      limitarCam(); pedirCuadro();
    } else if (arrastre) {
      const dx = p.x - arrastre.x0, dy = p.y - arrastre.y0;
      if (arrastre.toque && Math.hypot(dx, dy) > 9) arrastre.toque = false;
      if (!arrastre.toque && cam.z > 1) { cam.x = arrastre.cx + dx; cam.y = arrastre.cy + dy; limitarCam(); pedirCuadro(); }
    }
  }
  function arriba(e) {
    if (!dedos.has(e.pointerId)) return;
    const p = pos(e); dedos.delete(e.pointerId);
    if (arrastre && arrastre.toque && !pinza && e.type === "pointerup") tocar(p.x, p.y);
    if (dedos.size < 2) pinza = null;
    if (dedos.size === 0) arrastre = null;
    else if (dedos.size === 1) { const q = [...dedos.values()][0]; arrastre = { x0: q.x, y0: q.y, cx: cam.x, cy: cam.y, toque: false }; }
  }
  function rueda(e) { e.preventDefault(); const p = pos(e); zoomEn(p.x, p.y, cam.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }

  function empezar(n) {
    nivel = n;
    flechas = armar(n);
    vidas = 3;
    mov = null;
    ocupado = false;
    ojo = null;
    cam = { z: 1, x: 0, y: 0 };
    A.sub(A.t("nivel") + " " + nivel);
    // carteles al empezar: el porcentaje de los que lo superaron y, la primera vez, cómo hacer zoom
    cartel = null;
    if (n >= 5) {
      const ahora = performance.now();
      cartel = { texto: tx("pct").replace("{p}", pctNivel(n)), t0: ahora, dur: 3200 };
      if (!A.leer("zoomVisto", false)) { cartel.sig = { texto: tx("zoom"), dur: 3200 }; A.guardar("zoomVisto", true); }
    }
    pedirCuadro();
  }

  App.registrar({
    id: "flechas",
    nombre: { es: "Flechas", en: "Arrows", pt: "Setas" },
    iniciar(api) {
      A = api;
      L = A.lienzo(dibujar);
      L.cv.style.touchAction = "none";
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mover);
      L.cv.addEventListener("pointerup", arriba);
      L.cv.addEventListener("pointercancel", arriba);
      L.cv.addEventListener("wheel", rueda, { passive: false });
      empezar(A.leer("nivel", 1));
    },
    reiniciar() { cancelAnimationFrame(raf); raf = 0; empezar(nivel); },
    salir() { cancelAnimationFrame(raf); raf = 0; L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
