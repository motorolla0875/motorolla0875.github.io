// ── DOMINÓ ──
// Contra la compu. Tocá una ficha que coincida con una punta de la mesa. Si no tenés, robá del pozo.
// El que se queda sin fichas gana la mano y suma los puntos del rival. Gana el primero en llegar a 100.

(() => {
  let A, L, raf, mano, compu, pozo, mesa, turno, puntos, fin, elegida, pasadas, mensaje, ultimaT;
  const TX = {
    robar: { es: "ROBAR", en: "DRAW", pt: "COMPRAR" },
    pasar: { es: "PASAR", en: "PASS", pt: "PASSAR" },
    tu: { es: "Tu turno", en: "Your turn", pt: "Sua vez" },
    compu: { es: "Juega la compu…", en: "CPU's turn…", pt: "Vez da CPU…" },
    vos: { es: "Vos", en: "You", pt: "Você" },
    cpu: { es: "Compu", en: "CPU", pt: "CPU" },
    ganaMano: { es: "¡Ganaste la mano!", en: "You won the hand!", pt: "Você ganhou a mão!" },
    pierdeMano: { es: "La compu ganó la mano", en: "CPU won the hand", pt: "A CPU ganhou a mão" },
    cerrado: { es: "Juego cerrado", en: "Blocked game", pt: "Jogo fechado" },
  };

  function repartir() {
    const todas = [];
    for (let a = 0; a <= 6; a++) for (let b = a; b <= 6; b++) todas.push([a, b]);
    Util.mezclar(todas);
    mano = todas.splice(0, 7); compu = todas.splice(0, 7); pozo = todas;
    mesa = []; elegida = null; pasadas = 0; fin = false; mensaje = null;
    // empieza el que tiene el doble más alto
    let mejor = -1, quien = 0;
    for (const [lista, q] of [[mano, 0], [compu, 1]]) for (const f of lista) if (f[0] === f[1] && f[0] > mejor) { mejor = f[0]; quien = q; }
    turno = quien;
    botones(); sub();
    if (turno === 1) setTimeout(jugarCompu, 700);
  }
  function sub() { A.sub(`${A.tx(TX.vos)} ${puntos[0]}  ·  ${A.tx(TX.cpu)} ${puntos[1]}  ·  ${turno === 0 ? A.tx(TX.tu) : A.tx(TX.compu)}`); }

  const puntas = () => (mesa.length ? [mesa[0][0], mesa[mesa.length - 1][1]] : null);
  function lados(f) {
    const p = puntas(); if (!p) return ["d"];
    const r = [];
    if (f[0] === p[0] || f[1] === p[0]) r.push("i");
    if (f[0] === p[1] || f[1] === p[1]) r.push("d");
    return r;
  }
  function poner(f, lado) {
    const p = puntas();
    if (!p) mesa.push(f.slice());
    else if (lado === "i") mesa.unshift(f[1] === p[0] ? [f[0], f[1]] : [f[1], f[0]]);
    else mesa.push(f[0] === p[1] ? [f[0], f[1]] : [f[1], f[0]]);
    ultimaT = performance.now();
    A.sonido("caer");
  }

  function jugarYo(i, lado) {
    const f = mano[i];
    mano.splice(i, 1); poner(f, lado); elegida = null; pasadas = 0;
    if (!mano.length) return finMano(0);
    turno = 1; botones(); sub(); setTimeout(jugarCompu, 800);
  }

  function jugarCompu() {
    if (!L || fin) return;
    let op = compu.map((f, i) => ({ f, i, l: lados(f) })).filter((x) => x.l.length);
    while (!op.length && pozo.length) { compu.push(pozo.pop()); A.sonido("toque"); op = compu.map((f, i) => ({ f, i, l: lados(f) })).filter((x) => x.l.length); }
    if (!op.length) { pasadas++; mensaje = { s: A.tx(TX.cpu) + ": " + A.tx(TX.pasar), t: performance.now() }; if (pasadas >= 2) return cerrado(); turno = 0; botones(); sub(); return; }
    op.sort((a, b) => (b.f[0] + b.f[1] + (b.f[0] === b.f[1] ? 6 : 0)) - (a.f[0] + a.f[1] + (a.f[0] === a.f[1] ? 6 : 0)));
    const x = op[0];
    compu.splice(x.i, 1); poner(x.f, x.l[Math.floor(Math.random() * x.l.length)]); pasadas = 0;
    if (!compu.length) return finMano(1);
    turno = 0; botones(); sub();
  }

  const suma = (l) => l.reduce((t, f) => t + f[0] + f[1], 0);
  function finMano(quien) {
    fin = true;
    const p = suma(quien === 0 ? compu : mano);
    puntos[quien] += p; A.guardar("puntos", puntos);
    terminarMano(quien, (quien === 0 ? A.tx(TX.ganaMano) : A.tx(TX.pierdeMano)) + "  +" + p);
  }
  function cerrado() {
    fin = true;
    const a = suma(mano), b = suma(compu), quien = a <= b ? 0 : 1, p = quien === 0 ? b : a;
    puntos[quien] += p; A.guardar("puntos", puntos);
    terminarMano(quien, A.tx(TX.cerrado) + "  ·  " + (quien === 0 ? A.tx(TX.vos) : A.tx(TX.cpu)) + " +" + p);
  }
  function terminarMano(quien, texto) {
    A.sonido(quien === 0 ? "gana" : "pierde");
    botones(); sub();
    const partida = puntos[0] >= 100 || puntos[1] >= 100;
    if (partida) {
      const gane = puntos[0] >= puntos[1];
      if (gane) A.guardar("ganadas", A.leer("ganadas", 0) + 1);
      const tot = puntos.slice();
      puntos = [0, 0]; A.guardar("puntos", puntos);
      setTimeout(() => A.ventana({ titulo: gane ? A.t("ganaste") : A.t("perdiste"), texto: tot[0] + " - " + tot[1], estrellas: gane ? 3 : -1, botones: [{ texto: A.t("otra_vez"), accion: repartir }] }), 900);
    } else setTimeout(() => A.ventana({ titulo: quien === 0 ? "👍" : "😅", texto, botones: [{ texto: A.t("siguiente"), accion: repartir }] }), 900);
  }

  function robar() {
    if (turno !== 0 || fin) return;
    if (mano.some((f) => lados(f).length)) return;
    if (pozo.length) { mano.push(pozo.pop()); A.sonido("toque"); }
    else { pasadas++; if (pasadas >= 2) return cerrado(); turno = 1; sub(); setTimeout(jugarCompu, 700); }
    botones();
  }

  function botones() {
    const puede = turno === 0 && !fin && !mano.some((f) => lados(f).length);
    A.acciones(puede ? [{ texto: pozo.length ? A.tx(TX.robar) + " (" + pozo.length + ")" : A.tx(TX.pasar), clase: "naranja", accion: robar }] : []);
  }

  // ── dibujo ──
  function ficha(ctx, x, y, u, a, b, vertical, brillo, oculta) {
    const w = vertical ? u : u * 2, h = vertical ? u * 2 : u;
    ctx.fillStyle = "rgba(0,0,0,.25)"; Util.redondeado(ctx, x + 2, y + 3, w, h, u * 0.18); ctx.fill();
    ctx.fillStyle = oculta ? "#3a2a6a" : brillo ? "#fff6c0" : "#fffdf6"; Util.redondeado(ctx, x, y, w, h, u * 0.18); ctx.fill();
    ctx.strokeStyle = brillo ? "#e09000" : "#b8a888"; ctx.lineWidth = brillo ? 3 : 1.5; ctx.stroke();
    if (oculta) return;
    ctx.strokeStyle = "#b8a888"; ctx.lineWidth = 1.5; ctx.beginPath();
    if (vertical) { ctx.moveTo(x + u * 0.15, y + u); ctx.lineTo(x + u * 0.85, y + u); } else { ctx.moveTo(x + u, y + u * 0.15); ctx.lineTo(x + u, y + u * 0.85); }
    ctx.stroke();
    puntitos(ctx, x, y, u, a); puntitos(ctx, vertical ? x : x + u, vertical ? y + u : y, u, b);
  }
  const P = { 0: [], 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] };
  function puntitos(ctx, x, y, u, n) { ctx.fillStyle = n === 6 ? "#1a5aa8" : n === 5 ? "#a81a2a" : "#1a1030"; for (const [a, b] of P[n]) { ctx.beginPath(); ctx.arc(x + u / 2 + a * u * 0.25, y + u / 2 + b * u * 0.25, u * 0.09, 0, 7); ctx.fill(); } }

  function disposicion(u, ancho) {
    // fichas en filas de ida y vuelta
    const res = []; let x = 0, fila = 0, filas = [[]];
    for (const f of mesa) { const w = (f[0] === f[1] ? 1 : 2) * u + 3; if (x + w > ancho && filas[fila].length) { fila++; filas.push([]); x = 0; } filas[fila].push({ f, w }); x += w; }
    filas.forEach((fl, i) => { const tot = fl.reduce((t, a) => t + a.w, 0); let px = (ancho - tot) / 2; const inv = i % 2 === 1; const seq = fl.map((a) => { const r = { ...a, x: px }; px += a.w; return r; }); (inv ? seq.reverse().map((a, k) => ({ ...a, x: ancho - a.x - a.w })) : seq).forEach((a) => res.push({ ...a, fila: i, inv })); });
    return { res, filas: filas.length };
  }

  function dibujar() {
    if (!L) return;
    const { ctx } = L, W = L.w, H = L.h, ahora = performance.now();
    ctx.clearRect(0, 0, W, H);
    const manoU = Math.min(30, (W - 20) / (mano.length * 1.15 + 0.5));
    const zonaMesa = { x: 10, y: 60, w: W - 20, h: H - 60 - manoU * 2 - 50 };
    ctx.fillStyle = "#1f7a4a"; Util.redondeado(ctx, zonaMesa.x, zonaMesa.y, zonaMesa.w, zonaMesa.h, 18); ctx.fill();
    ctx.strokeStyle = "#6b3e14"; ctx.lineWidth = 6; ctx.stroke();
    // fichas de la compu (boca abajo)
    const cu = Math.min(22, (W - 20) / (compu.length * 0.65 + 1));
    for (let i = 0; i < compu.length; i++) ficha(ctx, W / 2 - (compu.length * cu * 0.65) / 2 + i * cu * 0.65, 10, cu, 0, 0, true, false, true);
    // mesa
    let u = 30, d;
    for (; u > 10; u -= 1) { d = disposicion(u, zonaMesa.w - 20); if (d.filas * u * 2.3 < zonaMesa.h - 20) break; }
    const alto = d.filas * u * 2.3, y0 = zonaMesa.y + (zonaMesa.h - alto) / 2;
    const ps = puntas(), sel = elegida != null ? lados(mano[elegida]) : [];
    d.res.forEach((t, i) => {
      const doble = t.f[0] === t.f[1], fy = y0 + t.fila * u * 2.3 + (doble ? 0 : u * 0.5);
      const [a, b] = t.inv ? [t.f[1], t.f[0]] : t.f;
      const nueva = (i === 0 || i === d.res.length - 1) && ahora - ultimaT < 300;
      ficha(ctx, zonaMesa.x + 10 + t.x, fy - (nueva ? (1 - (ahora - ultimaT) / 300) * 20 : 0), u, a, b, doble, false, false);
    });
    // marcar a qué punta va
    if (sel.length === 2 && d.res.length) {
      for (const [lado, t] of [["i", d.res[0]], ["d", d.res[d.res.length - 1]]]) {
        const fy = y0 + t.fila * u * 2.3 + u;
        ctx.strokeStyle = `rgba(255,212,59,${0.6 + 0.4 * Math.sin(ahora / 150)})`; ctx.lineWidth = 4;
        Util.redondeado(ctx, zonaMesa.x + 10 + t.x - 5, fy - u - 5, t.w + 7, u * 2 + 10, 8); ctx.stroke();
        ctx.fillStyle = "#ffd43b"; ctx.font = "800 20px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(lado === "i" ? "◀" : "▶", zonaMesa.x + 10 + t.x + t.w / 2, fy - u - 16);
      }
    }
    if (!mesa.length) { ctx.fillStyle = "rgba(255,255,255,.6)"; ctx.font = "700 16px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(turno === 0 ? A.tx(TX.tu) : A.tx(TX.compu), W / 2, zonaMesa.y + zonaMesa.h / 2); }
    if (mensaje && ahora - mensaje.t < 1500) { ctx.fillStyle = "rgba(20,5,50,.7)"; Util.redondeado(ctx, W / 2 - 90, zonaMesa.y + 10, 180, 30, 12); ctx.fill(); ctx.fillStyle = "#fff"; ctx.font = "700 14px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(mensaje.s, W / 2, zonaMesa.y + 25); }
    // mi mano
    const hy = H - manoU * 2 - 16, total = mano.length * manoU * 1.15;
    mano.forEach((f, i) => {
      const x = W / 2 - total / 2 + i * manoU * 1.15, ok = turno === 0 && !fin && lados(f).length > 0;
      ctx.globalAlpha = turno === 0 && !ok ? 0.55 : 1;
      ficha(ctx, x, hy - (elegida === i ? 14 : ok ? 4 : 0), manoU, f[0], f[1], true, elegida === i, false);
      ctx.globalAlpha = 1;
    });
    raf = requestAnimationFrame(dibujar);
  }

  function tocar(e) {
    if (turno !== 0 || fin) return;
    const rc = L.cv.getBoundingClientRect(), x = e.clientX - rc.left, y = e.clientY - rc.top, W = L.w, H = L.h;
    const manoU = Math.min(30, (W - 20) / (mano.length * 1.15 + 0.5)), hy = H - manoU * 2 - 16, total = mano.length * manoU * 1.15;
    if (y > hy - 20) {
      const i = Math.floor((x - (W / 2 - total / 2)) / (manoU * 1.15));
      if (i < 0 || i >= mano.length) return;
      const l = lados(mano[i]);
      if (!l.length) { A.sonido("error"); return; }
      if (l.length === 1 || mano[i][0] === mano[i][1] && puntas() && puntas()[0] === puntas()[1]) return jugarYo(i, l[0]);
      elegida = elegida === i ? null : i; A.sonido("toque");
      return;
    }
    if (elegida != null) jugarYo(elegida, x < W / 2 ? "i" : "d");
  }

  App.registrar({
    id: "domino",
    nombre: { es: "Dominó", en: "Dominoes", pt: "Dominó" },
    iniciar(api) {
      A = api; puntos = A.leer("puntos", [0, 0]);
      L = A.lienzo(() => {});
      L.cv.addEventListener("pointerdown", tocar);
      repartir();
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { puntos = [0, 0]; A.guardar("puntos", puntos); repartir(); },
    salir() { cancelAnimationFrame(raf); L = null; fin = true; },
    insignia: (api) => { const g = api.leer("ganadas", 0); return g ? g : ""; },
  });
})();
