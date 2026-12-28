import type { Color, Op, Sello } from "./formas";

/** Alto del morral cuando el ancho es 1. */
export const ALTO = 616 / 631;
/** Centro de la placa de caucho: varias composiciones nacen de ahí. */
const PLACA: [number, number] = [0.508, 0.352];

const PALETAS: Color[][] = [
  ["azul", "amarillo", "rojo", "blanco"],
  ["rojo", "blanco", "amarillo", "tinta"],
  ["amarillo", "rojo", "azul", "blanco"],
  ["blanco", "tinta", "rojo", "amarillo"],
  ["tinta", "amarillo", "blanco", "rojo"],
  ["blanco", "rojo", "azul", "amarillo"],
];
const FORMAS: Sello[] = ["flor", "rayo", "rueda", "onda", "estrella"];

const azar = (a: number, b: number) => a + Math.random() * (b - a);
const uno = <T,>(lista: readonly T[]) => lista[Math.floor(Math.random() * lista.length)];
const mezcla = <T,>(lista: readonly T[]) => {
  const l = [...lista];
  for (let i = l.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [l[i], l[j]] = [l[j], l[i]];
  }
  return l;
};
/** Parejas que no se distinguen bien una sobre otra. */
const opaca = (a: Color, b: Color) =>
  a === b || [a, b].sort().join() === "amarillo,blanco" || [a, b].sort().join() === "azul,tinta";
const sobre = (fondo: Color, paleta: Color[], i = Math.floor(Math.random() * 8)) => {
  const sirven = paleta.filter((c) => !opaca(c, fondo));
  return sirven[i % sirven.length];
};
const sello = (f: Sello, c: Color, x: number, y: number, r: number, a = 0): Op => ({ t: "sello", f, c, x, y, r, a });

/** Damero con un sello en cada cuadro. */
function reticula(p: Color[]): Op[] {
  const ops: Op[] = [{ t: "fondo", c: p[0] }];
  const formas = mezcla(FORMAS).slice(0, 3);
  const n = uno([5, 6]);
  const l = 1 / n;
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const c = p[(i + j * 2) % 3];
      const [x, y] = [i * l, j * l];
      if (c !== p[0]) ops.push({ t: "bloque", c, p: [[x, y], [x + l + 0.002, y], [x + l + 0.002, y + l + 0.002], [x, y + l + 0.002]] });
      ops.push(sello(formas[(i + j) % 3], sobre(c, p, i + j), x + l / 2, y + l / 2, l * 0.41, ((i + j) % 2 ? 1 : -1) * 0.14));
    }
  }
  return ops;
}

/** Franjas onduladas de brocha gruesa y filas de flores o estrellas. */
function olas(p: Color[]): Op[] {
  const ops: Op[] = [{ t: "fondo", c: p[0] }];
  const alto = 0.122;
  const amplitud = azar(0.022, 0.04);
  const vueltas = uno([2, 2.5, 3]);
  const y0 = (x: number, j: number) => j * alto + 0.05 + Math.sin(x * Math.PI * 2 * vueltas) * amplitud;
  const adorno = uno(["flor", "estrella", "punto"] as const);
  for (let j = 0; j < 8; j++) {
    const c = p[j % p.length];
    ops.push({ t: "trazo", c, g: alto * 1.12, p: Array.from({ length: 36 }, (_, i) => [i / 34 - 0.03, y0(i / 34 - 0.03, j)]) });
  }
  for (let j = 1; j < 8; j += 2) {
    const c = sobre(p[j % p.length], p, j);
    for (let i = 0; i < 9; i++) {
      const x = (i + 0.5) / 9;
      ops.push(sello(adorno, c, x, y0(x, j), adorno === "punto" ? 0.018 : 0.045, i * 0.5));
    }
  }
  return ops;
}

/**
 * Rayos que salen de la placa, con anillos de sellos alrededor.
 * Los rayos nunca son rojos: con blanco recordarían la bandera imperial japonesa.
 */
