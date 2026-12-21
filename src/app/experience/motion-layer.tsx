"use client";

import { useEffect, useState } from "react";
import { isReducedMotion, onMotionChange } from "./prefs";

/**
 * Capa de movimiento global (sin dependencias):
 *  - [data-reveal]  → añade .is-in al entrar en pantalla (escaneo tipo rayos X en CSS).
 *  - --scroll       → progreso de la página para la cremallera-progreso del header.
 *  - .conveyor      → la cinta transportadora acelera con la velocidad del scroll.
 *  - html.is-scrolled → el header se compacta.
 * Respeta prefers-reduced-motion: todo queda visible y quieto.
 */
export function MotionLayer() {
  const [motionVersion, setMotionVersion] = useState(0);

  useEffect(() => onMotionChange(() => setMotionVersion((v) => v + 1)), []);

  useEffect(() => {
    const root = document.documentElement;
    const reduce = isReducedMotion();
    root.classList.add("motion-ready");

    const targets = document.querySelectorAll<HTMLElement>("[data-reveal]");
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.12 },
    );
    targets.forEach((el) => (reduce ? el.classList.add("is-in") : io.observe(el)));

    const tracks = Array.from(document.querySelectorAll<HTMLElement>(".conveyor-track"));
    let lastY = window.scrollY;
    let speed = 1;
    let raf = 0;

    const tick = () => {
      const y = window.scrollY;
      const max = Math.max(1, root.scrollHeight - window.innerHeight);
      root.style.setProperty("--scroll", (y / max).toFixed(4));
      root.classList.toggle("is-scrolled", y > 24);

      const velocity = Math.abs(y - lastY);
      lastY = y;
      speed += (1 + Math.min(velocity * 0.12, 5) - speed) * 0.08;
      if (!reduce) {
        for (const track of tracks) {
          for (const anim of track.getAnimations()) anim.playbackRate = speed;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      root.classList.remove("motion-ready");
      for (const track of tracks) {
        for (const anim of track.getAnimations()) anim.playbackRate = 1;
      }
    };
  }, [motionVersion]);

  return (
    <div aria-hidden="true" className="scroll-zipper">
      <span className="scroll-zipper-fill" />
      <span className="scroll-zipper-pull" />
    </div>
  );
}

export function Conveyor({ items }: { items: string[] }) {
  const loop = [...items, ...items];
  return (
    <div aria-hidden="true" className="conveyor">
      <div className="conveyor-track">
        {loop.map((item, index) => (
          <span className="conveyor-item" key={`${item}-${index}`}>
            <span className="conveyor-tag">BOG</span>
            {item}
            <span className="conveyor-arrow">▸</span>
          </span>
        ))}
      </div>
    </div>
  );
}
