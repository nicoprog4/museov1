import { pintaCarro } from "./carro";
import type { Dibujo, Dibujos } from "./dibujos";
import { CARRO_Z, type Juego } from "./fisica";
import { pintaPaisaje } from "./paisaje";

/** Medidas de la ventana. El carro siempre queda entre la cabecera y la barra del museo. */
export interface Vista {
  W: number;
  H: number;
  /** Línea del horizonte. */
  y0: number;
  /** Piso bajo el carro. */
  yCarro: number;
  /** Media carretera, en píxeles, a la distancia del carro. */
  media: number;
  dpr: number;
}

export function creaVista(W: number, H: number, dpr: number): Vista {
  const y0 = H * (W < H ? 0.42 : 0.38);
  const yCarro = H - Math.max(10, H * 0.04);
  const media = Math.min(Math.max(0.36 * W, Math.min(0.6 * W, (yCarro - y0) * 0.9)), (yCarro - y0) * 2);
  return { W, H, y0, yCarro, media, dpr };
}

/** Convierte la posición del dedo en un punto de la carretera. */
export const haciaDonde = (v: Vista, px: number) => Math.max(-0.92, Math.min(0.92, (px - v.W / 2) / Math.min(v.media, v.W * 0.4)));

const LEJOS = 220;
const SPRITES = 150;
const X = new Float32Array(LEJOS + 1);
const Y = new Float32Array(LEJOS + 1);
const S = new Float32Array(LEJOS + 1);
const azar = (n: number) => {
  const s = Math.sin(n * 127.1) * 43758.5453;
  return s - Math.floor(s);
};

