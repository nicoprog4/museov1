/**
 * Convierte la foto del morral Tank (azul) en una tela casi blanca lista para pintar.
 * Entrega dos capas del tamaño de la foto:
 *  - `tela`: silueta blanca de lo que se puede pintar (el borde suave de la foto es el recorte).
 *  - `relieve`: va ENCIMA de la pintura. Negro con transparencia = sombra en «multiply»;
 *    blanco con transparencia = brillo; y los herrajes y correas originales, opacos.
 * Así pintar es solo dibujar en el lienzo de abajo: costuras y pliegues nunca se recomponen.
 */
export const FOTO = { src: "/beta/tank.webp", w: 631, h: 616 };

const suave = (a: number, b: number, v: number) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Paneles acolchados de abajo: son tela negra en la foto; también se aclaran. */
const panel = (x: number, y: number) => {
  const derecha = 576 - Math.max(0, y - 470) * 0.12;
  return suave(425, 440, y) * suave(50, 56, x) * (1 - suave(derecha, derecha + 6, x));
};

/** Placa de caucho, broche, manija y cintas: negros con un reflejo azul que no se deben pintar. */
const HERRAJES = [[273, 171, 374, 261], [304, 322, 337, 377], [262, 8, 362, 84], [0, 338, 44, 560], [592, 338, 631, 560]];
const herraje = (x: number, y: number) => HERRAJES.some(([a, b, c, d]) => x >= a && x <= c && y >= b && y <= d);

export function separaCapas(foto: Uint8ClampedArray, w: number, h: number) {
  const tela = new Uint8ClampedArray(foto.length);
  const relieve = new Uint8ClampedArray(foto.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const r = foto[i];
      const g = foto[i + 1];
      const b = foto[i + 2];
      const a = foto[i + 3];
      if (!a) continue;

      // En el borde la foto trae restos del fondo claro: allí no hay brillo y el herraje se oscurece.
      let borde = 255;
      for (let v = -2; v <= 2; v++) {
        for (let u = -2; u <= 2; u++) {
          const xx = x + u;
          const yy = y + v;
          if (xx >= 0 && yy >= 0 && xx < w && yy < h) borde = Math.min(borde, foto[(yy * w + xx) * 4 + 3]);
        }
      }
      const filo = 1 - borde / 255;

      const azul = suave(9, 26, b - r) * (herraje(x, y) ? suave(45, 65, b - r) : 1);
      const cinta = suave(20, 60, r - b);
      const negro = (1 - azul) * (1 - cinta) * panel(x, y);
      const pintable = Math.min(1, azul + negro);

      // Luz de cada tela dividida por su tono medio: 1 es tela lisa, menos es pliegue o costura.
      const luzAzul = (0.25 * r + 0.35 * g + 0.4 * b) / 82;
      const luzNegra = 0.3 + (0.33 * (r + g + b)) / 58;
      const luz = pintable ? (luzAzul * azul + luzNegra * negro) / (azul + negro || 1) : 1;
      const sombra = Math.max(1 - Math.min(1, Math.pow(luz, 0.85)), filo * 0.35) * 0.93;
      // Brillo leve en toda la tela: es lo que deja ver los pliegues debajo de la tinta negra.
      const brillo = (0.11 * suave(0.55, 1.15, luz) + Math.min(0.32, Math.max(0, luz - 1.2) * 0.6)) * (1 - filo);

      tela[i] = 250;
      tela[i + 1] = 249;
      tela[i + 2] = 245;
      tela[i + 3] = a * suave(0, 0.35, pintable);

      // Mezcla herraje opaco (original) con sombra y brillo translúcidos.
      const oscuro = sombra * (1 - brillo);
      const duro = 1 - pintable;
      const alfa = duro + (oscuro + brillo) * pintable;
      if (alfa <= 0) continue;
      const apaga = duro * (1 - filo * 0.75);
      relieve[i] = (r * apaga + (14 * oscuro + 255 * brillo) * pintable) / alfa;
      relieve[i + 1] = (g * apaga + (12 * oscuro + 255 * brillo) * pintable) / alfa;
      relieve[i + 2] = (b * apaga + (34 * oscuro + 255 * brillo) * pintable) / alfa;
      relieve[i + 3] = a * alfa;
    }
  }
  return { tela, relieve };
}
