import { creaPista, type Pista } from "./pista";

/** Distancia de la cámara al carro, en segmentos. */
export const CARRO_Z = 5;
const NORMAL = 50;
const CALMA = 40;
export const SEMAFORO = 3;

export interface Mando {
  /** Punto de la carretera que señala el dedo o el mouse; null si no hay. */
  hacia: number | null;
  /** Teclado: -1, 0 o 1. */
  tecla: number;
}

export interface Juego {
  pista: Pista;
  reducido: boolean;
  /** Reloj del juego: negativo con el semáforo en rojo, 0 en la largada. */
  t: number;
  pos: number;
  v: number;
  x: number;
  vx: number;
  giro: number;
  turbo: number;
  freno: number;
  /** Suavizado de 0 a 1: abre la vista cuando hay turbo. */
  empuje: number;
  morrales: number;
  ultimo: number;
  /** Tiempo final, cuando cruza la meta. */
  final: number | null;
}

export function creaJuego(reducido: boolean): Juego {
  const pista = creaPista(reducido);
  return {
    pista, reducido, t: -SEMAFORO, pos: pista.salida - CARRO_Z - 2, v: 0, x: 0, vx: 0, giro: 0,
    turbo: 0, freno: 0, empuje: 0, morrales: 0, ultimo: -9, final: null,
  };
}

const acerca = (a: number, b: number, k: number) => a + (b - a) * Math.min(1, k);

function paso(j: Juego, m: Mando, dt: number) {
  j.t += dt;
  if (j.t < 0) return;
  const { pista } = j;
  const crucero = j.reducido ? CALMA : NORMAL;

  j.turbo = Math.max(0, j.turbo - dt);
  j.freno = Math.max(0, j.freno - dt);
  const deseada = j.final !== null ? crucero * 0.35 : crucero * (j.freno > 0 ? 0.5 : j.turbo > 0 ? 1.3 : 1);
  j.v = acerca(j.v, deseada, dt * (j.freno > 0 ? 7 : 1.7));
  j.empuje = acerca(j.empuje, j.turbo > 0 ? 1 : 0, dt * 4);

  const antes = j.pos + CARRO_Z;
  j.pos += j.v * dt;
  const ahora = j.pos + CARRO_Z;
  const curva = pista.curva[Math.floor(ahora)] ?? 0;
  const ritmo = Math.min(1, j.v / crucero);

  // Dirección con inercia: el carro busca el dedo como si tuviera un resorte blando.
  if (m.tecla !== 0) j.vx = acerca(j.vx, m.tecla * 1.7 * ritmo, dt * 8);
  else if (m.hacia !== null) j.vx += ((m.hacia - j.x) * 44 * ritmo - j.vx * 11) * dt;
  else j.vx = acerca(j.vx, 0, dt * 5);
  // La curva empuja hacia afuera y, cerca del borde, la pista devuelve el carro.
  j.vx -= curva * j.v * 1.6 * dt;
  const fuera = Math.abs(j.x) - 0.74;
  if (fuera > 0) j.vx -= Math.sign(j.x) * fuera * 22 * dt;
  j.vx = Math.max(-2.6, Math.min(2.6, j.vx));
  j.x += j.vx * dt;
  if (Math.abs(j.x) > 0.98) {
    j.x = Math.sign(j.x) * 0.98;
    j.vx = 0;
  }
  j.giro = acerca(j.giro, Math.max(-1, Math.min(1, j.vx * 0.6 + curva * 30 * ritmo)), dt * 9);

  for (const o of pista.objetos) {
    if (o.tocado !== null || o.z <= antes || o.z > ahora) continue;
    const cerca = Math.abs(o.x - j.x);
    if (o.tipo === "morral" && cerca < 0.36) {
      o.tocado = j.t;
      j.ultimo = j.t;
      j.morrales++;
      j.turbo = 1.1;
      j.freno = 0;
    } else if (o.tipo !== "morral" && cerca < 0.32) {
      o.tocado = j.t;
      j.freno = 0.6;
      j.turbo = 0;
    }
  }
  if (j.final === null && ahora >= pista.meta) j.final = j.t;
}

/** Avanza en pasos cortos para que el juego sea igual a 30, 60 o 120 cuadros. */
export function avanza(j: Juego, m: Mando, dt: number) {
  const n = Math.max(1, Math.ceil(dt * 90));
  for (let i = 0; i < n; i++) paso(j, m, dt / n);
}
