/** Llama de lenguas planas, como un bordado vivo. Los colores se leen sobre cualquier fondo. */
const CAPAS = [
  { color: "#d71920", talla: 1 },
  { color: "#ff7a1a", talla: 0.76 },
  { color: "#ffc72c", talla: 0.54 },
  { color: "#fff6d6", talla: 0.28 },
];

export const LIENZO = { ancho: 150, alto: 170, base: 142 };

export interface Chispa { x: number; y: number; vx: number; vy: number; vida: number }

function lengua(ctx: CanvasRenderingContext2D, x: number, w: number, h: number, punta: number) {
  ctx.moveTo(x, 0);
  ctx.bezierCurveTo(x - w * 0.62, 0, x - w * 0.66, -h * 0.36, x - w * 0.3 + punta * 0.3, -h * 0.58);
  ctx.bezierCurveTo(x - w * 0.1 + punta * 0.5, -h * 0.72, x + punta * 0.8, -h * 0.82, x + punta, -h);
  ctx.bezierCurveTo(x + w * 0.16 + punta * 0.8, -h * 0.7, x + w * 0.66 + punta * 0.2, -h * 0.5, x + w * 0.5, -h * 0.2);
  ctx.bezierCurveTo(x + w * 0.4, -h * 0.05, x + w * 0.2, 0, x, 0);
}

/** `viento` va de -1 a 1: hacia dónde se acuesta la llama. */
export function dibujaLlama(ctx: CanvasRenderingContext2D, t: number, viento: number, chispas: Chispa[], semilla = 0) {
  ctx.clearRect(0, 0, LIENZO.ancho, LIENZO.alto);
  ctx.save();
  ctx.translate(LIENZO.ancho / 2, LIENZO.base);
  const s = t + semilla * 7.3;
  for (const { color, talla } of CAPAS) {
    const r = 1 - talla;
    const h = 96 * talla * (1 + 0.07 * Math.sin(s * 7 + r * 3) + 0.04 * Math.sin(s * 13.7)) * (1 - Math.abs(viento) * 0.16);
    const w = 56 * talla * (1 + 0.05 * Math.sin(s * 9 + 1));
    const punta = (Math.sin(s * 4.6 + r * 4) * 8 + viento * 52) * talla;
    ctx.beginPath();
    lengua(ctx, 0, w, h, punta);
    // Dos lenguas menores a los lados: abren la silueta.
    if (talla > 0.5) {
      lengua(ctx, -w * 0.26, w * 0.5, h * (0.6 + 0.1 * Math.sin(s * 6.2)), punta * 0.5 - 9 * talla);
      lengua(ctx, w * 0.27, w * 0.48, h * (0.66 + 0.1 * Math.sin(s * 5.1 + 2)), punta * 0.55 + 9 * talla);
    }
    ctx.fillStyle = color;
    ctx.fill();
  }
  for (const c of chispas) {
    ctx.fillStyle = c.vida > 0.5 ? "#ff7a1a" : "#d71920";
    ctx.beginPath();
    ctx.arc(c.x, c.y, 2.6 * c.vida + 0.4, 0, 7);
    ctx.fill();
  }
  ctx.restore();
}

/** Mueve las chispas y agrega nuevas, hasta 18 por llama. */
export function mueveChispas(chispas: Chispa[], dt: number, viento: number) {
  for (let i = chispas.length - 1; i >= 0; i--) {
    const c = chispas[i];
    c.vida -= dt * 1.1;
    c.x += (c.vx + viento * 70) * dt;
    c.y += c.vy * dt;
    if (c.vida <= 0) chispas.splice(i, 1);
  }
  if (chispas.length < 18 && Math.random() < dt * (9 + Math.abs(viento) * 30)) {
    chispas.push({ x: (Math.random() - 0.5) * 34, y: -40 - Math.random() * 30, vx: (Math.random() - 0.5) * 26, vy: -60 - Math.random() * 45, vida: 1 });
  }
}
