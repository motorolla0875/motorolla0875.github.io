// ── AGUA POR COLORES y TUERCAS Y TORNILLOS ──
// Los dos usan las mismas reglas: pasar de un lugar a otro lo de arriba si es del mismo color
// (o si el otro está vacío) hasta que cada tubo / tornillo tenga un solo color.
// Cada nivel sale de una semilla (siempre igual) y se comprueba que tenga solución.

(() => {
  const CAP = 4;

  function puedeMover(a, b) {
    if (!a.length || b.length >= CAP) return false;
    return !b.length || b[b.length - 1] === a[a.length - 1];
  }
  function cuantos(a, b) {
    const c = a[a.length - 1];
    let n = 0;
    for (let i = a.length - 1; i >= 0 && a[i] === c; i--) n++;
    return Math.min(n, CAP - b.length);
  }
  const resuelto = (t) => t.every((x) => !x.length || (x.length === CAP && x.every((c) => c === x[0])));

  // ¿tiene solución? (búsqueda con memoria; corta si tarda demasiado)
  function tieneSolucion(tubos, limite = 150000) {
    const vistos = new Set();
    let pasos = 0;
    const clave = (t) => t.map((x) => x.join(",")).sort().join("|");
    function dfs(t) {
      if (resuelto(t)) return true;
      if (++pasos > limite) return false;
      const k = clave(t);
      if (vistos.has(k)) return false;
      vistos.add(k);
      for (let i = 0; i < t.length; i++) {
        const a = t[i];
        if (!a.length) continue;
        const unColor = a.every((c) => c === a[0]);
        if (unColor && a.length === CAP) continue;
        for (let j = 0; j < t.length; j++) {
          if (i === j || !puedeMover(a, t[j])) continue;
          if (unColor && !t[j].length) continue; // mover un tubo de un solo color a uno vacío no sirve
          const n = cuantos(a, t[j]);
          const nt = t.map((x) => x.slice());
          for (let q = 0; q < n; q++) nt[j].push(nt[i].pop());
          if (dfs(nt)) return true;
        }
      }
      return false;
    }
    return dfs(tubos);
  }

  function armarNivel(nivel) {
    const colores = Math.min(3 + Math.floor((nivel - 1) / 3), 11);
    const vacios = colores >= 9 ? 2 : 2;
    for (let intento = 0; intento < 60; intento++) {
      const rnd = Util.semilla(nivel * 97 + intento * 7919 + 13);
      const bolsa = [];
      for (let c = 0; c < colores; c++) for (let k = 0; k < CAP; k++) bolsa.push(c);
      Util.mezclar(bolsa, rnd);
      const tubos = [];
      for (let c = 0; c < colores; c++) tubos.push(bolsa.slice(c * CAP, c * CAP + CAP));
      for (let v = 0; v < vacios; v++) tubos.push([]);
      // que no arranque ningún tubo ya terminado ni casi
      if (tubos.some((x) => x.length === CAP && x.every((c) => c === x[0]))) continue;
      if (tieneSolucion(tubos.map((x) => x.slice()))) return tubos;
    }
    // casi nunca pasa: un tubo vacío más y listo
    const t = [];
    for (let c = 0; c < colores; c++) t.push([c, c, c, c]);
    return t.concat([[], []]);
  }

  function crear(tipo) {
    const AGUA = tipo === "agua";
    let A, L, tubos, sel, historial, nivel, extraUsado, deshechos, anim, ocupado, raf;

    // ── distribución de los tubos en la pantalla ──
    function lugares() {
      const n = tubos.length;
      const porFila = n <= 5 ? n : Math.ceil(n / 2);
      const filas = Math.ceil(n / porFila);
      const anchoMax = L.w - 24;
      const sep = Math.min(anchoMax / porFila, 92);
      const ancho = sep * (AGUA ? 0.62 : 0.78);
      const alto = Math.min(ancho * (AGUA ? 3.6 : 3.4), (L.h - 40) / filas - 50);
      const out = [];
      const altoTotal = filas * (alto + 60);
      for (let i = 0; i < n; i++) {
        const f = Math.floor(i / porFila);
        const enFila = Math.min(porFila, n - f * porFila);
        const col = i - f * porFila;
        const x0 = L.w / 2 - (enFila * sep) / 2 + sep * col + (sep - ancho) / 2;
        const y0 = L.h / 2 - altoTotal / 2 + f * (alto + 60) + 40;
        out.push({ x: x0, y: y0, w: ancho, h: alto });
      }
      return out;
    }

    // ── dibujo ──
    function dibujarTuboAgua(ctx, p, cont, lev, inclina, mostrar) {
      ctx.save();
      const cx = p.x + p.w / 2, cy = p.y + p.h / 2 - lev;
      ctx.translate(cx, cy);
      ctx.rotate(inclina);
      ctx.translate(-p.w / 2, -p.h / 2);
      const r = p.w / 2;
      const forma = () => {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, p.h - r);
        ctx.arc(r, p.h - r, r, Math.PI, 0, true);
        ctx.lineTo(p.w, 0);
      };
      // líquido
      ctx.save();
      forma();
      ctx.closePath();
      ctx.clip();
      const seg = (p.h - 8) / CAP;
      const cuantosVer = mostrar === undefined ? cont.length : Math.min(mostrar, cont.length);
      for (let i = 0; i < Math.ceil(cuantosVer - 0.001); i++) {
        const col = COLORES[cont[i]];
        const parte = Math.min(1, cuantosVer - i);
        const y = p.h - i * seg - parte * seg;
        const g = ctx.createLinearGradient(0, 0, p.w, 0);
        g.addColorStop(0, Util.tono(col, -0.1));
        g.addColorStop(0.35, Util.tono(col, 0.18));
        g.addColorStop(1, Util.tono(col, -0.18));
        ctx.fillStyle = g;
        ctx.fillRect(-2, y, p.w + 4, parte * seg + 1);
      }
      ctx.restore();
      // vidrio
      forma();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "rgba(220,235,255,.85)";
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.14)";
      ctx.fillRect(p.w * 0.18, 8, p.w * 0.12, p.h - r - 10);
      // borde de arriba
      Util.redondeado(ctx, -4, -6, p.w + 8, 9, 4);
      ctx.fillStyle = "rgba(220,235,255,.9)";
      ctx.fill();
      ctx.restore();
    }

    function tuerca(ctx, x, y, w, h, col) {
      // tuerca hexagonal vista de frente
      const b = w * 0.16;
      ctx.beginPath();
      ctx.moveTo(x + b, y);
      ctx.lineTo(x + w - b, y);
      ctx.lineTo(x + w, y + h / 2);
      ctx.lineTo(x + w - b, y + h);
      ctx.lineTo(x + b, y + h);
      ctx.lineTo(x, y + h / 2);
      ctx.closePath();
      const g = ctx.createLinearGradient(x, 0, x + w, 0);
      g.addColorStop(0, Util.tono(col, -0.3));
      g.addColorStop(0.25, Util.tono(col, 0.15));
      g.addColorStop(0.5, Util.tono(col, 0.32));
      g.addColorStop(0.75, Util.tono(col, 0.05));
      g.addColorStop(1, Util.tono(col, -0.35));
      ctx.fillStyle = g;
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = Util.tono(col, -0.5);
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,.35)";
      ctx.fillRect(x + w * 0.3, y + h * 0.15, w * 0.4, h * 0.14);
    }

    function dibujarTornillo(ctx, p, cont, levantados, lev) {
      const cx = p.x + p.w / 2;
      const varilla = p.w * 0.2;
      // base
      Util.redondeado(ctx, p.x - 6, p.y + p.h - 8, p.w + 12, 16, 8);
      ctx.fillStyle = "#8d9bb8";
      ctx.fill();
      ctx.strokeStyle = "#4b5875";
      ctx.lineWidth = 2;
      ctx.stroke();
      // varilla con rosca
      const g = ctx.createLinearGradient(cx - varilla / 2, 0, cx + varilla / 2, 0);
      g.addColorStop(0, "#6f7c97");
      g.addColorStop(0.5, "#e4ebf7");
      g.addColorStop(1, "#6f7c97");
      Util.redondeado(ctx, cx - varilla / 2, p.y, varilla, p.h - 4, varilla / 2);
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = "rgba(60,70,95,.5)";
      ctx.lineWidth = 1.5;
      for (let y = p.y + 8; y < p.y + p.h - 8; y += 7) {
        ctx.beginPath();
        ctx.moveTo(cx - varilla / 2, y);
        ctx.lineTo(cx + varilla / 2, y + 3);
        ctx.stroke();
      }
      const th = (p.h - 14) / CAP;
      for (let i = 0; i < cont.length; i++) {
        let y = p.y + p.h - 8 - (i + 1) * th;
        if (i >= cont.length - levantados) y -= lev;
        tuerca(ctx, p.x, y + 2, p.w, th - 3, COLORES[cont[i]]);
      }
    }

    function dibujar() {
      if (!L) return;
      const ctx = L.ctx;
      ctx.clearRect(0, 0, L.w, L.h);
      const ps = lugares();
      const ahora = performance.now();
      ps.forEach((p, i) => {
        if (anim && (i === anim.de || (AGUA && i === anim.a))) return;
        const lev = sel === i ? 22 : 0;
        if (AGUA) {
          let mostrar;
          if (anim && i === anim.a) mostrar = anim.llenoA;
          dibujarTuboAgua(ctx, p, tubos[i], lev, 0, mostrar);
        } else {
          dibujarTornillo(ctx, p, tubos[i], sel === i ? cuantosArriba(tubos[i]) : 0, 26);
        }
      });
      if (anim) {
        const k = Math.min(1, (ahora - anim.t0) / anim.dur);
        const pa = ps[anim.de], pb = ps[anim.a];
        if (AGUA) {
          // el tubo viaja hasta arriba del otro, se inclina y vuelca
          const ida = Math.min(1, k / 0.3), vuelta = Math.max(0, (k - 0.8) / 0.2);
          const lado = pb.x > pa.x ? -1 : 1;
          const destX = pb.x + pb.w / 2 + lado * (0.158 * pa.w + 0.474 * pa.h) - pa.w / 2;
          const destY = pb.y - 14 - 0.474 * pa.w + 0.158 * pa.h - pa.h / 2;
          const mov = ida * (1 - vuelta);
          const p = { x: pa.x + (destX - pa.x) * mov, y: pa.y + (destY - pa.y) * mov, w: pa.w, h: pa.h };
          const inc = -lado * 1.25 * mov;
          const vol = k < 0.3 ? 0 : Math.min(1, (k - 0.3) / 0.5);
          const quedan = anim.antes - anim.n * vol;
          if (k > 0.3 && k < 0.8) {
            // chorro
            ctx.strokeStyle = COLORES[anim.color];
            ctx.lineWidth = Math.max(4, pb.w * 0.16);
            ctx.lineCap = "round";
            const bx = pb.x + pb.w / 2;
            // sale de la boca del tubo inclinado
            const lx = -lado * p.w / 2, ly = -p.h / 2;
            const mx = p.x + p.w / 2 + lx * Math.cos(inc) - ly * Math.sin(inc);
            const my = p.y + p.h / 2 + lx * Math.sin(inc) + ly * Math.cos(inc);
            ctx.beginPath();
            ctx.moveTo(mx, my);
            ctx.lineTo(bx, Math.min(my + 20, pb.y));
            ctx.lineTo(bx, pb.y + pb.h - (anim.llenoA + 0.2) * ((pb.h - 8) / CAP));
            ctx.stroke();
            anim.llenoA = anim.baseA + anim.n * vol;
          }
          dibujarTuboAgua(ctx, p, anim.cont, 0, inc, Math.ceil(quedan - 0.001));
          // el de destino con el agua subiendo
          dibujarTuboAgua(ctx, pb, anim.contB.concat(Array(anim.n).fill(anim.color)), 0, 0, anim.llenoA);
        } else {
          // las tuercas vuelan en arco hasta el otro tornillo
          dibujarTornillo(ctx, pa, anim.cont.slice(0, anim.antes - anim.n), 0, 0);
          const th = (pa.h - 14) / CAP;
          for (let q = 0; q < anim.n; q++) {
            const y0 = pa.y + pa.h - 8 - (anim.antes - q) * th - 26;
            const y1 = pb.y + pb.h - 8 - (anim.baseA + anim.n - q) * th;
            const x = pa.x + (pb.x - pa.x) * k;
            const arco = Math.sin(k * Math.PI) * 70;
            const y = y0 + (y1 - y0) * k - arco;
            tuerca(ctx, x, y + 2, pa.w, th - 3, COLORES[anim.color]);
          }
        }
        if (k >= 1) {
          terminarMovimiento();
        } else {
          raf = requestAnimationFrame(dibujar);
        }
      }
    }

    function cuantosArriba(a) {
      if (!a.length) return 0;
      let n = 0;
      for (let i = a.length - 1; i >= 0 && a[i] === a[a.length - 1]; i--) n++;
      return n;
    }

    function terminarMovimiento() {
      const { de, a, n } = anim;
      for (let q = 0; q < n; q++) tubos[a].push(tubos[de].pop());
      anim = null;
      ocupado = false;
      A.sonido(AGUA ? "caer" : "caer");
      const lleno = tubos[a].length === CAP && tubos[a].every((c) => c === tubos[a][0]);
      if (lleno) A.sonido("ok");
      dibujar();
      if (resuelto(tubos)) setTimeout(ganar, 350);
    }

    function mover(de, a) {
      historial.push(tubos.map((x) => x.slice()));
      const n = cuantos(tubos[de], tubos[a]);
      anim = {
        de, a, n, t0: performance.now(), dur: AGUA ? 1000 : 520,
        color: tubos[de][tubos[de].length - 1], antes: tubos[de].length,
        cont: tubos[de].slice(), contB: tubos[a].slice(), baseA: tubos[a].length, llenoA: tubos[a].length,
      };
      ocupado = true;
      sel = -1;
      A.sonido(AGUA ? "agua" : "pop");
      raf = requestAnimationFrame(dibujar);
    }

    function tocar(e) {
      if (ocupado) return;
      const r = L.cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      const ps = lugares();
      let i = ps.findIndex((p) => x > p.x - 12 && x < p.x + p.w + 12 && y > p.y - 40 && y < p.y + p.h + 20);
      if (i < 0) { if (sel >= 0) { sel = -1; dibujar(); } return; }
      if (sel < 0) {
        if (!tubos[i].length) return;
        sel = i;
        A.sonido("toque");
      } else if (sel === i) {
        sel = -1;
      } else if (puedeMover(tubos[sel], tubos[i])) {
        mover(sel, i);
        return;
      } else {
        A.sonido("error");
        sel = tubos[i].length ? i : -1;
      }
      dibujar();
    }

    function ganar() {
      const estrellas = 3 - (extraUsado ? 1 : 0) - (deshechos > 3 ? 1 : 0);
      A.sonido("gana");
      A.guardar("nivel", nivel + 1);
      A.ventana({
        titulo: A.t("ganaste"),
        texto: A.t("nivel") + " " + nivel,
        estrellas,
        botones: [{ texto: A.t("siguiente"), accion: () => empezar(nivel + 1) }],
      });
    }

    function empezar(n) {
      nivel = n;
      tubos = armarNivel(nivel);
      sel = -1; historial = []; extraUsado = false; deshechos = 0; anim = null; ocupado = false;
      A.sub(A.t("nivel") + " " + nivel);
      A.acciones([
        { texto: A.t("deshacer"), clase: "azul", accion: deshacer },
        { texto: AGUA ? "+1 " + ({ es: "TUBO", en: "TUBE", pt: "TUBO" })[A.idioma] : "+1 " + ({ es: "TORNILLO", en: "BOLT", pt: "PARAFUSO" })[A.idioma], clase: "naranja", accion: extra },
      ]);
      dibujar();
    }

    function deshacer() {
      if (ocupado || !historial.length) return;
      tubos = historial.pop();
      deshechos++;
      sel = -1;
      A.sonido("toque");
      dibujar();
    }
    function extra() {
      if (ocupado) return;
      if (extraUsado) { A.aviso(({ es: "Uno por nivel", en: "One per level", pt: "Um por nível" })[A.idioma]); return; }
      extraUsado = true;
      tubos.push([]);
      A.sonido("pop");
      dibujar();
    }

    return {
      iniciar(api) {
        A = api;
        L = A.lienzo(dibujar);
        L.cv.addEventListener("pointerdown", tocar);
        empezar(A.leer("nivel", 1));
      },
      reiniciar() { cancelAnimationFrame(raf); empezar(nivel); },
      salir() { cancelAnimationFrame(raf); L = null; },
      dato: (api) => api.t("nivel") + " " + api.leer("nivel", 1),
      insignia: (api) => api.leer("nivel", 1),
    };
  }

  const agua = crear("agua");
  App.registrar(Object.assign(agua, {
    id: "agua",
    nombre: { es: "Agua por colores", en: "Water Sort", pt: "Água por cores" },
    colores: ["#4fb8ff", "#2a6fe0", "#173f99"],
    dibujo: `<svg viewBox="0 0 100 80"><g stroke="#e8f3ff" stroke-width="3" fill="none">
      <path d="M18 10v50a9 9 0 0 0 18 0V10"/><path d="M41 10v50a9 9 0 0 0 18 0V10"/><path d="M64 10v50a9 9 0 0 0 18 0V10"/></g>
      <path d="M19.5 46h15v14a7.5 7.5 0 0 1-15 0z" fill="#ff4d5e"/><path d="M19.5 32h15v14h-15z" fill="#ffc531"/>
      <path d="M42.5 46h15v14a7.5 7.5 0 0 1-15 0z" fill="#38c75a"/><path d="M42.5 32h15v14h-15z" fill="#ff4d5e"/><path d="M42.5 18h15v14h-15z" fill="#a45bff"/>
      <path d="M65.5 46h15v14a7.5 7.5 0 0 1-15 0z" fill="#ffc531"/></svg>`,
  }));

  const tuercas = crear("tuercas");
  App.registrar(Object.assign(tuercas, {
    id: "tuercas",
    nombre: { es: "Tuercas y tornillos", en: "Nuts & Bolts", pt: "Porcas e parafusos" },
    colores: ["#ffb347", "#f07a1a", "#a84a08"],
    dibujo: `<svg viewBox="0 0 100 80"><g fill="#cfd8ea"><rect x="22" y="8" width="6" height="62" rx="3"/><rect x="47" y="8" width="6" height="62" rx="3"/><rect x="72" y="8" width="6" height="62" rx="3"/></g>
      <g stroke="#2b2b2b" stroke-width="1.5">
      <path d="M14 58h22l3 6-3 6H14l-3-6z" fill="#3d8bff"/><path d="M14 46h22l3 6-3 6H14l-3-6z" fill="#ff4d5e"/>
      <path d="M39 58h22l3 6-3 6H39l-3-6z" fill="#ff4d5e"/><path d="M39 46h22l3 6-3 6H39l-3-6z" fill="#3d8bff"/><path d="M39 34h22l3 6-3 6H39l-3-6z" fill="#38c75a"/>
      <path d="M64 58h22l3 6-3 6H64l-3-6z" fill="#38c75a"/></g></svg>`,
  }));
})();
