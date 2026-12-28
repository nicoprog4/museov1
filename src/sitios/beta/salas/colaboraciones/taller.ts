import { type Color, type Op, type Sello, pintaOp, pintaTramo, remata } from "./formas";
import { FOTO, separaCapas } from "./tela";

type Trazo = Extract<Op, { t: "trazo" }>;
interface Grupo {
  ops: Op[];
  /** Cuánto cuenta para poder exhibir el morral. */
  marcas: number;
}
interface Entrada {
  op: Op;
  desde: number;
  dura: number;
}

const rebote = (t: number) => (t >= 1 ? 1 : 1 + 2.7 * Math.pow(t - 1, 3) + 1.7 * Math.pow(t - 1, 2));
const lienzo = (w: number, h: number) => Object.assign(document.createElement("canvas"), { width: w, height: h });

/**
 * El morral que se pinta. Tres lienzos apilados: la pintura seca (solo se le agrega),
 * los sellos que todavía están rebotando, y el relieve de la tela encima de todo.
 */
export class Taller {
  private tela?: HTMLCanvasElement;
  private relieve?: HTMLCanvasElement;
  private mascara?: Uint8ClampedArray;
  private grupos: Grupo[] = [];
  private entran: Entrada[] = [];
  private cuadro = 0;
  private trazo?: Trazo;
  quieto = false;

  constructor(
    private seca: HTMLCanvasElement,
    private fresca: HTMLCanvasElement,
    private encima: HTMLCanvasElement,
    private alCambiar: (marcas: number, pasos: number) => void,
  ) {}

  async carga() {
    const foto = new Image();
    foto.src = FOTO.src;
    await foto.decode();
    const { w, h } = FOTO;
    const c = lienzo(w, h);
    const ctx = c.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(foto, 0, 0, w, h);
    const capas = separaCapas(ctx.getImageData(0, 0, w, h).data, w, h);
    this.mascara = capas.tela;
    this.tela = lienzo(w, h);
    this.tela.getContext("2d")!.putImageData(new ImageData(capas.tela, w, h), 0, 0);
    this.relieve = lienzo(w, h);
    this.relieve.getContext("2d")!.putImageData(new ImageData(capas.relieve, w, h), 0, 0);
    this.ajusta();
  }

  /** Iguala los lienzos al tamaño en pantalla y vuelve a pintar todo: nada se pierde al girar el celular. */
  ajusta() {
    if (!this.tela || !this.relieve) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(this.seca.clientWidth * dpr);
    const h = Math.round((w * FOTO.h) / FOTO.w);
    if (!w || (this.seca.width === w && this.encima.width === w && this.encima.dataset.listo)) return;
    for (const c of [this.seca, this.fresca, this.encima]) {
      c.width = w;
      c.height = h;
    }
    const ctx = this.encima.getContext("2d")!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(this.relieve, 0, 0, w, h);
    this.encima.dataset.listo = "si";
    this.repinta();
  }

  private ctx() {
    const ctx = this.seca.getContext("2d")!;
    ctx.setTransform(this.seca.width, 0, 0, this.seca.width, 0, 0);
    // Solo se pinta donde ya hay tela: la silueta recorta sin costo.
    ctx.globalCompositeOperation = "source-atop";
    return ctx;
  }

  private repinta() {
    if (!this.tela) return;
    const base = this.seca.getContext("2d")!;
    base.setTransform(1, 0, 0, 1, 0, 0);
    base.globalCompositeOperation = "source-over";
    base.clearRect(0, 0, this.seca.width, this.seca.height);
    base.imageSmoothingQuality = "high";
    base.drawImage(this.tela, 0, 0, this.seca.width, this.seca.height);
    const ctx = this.ctx();
    const enCurso = new Set(this.entran.map((e) => e.op));
    // Lo anterior a un fondo queda tapado: no hace falta repetirlo.
    const ops = this.grupos.flatMap((g) => g.ops);
    const corte = Math.max(0, ops.findLastIndex((o) => o.t === "fondo" && !enCurso.has(o)));
    for (let i = corte; i < ops.length; i++) if (!enCurso.has(ops[i])) pintaOp(ctx, ops[i]);
  }

  private avisa() {
    this.alCambiar(this.grupos.reduce((s, g) => s + g.marcas, 0), this.grupos.length);
  }

