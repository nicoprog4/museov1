/** Colores, sellos y trazos. Todo se mide con el ancho del morral como unidad (0 a 1). */
export const COLORES = {
  rojo: "#d71920",
  amarillo: "#ffc72c",
  azul: "#1f3f9a",
  tinta: "#141416",
  blanco: "#ffffff",
} as const;
export type Color = keyof typeof COLORES;

export type Sello = "flor" | "rayo" | "rueda" | "onda" | "estrella" | "punto";
export type Herramienta = "brocha" | Exclude<Sello, "punto">;

interface Pieza {
  d: string;
  /** Grosor si es línea; sin grosor es relleno. */
  g?: number;
}

/** Contorno en coordenadas polares: permite pétalos y puntas desiguales, como cortados a mano. */
const polar = (n: number, radio: (t: number) => number) =>
  Array.from({ length: n }, (_, i) => {
    const t = (i / n) * Math.PI * 2 - Math.PI / 2;
    return `${i ? "L" : "M"}${(Math.cos(t) * radio(i / n)).toFixed(1)} ${(Math.sin(t) * radio(i / n)).toFixed(1)}`;
  }).join("") + "Z";
const circulo = (r: number, x = 0, y = 0) => `M${x + r} ${y}a${r} ${r} 0 1 0 ${-2 * r} 0a${r} ${r} 0 1 0 ${2 * r} 0Z`;

const PETALOS = [47, 43, 48, 44, 46];
const flor = polar(100, (u) => {
  const p = u * 5;
  const cerca = Math.abs(p - Math.round(p)) * 2;
  return 21 + (PETALOS[Math.round(p) % 5] - 21) * Math.pow(1 - cerca * cerca, 0.55);
});

/** Dibujos en una caja de -50 a 50. Sirven igual para el lienzo y para los botones. */
export const SELLOS: Record<Sello, Pieza[]> = {
  flor: [{ d: `${flor}${circulo(10, 1, -1)}` }],
  rayo: [{ d: "M12-44-27 8-4 9-16 43 28-12 5-13Z" }, { d: "M12-44-27 8-4 9-16 43 28-12 5-13Z", g: 9 }],
  rueda: [
    { d: circulo(38), g: 13 },
    { d: "M0-36V36M-36 1H36M-25-26 25 26M26-25-26 25", g: 4.5 },
    { d: circulo(10) },
  ],
  onda: [-24, 0, 24].map((y) => ({
    d: `M-41 ${y + 5}C-33 ${y - 14}-22 ${y - 14}-14 ${y + 1}S6 ${y + 15} 14 ${y}S33 ${y - 13} 41 ${y - 3}`,
    g: 13,
  })),
  estrella: [0, 8].map((g) => ({
    d: "M1-43 13-14 43-13 21 8 29 40 1 23-27 41-19 9-43-11-12-15Z",
    g: g || undefined,
  })),
  punto: [{ d: circulo(48) }],
};

export type Op =
  | { t: "fondo"; c: Color }
  | { t: "sello"; f: Sello; c: Color; x: number; y: number; r: number; a: number }
  | { t: "trazo"; c: Color; g: number; p: [number, number][] }
  | { t: "bloque"; c: Color; p: [number, number][] };

const caminos = new Map<string, Path2D>();
const camino = (d: string) => {
  let c = caminos.get(d);
  if (!c) caminos.set(d, (c = new Path2D(d)));
  return c;
};

type Ctx = CanvasRenderingContext2D;

const medio = (a: [number, number], b: [number, number]): [number, number] => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];

