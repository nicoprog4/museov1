/** Bandera a cuadros que cruza la pantalla y se queda quieta. `t` son segundos desde la meta. */
export const BANDERA = 1.5;

export function pintaBandera(c: CanvasRenderingContext2D, W: number, H: number, t: number, reducido: boolean) {
  const p = reducido ? 1 : Math.min(1, t / 0.75);
  const entra = 1 - Math.pow(1 - p, 3);
  const calma = reducido ? 0 : Math.max(0, 1 - t / BANDERA);
  // Medidas enteras: sin rendijas entre las tiras.
  const corte = Math.ceil(Math.max(W, H) / 168);
  const lado = corte * 12;
  const borde = entra * (W + lado * 3);
  const filas = Math.ceil(H / lado) + 4;

  for (let k = 0; k * corte < Math.min(W, borde); k++) {
    const x = k * corte;
    const onda = Math.sin(x * 0.011 - t * 9);
    const dy = Math.round(onda * lado * 0.55 * calma) - lado * 2;
    const col = Math.floor(k / 12);
    c.fillStyle = "#ffffff";
    c.fillRect(x, 0, corte, H);
    c.fillStyle = "#111111";
    for (let f = col % 2; f < filas; f += 2) c.fillRect(x, dy + f * lado, corte, lado);
  }
  // Ya en la meta, la bandera se retira y deja leer el resultado.
  c.fillStyle = `rgba(244,244,242,${reducido ? 1 : Math.max(0, Math.min(1, (t - 0.8) / 0.6))})`;
  c.fillRect(0, 0, W, H);
}
