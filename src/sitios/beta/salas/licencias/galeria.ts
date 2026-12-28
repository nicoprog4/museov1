/**
 * Medidas de la foto licencias-galeria.jpg (1672 × 941), en píxeles de la imagen.
 * La sala usa la foto desde el borde de la primera vitrina: el muro con la cédula lo pone la sala.
 */
export const FOTO = { ancho: 1672, alto: 941, corte: 226 };
export const UTIL = FOTO.ancho - FOTO.corte;

export interface Personaje {
  id: string;
  nombre: string;
  /** Centro y tamaño del morral. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Centro y radio del retrato para la lista. */
  cara: [x: number, y: number, r: number];
}

export const PERSONAJES: Personaje[] = [
  { id: "bluey", nombre: "Bluey", x: 326, y: 487, w: 132, h: 194, cara: [337, 512, 40] },
  { id: "spider-man", nombre: "Spider-Man", x: 489, y: 493, w: 112, h: 174, cara: [488, 476, 32] },
  { id: "mickey", nombre: "Mickey", x: 838, y: 498, w: 92, h: 146, cara: [852, 500, 29] },
  { id: "sonic", nombre: "Sonic", x: 1250, y: 505, w: 90, h: 122, cara: [1257, 509, 27] },
  { id: "minion", nombre: "Minion", x: 1470, y: 505, w: 94, h: 120, cara: [1472, 497, 25] },
];

/** Bordes entre vitrinas: al final se encienden una por una. */
export const VITRINAS = [226, 422, 565, 680, 788, 892, 994, 1096, 1200, 1306, 1418, 1530, 1672];

/** Posición horizontal dentro de la galería, en %. */
export const enX = (x: number) => ((x - FOTO.corte) / UTIL) * 100;
export const enY = (y: number) => (y / FOTO.alto) * 100;