/** Un tramo de brocha: del punto medio anterior al siguiente. */
export function pintaTramo(ctx: Ctx, op: Extract<Op, { t: "trazo" }>, i: number) {
  const { p, g } = op;
  ctx.strokeStyle = ctx.fillStyle = COLORES[op.c];
  if (i === 0) {
    ctx.beginPath();
    ctx.arc(p[0][0], p[0][1], g / 2, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  const a = i === 1 ? p[0] : medio(p[i - 2], p[i - 1]);
  const c = p[i - 1];
  const b = medio(p[i - 1], p[i]);
  ctx.lineCap = "round";
  ctx.lineWidth = g;
  ctx.beginPath();
  ctx.moveTo(a[0], a[1]);
  ctx.quadraticCurveTo(c[0], c[1], b[0], b[1]);
  ctx.stroke();
}

/** Al levantar la brocha: completa la punta y deja las vetas de las cerdas a lo largo del trazo. */
export function remata(ctx: Ctx, op: Extract<Op, { t: "trazo" }>) {
  const { p, g } = op;
  const n = p.length;
  if (n < 2) return;
  ctx.strokeStyle = COLORES[op.c];
  ctx.lineCap = ctx.lineJoin = "round";
  ctx.lineWidth = g;
  ctx.beginPath();
  ctx.moveTo(...medio(p[n - 2], p[n - 1]));
  ctx.lineTo(...p[n - 1]);
  ctx.stroke();

  ctx.strokeStyle = op.c === "tinta" ? "rgb(255 255 255 / 0.17)" : "rgb(0 0 0 / 0.14)";
  // Cada cerda sigue el trazo corrida hacia un lado y se levanta en un punto distinto.
  for (const [lado, ancho, desde, hasta] of [[-0.36, 0.03, 0.1, 0.8], [-0.17, 0.045, 0.3, 1], [0.12, 0.03, 0, 0.7], [0.33, 0.04, 0.2, 0.95]]) {
    ctx.lineWidth = ancho * g;
    ctx.beginPath();
    let previo: [number, number] | null = null;
    for (let i = Math.floor(desde * n); i < Math.ceil(hasta * n); i++) {
      const a = p[Math.max(0, i - 2)];
      const b = p[Math.min(n - 1, i + 2)];
      const largo = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const q: [number, number] = [p[i][0] - ((b[1] - a[1]) / largo) * lado * g, p[i][1] + ((b[0] - a[0]) / largo) * lado * g];
      if (previo) ctx.quadraticCurveTo(...previo, ...medio(previo, q));
      else ctx.moveTo(...q);
      previo = q;
    }
    ctx.stroke();
  }
}

/** Dibuja una operación. `k` (0 a 1 y un poco más, por el rebote) es cuánto ha entrado. */
export function pintaOp(ctx: Ctx, op: Op, k = 1) {
  if (k <= 0) return;
  ctx.fillStyle = ctx.strokeStyle = COLORES[op.c];
  if (op.t === "fondo") {
    ctx.beginPath();
    ctx.arc(0.5, 0.5, Math.min(1, k) * 0.78, 0, Math.PI * 2);
    ctx.fill();
  } else if (op.t === "trazo") {
    const n = Math.ceil(op.p.length * Math.min(1, k));
    for (let i = 0; i < n; i++) pintaTramo(ctx, op, i);
    if (k >= 1) remata(ctx, op);
  } else if (op.t === "bloque") {
    const x = op.p.reduce((s, q) => s + q[0], 0) / op.p.length;
    const y = op.p.reduce((s, q) => s + q[1], 0) / op.p.length;
    const e = Math.min(1, k);
    ctx.beginPath();
    for (const q of op.p) ctx.lineTo(x + (q[0] - x) * e, y + (q[1] - y) * e);
    ctx.closePath();
    ctx.fill();
  } else {
    ctx.save();
    ctx.translate(op.x, op.y);
    ctx.rotate(op.a);
    ctx.scale((op.r / 50) * k, (op.r / 50) * k);
    ctx.lineCap = ctx.lineJoin = "round";
    for (const { d, g } of SELLOS[op.f]) {
      if (g) {
        ctx.lineWidth = g;
        ctx.stroke(camino(d));
      } else ctx.fill(camino(d), "evenodd");
    }
    ctx.restore();
  }
}