export function pintaCarrera(c: CanvasRenderingContext2D, v: Vista, d: Dibujos, j: Juego, rumbo: number) {
  const { W, H, y0, yCarro, media } = v;
  const { pista } = j;
  const { curva, alto, meta } = pista;
  const caida = yCarro - y0;
  const base = Math.floor(j.pos);
  const parte = j.pos - base;
  const vivo = !j.reducido;

  let zoom = 1;
  let baja = y0;
  c.save();
  if (vivo) {
    // Con turbo se abre la vista; un golpe sacude un instante.
    zoom = 1 + j.empuje * 0.05;
    const golpe = j.freno > 0.3 ? (j.freno - 0.3) * 18 : 0;
    baja = y0 + Math.cos(j.t * 83) * golpe * 0.6;
    c.translate(W / 2 + Math.sin(j.t * 70) * golpe, baja);
    c.scale(zoom, zoom);
    c.translate(-W / 2, -y0);
  }

  pintaPaisaje(c, W, y0, rumbo);
  c.fillStyle = "#b9bdb4";
  c.fillRect(0, y0, W, H - y0);

  // Proyección: cada curva suma un poco más de desvío que la anterior.
  const fc = j.pos + CARRO_Z;
  const ic = Math.floor(fc);
  const piso = alto[ic] + (alto[ic + 1] - alto[ic]) * (fc - ic);
  const camX = j.x * (W < H ? 0.8 : 0.55);
  let x = 0;
  let dx = -curva[base] * parte;
  for (let n = 0; n <= LEJOS; n++) {
    const z = Math.max(0.6, n - parte);
    const s = CARRO_Z / z;
    S[n] = s;
    X[n] = W / 2 + (x - camX) * s * media;
    // Cada borde cae en un píxel entero de la pantalla: así no se ven costuras entre segmentos.
    const y = baja + (1 + piso - alto[base + n]) * s * caida * zoom;
    Y[n] = (Math.round(y * v.dpr) / v.dpr - baja) / zoom + y0;
    x += dx;
    dx += curva[base + n] ?? 0;
  }
  const xc = X[CARRO_Z] + (X[CARRO_Z + 1] - X[CARRO_Z]) * parte + j.x * media;

  const tira = (a: number, b: number, desde: number, hasta: number, color: string) => {
    const ka = S[a] * media;
    const kb = S[b] * media;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(X[a] + desde * ka, Y[a]);
    c.lineTo(X[a] + hasta * ka, Y[a]);
    c.lineTo(X[b] + hasta * kb, Y[b]);
    c.lineTo(X[b] + desde * kb, Y[b]);
    c.fill();
  };
  const tramo = (a: number, b: number) => {
    if (Y[b] >= Y[a]) return;
    const i = base + a;
    const banda = Math.floor(i / 4);
    c.fillStyle = banda % 4 < 2 ? "#c1c5bc" : "#b9bdb4";
    c.fillRect(-W * 0.1, Y[b], W * 1.2, Y[a] - Y[b]);
    tira(a, b, -1.16, 1.16, banda % 2 ? "#d71920" : "#ffffff");
    tira(a, b, -1.02, 1.02, "#ffffff");
    if (i >= meta && i < meta + 4) {
      for (let k = 0; k < 10; k++) tira(a, b, -1 + k * 0.2, -0.8 + k * 0.2, (k + i) % 2 ? "#111111" : "#ffffff");
      return;
    }
    tira(a, b, -0.97, 0.97, banda % 4 < 2 ? "#41444f" : "#3b3e49");
    if (banda % 2) for (const l of [-0.33, 0.33]) tira(a, b, l - 0.012, l + 0.012, "#c9ccd6");
  };

  const copia = (dib: Dibujo, n: number, lado: number, sube = 0) => {
    const w = dib.ancho * S[n] * media;
    const h = (w * dib.lienzo.height) / dib.lienzo.width;
    const px = X[n] + lado * S[n] * media;
    if (px + w / 2 < 0 || px - w / 2 > W || w < 2) return;
    c.drawImage(dib.lienzo, px - w / 2, Y[n] - h - sube * S[n] * media, w, h);
  };

  /** Lo que hay al borde de la pista en cada segmento. */
  const orilla = (n: number) => {
    const i = base + n;
    if (i === pista.salida + 4) copia(d.arco, n, 0);
    if (i === meta) copia(d.arcoMeta, n, 0);
    if (i === Math.round(meta * 0.36) || i === Math.round(meta * 0.7)) copia(d.arco, n, 0);
    const fiesta = i < 84 || i > meta - 130;
    if (fiesta && i % 26 === 0) {
      copia(d.tribuna, n, -3.2);
      copia(d.tribuna, n, 3.2);
      return;
    }
    if (fiesta) return;
    if (i % 6 === 0) {
      const q = azar(i);
      copia(q > 0.55 ? d.palma : d.arbol, n, (i % 12 ? 1 : -1) * (2.7 + azar(i + 9) * 4));
    }
    if (i % 44 === 20 && Math.abs(curva[i]) < 0.009) copia(d.vallas[Math.floor(i / 44) % 3], n, Math.floor(i / 44) % 2 ? 2.2 : -2.2);
    const cv = curva[i];
    if (Math.abs(cv) > 0.009 && i % 14 === 7) copia(d.flecha[cv > 0 ? 1 : 0], n, cv > 0 ? -1.75 : 1.75);
  };

  const objetos = (n: number) => {
    const i = base + n;
    for (const o of pista.objetos) {
      if (o.z !== i || o.tocado !== null) continue;
      if (o.tipo === "morral") {
        const k = S[n] * media;
        c.fillStyle = "rgba(255,255,255,0.6)";
        c.beginPath();
        c.ellipse(X[n] + o.x * k, Y[n], k * 0.25, k * 0.045, 0, 0, 7);
        c.fill();
        copia(d.morral[o.color], n, o.x, vivo ? 0.05 + Math.sin(j.t * 6 + o.z) * 0.03 : 0.05);
      } else copia(d[o.tipo], n, o.x);
    }
  };

  // De lejos a cerca: lo de adelante tapa lo de atrás. A lo lejos se dibuja de a cuatro.
  let b = LEJOS - ((base + LEJOS) % 4);
  while (b > 1) {
    const salto = b > 44 ? 4 : b > 20 ? 2 : 1;
    const a = Math.max(1, b - salto);
    tramo(a, b);
    if (b <= SPRITES) for (let n = b; n > a; n--) if (n > CARRO_Z) {
      orilla(n);
      objetos(n);
    }
    b = a;
  }

  if (vivo && j.empuje > 0.05) lineas(c, v, j);

  const vibra = vivo && j.t > 0 ? Math.sin(j.t * 61) * 0.9 * Math.min(1, j.v / 50) : 0;
  pintaCarro(c, d.rotulo, {
    x: xc,
    y: yCarro + vibra,
    ancho: media * 0.62,
    giro: j.giro,
    rueda: (j.pos * 0.45) % 4,
    turbo: j.turbo > 0 || (j.t < 0 && j.t > -0.3) ? 1 : 0,
    llama: vivo ? 0.5 + 0.5 * Math.sin(j.t * 47) : 0.5,
    freno: j.freno > 0 || j.t < 0 || j.final !== null,
  });
  for (let n = CARRO_Z; n > 1; n--) {
    orilla(n);
    objetos(n);
  }
  efectos(c, v, d, j, xc);
  c.restore();

}

