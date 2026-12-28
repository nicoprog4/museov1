"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Caja que escala su contenido para que quepa completo en el alto disponible.
 * Se usa detrás de la cremallera: la escena es de una pantalla fija y el bloque
 * «Museo TOTTO» + tablero debe verse entero tanto en escritorio como en móvil.
 */
export function FitBox({ children, className }: { children: ReactNode; className?: string }) {
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const inner = box?.firstElementChild as HTMLElement | null;
    if (!box || !inner) return;

    const fit = () => {
      const style = getComputedStyle(box);
      const availH = box.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
      const scale = Math.min(1, availH / Math.max(1, inner.offsetHeight));
      box.style.setProperty("--fit", scale.toFixed(3));
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    observer.observe(inner);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={className} ref={boxRef}>
      {children}
    </div>
  );
}
