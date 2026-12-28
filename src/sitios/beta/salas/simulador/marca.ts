const CLAVE = "museo-totto-beta-vuelta";

export function leeMejor(): number | null {
  try {
    const v = Number(localStorage.getItem(CLAVE));
    return Number.isFinite(v) && v > 0 ? v : null;
  } catch {
    return null;
  }
}

export function guardaMejor(segundos: number) {
  try {
    localStorage.setItem(CLAVE, segundos.toFixed(2));
  } catch {
    /* sin almacenamiento: el mejor tiempo dura solo esta visita */
  }
}

/** 32.41 → «32,4» */
export const escribe = (s: number) => Math.max(0, s).toFixed(1).replace(".", ",");
