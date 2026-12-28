/** Cielo gris claro en franjas planas y los cerros de Bogotá en silueta. */

const FRANJAS: [number, string][] = [
  [0, "#dfe2e4"],
  [0.45, "#e8eaeb"],
  [0.75, "#f1f2f2"],
];

/** Perfil de los cerros en una franja de 1000 de ancho que se repite: [x, altura]. */
const LEJOS = [0, 60, 60, 84, 120, 78, 190, 118, 250, 104, 320, 150, 372, 138, 430, 96, 520, 110, 600, 74, 690, 122, 760, 112, 850, 82, 930, 98, 1000, 60];
const CERCA = [0, 40, 70, 52, 130, 98, 176, 142, 200, 150, 222, 148, 262, 112, 320, 88, 380, 118, 420, 168, 440, 174, 462, 166, 520, 116, 600, 70, 680, 54, 760, 78, 830, 66, 920, 34, 1000, 40];
/** Edificios: [x, ancho, alto]. */
const CIUDAD = [
  [16, 26, 34], [46, 18, 52], [70, 30, 28], [300, 22, 44], [326, 16, 66], [346, 34, 38], [560, 28, 40], [592, 20, 78],
  [616, 34, 46], [654, 18, 58], [676, 30, 34], [720, 24, 50], [748, 40, 30], [880, 22, 46], [906, 30, 62], [940, 26, 36],
];

interface Formas {
  lejos: Path2D;
  cerca: Path2D;
  ciudad: Path2D;
  ventanas: Path2D;
}
let formas: Formas | null = null;

function perfil(puntos: number[]) {
  const f = new Path2D();
  f.moveTo(0, 0);
  for (let i = 0; i < puntos.length; i += 2) f.lineTo(puntos[i], -puntos[i + 1]);
  f.lineTo(1001, 0);
  return f;
}

function creaFormas(): Formas {
  const cerca = perfil(CERCA);
  // Monserrate con su iglesia y Guadalupe con su estatua.
  cerca.rect(190, -160, 22, 14);
  cerca.rect(192, -172, 6, 14);
  cerca.moveTo(191, -172);
  cerca.lineTo(199, -172);
  cerca.lineTo(195, -181);
  cerca.rect(438, -192, 4, 22);
  cerca.rect(432, -188, 16, 3);
  const ciudad = new Path2D();
  const ventanas = new Path2D();
  CIUDAD.forEach(([x, w, h], i) => {
    ciudad.rect(x, -h, w, h);
    for (let y = 8; y < h - 8; y += 9)
      for (let k = 4; k < w - 5; k += 7) if ((k * 3 + y * 5 + i) % 4 < 2) ventanas.rect(x + k, -h + y, 3, 4);
  });
  return { lejos: perfil(LEJOS), cerca, ciudad, ventanas };
}

function repite(c: CanvasRenderingContext2D, f: Path2D[], colores: string[], y: number, k: number, corre: number, W: number) {
  const ancho = 1000 * k;
  for (let x = -(((corre % ancho) + ancho) % ancho); x < W; x += ancho) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    f.forEach((forma, i) => {
      c.fillStyle = colores[i];
      c.fill(forma, "nonzero");
    });
    c.restore();
  }
}

/** `rumbo` crece con las curvas y desplaza cada capa a distinta velocidad. */
export function pintaPaisaje(c: CanvasRenderingContext2D, W: number, y0: number, rumbo: number) {
  formas ??= creaFormas();
  FRANJAS.forEach(([desde, color], i) => {
    const arriba = Math.floor(desde * y0);
    const abajo = Math.ceil((FRANJAS[i + 1]?.[0] ?? 1) * y0);
    c.fillStyle = color;
    c.fillRect(0, arriba, W, abajo - arriba + 1);
  });

  const k = Math.max(0.62, Math.min(1.5, y0 / 300));

  repite(c, [formas.lejos], ["#c9cdcf"], y0 + 1, k * 1.15, 300 + rumbo * 90, W);
  repite(c, [formas.cerca], ["#a4a9ab"], y0 + 1, k * 0.95, 120 + rumbo * 150, W);
  repite(c, [formas.ciudad, formas.ventanas], ["#7e8385", "#e8eaeb"], y0 + 1, k * 0.8, rumbo * 210, W);
}