function sol(paleta: Color[]): Op[] {
  const p = [...paleta.filter((c) => c !== "rojo"), "rojo" as const];
  const ops: Op[] = [{ t: "fondo", c: p[0] }];
  const rayos = uno([12, 14, 16]);
  const franja = sobre(p[0], p.slice(0, -1), 0);
  const [cx, cy] = PLACA;
  const paso = Math.PI / rayos;
  for (let i = 0; i < rayos; i++) {
    const a = i * 2 * paso - paso / 2;
    ops.push({ t: "bloque", c: franja, p: [[cx, cy], [cx + Math.cos(a) * 1.2, cy + Math.sin(a) * 1.2], [cx + Math.cos(a + paso) * 1.2, cy + Math.sin(a + paso) * 1.2]] });
  }
  const resto = p.filter((c) => c !== p[0] && c !== franja);
  const [f1, f2] = mezcla<Sello>(["flor", "estrella", "rueda"]);
  for (const [radio, n, f, r, c] of [
    [0.265, 10, f1, 0.058, resto[0]],
    [0.46, 16, f2, 0.075, resto[1] ?? resto[0]],
    [0.65, 22, f1, 0.07, resto[0]],
  ] as const) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2;
      const [x, y] = [cx + Math.cos(a) * radio, cy + Math.sin(a) * radio];
      if (x < -0.05 || x > 1.05 || y < -0.05 || y > ALTO + 0.05) continue;
      ops.push(sello("punto", p[0], x, y, r * 1.14), sello(f, c === p[0] ? franja : c, x, y, r * 0.92, a + Math.PI / 2));
    }
  }
  return ops;
}

/** Mitad izquierda libre, mitad derecha en espejo. */
function espejo(p: Color[]): Op[] {
  const ops: Op[] = [{ t: "fondo", c: p[0] }];
  const eje = PLACA[0];
  const colores = [0, 1, 2].map((i) => sobre(p[0], p, i));
  const dobla = (f: Sello, c: Color, x: number, y: number, r: number, a: number) =>
    ops.push(sello(f, c, eje - x, y, r, a), sello(f, c, eje + x, y, r, -a));
  const alza = azar(0.05, 0.11);
  for (const [k, y] of [0.27, 0.5, 0.74, 0.96].entries()) {
    for (const lado of [-1, 1]) {
      ops.push({
        t: "trazo",
        c: colores[k % 3],
        g: 0.055,
        p: Array.from({ length: 22 }, (_, i) => [eje + (lado * i) / 40, y - Math.sin((i / 21) * Math.PI * 1.7) * alza]),
      });
    }
  }
  // Sin ruedas arriba (parecerían ojos) ni rayos (no son simétricos).
  const [f0, f1] = mezcla<Sello>(["flor", "estrella"]);
  const f = [f0, f1, "onda", f1, f0] as const;
  const giro = azar(-0.3, 0.3);
  dobla(f[0], colores[1], 0.215, 0.62, 0.095, giro);
  dobla(f[1], colores[2], 0.2, 0.3, 0.072, -giro);
  dobla(f[2], colores[0], 0.2, 0.86, 0.09, giro);
  dobla(f[3], colores[0], 0.36, 0.45, 0.062, giro);
  dobla(f[1], colores[1], 0.37, 0.73, 0.055, giro);
  dobla(f[4], colores[1], 0.335, 0.11, 0.055, giro);
  dobla(f[0], colores[2], 0.415, 0.27, 0.05, -giro);
  dobla("punto", colores[2], 0.09, 0.68, 0.02, 0);
  dobla("punto", colores[2], 0.09, 0.8, 0.02, 0);
  dobla("punto", colores[1], 0.08, 0.2, 0.018, 0);
  return ops;
}

