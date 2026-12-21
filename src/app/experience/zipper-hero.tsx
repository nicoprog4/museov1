"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { isReducedMotion, onMotionChange } from "./prefs";

/**
 * Hero "cremallera": una pieza de nailon balístico cubre la pantalla. El scroll
 * baja el cursor de la cremallera y las dos mitades se abren en V para revelar
 * lo que hay debajo (el mostrador). Todo se dibuja en <canvas>; el texto real
 * (h1, instrucciones) vive en el DOM por accesibilidad.
 *
 * Línea de tiempo (progreso del escenario 0 → 1):
 *   0.00–0.70  la cremallera baja (slider 0 → 1)
 *   0.70–0.86  las mitades salen por los lados
 *   0.86–1.00  el mostrador queda fijo y listo para usar
 */

const YELLOW = "#ffc72c";
const YELLOW_DARK = "#b88a10";
const RED = "#d71920";
const OPEN_END = 0.86;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function makeFabric(): HTMLCanvasElement {
  // Tesela de trama de cesta (nailon 1680D) con ruido fino.
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d")!;
  g.fillStyle = "#141414";
  g.fillRect(0, 0, 16, 16);
  for (let cell = 0; cell < 4; cell++) {
    const ox = (cell % 2) * 8;
    const oy = Math.floor(cell / 2) * 8;
    const horizontal = cell === 0 || cell === 3;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.25)";
      if (horizontal) g.fillRect(ox, oy + i * 2, 8, 1);
      else g.fillRect(ox + i * 2, oy, 1, 8);
    }
  }
  const img = g.getImageData(0, 0, 16, 16);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (Math.random() - 0.5) * 10;
    img.data[i] += n;
    img.data[i + 1] += n;
    img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  return c;
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function ZipperHero({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [staticMode, setStaticMode] = useState(false);

  useEffect(() => {
    const sync = () => setStaticMode(isReducedMotion());
    sync();
    return onMotionChange(sync);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage) return;
    const root = document.documentElement;

    const progress = () => {
      const rect = stage.getBoundingClientRect();
      const travel = Math.max(1, rect.height - window.innerHeight);
      const p = clamp(-rect.top / travel);
      // Header oscuro sobre la tela; claro cuando aparece el mostrador blanco.
      const onFabric = staticMode ? rect.top > -260 : p < 0.74;
      root.dataset.zone = rect.bottom > 90 && onFabric ? "dark" : "light";
      return p;
    };

    if (staticMode || !canvas) {
      const onScroll = () => progress();
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        window.removeEventListener("scroll", onScroll);
        delete root.dataset.zone;
      };
    }

    const ctx = canvas.getContext("2d")!;
    const fabric = ctx.createPattern(makeFabric(), "repeat")!;
    const display = `${getComputedStyle(root).getPropertyValue("--font-manrope").trim() || "Arial"}, Arial, sans-serif`;
    let W = 0;
    let H = 0;
    let dpr = 1;
    let visible = true;
    let raf = 0;
    let shown = 0; // progreso suavizado
    let lastSy = 0;
    let swing = 0;
    let swingVel = 0;
    const pointer = { x: -999, y: -999 };

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
    };

    const onPointer = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
    };

    const draw = (time: number) => {
      const target = progress();
      shown += (target - shown) * 0.14;
      if (Math.abs(target - shown) < 0.0005) shown = target;
      stage.style.setProperty("--zip", shown.toFixed(4));
      stage.toggleAttribute("data-open", shown > 0.15);

      const zip = clamp(shown / 0.7);
      const exit = easeOut(clamp((shown - 0.7) / (OPEN_END - 0.7)));
      canvas.style.visibility = exit >= 0.999 ? "hidden" : "visible";
      if (exit >= 0.999) return;

      const cx = W / 2;
      const sy = H * 0.16 + easeInOut(zip) * (H * 0.84 + 170);
      const maxHalf = W * 0.47;
      const exitShift = exit * W * 0.62;
      const half = (y: number) =>
        (y >= sy ? 0 : maxHalf * (1 - Math.exp(-(sy - y) / (H * 0.4)))) + exitShift;

      // Muelle del tirador: reacciona a la velocidad del cursor.
      const vy = sy - lastSy;
      lastSy = sy;
      swingVel += (-swing * 0.09 - swingVel * 0.14 + clamp(vy, -40, 40) * 0.0035);
      swing += swingVel;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);

      const step = 6;
      const edge: number[] = [];
      for (let y = -12; y <= H + 12; y += step) edge.push(y);

      for (const side of [-1, 1] as const) {
        const path = new Path2D();
        const outer = side < 0 ? -20 : W + 20;
        path.moveTo(outer, -20);
        for (const y of edge) path.lineTo(cx + side * half(y), y);
        path.lineTo(cx + side * half(H + 20), H + 20);
        path.lineTo(outer, H + 20);
        path.closePath();

        // Tela con sombra proyectada hacia la abertura.
        ctx.save();
        ctx.shadowColor = "rgba(0,0,0,0.6)";
        ctx.shadowBlur = 46;
        ctx.shadowOffsetX = side * -14;
        ctx.fillStyle = fabric;
        ctx.fill(path);
        ctx.restore();

        ctx.save();
        ctx.clip(path);

        // Volumen: el borde abierto se curva hacia adentro.
        const shade = ctx.createLinearGradient(0, 0, W, 0);
        shade.addColorStop(0, "rgba(0,0,0,0.35)");
        shade.addColorStop(0.5, "rgba(255,255,255,0.03)");
        shade.addColorStop(1, "rgba(0,0,0,0.35)");
        ctx.fillStyle = shade;
        ctx.fill(path);

        const edgeLine = new Path2D();
        edge.forEach((y, i) => {
          const x = cx + side * half(y);
          if (i === 0) edgeLine.moveTo(x, y);
          else edgeLine.lineTo(x, y);
        });
        for (const [width, alpha] of [[90, 0.18], [44, 0.22]] as const) {
          ctx.strokeStyle = `rgba(0,0,0,${alpha})`;
          ctx.lineWidth = width;
          ctx.stroke(edgeLine);
        }
        // Cinta de la cremallera.
        ctx.strokeStyle = "#0b0b0b";
        ctx.lineWidth = 30;
        ctx.stroke(edgeLine);

        // Pespunte paralelo.
        ctx.save();
        ctx.translate(-side * 26, 0);
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = "rgba(255,255,255,0.16)";
        ctx.lineWidth = 1.3;
        ctx.stroke(edgeLine);
        ctx.translate(-side * 6, 0);
        ctx.stroke(edgeLine);
        ctx.restore();

        // Etiqueta tejida (izquierda) y rótulo vertical (derecha).
        const labelY = H * 0.2;
        const drift = half(labelY) * 0.55;
        if (side < 0) {
          const lx = Math.max(18, W * 0.06) - drift;
          ctx.save();
          ctx.translate(lx, labelY);
          ctx.rotate(-0.015);
          roundRect(ctx, 0, 0, 176, 64, 2);
          ctx.fillStyle = "#f4f2ec";
          ctx.fill();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = RED;
          ctx.lineWidth = 1;
          roundRect(ctx, 5, 5, 166, 54, 1);
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.fillStyle = "#151515";
          ctx.font = `800 22px ${display}`;
          ctx.fillText("TOTTO®", 16, 32);
          ctx.font = "700 8px Arial, sans-serif";
          ctx.fillText("MUSEO EN MOVIMIENTO", 16, 45);
          ctx.fillStyle = RED;
          ctx.fillText("BOGOTÁ, COLOMBIA", 16, 55);
          ctx.restore();
        } else {
          ctx.save();
          ctx.translate(W - Math.max(26, W * 0.05) + drift, H * 0.62);
          ctx.rotate(-Math.PI / 2);
          ctx.fillStyle = "rgba(255,255,255,0.32)";
          ctx.font = "700 10px Arial, sans-serif";
          ctx.fillText("DISEÑO · DEPORTE · MEMORIA — 01 / 04", 0, 0);
          ctx.restore();
        }

        // Luz rasante que sigue al puntero.
        if (pointer.x > -900) {
          const light = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 320);
          light.addColorStop(0, "rgba(255,255,255,0.08)");
          light.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = light;
          ctx.fill(path);
        }
        ctx.restore();

        // Dientes: se trenzan bajo el cursor y siguen el borde por encima.
        const pitch = 10;
        const offset = side < 0 ? 0 : pitch / 2;
        for (let y = -pitch + offset; y < H + pitch; y += pitch) {
          const x = cx + side * half(y);
          if (x < -20 || x > W + 20) continue;
          const angle = Math.atan2(side * (half(y + 2) - half(y - 2)), 4);
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(-angle);
          // El diente nace en la cinta y apunta al centro.
          const reach = -side;
          ctx.fillStyle = YELLOW;
          roundRect(ctx, reach > 0 ? -6 : -7, -3, 13, 6, 2);
          ctx.fill();
          ctx.fillStyle = YELLOW_DARK;
          ctx.fillRect(reach > 0 ? -6 : -7, 1.6, 13, 1.4);
          ctx.restore();
        }
      }

      // Cursor metálico + tirador rojo.
      if (sy > -80 && sy < H + 140) {
        const bob = zip < 0.01 ? Math.sin(time / 520) * 4 : 0;
        ctx.save();
        ctx.translate(cx, sy + bob);
        ctx.shadowColor = "rgba(0,0,0,0.55)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetY = 8;
        const metal = ctx.createLinearGradient(-20, 0, 20, 0);
        metal.addColorStop(0, "#5d6166");
        metal.addColorStop(0.35, "#e5e7ea");
        metal.addColorStop(0.6, "#9a9ea4");
        metal.addColorStop(1, "#3e4146");
        ctx.fillStyle = metal;
        ctx.beginPath();
        ctx.moveTo(-19, -26);
        ctx.lineTo(19, -26);
        ctx.quadraticCurveTo(22, -26, 20, -18);
        ctx.lineTo(13, 18);
        ctx.quadraticCurveTo(0, 26, -13, 18);
        ctx.lineTo(-20, -18);
        ctx.quadraticCurveTo(-22, -26, -19, -26);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.fillRect(-12, -22, 3, 30);

        ctx.translate(0, 12);
        ctx.rotate(clamp(swing, -0.6, 0.6));
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 16;
        ctx.shadowOffsetY = 10;
        ctx.fillStyle = RED;
        roundRect(ctx, -17, 0, 34, 92, 9);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = "rgba(0,0,0,0.35)";
        ctx.beginPath();
        ctx.arc(0, 12, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(5, 82);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = "#ffffff";
        ctx.font = `800 15px ${display}`;
        ctx.fillText("TOTTO", 0, 0);
        ctx.restore();
        ctx.restore();
      }
    };

    const loop = (time: number) => {
      if (visible) draw(time);
      raf = requestAnimationFrame(loop);
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    io.observe(stage);
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      delete root.dataset.zone;
    };
  }, [staticMode]);

  const openZipper = () => {
    const stage = stageRef.current;
    if (!stage) return;
    const top = stage.getBoundingClientRect().top + window.scrollY;
    const end = top + (stage.offsetHeight - window.innerHeight) * OPEN_END;
    const lenis = (window as Window & { __lenis?: { scrollTo: (y: number, o?: object) => void } }).__lenis;
    if (lenis && !staticMode) lenis.scrollTo(end, { duration: 2.4 });
    else window.scrollTo({ top: end, behavior: staticMode ? "auto" : "smooth" });
  };

  return (
    <section
      aria-labelledby="hero-title"
      className={`zip-stage${staticMode ? " is-static" : ""}`}
      id="inicio"
      ref={stageRef}
    >
      <div className="zip-sticky">
        <div className="zip-reveal">{children}</div>
        {!staticMode && (
          <canvas
            aria-hidden="true"
            className="zip-canvas"
            ref={canvasRef}
          />
        )}
        <div className="zip-copy">
          <p className="hud-label hud-label--light">
            <span className="hud-blink" /> TOTTO® · MUSEO EN MOVIMIENTO · BOGOTÁ, COLOMBIA
          </p>
          <h1 id="hero-title">
            Historias que
            <br />
            <em>van contigo.</em>
          </h1>
          <p className="zip-lede">
            Abre la cremallera: adentro esperan las piezas del mostrador y
            cuatro salas sobre diseño, deporte y memoria.
          </p>
          <button className="zip-open" onClick={openZipper} type="button">
            <span className="zip-open-teeth" aria-hidden="true" />
            Abrir la cremallera
          </button>
          <p aria-hidden="true" className="zip-hint">
            DESLIZA PARA ABRIR <span>↓</span>
          </p>
        </div>
      </div>
    </section>
  );
}