  private agrega(op: Op, espera = 0, dura = 300) {
    if (this.quieto) return pintaOp(this.ctx(), op);
    this.entran.push({ op, desde: performance.now() + espera, dura });
    if (!this.cuadro) this.cuadro = requestAnimationFrame(this.anima);
  }

  private anima = (ahora: number) => {
    this.cuadro = 0;
    // Se secan en orden, para que ninguno salte por encima de otro.
    while (this.entran.length && ahora >= this.entran[0].desde + this.entran[0].dura) {
      pintaOp(this.ctx(), this.entran.shift()!.op);
    }
    const ctx = this.fresca.getContext("2d")!;
    const { width: w, height: h } = this.fresca;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    if (!this.entran.length) return;
    ctx.setTransform(w, 0, 0, w, 0, 0);
    for (const { op, desde, dura } of this.entran) {
      const t = (ahora - desde) / dura;
      if (t > 0) pintaOp(ctx, op, op.t === "sello" ? rebote(Math.min(1, t)) : Math.min(1, t));
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "destination-in";
    ctx.drawImage(this.tela!, 0, 0, w, h);
    ctx.globalCompositeOperation = "source-over";
    this.cuadro = requestAnimationFrame(this.anima);
  };

  /** Termina de una vez todo lo que estaba entrando. */
  acaba() {
    cancelAnimationFrame(this.cuadro);
    this.cuadro = 0;
    if (!this.entran.length) return;
    const ctx = this.ctx();
    for (const { op } of this.entran) pintaOp(ctx, op);
    this.entran = [];
    const f = this.fresca.getContext("2d")!;
    f.setTransform(1, 0, 0, 1, 0, 0);
    f.clearRect(0, 0, this.fresca.width, this.fresca.height);
  }

  /** ¿Hay tela pintable en ese punto o muy cerca? */
  toca(x: number, y: number, margen = 0.045) {
    return [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]].some(([u, v]) => {
      const px = Math.round((x + u * margen) * FOTO.w);
      const py = Math.round((y + v * margen) * FOTO.w);
      if (px < 0 || py < 0 || px >= FOTO.w || py >= FOTO.h) return false;
      return (this.mascara?.[(py * FOTO.w + px) * 4 + 3] ?? 0) > 60;
    });
  }

  empiezaGesto() {
    this.grupos.push({ ops: [], marcas: 0 });
  }

  sella(f: Sello, c: Color, x: number, y: number, r: number, a: number) {
    if (!this.toca(x, y)) return;
    const g = this.grupos.at(-1)!;
    const op: Op = { t: "sello", f, c, x, y, r, a };
    g.ops.push(op);
    g.marcas++;
    this.agrega(op);
    this.avisa();
  }

  brocha(c: Color, x: number, y: number) {
    if (!this.trazo) {
      this.acaba();
      this.trazo = { t: "trazo", c, g: 0.075, p: [] };
      this.grupos.at(-1)!.ops.push(this.trazo);
    }
    const p = this.trazo.p;
    const u = p.at(-1);
    if (u && Math.hypot(u[0] - x, u[1] - y) < 0.006) return;
    p.push([x, y]);
    pintaTramo(this.ctx(), this.trazo, p.length - 1);
  }

  terminaGesto() {
    const g = this.grupos.at(-1);
    if (this.trazo && g) {
      const { p } = this.trazo;
      remata(this.ctx(), this.trazo);
      const largo = p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0), 0);
      if (p.some((q) => this.toca(q[0], q[1], 0.03))) g.marcas = 1 + Math.floor(largo / 0.4);
      else g.ops = [];
    }
    this.trazo = undefined;
    if (g && !g.ops.length) this.grupos.pop();
    this.avisa();
  }

  sorpresa(ops: Op[]) {
    this.acaba();
    this.grupos.push({ ops, marcas: 8 });
    const paso = 950 / ops.length;
    ops.forEach((op, i) => this.agrega(op, i ? 160 + i * paso : 0, i ? 320 : 420));
    this.avisa();
  }

  deshace() {
    this.acaba();
    this.grupos.pop();
    this.repinta();
    this.avisa();
  }

  limpia() {
    this.acaba();
    this.grupos = [];
    this.repinta();
    this.avisa();
  }
}
