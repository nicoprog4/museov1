import { exhibitions } from "@/compartido/content";

/** Contorno del cuerpo en puntos de 0 a 100: solo él tiene grosor; las correas quedan planas. */
type Contorno = readonly (readonly [x: number, y: number])[];

export interface Pieza {
  id: "afrika" | "light" | "tank" | "canguro";
  nombre: string;
  /** Nombre corto para la cartela de la pared. */
  corto: string;
  frase: string;
  ancho: number;
  alto: number;
  contorno: Contorno;
  /** Punto del asa que engancha, en fracción del ancho. */
  asa: number;
  /** Cuánto baja el asa desde el borde de arriba, en fracción del alto. */
  baja: number;
  /** Giro con el que cuelga: el canguro cuelga de su correa. */
  cuelga: number;
  /** Tamaño colgado, como fracción del alto disponible. */
  talla: number;
  /** Cuenta para el parche. */
  cuenta: boolean;
}

const expo = exhibitions.find((e) => e.id === "morrales")!;
/** Frases completas del texto oficial de la exposición. */
const frases = expo.paragraphs.flatMap((p) => p.split(/(?<=\.)\s+/));
const vitrina = (i: number) => expo.vitrines![i];

export const PIEZAS: readonly Pieza[] = [
  {
    id: "afrika", nombre: vitrina(0).title, corto: "Áfrika", frase: frases[0],
    ancho: 422, alto: 534, contorno: [[50, 8], [24, 17], [14, 42], [12, 74], [16, 95], [45, 99], [88, 98], [99, 90], [98, 58], [91, 27], [76, 11]], asa: 0.53, baja: 0, cuelga: 0, talla: 0.94,
    cuenta: true,
  },
  {
    id: "light", nombre: vitrina(1).title, corto: "Light", frase: frases[1],
    ancho: 485, alto: 587, contorno: [[27, 13], [80, 13], [84, 32], [94, 46], [91, 68], [93, 97], [80, 100], [18, 100], [10, 97], [12, 68], [8, 46], [21, 32]], asa: 0.48, baja: 0.03, cuelga: 0, talla: 1,
    cuenta: true,
  },
  {
    id: "tank", nombre: vitrina(2).title, corto: "Tank", frase: frases[2],
    ancho: 631, alto: 616, contorno: [[27, 14], [73, 14], [80, 32], [86, 52], [90, 78], [90, 97], [76, 99], [25, 99], [13, 97], [13, 78], [18, 52], [23, 32]], asa: 0.495, baja: 0.022, cuelga: 0, talla: 1,
    cuenta: true,
  },
  {
    // El texto oficial solo lo menciona como acompañante del Áfrika.
    id: "canguro", nombre: "Canguro", corto: "Canguro",
    frase: vitrina(0).alt.replace("Vitrina con el", "El") + ".",
    ancho: 512, alto: 181, contorno: [[3, 30], [16, 8], [36, 2], [60, 20], [68, 38], [66, 70], [52, 88], [34, 98], [12, 92], [3, 68]], asa: 0.5, baja: 0, cuelga: -90, talla: 0.92,
    cuenta: false,
  },
];

export const META = PIEZAS.filter((p) => p.cuenta).length;
export const foto = (id: Pieza["id"]) => `/beta/${id}.webp`;

/** Oscuridad del costado, de adelante hacia atrás. */
const TONOS = Array.from({ length: 9 }, (_, i) => 0.3 + i * 0.04);
export const NIVELES = TONOS.length;

/**
 * Prepara las siluetas oscuras del morral una sola vez: así el grosor, la sombra
 * y la penumbra son imágenes simples y no filtros en cada cuadro.
 */
export async function siluetas({ id, ancho, alto, contorno }: Pieza): Promise<string[]> {
  const img = new window.Image();
  img.src = foto(id);
  await img.decode();
  const e = Math.min(1, 340 / ancho);
  const W = Math.round(ancho * e);
  const H = Math.round(alto * e);
  const lienzo = () => {
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    return [c, c.getContext("2d")!] as const;
  };
  const guarda = (c: HTMLCanvasElement) =>
    new Promise<string>((listo, falla) =>
      c.toBlob((b) => (b ? listo(URL.createObjectURL(b)) : falla(new Error("sin silueta"))), "image/webp", 0.9),
    );
  const entera = () => {
    const [c, ctx] = lienzo();
    ctx.drawImage(img, 0, 0, W, H);
    ctx.globalCompositeOperation = "source-in";
    ctx.fillStyle = "#0b0c11";
    ctx.fillRect(0, 0, W, H);
    return guarda(c);
  };
  const costado = (tono: number) => {
    const [c, ctx] = lienzo();
    // Contorno suave que pasa por el medio de cada par de puntos.
    const pts = contorno.map(([x, y]) => [(x / 100) * W, (y / 100) * H]);
    const medio = (i: number) => {
      const p = pts[i % pts.length];
      const q = pts[(i + 1) % pts.length];
      return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    };
    ctx.beginPath();
    ctx.moveTo(medio(0)[0], medio(0)[1]);
    for (let i = 1; i <= pts.length; i++) {
      const p = pts[i % pts.length];
      const m = medio(i);
      ctx.quadraticCurveTo(p[0], p[1], m[0], m[1]);
    }
    ctx.fill();
    // Tela del costado: el color promedio de cada franja de la foto, sin repetir sus bordes.
    const [franja, f] = lienzo();
    f.imageSmoothingQuality = "high";
    f.drawImage(img, ancho * 0.12, 0, ancho * 0.2, alto, 0, 0, 1, 24);
    ctx.globalCompositeOperation = "source-in";
    ctx.drawImage(franja, 0, 0, 1, 24, 0, 0, W, H);
    ctx.globalCompositeOperation = "source-atop";
    ctx.fillStyle = `rgb(8 9 14 / ${tono})`;
    ctx.fillRect(0, 0, W, H);
    return guarda(c);
  };
  // La primera es la silueta entera y casi negra: sirve de sombra y de penumbra.
  return Promise.all([entera(), ...TONOS.map(costado)]);
}
