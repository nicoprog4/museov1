/**
 * Preferencias de visita ("Tu visita"). Se guardan en localStorage y se
 * reflejan como atributos en <html>: data-motion, data-contrast, data-text.
 * Todos los componentes animados consultan `isReducedMotion()`.
 */
export type MotionPref = "auto" | "full" | "reduced";
export type ContrastPref = "normal" | "high";
export type TextPref = "normal" | "large";

export interface VisitPrefs {
  motion: MotionPref;
  contrast: ContrastPref;
  text: TextPref;
}

export const PREFS_KEY = "totto-museo-visita";
export const PREFS_EVENT = "totto:visit-prefs";
export const defaultPrefs: VisitPrefs = { motion: "auto", contrast: "normal", text: "normal" };

export function readPrefs(): VisitPrefs {
  try {
    return { ...defaultPrefs, ...JSON.parse(localStorage.getItem(PREFS_KEY) ?? "{}") };
  } catch {
    return defaultPrefs;
  }
}

export function applyPrefs(prefs: VisitPrefs) {
  const root = document.documentElement;
  root.dataset.motion = prefs.motion;
  root.dataset.contrast = prefs.contrast;
  root.dataset.text = prefs.text;
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    /* almacenamiento no disponible: solo se aplica en esta visita */
  }
  window.dispatchEvent(new CustomEvent(PREFS_EVENT));
}

export function isReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  const pref = document.documentElement.dataset.motion;
  if (pref === "reduced") return true;
  if (pref === "full") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Se suscribe a cambios de movimiento (sistema operativo o panel "Tu visita"). */
export function onMotionChange(callback: () => void): () => void {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", callback);
  window.addEventListener(PREFS_EVENT, callback);
  return () => {
    media.removeEventListener("change", callback);
    window.removeEventListener(PREFS_EVENT, callback);
  };
}

/** Script en línea para aplicar preferencias antes del primer pintado. */
export const prefsBootScript = `try{var p=JSON.parse(localStorage.getItem("${PREFS_KEY}")||"{}");var r=document.documentElement;r.dataset.motion=p.motion||"auto";r.dataset.contrast=p.contrast||"normal";r.dataset.text=p.text||"normal"}catch(e){}`;
