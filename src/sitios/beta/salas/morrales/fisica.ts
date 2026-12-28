/** Resorte de una dimensión, con pasos fijos para que se sienta igual a 60 y a 120 Hz. */
export interface Resorte {
  v: number;
  vel: number;
  meta: number;
  k: number;
  c: number;
}

export const resorte = (v: number, k: number, c: number): Resorte => ({ v, vel: 0, meta: v, k, c });

export function avanza(r: Resorte, dt: number) {
  r.vel += ((r.meta - r.v) * r.k - r.vel * r.c) * dt;
  r.v += r.vel * dt;
}

export function fija(r: Resorte, v = r.meta) {
  r.v = v;
  r.meta = v;
  r.vel = 0;
}

export const limita = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
