import { PODIO } from "./sedes";

export interface Punto { x: number; y: number }
interface Lugar { x: number; y: number; escala: number }

export interface Geo {
  W: number;
  H: number;
  vertical: boolean;
  piso: number;
  /** Alto de la prenda protagonista. */
  alto: number;
  /** Alto del pebetero, del piso al borde de la copa. */
  copa: number;
  hilo: string;
  /** Puntos de cada tramo del hilo y su largo acumulado. */
  tramos: { puntos: Punto[]; largos: number[] }[];
  /** Desplazamiento de la cámara en cada vista (índice = vista + 1). */
  camaras: number[];
  prendas: Lugar[][];
  pebeteros: Lugar[][];
  podio: { x: number; ancho: number; escalon: number; arco: number }[];
}

const MUESTRAS = 140;
const VISTAS = [-1, 0, 1, 2, 3];

function tramo(a: Punto, b: Punto, c: Punto, d: Punto) {
  const puntos: Punto[] = [];
  const largos: number[] = [];
  let largo = 0;
  for (let i = 0; i <= MUESTRAS; i++) {
    const t = i / MUESTRAS;
    const u = 1 - t;
    const mezcla = (k: "x" | "y") => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k];
    const p = { x: mezcla("x"), y: mezcla("y") };
    if (i > 0) largo += Math.hypot(p.x - puntos[i - 1].x, p.y - puntos[i - 1].y);
    puntos.push(p);
    largos.push(largo);
  }
  return { puntos, largos };
}

/** Dónde va cada cosa según la pantalla. En vertical la cámara avanza una sede por vez. */
export function calcula(W: number, H: number): Geo {
  const vertical = W < H;
  const piso = Math.round(H * 0.88);
  const techo = 16;
  const util = piso - techo;
  const alto = vertical ? Math.min(util - 64, W * 1.24) : Math.min(util * 0.92, W * 0.62);
  const copa = vertical ? Math.min(120, util * 0.23) : Math.min(140, util * 0.24);

  const xs = vertical ? [0.8, 1.54, 2.28] : [0.23, 0.55, 0.84];
  const camaras = vertical ? [0, 0.67, 1.41, 2.15, 2.15].map((c) => c * W) : [0, 0, 0, 0, 0];
  const bases = xs.map((x) => ({ x: x * W, y: piso + 10 - copa }));

  const salida = { x: Math.max(50, W * (vertical ? 0.14 : 0.06)), y: piso - copa * (vertical ? 1.5 : 0.9) };
  const nudos = [salida, ...bases];
  const k = copa * 1.7;
  const tramos = [0, 1, 2].map((i) => {
    const a = nudos[i];
    const d = nudos[i + 1];
    const dx = (d.x - a.x) * 0.42;
    return tramo(a, { x: a.x + dx, y: a.y - k }, { x: d.x - dx, y: d.y + k }, d);
  });
  const hilo = nudos.slice(1).reduce((ruta, d, i) => {
    const a = nudos[i];
    const dx = (d.x - a.x) * 0.42;
    return `${ruta}C${a.x + dx} ${a.y - k} ${d.x - dx} ${d.y + k} ${d.x} ${d.y}`;
  }, `M${salida.x} ${salida.y}`);

  // Podio: Tokio al centro y más alto, en orden de fecha de izquierda a derecha.
  const paso = vertical ? W * 0.315 : Math.min(W * 0.19, alto * 0.48);
  const libre = (util - copa * 0.25 - 34 - (vertical ? 0 : 20)) / 1.42;
  const altoPodio = Math.min(libre, vertical ? (W * 0.35) / 0.62 : alto * 0.62);
  const podio = [0, 1, 2].map((i) => {
    const escalon = [0.2, 0.36, 0.12][i] * altoPodio + copa * 0.25;
    return { x: W * 0.5 + (i - 1) * paso, ancho: paso - 6, escalon, arco: altoPodio * 1.06 };
  });

  const prendas = VISTAS.map((v, iv) =>
    [0, 1, 2].map((i): Lugar => {
      const cam = camaras[iv];
      if (v === PODIO) return { x: cam + podio[i].x, y: piso - podio[i].escalon, escala: altoPodio / alto };
      if (v === i) return { x: cam + W / 2, y: piso + 6, escala: 1 };
      if (vertical) {
        if (v === -1 && i === 0) return { x: W * 0.5, y: piso + 4, escala: 0.9 };
        return { x: bases[i].x + W * (i < v ? -0.45 : 0.12), y: piso, escala: 0.6 };
      }
      if (v === -1) return { x: bases[i].x + W * [0.055, 0.055, 0.03][i], y: piso, escala: 0.68 };
      return { x: W * [0.12, 0.78, 0.92][i], y: piso, escala: 0.46 };
    }),
  );
  const pebeteros = VISTAS.map((v, iv) =>
    bases.map((b, i): Lugar =>
      v === PODIO ? { x: camaras[iv] + podio[i].x, y: piso + 10, escala: 0.62 } : { x: b.x, y: piso + 10, escala: 1 },
    ),
  );
  return { W, H, vertical, piso, alto, copa, hilo, tramos, camaras, prendas, pebeteros, podio };
}

/** Punto del hilo para un avance de 0 (salida) a 3 (última sede). */
export function enHilo({ tramos }: Geo, avance: number): Punto {
  const n = Math.min(2, Math.max(0, Math.floor(avance)));
  const { puntos, largos } = tramos[n];
  const meta = Math.min(1, Math.max(0, avance - n)) * largos[MUESTRAS];
  let i = 1;
  while (i < MUESTRAS && largos[i] < meta) i++;
  const t = (meta - largos[i - 1]) / (largos[i] - largos[i - 1] || 1);
  const a = puntos[i - 1];
  const b = puntos[i];
  return { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
}

/** Avance del punto del tramo n más cercano a la mano. */
export function proyecta({ tramos }: Geo, n: number, x: number, y: number): number {
  const { puntos, largos } = tramos[n];
  let mejor = 0;
  let menor = Infinity;
  puntos.forEach((p, i) => {
    // Pesa más lo horizontal: así la llama no salta aunque la mano suba o baje.
    const d = (p.x - x) ** 2 + ((p.y - y) * 0.4) ** 2;
    if (d < menor) {
      menor = d;
      mejor = i;
    }
  });
  return n + largos[mejor] / largos[MUESTRAS];
}

const PUNTADA = 15;
const HUECO = 9;
/** Guiones de la costura hasta el avance dado; el resto queda sin coser. */
export function costura({ tramos }: Geo, avance: number): string {
  let largo = 0;
  tramos.forEach(({ largos }, i) => {
    largo += Math.min(1, Math.max(0, avance - i)) * largos[MUESTRAS];
  });
  const guiones: number[] = [];
  while (largo > 0) {
    guiones.push(Math.min(PUNTADA, largo), HUECO);
    largo -= PUNTADA + HUECO;
  }
  if (!guiones.length) return "0 99999";
  guiones[guiones.length - 1] = 99999;
  return guiones.map((g) => g.toFixed(1)).join(" ");
}
