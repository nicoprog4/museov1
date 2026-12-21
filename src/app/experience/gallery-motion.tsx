"use client";

import { useEffect, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import { isReducedMotion, onMotionChange } from "./prefs";

/**
 * Coreografía del museo con GSAP + Lenis:
 *  - Lenis: scroll inercial suave (sincronizado con ScrollTrigger).
 *  - SplitText: los títulos entran línea a línea detrás de una máscara.
 *  - Parallax: cada obra se mueve dentro de su marco.
 *  - Números de sala gigantes que se desplazan a otra velocidad.
 *  - Contadores de las medallas olímpicas (cifras documentadas por el COC).
 * Con movimiento reducido no se instancia nada.
 */
export function GalleryMotion() {
  const [motionVersion, setMotionVersion] = useState(0);

  useEffect(() => onMotionChange(() => setMotionVersion((v) => v + 1)), []);

  useEffect(() => {
    if (isReducedMotion()) return;
    gsap.registerPlugin(ScrollTrigger, SplitText);
    const root = document.documentElement;
    root.classList.add("has-gsap");

    const lenis = new Lenis({ anchors: { offset: -86 }, lerp: 0.1, autoRaf: false });
    (window as Window & { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const splits: SplitText[] = [];
    const ctx = gsap.context(() => {
      gsap.utils
        .toArray<HTMLElement>(".room-heading h2, .rooms-intro h2, .visit h2, .groups h2, .manifesto-line")
        .forEach((title) => {
          splits.push(
            SplitText.create(title, {
              type: "lines",
              mask: "lines",
              autoSplit: true,
              onSplit: (self) =>
                gsap.from(self.lines, {
                  yPercent: 110,
                  duration: 1.15,
                  ease: "expo.out",
                  stagger: 0.09,
                  scrollTrigger: { trigger: title, start: "top 88%", once: true },
                }),
            }),
          );
        });

      gsap.utils.toArray<HTMLElement>(".archive-visual .archive-image").forEach((image) => {
        gsap.fromTo(
          image,
          { yPercent: -5, scale: 1.12 },
          {
            yPercent: 5,
            scale: 1.12,
            ease: "none",
            scrollTrigger: { trigger: image.closest(".archive-visual"), start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>(".archive-room").forEach((room) => {
        const number = room.querySelector(".room-number");
        if (!number) return;
        gsap.fromTo(
          number,
          { yPercent: 25 },
          { yPercent: -35, ease: "none", scrollTrigger: { trigger: room, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });

      gsap.utils.toArray<HTMLElement>(".medal-stat strong").forEach((stat) => {
        const target = Number(stat.textContent);
        if (!Number.isFinite(target)) return;
        const counter = { value: 0 };
        gsap.to(counter, {
          value: target,
          duration: 1.6,
          ease: "power3.out",
          snap: { value: 1 },
          onUpdate: () => {
            stat.textContent = String(counter.value);
          },
          scrollTrigger: { trigger: stat, start: "top 90%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>(".plan-room").forEach((door, index) => {
        gsap.from(door, {
          y: 40,
          opacity: 0,
          duration: 0.9,
          delay: index * 0.08,
          ease: "power3.out",
          scrollTrigger: { trigger: door, start: "top 92%", once: true },
        });
      });
    });

    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener("load", refresh);

    return () => {
      window.removeEventListener("load", refresh);
      splits.forEach((split) => split.revert());
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      delete (window as Window & { __lenis?: Lenis }).__lenis;
      root.classList.remove("has-gsap");
    };
  }, [motionVersion]);

  return null;
}
