"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Logo } from "@/compartido/content";
import { logoSize } from "./logo-size";
import { isReducedMotion, onMotionChange } from "./prefs";

const SPEED = 45; // píxeles por segundo
const ARROW_MS = 450;
const RESUME_MS = 1800; // espera tras deslizar con el dedo o usar una flecha
const COPIES = [0, 1, 2];

/**
 * Licencias: los logos pasan en un ciclo sin fin. La lista se repite tres veces y,
 * al avanzar una vuelta completa, el scroll salta una vuelta atrás: como las copias
 * son idénticas, el salto no se ve. Se detiene con el mouse encima, con el foco del
 * teclado o con «Pausar»; en movimiento reducido solo avanza con las flechas.
 */
export function LogoCarousel({ logos, label }: { logos: Logo[]; label: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const moveRef = useRef<(direction: 1 | -1) => void>(() => {});
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const sync = () => setReduced(isReducedMotion());
    sync();
    return onMotionChange(sync);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const list = listRef.current;
    if (!root || !list) return;

    const items = list.children as HTMLCollectionOf<HTMLElement>;
    const lap = () => items[logos.length].offsetLeft - items[0].offsetLeft;
    let pos = lap();
    let written = pos;
    let last = 0;
    let raf = 0;
    let resumeAt = 0;
    let tween: { from: number; by: number; start: number } | null = null;

    const write = () => {
      // Siempre cerca de la copia central: hay logos de sobra a ambos lados.
      const width = lap();
      let shift = 0;
      if (pos < width * 0.5) shift = width;
      else if (pos >= width * 1.5) shift = -width;
      pos += shift;
      if (tween) tween.from += shift;
      list.scrollLeft = pos;
      written = list.scrollLeft;
    };

    const frame = (now: number) => {
      const elapsed = Math.min(now - last, 60);
      last = now;
      if (tween) {
        const t = Math.min(1, (now - tween.start) / ARROW_MS);
        pos = tween.from + tween.by * (1 - Math.pow(1 - t, 3));
        if (t === 1) tween = null;
        resumeAt = now + RESUME_MS;
        write();
      } else if (Math.abs(list.scrollLeft - written) > 1) {
        // La persona deslizó la fila: se respeta su posición.
        pos = list.scrollLeft;
        resumeAt = now + RESUME_MS;
        write();
      } else if (
        !reduced &&
        !pausedRef.current &&
        now > resumeAt &&
        !root.matches(":hover") &&
        !root.querySelector(":focus-visible")
      ) {
        pos += (SPEED * elapsed) / 1000;
        write();
      }
      raf = requestAnimationFrame(frame);
    };

    moveRef.current = (direction) => {
      const now = performance.now();
      const step = items[1].offsetLeft - items[0].offsetLeft;
      // Con clics seguidos se suma lo que faltaba, para no perder ningún paso.
      const pending = tween ? tween.from + tween.by - pos : 0;
      tween = { from: pos, by: pending + direction * step, start: now };
    };

    write();
    // Fuera de pantalla no se gasta batería.
    const observer = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(raf);
      if (!entry.isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    });
    observer.observe(root);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      moveRef.current = () => {};
    };
  }, [logos.length, reduced]);

  const togglePause = () => {
    pausedRef.current = !paused;
    setPaused(!paused);
  };

  return (
    <div aria-label={label} className="logo-carousel" ref={rootRef} role="region">
      <button aria-label="Logo anterior" className="logo-arrow" onClick={() => moveRef.current(-1)} type="button">
        ←
      </button>
      <ul className="logo-track" data-lenis-prevent ref={listRef}>
        {COPIES.map((copy) =>
          logos.map((logo) => (
            // Las copias son solo visuales: el lector de pantalla lee cada marca una vez.
            <li aria-hidden={copy !== 1 || undefined} key={`${copy}-${logo.name}`}>
              <Image
                alt={copy === 1 ? logo.name : ""}
                loading="eager"
                src={logo.src}
                {...logoSize(logo.width, logo.height, 5200, 140, 64)}
              />
            </li>
          )),
        )}
      </ul>
      <button aria-label="Logo siguiente" className="logo-arrow" onClick={() => moveRef.current(1)} type="button">
        →
      </button>
      {!reduced && (
        <button className="logo-pause" onClick={togglePause} type="button">
          {paused ? "Reanudar movimiento" : "Pausar movimiento"}
        </button>
      )}
    </div>
  );
}
