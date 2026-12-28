/** El monoplaza visto desde atrás. Mide 200 de ancho; el piso está en y = 0 y hacia arriba es negativo. */
type Ctx = CanvasRenderingContext2D;

const GOMA = "#16171c";
const AZUL = "#1f3f9a";
const AZUL_LUZ = "#3560d4";
const AZUL_SOMBRA = "#162d72";
const AMARILLO = "#ffc72c";

function forma(c: Ctx, color: string, ...p: number[]) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.fill();
}

function caja(c: Ctx, color: string, x: number, y: number, w: number, h: number, r = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

/** Llanta con canales; `rueda` corre de 0 a 1 y hace girar el dibujo de la goma. */
function llanta(c: Ctx, x: number, y: number, w: number, h: number, rueda: number) {
  caja(c, GOMA, x, y - h, w, h, w * 0.2);
  c.fillStyle = "#2f323b";
  for (let i = 0; i < 4; i++) {
    const t = ((i + rueda) % 4) / 4;
    // Las marcas se juntan arriba y abajo, como en un cilindro.
    const alto = 0.5 - Math.cos(t * Math.PI) * 0.5;
    const grueso = Math.sin(t * Math.PI) * h * 0.07;
    c.fillRect(x + w * 0.14, y - h + alto * h - grueso / 2, w * 0.72, grueso);
  }
  c.fillStyle = "#0b0c0f";
  c.fillRect(x + w * 0.32, y - h + 3, w * 0.05, h - 6);
  c.fillRect(x + w * 0.63, y - h + 3, w * 0.05, h - 6);
}

export interface EstadoCarro {
  x: number;
  y: number;
  /** Ancho en píxeles. */
  ancho: number;
  giro: number;
  rueda: number;
  turbo: number;
  /** Titilar de la llama, de 0 a 1. */
  llama: number;
  freno: boolean;
}

export function pintaCarro(c: Ctx, rotulo: CanvasImageSource, e: EstadoCarro) {
  const g = e.giro;
  c.save();
  c.translate(e.x, e.y);
  c.scale(e.ancho / 200, e.ancho / 200);

  c.fillStyle = "rgba(8,9,20,0.5)";
  c.beginPath();
  c.ellipse(0, -3, 112, 12, 0, 0, 7);
  c.fill();

  // Eje delantero: más lejos, se corre hacia donde gira.
  const dx = g * 24;
  llanta(c, -80 + dx, -15, 25, 36, e.rueda);
  llanta(c, 55 + dx, -15, 25, 36, e.rueda);

  c.rotate(g * 0.045);
  c.transform(1, 0, -g * 0.1, 1, 0, 0);

  // Brazos de la suspensión.
  c.strokeStyle = "#0b0c0f";
  c.lineWidth = 5;
  c.beginPath();
  for (const l of [-1, 1]) {
    c.moveTo(l * 20, -34);
    c.lineTo(l * 66, -26);
    c.moveTo(l * 20, -18);
    c.lineTo(l * 66, -18);
  }
  c.stroke();

  // Pontones y piso.
  forma(c, "#0b0c0f", -58, -8, 58, -8, 50, -15, -50, -15);
  forma(c, AMARILLO, -56, -13, -20, -13, -20, -44, -46, -41);
  forma(c, "#e0a50f", 56, -13, 20, -13, 20, -44, 46, -41);

  // Casco y arco antivuelco, detrás del cubremotor.
  const cx = g * 7;
  c.fillStyle = "#d71920";
  c.beginPath();
  c.arc(cx, -88, 16, 0, 7);
  c.fill();
  c.save();
  c.clip();
  c.fillStyle = "#fff";
  c.fillRect(cx - 18, -92, 36, 7);
  c.fillStyle = AMARILLO;
  c.fillRect(cx - 4, -106, 8, 34);
  c.restore();
  c.strokeStyle = AZUL_LUZ;
  c.lineWidth = 6;
  c.lineJoin = "round";
  c.beginPath();
  c.moveTo(-21, -58);
  c.quadraticCurveTo(-13, -113, 0, -113);
  c.quadraticCurveTo(13, -113, 21, -58);
  c.stroke();

  // Cubremotor.
  forma(c, AZUL, -36, -12, 36, -12, 27, -64, 12, -76, -12, -76, -27, -64);
  forma(c, AZUL_LUZ, -12, -76, -27, -64, -36, -12, -24, -12, -15, -62);
  forma(c, AZUL_SOMBRA, 12, -76, 27, -64, 36, -12, 25, -12, 15, -62);
  forma(c, "#0b0c0f", -25, -9, 25, -9, 18, -34, -18, -34);
  caja(c, e.freno ? "#ff5a4d" : "#8f1116", -7, -30, 14, 9, 2);
  caja(c, "#6d727d", -17, -25, 8, 8, 4);
  caja(c, "#6d727d", 9, -25, 8, 8, 4);

  if (e.turbo > 0.05) {
    const l = 14 + e.llama * 14;
    for (const x of [-13, 13]) {
      forma(c, "#ff7a1f", x - 7, -21, x + 7, -21, x, -21 + l * e.turbo * 1.5);
      forma(c, "#fff0b8", x - 3.5, -21, x + 3.5, -21, x, -21 + l * e.turbo * 0.8);
    }
  }

  llanta(c, -100, 0, 39, 52, e.rueda);
  llanta(c, 61, 0, 39, 52, e.rueda);

  // Alerón.
  caja(c, "#0b0c0f", -22, -56, 5, 24);
  caja(c, "#0b0c0f", 17, -56, 5, 24);
  caja(c, "#0b0c0f", -62, -45, 124, 5);
  forma(c, "#c98f0a", -62, -78, 62, -78, 64, -72, -64, -72);
  caja(c, AMARILLO, -64, -73, 128, 24);
  caja(c, "#e0a50f", -64, -53, 128, 4);
  forma(c, AZUL, -72, -84, -62, -82, -62, -36, -72, -40);
  forma(c, AZUL_SOMBRA, 72, -84, 62, -82, 62, -36, 72, -40);
  c.drawImage(rotulo, -34, -72.5, 68, 20.4);
  c.restore();
}
