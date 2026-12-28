/**
 * Tamaño de un logo con el mismo «peso visual» que los demás: todos ocupan la
 * misma área, así un logo muy ancho no se ve enorme ni uno alto se ve diminuto.
 * Luego se limita a la caja disponible.
 */
export function logoSize(width: number, height: number, area: number, maxW: number, maxH: number) {
  const ratio = width / height;
  let w = Math.sqrt(area * ratio);
  let h = w / ratio;
  const fit = Math.min(1, maxW / w, maxH / h);
  w *= fit;
  h *= fit;
  return { width: Math.round(w), height: Math.round(h) };
}
