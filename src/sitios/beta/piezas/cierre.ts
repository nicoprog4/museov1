/**
 * La cremallera que separa dos salas. La sala actual es la tela: al bajar el cursor
 * se abre en V y deja ver la siguiente. `p` va de 0 (cerrada) a 1 (abierta del todo).
 */
const limita = (v: number) => Math.min(1, Math.max(0, v));
const suave = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
const PASO = 14;

function forma(p: number, W: number, H: number) {
  const cursor = -70 + suave(limita(p / 0.78)) * (H + 260);
  const salida = Math.pow(limita((p - 0.55) / 0.45), 2) * W * 0.62;
  const maximo = W * 0.46;
  return {
    cursor,
    /** Media abertura a la altura y. */
    media: (y: number) => (y >= cursor ? 0 : maximo * (1 - Math.exp(-(cursor - y) / (H * 0.42)))) + salida,
  };
}

/** Recorte de la sala que aparece. */
export function recorte(p: number, W: number, H: number): string {
  if (p >= 1) return "none";
  if (p <= 0) return "polygon(0 0, 0 0, 0 0)";
  const { media } = forma(p, W, H);
  const izq: string[] = [];
  const der: string[] = [];
  for (let y = 0; y <= H + PASO * 2; y += PASO * 2) {
    const m = media(y);
    izq.push(`${(W / 2 - m).toFixed(1)}px ${y}px`);
    der.unshift(`${(W / 2 + m).toFixed(1)}px ${y}px`);
  }
  return `polygon(${izq.concat(der).join(",")})`;
}

/** Cinta, dientes y tirador, dibujados encima de las dos salas. */
export function dibujaCierre(ctx: CanvasRenderingContext2D, p: number, W: number, H: number, letra: string) {
  ctx.clearRect(0, 0, W, H);
  if (p <= 0 || p >= 1) return;
  const { cursor, media } = forma(p, W, H);
  const cx = W / 2;

  for (const lado of [-1, 1]) {
    ctx.beginPath();
    for (let y = -PASO; y <= H + PASO; y += PASO) ctx.lineTo(cx + lado * media(y), y);
    ctx.lineJoin = "round";
    ctx.strokeStyle = "rgba(0,0,0,0.22)";
    ctx.lineWidth = 46;
    ctx.stroke();
    ctx.strokeStyle = "#141414";
    ctx.lineWidth = 26;
    ctx.stroke();

    ctx.fillStyle = "#c6c6c2";
    for (let y = -PASO + (lado > 0 ? PASO / 2 : 0); y < H + PASO; y += PASO) {
      const x = cx + lado * media(y);
      if (x < -30 || x > W + 30) continue;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(lado * (media(y + 2) - media(y - 2)), 4) * -1);
      ctx.beginPath();
      ctx.roundRect(lado > 0 ? -11 : -5, -4, 16, 8, 2.5);
      ctx.fill();
      ctx.restore();
    }
  }

  if (cursor < H + 130) {
    ctx.save();
    ctx.translate(cx, cursor);
    ctx.fillStyle = "#d9dce0";
    ctx.beginPath();
    ctx.moveTo(-26, -34);
    ctx.lineTo(26, -34);
    ctx.lineTo(17, 24);
    ctx.quadraticCurveTo(0, 34, -17, 24);
    ctx.fill();
    ctx.fillStyle = "#d71920";
    ctx.beginPath();
    ctx.roundRect(-20, 16, 40, 108, 11);
    ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.font = `600 18px ${letra}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.translate(0, 72);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText("TOTTO", 0, 1);
    ctx.restore();
  }
}
