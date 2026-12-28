/** Dibujos que se repiten en la pista: se pintan una vez en un lienzo aparte y luego se copian. */
export interface Dibujo {
  lienzo: HTMLCanvasElement;
  /** Ancho en medias carreteras. */
  ancho: number;
}

export interface Dibujos {
  morral: Dibujo[];
  cono: Dibujo;
  llanta: Dibujo;
  vallas: Dibujo[];
  flecha: [Dibujo, Dibujo];
  palma: Dibujo;
  arbol: Dibujo;
  tribuna: Dibujo;
  arco: Dibujo;
  arcoMeta: Dibujo;
  rotulo: HTMLCanvasElement;
}

type Ctx = CanvasRenderingContext2D;
type Letras = [base: string, primeraO: string, ultimaO: string];
const ROJO = "#d71920";
const GRIS = "#d5d5d1";
const TINTA = "#111111";
const POSTE = "#2a2a2a";

function hace(ancho: number, w: number, h: number, pinta: (c: Ctx) => void): Dibujo {
  const lienzo = document.createElement("canvas");
  lienzo.width = w;
  lienzo.height = h;
  const c = lienzo.getContext("2d");
  if (c) pinta(c);
  return { lienzo, ancho };
}

function forma(c: Ctx, color: string, ...p: number[]) {
  c.fillStyle = color;
  c.beginPath();
  for (let i = 0; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]);
  c.fill();
}

