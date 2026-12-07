// ── CARAMELOS (combinar 3, estilo Candy Crush) ──
// Deslizá un caramelo hacia un vecino para cambiarlos. Si se forman 3 o más iguales en línea, explotan.
// 4 en línea = caramelo rayado (borra una fila o columna). En forma de L o T = envuelto (explota alrededor).
// 5 en línea = bomba de color (borra todos los de un color). Llegá a los puntos antes de quedarte sin movimientos.

(() => {
  const N = 8;
  const PAL = ["#ff3b5c", "#ff9f1a", "#ffd43b", "#3ccf4e", "#3d8bff", "#a45bff"];
  let A, L, tab, nivel, colores, movs, puntos, meta, estado, raf, tAnt, efectos, rayos, combo, cambio, toque, idc, textos, fin;

  const TX = {
    movs: { es: "Movimientos", en: "Moves", pt: "Movimentos" },
    meta: { es: "Meta", en: "Goal", pt: "Meta" },
    sinMovs: { es: "Sin movimientos", en: "Out of moves", pt: "Sem movimentos" },
    mezclar: { es: "¡Mezclando!", en: "Shuffling!", pt: "Misturando!" },
    dulce: [{ es: "¡Dulce!", en: "Sweet!", pt: "Doce!" }, { es: "¡Delicioso!", en: "Delicious!", pt: "Delicioso!" }, { es: "¡Increíble!", en: "Amazing!", pt: "Incrível!" }, { es: "¡Divino!", en: "Divine!", pt: "Divino!" }],
  };

  function medidas() {
    const arriba = 64;
    const s = Math.floor(Math.min((L.w - 16) / N, (L.h - arriba - 12) / N));
    return { s, ox: Math.floor((L.w - s * N) / 2), oy: arriba + Math.floor((L.h - arriba - s * N) / 2) };
  }

  const nuevo = (k, r, c, desde) => ({ id: idc++, k, esp: null, x: c, y: desde === undefined ? r : desde, esc: 1 });
  const dentro = (r, c) => r >= 0 && r < N && c >= 0 && c < N;
  const azar = (n) => Math.floor(Math.random() * n);

  function armar() {
    for (let intento = 0; intento < 50; intento++) {
      tab = [];
      for (let r = 0; r < N; r++) {
        tab.push([]);
        for (let c = 0; c < N; c++) {
          let k;
          do { k = azar(colores); } while ((c >= 2 && tab[r][c - 1].k === k && tab[r][c - 2].k === k) || (r >= 2 && tab[r - 1][c].k === k && tab[r - 2][c].k === k));
          tab[r].push(nuevo(k, r, c, r - N - 1));
        }
      }
      if (hayJugada()) return;
    }
  }

  // ¿hay línea de 3 pasando por (r,c)?
  function lineaEn(r, c) {
    const k = tab[r][c] && tab[r][c].k;
    if (k == null || k < 0) return false;
    const igual = (rr, cc) => dentro(rr, cc) && tab[rr][cc] && tab[rr][cc].k === k;
    let h = 1, v = 1;
    for (let i = c - 1; igual(r, i); i--) h++;
    for (let i = c + 1; igual(r, i); i++) h++;
    for (let i = r - 1; igual(i, c); i--) v++;
    for (let i = r + 1; igual(i, c); i++) v++;
    return h >= 3 || v >= 3;
  }
  function cambiar(a, b) { const t = tab[a[0]][a[1]]; tab[a[0]][a[1]] = tab[b[0]][b[1]]; tab[b[0]][b[1]] = t; }
  function hayJugada() {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      if (tab[r][c].esp === "bomba") return [[r, c], dentro(r, c + 1) ? [r, c + 1] : [r, c - 1]];
      for (const [dr, dc] of [[0, 1], [1, 0]]) {
        const r2 = r + dr, c2 = c + dc;
        if (!dentro(r2, c2)) continue;
        cambiar([r, c], [r2, c2]);
        const ok = lineaEn(r, c) || lineaEn(r2, c2);
        cambiar([r, c], [r2, c2]);
        if (ok) return [[r, c], [r2, c2]];
      }
    }
    return null;
  }

  function buscarLineas() {
    const lineas = [];
    for (let r = 0; r < N; r++) for (let c = 0; c < N; ) {
      const k = tab[r][c].k; let e = c;
      while (e + 1 < N && k >= 0 && tab[r][e + 1].k === k) e++;
      if (k >= 0 && e - c + 1 >= 3) lineas.push({ d: "h", celdas: Array.from({ length: e - c + 1 }, (_, i) => [r, c + i]), k });
      c = e + 1;
    }
    for (let c = 0; c < N; c++) for (let r = 0; r < N; ) {
      const k = tab[r][c].k; let e = r;
      while (e + 1 < N && k >= 0 && tab[e + 1][c].k === k) e++;
      if (k >= 0 && e - r + 1 >= 3) lineas.push({ d: "v", celdas: Array.from({ length: e - r + 1 }, (_, i) => [r + i, c]), k });
      r = e + 1;
    }
    return lineas;
  }

  // borra un conjunto de celdas y dispara los especiales que caen adentro
  function explotar(borrar, nuevosEsp) {
    const cola = [...borrar.keys()];
    const hecho = new Set();
    while (cola.length) {
      const key = cola.pop();
      if (hecho.has(key)) continue;
      hecho.add(key);
      const [r, c] = key.split(",").map(Number);
      const it = tab[r][c];
      if (!it || !it.esp || nuevosEsp.has(key)) continue;
      const add = (rr, cc) => { if (dentro(rr, cc)) { const kk = rr + "," + cc; if (!borrar.has(kk)) { borrar.set(kk, true); cola.push(kk); } } };
      if (it.esp === "h") { for (let i = 0; i < N; i++) add(r, i); rayos.push({ d: "h", r, c, t: performance.now(), col: PAL[it.k] }); A.sonido("limpiar"); }
      else if (it.esp === "v") { for (let i = 0; i < N; i++) add(i, c); rayos.push({ d: "v", r, c, t: performance.now(), col: PAL[it.k] }); A.sonido("limpiar"); }
      else if (it.esp === "env") { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) add(r + i, c + j); rayos.push({ d: "e", r, c, t: performance.now(), col: PAL[it.k] }); A.sonido("limpiar"); }
      else if (it.esp === "bomba") { const k = azar(colores); for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (tab[i][j] && tab[i][j].k === k) add(i, j); A.sonido("premio"); }
    }
    let n = 0;
    for (const key of borrar.keys()) {
      if (nuevosEsp.has(key)) continue;
      const [r, c] = key.split(",").map(Number);
      const it = tab[r][c];
      if (!it) continue;
      efectos.push({ x: c, y: r, k: it.k, t: performance.now() });
      tab[r][c] = null; n++;
    }
    return n;
  }

  function resolver() {
    const lineas = buscarLineas();
    if (!lineas.length) return false;
    combo++;
    const borrar = new Map(), nuevosEsp = new Map();
    const cuenta = new Map();
    lineas.forEach((l) => l.celdas.forEach(([r, c]) => { const k = r + "," + c; borrar.set(k, true); cuenta.set(k, (cuenta.get(k) || 0) + 1); }));
    const cerca = (l) => {
      if (cambio) for (const p of cambio) if (l.celdas.some(([r, c]) => r === p[0] && c === p[1])) return p;
      return l.celdas[Math.floor(l.celdas.length / 2)];
    };
    // L / T → envuelto
    for (const [k, n] of cuenta) if (n > 1) { const [r, c] = k.split(",").map(Number); nuevosEsp.set(k, { esp: "env", k: tab[r][c].k }); }
    for (const l of lineas) {
      if (l.celdas.some(([r, c]) => nuevosEsp.has(r + "," + c))) continue;
      const p = cerca(l), key = p[0] + "," + p[1];
      if (l.celdas.length >= 5) nuevosEsp.set(key, { esp: "bomba", k: -1 });
      else if (l.celdas.length === 4) nuevosEsp.set(key, { esp: l.d === "h" ? "v" : "h", k: l.k });
    }
    const n = explotar(borrar, nuevosEsp);
    for (const [key, e] of nuevosEsp) {
      const [r, c] = key.split(",").map(Number);
      if (tab[r][c]) { tab[r][c].esp = e.esp; tab[r][c].k = e.k; tab[r][c].esc = 1.5; }
      A.sonido("estrella");
    }
    sumar(n * 60 * combo);
    A.sonido(combo > 1 ? "limpiar" : "pop");
    if (combo >= 3) textos.push({ s: A.tx(TX.dulce[Math.min(combo - 3, 3)]), t: performance.now() });
    cambio = null;
    caer();
    return true;
  }

  function sumar(p) { puntos += p; sub(); }

  function caer() {
    for (let c = 0; c < N; c++) {
      let w = N - 1;
      for (let r = N - 1; r >= 0; r--) if (tab[r][c]) { const it = tab[r][c]; tab[r][c] = null; tab[w][c] = it; w--; }
      let falta = w + 1;
      for (let r = w; r >= 0; r--) tab[r][c] = nuevo(azar(colores), r, c, r - falta - 0.3);
    }
  }

  function quieto() {
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { const it = tab[r][c]; if (it && (Math.abs(it.x - c) > 0.001 || Math.abs(it.y - r) > 0.001)) return false; }
    return true;
  }

  // jugada del usuario
  function jugar(a, b) {
    const A1 = tab[a[0]][a[1]], B1 = tab[b[0]][b[1]];
    combo = 0;
    // combinaciones de especiales
    if (A1.esp === "bomba" || B1.esp === "bomba") {
      movs--;
      const otra = A1.esp === "bomba" ? B1 : A1;
      const borrar = new Map();
      borrar.set(a[0] + "," + a[1], true); borrar.set(b[0] + "," + b[1], true);
      if (otra.esp === "bomba") { for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) borrar.set(i + "," + j, true); }
      else {
        for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (tab[i][j].k === otra.k) {
          if (otra.esp === "h" || otra.esp === "v") tab[i][j].esp = Math.random() < 0.5 ? "h" : "v";
          borrar.set(i + "," + j, true);
        }
      }
      // la bomba usada no vuelve a disparar
      (A1.esp === "bomba" ? A1 : B1).esp = null;
      if (otra.esp === "bomba") otra.esp = null;
      A.sonido("premio");
      combo = 1;
      sumar(explotar(borrar, new Map()) * 80);
      caer(); estado = "anim"; sub();
      return;
    }
    if (A1.esp && B1.esp) {
      movs--;
      const borrar = new Map();
      const grande = A1.esp === "env" || B1.esp === "env";
      for (let i = 0; i < N; i++) for (let d = grande ? -1 : 0; d <= (grande ? 1 : 0); d++) { if (dentro(b[0] + d, i)) borrar.set(b[0] + d + "," + i, true); if (dentro(i, b[1] + d)) borrar.set(i + "," + (b[1] + d), true); }
      rayos.push({ d: "h", r: b[0], c: b[1], t: performance.now(), col: "#fff" }, { d: "v", r: b[0], c: b[1], t: performance.now(), col: "#fff" });
      A1.esp = B1.esp = null; combo = 1;
      A.sonido("limpiar");
      sumar(explotar(borrar, new Map()) * 80);
      caer(); estado = "anim"; sub();
      return;
    }
    cambiar(a, b);
    if (lineaEn(a[0], a[1]) || lineaEn(b[0], b[1])) { movs--; cambio = [a, b]; estado = "anim"; A.sonido("toque"); }
    else { cambio = [a, b]; estado = "volver"; A.sonido("error"); }
    sub();
  }

  function bucle(t) {
    if (!L) return;
    const dt = Math.min(0.04, (t - (tAnt || t)) / 1000);
    tAnt = t;
    // mover caramelos hacia su lugar
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const it = tab[r][c]; if (!it) continue;
      const v = 11 * dt;
      it.x += Math.max(-v, Math.min(v, c - it.x));
      if (it.y < r) { it.vy = (it.vy || 3) + 40 * dt; it.y = Math.min(r, it.y + it.vy * dt); if (it.y === r) it.vy = 0; }
      else it.y += Math.max(-v, Math.min(v, r - it.y));
      if (it.esc > 1) it.esc = Math.max(1, it.esc - dt * 2);
    }
    if (estado !== "listo" && estado !== "fin" && quieto()) {
      if (estado === "volver") { cambiar(cambio[0], cambio[1]); cambio = null; estado = "anim2"; }
      else if (estado === "anim2") estado = "listo";
      else if (!resolver()) {
        estado = "listo";
        if (puntos >= meta) ganar();
        else if (movs <= 0) perder();
        else if (!hayJugada()) { A.aviso(A.tx(TX.mezclar)); mezclar(); estado = "anim"; }
      }
    }
    dibujar();
    raf = requestAnimationFrame(bucle);
  }

  function mezclar() {
    for (let i = 0; i < 40; i++) {
      const lista = [];
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!tab[r][c].esp) lista.push(tab[r][c].k);
      Util.mezclar(lista);
      let j = 0;
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) if (!tab[r][c].esp) tab[r][c].k = lista[j++];
      if (hayJugada() && !buscarLineas().length) return;
    }
    armar();
  }

  function estrellas() { const sobra = movs / movsIni(); return sobra > 0.35 ? 3 : sobra > 0.15 ? 2 : 1; }
  const movsIni = () => 22 + Math.min(8, Math.floor(nivel / 3));

  function ganar() {
    estado = "fin";
    A.sonido("gana");
    A.guardar("nivel", nivel + 1);
    setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: A.t("puntos") + ": " + puntos, estrellas: estrellas(), botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }] }), 400);
  }
  function perder() {
    estado = "fin";
    A.sonido("pierde");
    setTimeout(() => A.ventana({ titulo: A.tx(TX.sinMovs), texto: puntos + " / " + meta, botones: [{ texto: A.t("otra_vez"), accion: () => empezar(nivel) }] }), 400);
  }

  function sub() { A.sub(A.t("nivel") + " " + nivel); }

  function dibujarCaramelo(ctx, x, y, s, it) {
    const r = s * 0.4 * it.esc;
    if (it.esp === "bomba") {
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
      g.addColorStop(0, "#8a5a3c"); g.addColorStop(1, "#3a1f10");
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
      for (let i = 0; i < 10; i++) {
        const a = i * 2.4 + performance.now() / 900, d = r * (0.3 + (i % 3) * 0.2);
        ctx.fillStyle = PAL[i % PAL.length];
        ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.11, 0, 7); ctx.fill();
      }
      return;
    }
    const col = PAL[it.k];
    ctx.save();
    ctx.beginPath();
    const forma = it.k;
    if (forma === 0) { ctx.ellipse(x, y, r, r * 0.78, 0, 0, 7); }
    else if (forma === 1) { Util.redondeado(ctx, x - r * 0.85, y - r * 0.85, r * 1.7, r * 1.7, r * 0.45); }
    else if (forma === 2) { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, d = i % 2 ? r * 0.5 : r; ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d * 0.95 + r * 0.05); } ctx.closePath(); }
    else if (forma === 3) { ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x + r * 1.1, y - r * 0.1, x, y + r); ctx.quadraticCurveTo(x - r * 1.1, y - r * 0.1, x, y - r); }
    else if (forma === 4) { ctx.moveTo(x, y - r); ctx.lineTo(x + r * 0.95, y); ctx.lineTo(x, y + r); ctx.lineTo(x - r * 0.95, y); ctx.closePath(); }
    else { for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); }
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r * 1.1);
    g.addColorStop(0, Util.tono(col, 0.55)); g.addColorStop(0.5, col); g.addColorStop(1, Util.tono(col, -0.3));
    ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.strokeStyle = Util.tono(col, -0.45); ctx.stroke();
    if (it.esp === "h" || it.esp === "v") {
      ctx.clip();
      ctx.fillStyle = "rgba(255,255,255,.75)";
      for (let i = -3; i <= 3; i++) {
        if (it.esp === "h") ctx.fillRect(x - r, y + i * r * 0.34 - r * 0.07, r * 2, r * 0.14);
        else ctx.fillRect(x + i * r * 0.34 - r * 0.07, y - r, r * 0.14, r * 2);
      }
    }
    ctx.restore();
    if (it.esp === "env") {
      ctx.lineWidth = r * 0.22; ctx.strokeStyle = "rgba(255,255,255,.85)";
      ctx.beginPath(); ctx.arc(x, y, r * 1.02, 0, 7); ctx.stroke();
      ctx.fillStyle = Util.tono(col, 0.2);
      ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + r * 1.4, y - r * 0.35); ctx.lineTo(x + r * 1.4, y + r * 0.35); ctx.fill();
      ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r * 1.4, y - r * 0.35); ctx.lineTo(x - r * 1.4, y + r * 0.35); ctx.fill();
    }
    ctx.fillStyle = "rgba(255,255,255,.6)";
    ctx.beginPath(); ctx.ellipse(x - r * 0.3, y - r * 0.4, r * 0.24, r * 0.12, -0.5, 0, 7); ctx.fill();
  }

  function dibujar() {
    const { ctx } = L, { s, ox, oy } = medidas(), ahora = performance.now();
    ctx.clearRect(0, 0, L.w, L.h);
    // barra de arriba: movimientos y meta
    const bw = Math.min(L.w - 20, 420), bx = (L.w - bw) / 2;
    ctx.fillStyle = "rgba(20,5,50,.45)"; Util.redondeado(ctx, bx, 6, bw, 50, 16); ctx.fill();
    ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = "700 12px Fredoka, sans-serif"; ctx.fillText(A.tx(TX.movs), bx + 48, 20);
    ctx.font = "700 24px Fredoka, sans-serif"; ctx.fillStyle = movs <= 5 ? "#ff8a9a" : "#fff"; ctx.fillText(movs, bx + 48, 40);
    const px = bx + 100, pw = bw - 116, k = Math.min(1, puntos / meta);
    ctx.fillStyle = "#fff"; ctx.font = "700 12px Fredoka, sans-serif"; ctx.textAlign = "left";
    ctx.fillText(A.t("puntos") + ": " + puntos, px, 20);
    ctx.textAlign = "right"; ctx.fillText(A.tx(TX.meta) + ": " + meta, px + pw, 20);
    ctx.fillStyle = "rgba(255,255,255,.2)"; Util.redondeado(ctx, px, 32, pw, 14, 7); ctx.fill();
    const g = ctx.createLinearGradient(px, 0, px + pw, 0); g.addColorStop(0, "#ffd43b"); g.addColorStop(1, "#ff9f1a");
    ctx.fillStyle = g; if (k > 0) { Util.redondeado(ctx, px, 32, Math.max(14, pw * k), 14, 7); ctx.fill(); }
    // tablero
    ctx.fillStyle = "rgba(20,5,50,.4)"; Util.redondeado(ctx, ox - 6, oy - 6, s * N + 12, s * N + 12, 14); ctx.fill();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      ctx.fillStyle = (r + c) % 2 ? "rgba(255,255,255,.10)" : "rgba(255,255,255,.18)";
      Util.redondeado(ctx, ox + c * s + 1, oy + r * s + 1, s - 2, s - 2, s * 0.18); ctx.fill();
    }
    ctx.save();
    ctx.beginPath(); ctx.rect(ox - 6, oy - 6, s * N + 12, s * N + 12); ctx.clip();
    for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
      const it = tab[r][c]; if (!it) continue;
      let x = ox + it.x * s + s / 2, y = oy + it.y * s + s / 2;
      if (toque && toque.r === r && toque.c === c && estado === "listo") { ctx.fillStyle = "rgba(255,255,255,.25)"; Util.redondeado(ctx, ox + c * s + 1, oy + r * s + 1, s - 2, s - 2, s * 0.18); ctx.fill(); }
      dibujarCaramelo(ctx, x, y, s, it);
    }
    ctx.restore();
    // explosiones
    efectos = efectos.filter((e) => ahora - e.t < 350);
    for (const e of efectos) {
      const q = (ahora - e.t) / 350, x = ox + e.x * s + s / 2, y = oy + e.y * s + s / 2;
      ctx.globalAlpha = 1 - q;
      ctx.fillStyle = e.k >= 0 ? PAL[e.k] : "#fff";
      for (let i = 0; i < 6; i++) { const a = i * 1.047 + e.x, d = q * s * 0.7; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, s * 0.09 * (1 - q), 0, 7); ctx.fill(); }
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 3 * (1 - q); ctx.beginPath(); ctx.arc(x, y, s * 0.2 + q * s * 0.35, 0, 7); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    rayos = rayos.filter((e) => ahora - e.t < 400);
    for (const e of rayos) {
      const q = (ahora - e.t) / 400;
      ctx.globalAlpha = 1 - q; ctx.fillStyle = "#fff";
      const w = s * 0.6 * (1 - q * 0.5);
      if (e.d === "h") ctx.fillRect(ox, oy + e.r * s + s / 2 - w / 2, s * N, w);
      else if (e.d === "v") ctx.fillRect(ox + e.c * s + s / 2 - w / 2, oy, w, s * N);
      else { ctx.beginPath(); ctx.arc(ox + e.c * s + s / 2, oy + e.r * s + s / 2, s * (0.5 + q * 1.3), 0, 7); ctx.fill(); }
      ctx.globalAlpha = 1;
    }
    // textos de combo
    textos = textos.filter((e) => ahora - e.t < 1100);
    for (const e of textos) {
      const q = (ahora - e.t) / 1100;
      ctx.globalAlpha = q < 0.8 ? 1 : (1 - q) * 5;
      ctx.font = `800 ${Math.round(s * 0.9 * (1 + Math.min(q * 4, 1) * 0.2))}px Fredoka, sans-serif`;
      ctx.textAlign = "center"; ctx.lineWidth = 6; ctx.strokeStyle = "#6a1fb0"; ctx.fillStyle = "#ffe066";
      ctx.strokeText(e.s, L.w / 2, oy + s * N * 0.45 - q * 30); ctx.fillText(e.s, L.w / 2, oy + s * N * 0.45 - q * 30);
      ctx.globalAlpha = 1;
    }
  }

  function celda(e) {
    const rc = L.cv.getBoundingClientRect(), { s, ox, oy } = medidas();
    const x = e.clientX - rc.left - ox, y = e.clientY - rc.top - oy;
    return { r: Math.floor(y / s), c: Math.floor(x / s), x: e.clientX, y: e.clientY, s };
  }
  function abajo(e) {
    if (estado !== "listo") return;
    const p = celda(e);
    if (!dentro(p.r, p.c)) { toque = null; return; }
    // tocar uno y después un vecino también vale
    if (toque && !toque.arrastre && Math.abs(toque.r - p.r) + Math.abs(toque.c - p.c) === 1) { const a = [toque.r, toque.c]; toque = null; jugar(a, [p.r, p.c]); return; }
    toque = { ...p, arrastre: true };
    L.cv.setPointerCapture(e.pointerId);
  }
  function mueve(e) {
    if (!toque || !toque.arrastre || estado !== "listo") return;
    const dx = e.clientX - toque.x, dy = e.clientY - toque.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < toque.s * 0.35) return;
    const b = Math.abs(dx) > Math.abs(dy) ? [toque.r, toque.c + Math.sign(dx)] : [toque.r + Math.sign(dy), toque.c];
    const a = [toque.r, toque.c];
    toque = null;
    if (dentro(b[0], b[1])) jugar(a, b);
  }
  function arriba() { if (toque) toque.arrastre = false; }

  function empezar(n) {
    nivel = n;
    colores = n <= 2 ? 5 : 6;
    idc = 0; efectos = []; rayos = []; textos = []; combo = 0; cambio = null; toque = null;
    movs = movsIni();
    meta = 2500 + (n - 1) * 900 + Math.floor(n * n * 25);
    puntos = 0;
    armar();
    estado = "anim2";
    sub();
  }

  App.registrar({
    id: "caramelos",
    nombre: { es: "Caramelos", en: "Candy Match", pt: "Doces" },
    iniciar(api) {
      A = api;
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", abajo);
      L.cv.addEventListener("pointermove", mueve);
      L.cv.addEventListener("pointerup", arriba);
      empezar(A.leer("nivel", 1));
      tAnt = 0;
      raf = requestAnimationFrame(bucle);
    },
    reiniciar() { empezar(nivel); },
    salir() { cancelAnimationFrame(raf); L = null; },
    insignia: (api) => api.leer("nivel", 1),
  });
})();