/** Sellos de tres tamaños repartidos sin tocarse, con puntos en los huecos. */
function fiesta(p: Color[]): Op[] {
  const ops: Op[] = [{ t: "fondo", c: p[0] }];
  const puestos: { x: number; y: number; r: number }[] = [];
  let turno = 0;
  for (const [r, intentos] of [[0.105, 200], [0.066, 420], [0.036, 600], [0.013, 700]]) {
    for (let i = 0; i < intentos; i++) {
      const [x, y] = [azar(0.02, 0.98), azar(0.02, ALTO)];
      if (puestos.some((q) => Math.hypot(q.x - x, q.y - y) < (q.r + r) * 1.05)) continue;
      puestos.push({ x, y, r });
      const f = r < 0.02 ? "punto" : FORMAS[turno % FORMAS.length];
      ops.push(sello(f, sobre(p[0], p, turno++), x, y, r, azar(-0.6, 0.6)));
    }
  }
  return ops;
}

/** Azulejos de cuartos de círculo: cada cuadro gira a su manera y todo encaja. */
function azulejos(p: Color[]): Op[] {
  const ops: Op[] = [{ t: "fondo", c: p[0] }];
  const n = uno([5, 6]);
  const l = 1 / n;
  const cuarto = (x: number, y: number, giro: number, r: number): [number, number][] => {
    const cx = x + (giro === 1 || giro === 2 ? l : 0);
    const cy = y + (giro >= 2 ? l : 0);
    return [[cx, cy], ...Array.from({ length: 15 }, (_, i): [number, number] => {
      const a = (giro + i / 14) * (Math.PI / 2);
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    })];
  };
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      // Espejo en el eje del morral: el azar siempre queda en equilibrio.
      const m = Math.min(i, n - 1 - i);
      const c = p[(m * 2 + j) % p.length];
      const d = sobre(c, p, m + j);
      const base = (m * 3 + j * 5 + n) % 4;
      const giro = i === m ? base : [1, 0, 3, 2][base];
      const [x, y] = [i * l, j * l];
      ops.push({ t: "bloque", c, p: [[x, y], [x + l + 0.002, y], [x + l + 0.002, y + l + 0.002], [x, y + l + 0.002]] });
      ops.push({ t: "bloque", c: d, p: cuarto(x, y, giro, l) });
      ops.push({ t: "bloque", c, p: cuarto(x, y, giro, l * 0.55) });
    }
  }
  return ops;
}

/** Bandas en diagonal con rayos y ruedas marchando. */
function diagonales(p: Color[]): Op[] {
  const ops: Op[] = [{ t: "fondo", c: p[0] }];
  const ancho = 0.17;
  const lado = uno([-1, 1]);
  const f = uno<Sello>(["rayo", "rueda", "estrella", "flor"]);
  const u = Math.SQRT1_2;
  const punto = (s: number, t: number): [number, number] => [0.5 + lado * (s - t) * u, ALTO / 2 + (s + t) * u];
  for (let k = -5; k <= 5; k++) {
    const c = p[(k + 8) % 4];
    const [t0, t1] = [(k - 0.5) * ancho, (k + 0.5) * ancho + 0.002];
    ops.push({ t: "bloque", c, p: [punto(-0.9, t0), punto(0.9, t0), punto(0.9, t1), punto(-0.9, t1)] });
    if (k % 2) continue;
    for (let i = -5; i <= 5; i++) {
      const [x, y] = punto(i * 0.165, k * ancho);
      if (x > -0.05 && x < 1.05 && y > -0.05 && y < ALTO + 0.05) ops.push(sello(f, sobre(c, p, 1), x, y, 0.066, lado * 0.35));
    }
  }
  return ops;
}

const COMPOSICIONES = [reticula, sol, olas, azulejos, espejo, fiesta, diagonales];
let mazo: typeof COMPOSICIONES = [];
let paletas: Color[][] = [];

/** Reparte como una baraja: no repite composición ni paleta hasta que salen todas. */
export function sorprende(): Op[] {
  if (!mazo.length) mazo = mezcla(COMPOSICIONES);
  if (!paletas.length) paletas = mezcla(PALETAS);
  return mazo.pop()!(paletas.pop()!);
}
