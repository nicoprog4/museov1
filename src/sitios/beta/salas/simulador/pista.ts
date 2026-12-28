/**
 * La pista. Todo se mide en segmentos: la posición, la velocidad y la distancia a la cámara.
 * A lo ancho, 1 es la mitad de la carretera: x va de -1 (borde izquierdo) a 1 (borde derecho).
 */
export type Tipo = "morral" | "cono" | "llanta";

export interface Objeto {
  z: number;
  x: number;
  tipo: Tipo;
  color: number;
  /** Momento (reloj del juego) en que el carro lo tocó. */
  tocado: number | null;
}

export interface Pista {
  curva: Float32Array;
  alto: Float32Array;
  objetos: Objeto[];
  /** Segmento de la línea de meta. */
  meta: number;
  salida: number;
}

/** Tramos: largo en segmentos, curva (positiva a la derecha) y altura a la que termina. */
const TRAMOS: [number, number, number][] = [
  [110, 0, 0],
  [120, 0.013, 2],
  [70, 0, 5],
  [130, -0.015, 1],
  [70, 0, 0],
  [90, 0.016, 3],
  [110, -0.016, 6],
  [90, 0, 0],
  [150, 0.012, 4],
  [60, 0, 1],
  [120, -0.018, 3],
  [100, 0.014, 7],
  [90, 0, 2],
  [130, -0.012, 0],
  [110, 0.016, 3],
  [162, 0, 0],
];

const CARRILES = [0.5, 0.45, 0.6, 0.55, 0.4, 0.65];
const suave = (t: number) => t * t * (3 - 2 * t);

export function creaPista(corta: boolean): Pista {
  // Con menos movimiento el carro va más despacio: la vuelta es más corta para que dure lo mismo.
  const tramos = corta ? TRAMOS.filter((_, i) => i !== 6 && i !== 8 && i !== 10) : TRAMOS;
  const meta = tramos.reduce((s, t) => s + t[0], 0);
  const total = meta + 420;
  const curva = new Float32Array(total);
  const alto = new Float32Array(total);
  let i = 0;
  let desde = 0;
  for (const [largo, c, hasta] of tramos) {
    for (let n = 0; n < largo; n++, i++) {
      const t = n / largo;
      curva[i] = c * suave(Math.min(1, t / 0.25, (1 - t) / 0.25));
      alto[i] = desde + (hasta - desde) * suave(t);
    }
    desde = hasta;
  }

  const objetos: Objeto[] = [];
  for (let k = 0, z = 96; z < meta - 70; k++, z += 64) {
    // En curva los morrales van por dentro: hay que girar para alcanzarlos.
    const c = curva[z + 6];
    const lado = Math.abs(c) > 0.003 ? Math.sign(c) : k % 2 ? 1 : -1;
    const x = lado * CARRILES[k % CARRILES.length];
    for (let n = 0; n < 2; n++) objetos.push({ z: z + n * 11, x, tipo: "morral", color: k % 3, tocado: null });
    // El obstáculo queda lejos del carril de los morrales: verlo basta para esquivarlo.
    if (k > 0) {
      objetos.push({ z: z + 36, x: lado * -0.4, tipo: k % 2 ? "cono" : "llanta", color: 0, tocado: null });
    }
  }
  return { curva, alto, objetos, meta, salida: 14 };
}
