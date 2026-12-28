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
 *  Las imágenes y los números de sala no se mueven: el parallax los recortaba.
 *  La barra de exposiciones no se anima: debe verse completa apenas aparece.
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

    const lenis = new Lenis({ anchors: true, lerp: 0.1, autoRaf: false });
    (window as Window & { __lenis?: Lenis }).__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const splits: SplitText[] = [];
    const ctx = gsap.context(() => {
      gsap.utils
        .toArray<HTMLElement>(".expo-copy h2, .museum-intro h2, .plan h2, .groups h2, .allies h2, .faq h2")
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
