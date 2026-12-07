// ── ADIVINÁ LA PALABRA (estilo Wordle) ──
// Tenés 6 intentos para adivinar una palabra de 5 letras.
// Verde: letra en su lugar. Amarillo: está pero en otro lugar. Gris: no está.

(() => {
  const PAL = {
    es: "gatos perro playa campo mundo libro fuego reloj silla mesas plato verde negro blanco lunes marzo abril julio tigre zorro raton cielo nubes tarde noche vivir comer jugar saltar mirar bailar poner traer salir subir abrir pared piano radio carta papel lapiz goma huevo leche queso carne arroz pasta salsa fruta pera melon limon fresa uvas mango bicho pulga avion barco tren autos motor ruedas calle plaza parque banco hotel museo cancha pelota golpe suelo techo puerta ventana cocina campo granja vacas cerdo burro oveja lobo osito pato ganso aguila canto voces risas amigo novia madre padre primo tio abuelo nieto bebes ninos joven viejo bueno malos feliz triste grande chico largo corto rapido lento claro oscuro fuerte suave dulce amargo salado frio calor lluvia nieve viento trueno arena piedra roca monte selva costa isla lagos rio mares ondas barro polvo humo vapor brisa".split(" "),
    en: "apple beach chair table house mouse horse plant water light night happy sunny cloud storm rainy snowy windy green black white brown phone music piano guitar dance smile laugh heart bread toast cheese pizza pasta lemon grape melon peach mango berry tiger zebra camel eagle shark whale snake sheep goose puppy kitty river ocean coast hills stone rocks sands field grass trees leafs flower round sweet sour spicy salty bitter quick slow early later today train plane truck boats wheel road bridge tower castle crown queen kings magic dream sleep think write speak teach learn study paint brush color shape space earth stars plane orbit".split(" "),
    pt: "gatos praia campo mundo livro fogos relog mesas prato verde preto branco tigre cobra porco vacas ovelha lobos patos aguia cante vozes risos amigo noiva madre padre primo tios avos netos bebes jovem velho bonito feliz triste grande longo curto rapido lento claro escuro forte suave doce amargo salgado frio calor chuva neve vento trovao areia pedra rocha monte selva costa ilhas lagos mares ondas barro poeira fumaca vapor brisa bolas jogar comer viver olhar abrir subir sair pular dormir cozinha porta janela parede teto chao radio carta papel lapis ovos leite queijo carne arroz massa molho fruta pera melao limao morango uvas manga aviao barco trem carro motor rodas ruas praca parque banco hotel museu campo".split(" "),
  };
  const sinTilde = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase();
  const TECLADO = ["QWERTYUIOP", "ASDFGHJKLÑ", "↵ZXCVBNM⌫"];
  let A, L, secreta, intentos, actual, estado, estados, aviso, sacude, numero, racha, revela;

  function lista() { return (PAL[A.idioma] || PAL.es).map(sinTilde).filter((p) => p.length === 5); }
  function empezar() {
    const l = lista();
    numero = A.leer("numero", 0);
    const r = Util.semilla(numero * 7919 + 13);
    secreta = l[Math.floor(r() * l.length)];
    intentos = []; actual = ""; estado = "juega"; estados = {}; aviso = null; sacude = 0; revela = null;
    A.sub(A.t("nivel") + " " + (numero + 1) + "  ·  🔥 " + racha);
    dibujar();
  }
  function evaluar(p) {
    const res = Array(5).fill("gris"), resto = {};
    for (let i = 0; i < 5; i++) { if (p[i] === secreta[i]) res[i] = "verde"; else resto[secreta[i]] = (resto[secreta[i]] || 0) + 1; }
    for (let i = 0; i < 5; i++) if (res[i] !== "verde" && resto[p[i]]) { res[i] = "amarillo"; resto[p[i]]--; }
    return res;
  }
  function tecla(k) {
    if (estado !== "juega" || revela) return;
    if (k === "⌫") { actual = actual.slice(0, -1); A.sonido("toque"); }
    else if (k === "↵") enviar();
    else if (actual.length < 5) { actual += k; A.sonido("toque"); }
    dibujar();
  }
  function enviar() {
    if (actual.length < 5) { aviso = ({ es: "Faltan letras", en: "Not enough letters", pt: "Faltam letras" })[A.idioma]; sacude = performance.now(); A.sonido("error"); anim(); return; }
    const res = evaluar(actual);
    intentos.push({ p: actual, r: res });
    const orden = { gris: 1, amarillo: 2, verde: 3 };
    for (let i = 0; i < 5; i++) { const c = actual[i]; if (!estados[c] || orden[res[i]] > orden[estados[c]]) estados[c] = res[i]; }
    revela = { fila: intentos.length - 1, t: performance.now() };
    const gano = actual === secreta; actual = "";
    anim();
    setTimeout(() => {
      revela = null; dibujar();
      if (gano) {
        estado = "fin"; racha++; A.guardar("racha", racha); A.guardar("numero", numero + 1); A.sonido("gana");
        const n = intentos.length;
        A.ventana({ titulo: A.t("ganaste"), texto: secreta + "  ·  " + n + "/6", estrellas: n <= 3 ? 3 : n <= 5 ? 2 : 1, botones: [{ texto: A.t("siguiente"), accion: empezar }] });
      } else if (intentos.length >= 6) {
        estado = "fin"; racha = 0; A.guardar("racha", 0); A.guardar("numero", numero + 1); A.sonido("pierde");
        A.ventana({ titulo: A.t("perdiste"), texto: ({ es: "Era: ", en: "It was: ", pt: "Era: " })[A.idioma] + secreta, botones: [{ texto: A.t("siguiente"), accion: empezar }] });
      }
    }, 5 * 250 + 350);
    for (let i = 0; i < 5; i++) setTimeout(() => A.sonido(res[i] === "verde" ? "estrella" : "toque"), i * 250 + 150);
  }
  let animando = false;
  function anim() { if (animando) return; animando = true; const f = () => { dibujar(); const ahora = performance.now(); if (revela || ahora - sacude < 500 || (aviso && ahora - sacude < 1500)) requestAnimationFrame(f); else { animando = false; aviso = null; dibujar(); } }; requestAnimationFrame(f); }

  const COL = { verde: "#3fae5a", amarillo: "#e7b726", gris: "#787c8e" };
  function geo() {
    const W = L.w, H = L.h, tecAlto = Math.min(58, H * 0.075), zonaTec = tecAlto * 3 + 24;
    const c = Math.min((W - 40) / 5.4, (H - zonaTec - 30) / 6.6), gx = (W - c * 5 - c * 0.12 * 4) / 2;
    return { W, H, c, gx, gy: 14, tecAlto, tecY: H - zonaTec + 6 };
  }
  function dibujar() {
    if (!L) return;
    const { ctx } = L, { W, H, c, gx, gy, tecAlto, tecY } = geo(), ahora = performance.now(), sep = c * 0.12;
    ctx.clearRect(0, 0, W, H);
    for (let f = 0; f < 6; f++) {
      const it = intentos[f], esActual = f === intentos.length && estado === "juega";
      let dx = 0; if (esActual && ahora - sacude < 500) dx = Math.sin((ahora - sacude) / 25) * 8 * (1 - (ahora - sacude) / 500);
      for (let i = 0; i < 5; i++) {
        const x = gx + i * (c + sep) + dx, y = gy + f * (c + sep);
        let letra = it ? it.p[i] : esActual ? actual[i] || "" : "", color = it ? COL[it.r[i]] : null, esc = 1;
        if (it && revela && revela.fila === f) { const q = (ahora - revela.t - i * 250) / 300; if (q < 0) color = null; else if (q < 1) { esc = Math.abs(Math.cos(q * Math.PI)); if (q < 0.5) color = null; } }
        ctx.save(); ctx.translate(x + c / 2, y + c / 2); ctx.scale(1, esc);
        Util.redondeado(ctx, -c / 2, -c / 2, c, c, c * 0.12);
        if (color) { ctx.fillStyle = color; ctx.fill(); }
        else { ctx.fillStyle = "rgba(255,255,255,.9)"; ctx.fill(); ctx.strokeStyle = letra ? "#5a5f78" : "#c9ccd8"; ctx.lineWidth = 2.5; ctx.stroke(); }
        if (letra) { ctx.fillStyle = color ? "#fff" : "#2a2d3e"; ctx.font = `800 ${c * 0.55}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(letra, 0, 2); }
        ctx.restore();
      }
    }
    // teclado
    for (let r = 0; r < 3; r++) {
      const fila = TECLADO[r], anchos = [...fila].map((k) => (k === "↵" || k === "⌫" ? 1.5 : 1)), tot = anchos.reduce((a, b) => a + b, 0);
      const u = Math.min((W - 12) / 10, (W - 12) / tot); let x = (W - u * tot) / 2;
      for (let k = 0; k < fila.length; k++) {
        const ch = fila[k], w = u * anchos[k], y = tecY + r * (tecAlto + 6), est = estados[ch];
        Util.redondeado(ctx, x + 2, y, w - 4, tecAlto, 8); ctx.fillStyle = est ? COL[est] : "#dfe2ec"; ctx.fill();
        ctx.fillStyle = est ? "#fff" : "#2a2d3e"; ctx.font = `700 ${ch === "↵" || ch === "⌫" ? 22 : 19}px Fredoka, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(ch, x + w / 2, y + tecAlto / 2 + 1);
        x += w;
      }
    }
    if (aviso) { ctx.font = "700 17px Fredoka, sans-serif"; const tw = ctx.measureText(aviso).width + 30; Util.redondeado(ctx, W / 2 - tw / 2, gy + c * 2.6, tw, 40, 12); ctx.fillStyle = "rgba(30,30,45,.92)"; ctx.fill(); ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(aviso, W / 2, gy + c * 2.6 + 21); }
  }
  function toque(e) {
    const r = L.cv.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top, { W, tecAlto, tecY } = geo();
    for (let f = 0; f < 3; f++) {
      const y = tecY + f * (tecAlto + 6); if (py < y - 3 || py > y + tecAlto + 3) continue;
      const fila = TECLADO[f], anchos = [...fila].map((k) => (k === "↵" || k === "⌫" ? 1.5 : 1)), tot = anchos.reduce((a, b) => a + b, 0);
      const u = Math.min((W - 12) / 10, (W - 12) / tot); let x = (W - u * tot) / 2;
      for (let k = 0; k < fila.length; k++) { const w = u * anchos[k]; if (px >= x && px < x + w) return tecla(fila[k]); x += w; }
    }
  }
  function teclaFisica(e) {
    if (!L) return;
    if (e.key === "Enter") tecla("↵"); else if (e.key === "Backspace") tecla("⌫");
    else if (/^[a-zñ]$/i.test(e.key)) tecla(e.key.toUpperCase());
  }

  App.registrar({
    id: "palabra",
    nombre: { es: "Adiviná la palabra", en: "Guess the Word", pt: "Adivinhe a palavra" },
    iniciar(api) {
      A = api; racha = A.leer("racha", 0);
      L = A.lienzo(() => dibujar());
      L.cv.addEventListener("pointerdown", toque);
      window.addEventListener("keydown", teclaFisica);
      empezar();
    },
    reiniciar() { empezar(); },
    salir() { L = null; window.removeEventListener("keydown", teclaFisica); },
    insignia: (api) => { const r = api.leer("racha", 0); return r ? "🔥" + r : ""; },
  });
})();
