// ── Frutas dibujadas con carita (las usan "Frutas que se juntan" y "Fichas iguales") ──
const FRUTAS = [
  { n: { es: "Cereza", en: "Cherry", pt: "Cereja" }, c: "#e8213a", tallo: true },
  { n: { es: "Frutilla", en: "Strawberry", pt: "Morango" }, c: "#ff3b5c", semillas: true, hojas: true },
  { n: { es: "Uva", en: "Grape", pt: "Uva" }, c: "#9b51ff", tallo: true },
  { n: { es: "Mandarina", en: "Tangerine", pt: "Tangerina" }, c: "#ffb020", hoja: true },
  { n: { es: "Naranja", en: "Orange", pt: "Laranja" }, c: "#ff7a10", hoja: true, poros: true },
  { n: { es: "Manzana", en: "Apple", pt: "Maçã" }, c: "#ff3a3a", tallo: true, hoja: true },
  { n: { es: "Pera", en: "Pear", pt: "Pera" }, c: "#bfe03a", tallo: true },
  { n: { es: "Durazno", en: "Peach", pt: "Pêssego" }, c: "#ffa07a", hoja: true },
  { n: { es: "Ananá", en: "Pineapple", pt: "Abacaxi" }, c: "#ffcf2e", corona: true, rombos: true },
  { n: { es: "Melón", en: "Melon", pt: "Melão" }, c: "#a8e05f", red: true },
  { n: { es: "Sandía", en: "Watermelon", pt: "Melancia" }, c: "#2fb24a", rayas: true },
];

function dibujarFruta(ctx, x, y, r, nivel, conCara = true) {
  const f = FRUTAS[nivel];
  ctx.save();
  // tallo y hojas (atrás)
  if (f.tallo) {
    ctx.strokeStyle = "#6b3e1f";
    ctx.lineWidth = Math.max(1.5, r * 0.12);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y - r * 0.85);
    ctx.quadraticCurveTo(x + r * 0.1, y - r * 1.2, x + r * 0.25, y - r * 1.3);
    ctx.stroke();
  }
  if (f.hoja) {
    ctx.fillStyle = "#3fbf4a";
    ctx.beginPath();
    ctx.ellipse(x + r * 0.32, y - r * 0.98, r * 0.3, r * 0.14, -0.5, 0, 7);
    ctx.fill();
  }
  if (f.hojas || f.corona) {
    ctx.fillStyle = f.corona ? "#2e9e45" : "#3fbf4a";
    const n = f.corona ? 5 : 4, alto = f.corona ? 0.75 : 0.35;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.42;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 0.25 - r * 0.12, y - r * 0.82);
      ctx.lineTo(x + Math.cos(a) * r * (0.6 + alto), y - r * 0.8 + Math.sin(a) * r * alto);
      ctx.lineTo(x + Math.cos(a) * r * 0.25 + r * 0.12, y - r * 0.82);
      ctx.fill();
    }
  }
  // cuerpo
  ctx.beginPath();
  if (f.semillas) {
    // frutilla: forma de corazón invertido
    ctx.moveTo(x, y + r);
    ctx.bezierCurveTo(x - r * 1.25, y + r * 0.1, x - r * 0.95, y - r * 1.05, x, y - r * 0.8);
    ctx.bezierCurveTo(x + r * 0.95, y - r * 1.05, x + r * 1.25, y + r * 0.1, x, y + r);
  } else ctx.arc(x, y, r, 0, Math.PI * 2);
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, Util.tono(f.c, 0.35));
  g.addColorStop(0.6, f.c);
  g.addColorStop(1, Util.tono(f.c, -0.25));
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = Math.max(1.5, r * 0.07);
  ctx.strokeStyle = Util.tono(f.c, -0.5);
  ctx.stroke();
  ctx.save();
  ctx.clip();
  // dibujos de la cáscara
  if (f.rayas) {
    ctx.strokeStyle = Util.tono(f.c, -0.4);
    ctx.lineWidth = r * 0.16;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * r * 0.42, y - r);
      ctx.quadraticCurveTo(x + i * r * 0.55, y, x + i * r * 0.42, y + r);
      ctx.stroke();
    }
  }
  if (f.red) {
    ctx.strokeStyle = "rgba(255,255,255,.45)";
    ctx.lineWidth = r * 0.04;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(x - r + i * r * 0.4, y - r); ctx.lineTo(x + r + i * r * 0.4, y + r); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + r + i * r * 0.4, y - r); ctx.lineTo(x - r + i * r * 0.4, y + r); ctx.stroke();
    }
  }
  if (f.rombos) {
    ctx.strokeStyle = Util.tono(f.c, -0.3);
    ctx.lineWidth = r * 0.05;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath(); ctx.moveTo(x - r + i * r * 0.45, y - r); ctx.lineTo(x + r + i * r * 0.45, y + r); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + r + i * r * 0.45, y - r); ctx.lineTo(x - r + i * r * 0.45, y + r); ctx.stroke();
    }
  }
  if (f.semillas) {
    ctx.fillStyle = "#ffe27a";
    for (let i = 0; i < 9; i++) {
      const a = i * 2.4, d = r * (0.25 + (i % 3) * 0.2);
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * d, y + r * 0.15 + Math.sin(a) * d * 0.8, r * 0.05, r * 0.08, 0, 0, 7);
      ctx.fill();
    }
  }
  if (f.poros) {
    ctx.fillStyle = "rgba(0,0,0,.08)";
    for (let i = 0; i < 14; i++) {
      const a = i * 2.1, d = r * (0.2 + (i % 4) * 0.2);
      ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.03, 0, 7); ctx.fill();
    }
  }
  ctx.restore();
  // brillo
  ctx.fillStyle = "rgba(255,255,255,.55)";
  ctx.beginPath();
  ctx.ellipse(x - r * 0.42, y - r * 0.42, r * 0.22, r * 0.12, -0.7, 0, 7);
  ctx.fill();
  // carita
  if (conCara && r > 7) {
    const ey = y + r * 0.08, ex = r * 0.28;
    ctx.fillStyle = "#2b1a2e";
    ctx.beginPath(); ctx.ellipse(x - ex, ey, r * 0.08, r * 0.11, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + ex, ey, r * 0.08, r * 0.11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x - ex + r * 0.03, ey - r * 0.04, r * 0.03, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x + ex + r * 0.03, ey - r * 0.04, r * 0.03, 0, 7); ctx.fill();
    ctx.strokeStyle = "#2b1a2e";
    ctx.lineWidth = Math.max(1, r * 0.06);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(x, ey + r * 0.12, r * 0.13, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,120,150,.45)";
    ctx.beginPath(); ctx.ellipse(x - r * 0.48, ey + r * 0.16, r * 0.12, r * 0.07, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x + r * 0.48, ey + r * 0.16, r * 0.12, r * 0.07, 0, 0, 7); ctx.fill();
  }
  ctx.restore();
}
