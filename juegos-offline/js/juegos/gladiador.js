// ── GLADIADORES (combate por turnos) ──
// Elegí tu ataque: rápido (seguro pero flojo), fuerte (pega mucho pero puede fallar) o defenderte (recuperás energía).
// Ganá combates para conseguir monedas y mejorar tu espada, tu armadura y tu vida en la tienda.

(() => {
  let A, L, raf, yo, rival, turno, estado, anim, textos, datos, rondaN;
  const TX = {
    rapido: { es: "⚔️ RÁPIDO", en: "⚔️ QUICK", pt: "⚔️ RÁPIDO" },
    fuerte: { es: "💥 FUERTE", en: "💥 POWER", pt: "💥 FORTE" },
    defender: { es: "🛡️ DEFENDER", en: "🛡️ DEFEND", pt: "🛡️ DEFENDER" },
    tienda: { es: "Tienda", en: "Shop", pt: "Loja" },
    pelear: { es: "¡A PELEAR!", en: "FIGHT!", pt: "LUTAR!" },
    espada: { es: "Espada", en: "Sword", pt: "Espada" },
    armadura: { es: "Armadura", en: "Armor", pt: "Armadura" },
    vida: { es: "Vida", en: "Health", pt: "Vida" },
    falla: { es: "¡Falló!", en: "Miss!", pt: "Errou!" },
    nombres: ["Brutus", "Máximo", "Cassio", "Tauro", "Draco", "Nerón", "Ajax", "Leónidas", "Titán", "Espartaco"],
  };

  function cargar() { datos = A.leer("datos", { nivel: 1, oro: 0, espada: 0, armadura: 0, vida: 0 }); }
  const guardar = () => A.guardar("datos", datos);

  function nuevoCombate() {
    const n = datos.nivel;
    yo = { vida: 100 + datos.vida * 15, max: 100 + datos.vida * 15, energia: 60, fuerza: 1 + datos.espada * 0.15, defensa: datos.armadura * 0.07, defiende: false, x: 0, col: "#3d8bff" };
    const k = 1 + (n - 1) * 0.12;
    rival = { vida: Math.round(80 * k), max: Math.round(80 * k), energia: 60, fuerza: 0.85 + (n - 1) * 0.07, defensa: Math.min(0.35, (n - 1) * 0.025), defiende: false, x: 0, col: ["#ff4d5e", "#3ccf4e", "#ffc531", "#a45bff", "#ff8a1a"][n % 5], nombre: TX.nombres[(n - 1) % TX.nombres.length] };
    turno = "yo"; estado = "pelea"; anim = null; textos = [];
    A.sub(A.t("nivel") + " " + n + "  ·  🪙 " + datos.oro);
    botones();
  }

  function atacar(a, d, tipo) {
    if (tipo === "defender") { a.defiende = true; a.energia = Math.min(100, a.energia + 30); flotar(a === yo ? "izq" : "der", "+30 ⚡", "#ffd43b"); A.sonido("ok"); return; }
    const costo = tipo === "rapido" ? 12 : 28;
    if (a.energia < costo) { flotar(a === yo ? "izq" : "der", "⚡ 0", "#ffd43b"); a.energia = Math.min(100, a.energia + 15); return; }
    a.energia -= costo;
    const prob = (tipo === "rapido" ? 0.88 : 0.55) * (d.defiende ? 0.75 : 1) + a.energia / 1000;
    anim = { quien: a, t: performance.now() };
    if (Math.random() > prob) { setTimeout(() => { flotar(d === yo ? "izq" : "der", A.tx(TX.falla), "#fff"); A.sonido("toque"); }, 200); return; }
    let dmg = (tipo === "rapido" ? 6 + Math.random() * 5 : 15 + Math.random() * 10) * a.fuerza;
    dmg *= 1 - d.defensa; if (d.defiende) dmg *= 0.45;
    dmg = Math.max(1, Math.round(dmg));
    setTimeout(() => { d.vida = Math.max(0, d.vida - dmg); flotar(d === yo ? "izq" : "der", "-" + dmg, tipo === "fuerte" ? "#ff4d1a" : "#ff8a9a"); A.sonido(tipo === "fuerte" ? "pop" : "toque"); d.golpe = performance.now(); }, 220);
  }

  function jugar(tipo) {
    if (estado !== "pelea" || turno !== "yo") return;
    yo.defiende = false; turno = "rival";
    atacar(yo, rival, tipo);
    botones();
    setTimeout(() => {
      if (!L || estado !== "pelea") return;
      if (rival.vida <= 0) return ganar();
      // la compu decide
      rival.defiende = false;
      let tipo2;
      if (rival.energia < 20) tipo2 = "defender";
      else if (yo.vida < 25 && rival.energia >= 12) tipo2 = "rapido";
      else { const r = Math.random(); tipo2 = r < 0.5 ? "rapido" : r < 0.8 && rival.energia >= 28 ? "fuerte" : "defender"; }
      atacar(rival, yo, tipo2);
      setTimeout(() => { if (!L || estado !== "pelea") return; if (yo.vida <= 0) return perder(); turno = "yo"; yo.energia = Math.min(100, yo.energia + 6); rival.energia = Math.min(100, rival.energia + 6); botones(); }, 700);
    }, 900);
  }

  function ganar() {
    estado = "fin"; const oro = 30 + datos.nivel * 15; datos.oro += oro; datos.nivel++; guardar(); A.sonido("gana");
    setTimeout(() => A.ventana({ titulo: A.t("ganaste"), texto: "🪙 +" + oro, estrellas: yo.vida > yo.max * 0.6 ? 3 : yo.vida > yo.max * 0.3 ? 2 : 1, botones: [{ texto: "🛒 " + A.tx(TX.tienda), accion: tienda }] }), 600);
  }
  function perder() { estado = "fin"; A.sonido("pierde"); setTimeout(() => A.ventana({ titulo: A.t("perdiste"), texto: rival.nombre + " 🏆", botones: [{ texto: "🛒 " + A.tx(TX.tienda), accion: tienda }] }), 600); }

  const precio = (k) => 40 + datos[k] * 35;
  function tienda() {
    A.sub(A.t("nivel") + " " + datos.nivel + "  ·  🪙 " + datos.oro);
    const item = (k, ic) => ({ texto: `${ic} ${A.tx(TX[k])} ${datos[k] + 1} · 🪙${precio(k)}`, clase: datos.oro >= precio(k) ? "azul" : "", accion: () => { if (datos.oro >= precio(k)) { datos.oro -= precio(k); datos[k]++; guardar(); A.sonido("premio"); } else A.sonido("error"); tienda(); } });
    A.ventana({ titulo: "🛒 " + A.tx(TX.tienda) + "  ·  🪙 " + datos.oro, texto: "", botones: [item("espada", "🗡️"), item("armadura", "🛡️"), item("vida", "❤️"), { texto: A.tx(TX.pelear), clase: "naranja", accion: nuevoCombate }] });
  }

  function botones() {
    const activo = estado === "pelea" && turno === "yo";
    A.acciones(activo ? [
      { texto: A.tx(TX.rapido), clase: "azul", accion: () => jugar("rapido") },
      { texto: A.tx(TX.fuerte), clase: "naranja", accion: () => jugar("fuerte") },
      { texto: A.tx(TX.defender), clase: "verde", accion: () => jugar("defender") },
    ] : []);
  }

  function flotar(lado, s, col) { textos.push({ lado, s, col, t: performance.now() }); }

  function luchador(ctx, g, x, y, s, dir, t) {
    let dx = 0;
    if (anim && anim.quien === g) { const q = (performance.now() - anim.t) / 450; if (q < 1) dx = Math.sin(q * Math.PI) * s * 1.2 * dir; }
    const golpe = g.golpe && performance.now() - g.golpe < 200;
    x += dx + (golpe ? Math.sin(t / 15) * 4 : 0);
    const resp = Math.sin(t / 300) * 2;
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
    // piernas
    ctx.strokeStyle = "#c8865a"; ctx.lineWidth = s * 0.12; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-s * 0.1, -s * 0.5); ctx.lineTo(-s * 0.2, 0); ctx.moveTo(s * 0.1, -s * 0.5); ctx.lineTo(s * 0.18, 0); ctx.stroke();
    // falda
    ctx.fillStyle = "#8a5a2a"; ctx.beginPath(); ctx.moveTo(-s * 0.25, -s * 0.6); ctx.lineTo(s * 0.25, -s * 0.6); ctx.lineTo(s * 0.3, -s * 0.38); ctx.lineTo(-s * 0.3, -s * 0.38); ctx.fill();
    // torso
    ctx.fillStyle = golpe ? "#fff" : "#e8a070"; Util.redondeado(ctx, -s * 0.22, -s * 1.05 + resp, s * 0.44, s * 0.5, s * 0.12); ctx.fill();
    ctx.fillStyle = g.col; ctx.fillRect(-s * 0.22, -s * 0.95 + resp, s * 0.44, s * 0.1);
    // escudo
    ctx.fillStyle = g.defiende ? "#ffd43b" : "#b0905a"; ctx.beginPath(); ctx.ellipse(-s * 0.18, -s * 0.75 + resp, s * 0.16, s * 0.28, 0, 0, 7); ctx.fill(); ctx.strokeStyle = "#5a3a10"; ctx.lineWidth = 3; ctx.stroke();
    // espada
    ctx.strokeStyle = "#c0c8d8"; ctx.lineWidth = s * 0.06; ctx.beginPath(); ctx.moveTo(s * 0.28, -s * 0.75 + resp); ctx.lineTo(s * 0.75, -s * 1.1 + resp); ctx.stroke();
    ctx.strokeStyle = "#8a5a2a"; ctx.lineWidth = s * 0.08; ctx.beginPath(); ctx.moveTo(s * 0.2, -s * 0.7 + resp); ctx.lineTo(s * 0.3, -s * 0.78 + resp); ctx.stroke();
    // cabeza y casco
    ctx.fillStyle = "#e8a070"; ctx.beginPath(); ctx.arc(0, -s * 1.2 + resp, s * 0.17, 0, 7); ctx.fill();
    ctx.fillStyle = "#c0c8d8"; ctx.beginPath(); ctx.arc(0, -s * 1.24 + resp, s * 0.19, Math.PI, 0); ctx.fill();
    ctx.fillStyle = g.col; ctx.beginPath(); ctx.ellipse(-s * 0.02, -s * 1.46 + resp, s * 0.2, s * 0.07, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#1a1030"; ctx.fillRect(s * 0.05, -s * 1.22 + resp, s * 0.06, s * 0.04);
    ctx.restore();
  }
  function barra(ctx, x, y, w, k, col, txt) {
    ctx.fillStyle = "rgba(0,0,0,.35)"; Util.redondeado(ctx, x, y, w, 16, 8); ctx.fill();
    ctx.fillStyle = col; if (k > 0) { Util.redondeado(ctx, x, y, Math.max(16, w * k), 16, 8); ctx.fill(); }
    ctx.fillStyle = "#fff"; ctx.font = "700 11px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(txt, x + w / 2, y + 9);
  }

  function dibujar(t) {
    if (!L) return;
    const { ctx } = L, W = L.w, H = L.h, s = Math.min(W * 0.28, H * 0.22), piso = H * 0.78;
    // coliseo
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#ffb86a"); g.addColorStop(0.5, "#ffe0a8"); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#c89868"; ctx.fillRect(0, H * 0.2, W, piso - H * 0.2 - 20);
    for (let i = 0; i < 9; i++) { ctx.fillStyle = "#a87848"; Util.redondeado(ctx, i * (W / 8) - 14, H * 0.24, W / 8 - 12, H * 0.22, 30); ctx.fill(); }
    ctx.fillStyle = "rgba(0,0,0,.12)"; for (let i = 0; i < 40; i++) { ctx.beginPath(); ctx.arc((i * 47) % W, H * 0.5 + ((i * 13) % 30), 6, 0, 7); ctx.fill(); }
    ctx.fillStyle = "#e8c090"; ctx.fillRect(0, piso - 20, W, H - piso + 20);
    ctx.fillStyle = "rgba(0,0,0,.15)"; ctx.beginPath(); ctx.ellipse(W * 0.28, piso, s * 0.35, s * 0.08, 0, 0, 7); ctx.ellipse(W * 0.72, piso, s * 0.35, s * 0.08, 0, 0, 7); ctx.fill();
    if (yo) {
      luchador(ctx, yo, W * 0.28, piso, s, 1, t);
      luchador(ctx, rival, W * 0.72, piso, s, -1, t);
      const bw = W * 0.4;
      barra(ctx, 10, 12, bw, yo.vida / yo.max, "#3ccf4e", "❤️ " + yo.vida + "/" + yo.max);
      barra(ctx, 10, 32, bw, yo.energia / 100, "#ffc531", "⚡ " + Math.round(yo.energia));
      barra(ctx, W - 10 - bw, 12, bw, rival.vida / rival.max, "#ff4d5e", "❤️ " + rival.vida + "/" + rival.max);
      barra(ctx, W - 10 - bw, 32, bw, rival.energia / 100, "#ffc531", "⚡ " + Math.round(rival.energia));
      ctx.fillStyle = "#5a2a0a"; ctx.font = "800 15px Fredoka, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(({ es: "Vos", en: "You", pt: "Você" })[A.idioma], 10 + bw / 2, 64); ctx.fillText(rival.nombre, W - 10 - bw / 2, 64);
      const ahora = performance.now();
      textos = textos.filter((e) => ahora - e.t < 900);
      for (const e of textos) { const q = (ahora - e.t) / 900; ctx.globalAlpha = 1 - q; ctx.font = "800 28px Fredoka, sans-serif"; ctx.lineWidth = 5; ctx.strokeStyle = "#3a1a0a"; ctx.fillStyle = e.col; const x = e.lado === "izq" ? W * 0.28 : W * 0.72; ctx.strokeText(e.s, x, piso - s * 1.7 - q * 40); ctx.fillText(e.s, x, piso - s * 1.7 - q * 40); ctx.globalAlpha = 1; }
    }
    raf = requestAnimationFrame(dibujar);
  }

  App.registrar({
    id: "gladiador",
    nombre: { es: "Gladiadores", en: "Gladiators", pt: "Gladiadores" },
    iniciar(api) {
      A = api; cargar();
      L = A.lienzo(() => {});
      nuevoCombate();
      raf = requestAnimationFrame(dibujar);
    },
    reiniciar() { nuevoCombate(); },
    salir() { cancelAnimationFrame(raf); L = null; estado = "fin"; },
    insignia: (api) => api.leer("datos", { nivel: 1 }).nivel,
  });
})();
