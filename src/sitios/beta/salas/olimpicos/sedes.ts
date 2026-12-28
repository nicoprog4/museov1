/** Las tres sedes, en orden. Los únicos datos son los de compartido/content.ts. */
export const SEDES = [
  { ciudad: "Río", anio: "2016", prenda: "Camiseta", foto: "/beta/camiseta.webp", ancho: 513, alto: 819 },
  { ciudad: "Tokio", anio: "2020", prenda: "Kimono", foto: "/beta/kimono.webp", ancho: 507, alto: 807 },
  { ciudad: "París", anio: "2024", prenda: "Gabardina biodegradable", foto: "/beta/gabardina.webp", ancho: 455, alto: 831 },
] as const;

/** Lo que se ve: -1 el comienzo, 0 a 2 cada sede encendida, 3 el podio. */
export const INICIO = -1;
export const PODIO = 3;