function caja(c: Ctx, color: string, x: number, y: number, w: number, h: number, r: number | number[] = 0) {
  c.fillStyle = color;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

/** TOTTO centrado en (x, y) con el ancho dado; las dos O llevan color. */
function totto(c: Ctx, letra: string, x: number, y: number, ancho: number, [base, o1, o2]: Letras) {
  c.save();
  c.font = `600 100px ${letra}`;
  c.textBaseline = "alphabetic";
  c.textAlign = "left";
  const k = ancho / c.measureText("TOTTO").width;
  c.translate(x - ancho / 2, y + 36 * k);
  c.scale(k, k);
  let dx = 0;
  [..."TOTTO"].forEach((l, i) => {
    c.fillStyle = i === 1 ? o1 : i === 4 ? o2 : base;
    c.fillText(l, dx, 0);
    dx += c.measureText(l).width;
  });
  c.restore();
}

function morral(cuerpo: string, bolsillo: string, cierre: string) {
  return hace(0.34, 160, 190, (c) => {
    c.lineWidth = 11;
    c.strokeStyle = TINTA;
    c.beginPath();
    c.arc(80, 34, 22, Math.PI, 0);
    c.stroke();
    caja(c, TINTA, 8, 84, 144, 84, 22);
    caja(c, cuerpo, 20, 28, 120, 152, [54, 54, 20, 20]);
    caja(c, bolsillo, 20, 104, 120, 76, [10, 10, 20, 20]);
    c.setLineDash([9, 5]);
    c.lineWidth = 7;
    c.strokeStyle = cierre;
    c.beginPath();
    c.moveTo(26, 104);
    c.lineTo(134, 104);
    c.stroke();
    c.setLineDash([]);
    caja(c, cierre, 44, 100, 12, 30, 5);
    caja(c, "#fff", 50, 58, 60, 24, 5);
  });
}

function valla(letra: string, fondo: string, colores: Letras) {
  return hace(1.7, 480, 290, (c) => {
    caja(c, POSTE, 92, 170, 18, 120);
    caja(c, POSTE, 370, 170, 18, 120);
    caja(c, POSTE, 0, 0, 480, 184, 6);
    caja(c, fondo, 12, 12, 456, 160, 2);
    totto(c, letra, 240, 92, 390, colores);
  });
}

function flecha(derecha: boolean) {
  return hace(0.95, 260, 170, (c) => {
    if (!derecha) {
      c.translate(260, 0);
      c.scale(-1, 1);
    }
    caja(c, POSTE, 50, 90, 12, 80);
    caja(c, POSTE, 198, 90, 12, 80);
    caja(c, "#fff", 0, 0, 260, 104, 6);
    for (const x of [26, 100, 174]) forma(c, ROJO, x, 14, x + 26, 14, x + 60, 52, x + 26, 90, x, 90, x + 34, 52);
  });
}

function arco(letra: string, meta: boolean) {
  return hace(3, 1200, 620, (c) => {
    for (const x of [18, 1134]) {
      caja(c, POSTE, x, 60, 48, 560);
      for (let y = 220, k = 0; y < 620; y += 50, k++) caja(c, k % 2 ? "#fff" : ROJO, x + 6, y, 36, 50);
    }
    caja(c, POSTE, 0, 20, 1200, 190, 8);
    if (meta) {
      for (let f = 0; f < 4; f++)
        for (let k = 0; k < 29; k++) caja(c, (f + k) % 2 ? TINTA : "#fff", 20 + k * 40, 35 + f * 40, 40, 40);
      caja(c, "#fff", 330, 35, 540, 160);
      totto(c, letra, 600, 115, 440, [ROJO, ROJO, ROJO]);
      return;
    }
    caja(c, ROJO, 14, 34, 1172, 162);
    totto(c, letra, 600, 115, 520, ["#fff", "#fff", "#fff"]);
    for (const lado of [40, 940])
      for (let k = 0; k < 4; k++) {
        const x = lado + k * 54;
        forma(c, "#fff", x, 60, x + 24, 60, x + 50, 115, x + 24, 170, x, 170, x + 26, 115);
      }
  });
}

function hojas(c: Ctx, color: string, circulos: number[][]) {
  c.fillStyle = color;
  for (const [x, y, r] of circulos) {
    c.beginPath();
    c.arc(x, y, r, 0, 7);
    c.fill();
  }
}

function tribuna(letra: string) {
  return hace(3.6, 900, 380, (c) => {
    caja(c, POSTE, 0, 70, 900, 310);
    const gente = [ROJO, "#fff", GRIS, "#8b8b87", TINTA];
    for (let f = 0; f < 4; f++) {
      caja(c, f % 2 ? "#4a4a48" : "#424240", 20, 104 + f * 56, 860, 56);
      for (let k = 0; k < 26; k++) {
        const q = (k * 7 + f * 11) % 13;
        if (q > 10) continue;
        const x = 44 + k * 32 + (f % 2) * 12;
        caja(c, gente[q % 5], x - 12, 134 + f * 56, 24, 26, [9, 9, 0, 0]);
        hojas(c, q % 3 ? "#c98a62" : "#7a4a33", [[x, 126 + f * 56, 9]]);
      }
    }
    caja(c, ROJO, 0, 326, 900, 54);
    for (let k = 0; k < 4; k++) totto(c, letra, 125 + k * 217, 353, 116, ["#fff", "#fff", "#fff"]);
    caja(c, GRIS, 0, 48, 900, 28);
    for (const x of [30, 440, 852]) caja(c, POSTE, x, 70, 14, 60);
  });
}

export function creaDibujos(letra: string): Dibujos {
  return {
    morral: Array.from({ length: 3 }, () => morral(ROJO, "#b3131b", "#fff")),
    cono: hace(0.3, 120, 140, (c) => {
      caja(c, TINTA, 4, 118, 112, 20, 6);
      forma(c, TINTA, 50, 4, 70, 4, 100, 122, 20, 122);
      forma(c, "#fff", 41, 40, 79, 40, 86, 68, 34, 68);
      forma(c, "#fff", 29, 88, 91, 88, 95, 104, 25, 104);
    }),
    // Tres llantas apiladas, con franjas como en las barreras.
    llanta: hace(0.44, 180, 150, (c) => {
      [100, 54, 8].forEach((y, i) => {
        caja(c, "#0d0e12", 6, y, 168, 46, 20);
        caja(c, i % 2 ? GRIS : "#fff", 16, y + 13, 148, 18, 8);
        caja(c, "#0d0e12", 62, y + 13, 10, 18);
        caja(c, "#0d0e12", 112, y + 13, 10, 18);
      });
    }),
    vallas: [
      valla(letra, ROJO, ["#fff", "#fff", "#fff"]),
      valla(letra, TINTA, ["#fff", "#fff", "#fff"]),
      valla(letra, "#fff", [ROJO, ROJO, ROJO]),
    ],
    flecha: [flecha(false), flecha(true)],
    // Palma de cera: tronco largo y claro.
    palma: hace(0.9, 220, 460, (c) => {
      forma(c, "#d9c9b0", 104, 90, 116, 90, 121, 460, 99, 460);
      for (let y = 120; y < 460; y += 26) caja(c, "#9d8a78", 101, y, 18, 4);
      c.strokeStyle = "#5d665b";
      c.lineCap = "round";
      c.lineWidth = 15;
      for (const [x, y] of [[14, 118], [30, 48], [82, 14], [140, 14], [190, 48], [206, 118], [56, 142], [164, 142]]) {
        c.beginPath();
        c.moveTo(110, 88);
        c.quadraticCurveTo((x + 110) / 2, y - 26, x, y);
        c.stroke();
      }
    }),
    arbol: hace(1.3, 260, 300, (c) => {
      caja(c, "#4a4a48", 120, 180, 20, 120);
      hojas(c, "#5d665b", [[130, 84, 78], [72, 148, 62], [188, 148, 62], [130, 168, 60]]);
      hojas(c, "#707a6d", [[108, 66, 44], [58, 132, 32], [170, 128, 34]]);
    }),
    tribuna: tribuna(letra),
    arco: arco(letra, false),
    arcoMeta: arco(letra, true),
    rotulo: hace(1, 300, 90, (c) => {
      caja(c, "#fff", 0, 0, 300, 90, 20);
      caja(c, TINTA, 6, 6, 288, 78, 15);
      totto(c, letra, 150, 45, 236, ["#fff", "#fff", "#fff"]);
    }).lienzo,
  };
}