/** Líneas de velocidad que salen del punto de fuga. */
function lineas(c: CanvasRenderingContext2D, v: Vista, j: Juego) {
  const r = Math.hypot(v.W, v.H) * 0.62;
  c.fillStyle = `rgba(255,255,255,${0.5 * j.empuje})`;
  c.beginPath();
  for (let k = 0; k < 22; k++) {
    const t = (azar(k) + j.t * 2.4) % 1;
    const ang = (k / 22) * Math.PI * 2 + azar(k + 40) * 0.2;
    // Ni sobre la carretera ni sobre el carro.
    if (Math.sin(ang) > 0.55) continue;
    const r1 = r * (0.35 + t * 0.5);
    const r2 = r1 + r * 0.16;
    const g = 0.0045;
    const cx = v.W / 2;
    c.moveTo(cx + Math.cos(ang) * r1, v.y0 + Math.sin(ang) * r1);
    c.lineTo(cx + Math.cos(ang - g) * r2, v.y0 + Math.sin(ang - g) * r2);
    c.lineTo(cx + Math.cos(ang + g) * r2, v.y0 + Math.sin(ang + g) * r2);
  }
  c.fill();
}

/** Estallido al recoger un morral y conos que salen volando. */
function efectos(c: CanvasRenderingContext2D, v: Vista, d: Dibujos, j: Juego, xc: number) {
  const k = v.media;
  const pasa = (j.t - j.ultimo) / 0.45;
  if (pasa >= 0 && pasa < 1) {
    c.fillStyle = "#ffffff";
    const cy = v.yCarro - k * 0.16;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      if (Math.sin(a) > 0.6) continue;
      const r = k * (0.3 + pasa * 0.3);
      const l = k * 0.11 * (1 - pasa);
      c.beginPath();
      c.moveTo(xc + Math.cos(a) * (r + l), cy + Math.sin(a) * (r + l));
      c.lineTo(xc + Math.cos(a + 0.09) * r, cy + Math.sin(a + 0.09) * r);
      c.lineTo(xc + Math.cos(a - 0.09) * r, cy + Math.sin(a - 0.09) * r);
      c.fill();
    }
  }
  for (const o of j.pista.objetos) {
    if (o.tocado === null || o.tipo === "morral") continue;
    const t = (j.t - o.tocado) / 0.7;
    if (t < 0 || t >= 1) continue;
    const dib = d[o.tipo];
    const w = dib.ancho * k * (0.8 - t * 0.35);
    const h = (w * dib.lienzo.height) / dib.lienzo.width;
    const lado = o.x >= j.x ? 1 : -1;
    c.save();
    c.translate(xc + lado * k * (0.25 + t * 1.6), v.yCarro - h / 2 - Math.sin(t * Math.PI) * k * 0.5);
    c.rotate(lado * t * (j.reducido ? 0.6 : 5));
    c.drawImage(dib.lienzo, -w / 2, -h / 2, w, h);
    c.restore();
  }
}
