"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { isReducedMotion, onMotionChange } from "./prefs";

/**
 * Hero "cremallera": el frente de un morral TOTTO (nailon del color --fabric)
 * cubre la pantalla; el título cuelga en una etiqueta de producto (.zip-copy). El scroll
 * baja el cursor de la cremallera y las dos mitades se abren en V para revelar
 * lo que hay debajo («Museo TOTTO» y el calendario). Todo se dibuja en <canvas>; el texto real
 * (h1, instrucciones) vive en el DOM por accesibilidad.
 *
 * Línea de tiempo (progreso del escenario 0 → 1):
 *   0.00–0.80  la cremallera baja (slider 0 → 1)
 *   0.80–0.96  las mitades salen por los lados
 *   0.96–1.00  el contenido queda fijo y listo para leer
 *
 * La cremallera también se baja con la mano: .zip-handle es una zona invisible que sigue
 * al tirador del lienzo; al arrastrarla se mueve el scroll, que sigue siendo la única
 * fuente de verdad de la escena.
 *
 * La tela (.zip-cover) y lo que hay debajo (.zip-sticky) son capas separadas: la
 * barra de exposiciones va entre las dos, ya en su sitio, y la tela la descubre.
 */

const RED = "#d71920";
const ZIP_END = 0.8;
const OPEN_END = 0.96;

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
/** Inversa de easeInOut: de la posición del cursor al avance de la cremallera. */
const easeInOutInverse = (u: number) => (u < 0.5 ? Math.cbrt(u / 4) : 1 - Math.cbrt(2 * (1 - u)) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Recorrido vertical del cursor: dónde empieza y cuánto baja (termina fuera de la pantalla). */
const sliderStart = (H: number) => H * 0.16;
const sliderTravel = (H: number) => H * 0.84 + 170;

const TAP_PX = 6; // menos que esto es un toque, no un arrastre
const KEEP_OPEN = 0.25; // al soltar desde aquí se abre sola; antes, se vuelve a cerrar
const AUTO_FINISH = 0.72; // con el tirador a esta altura de la pantalla termina de abrir sola

type LenisWindow = Window & { __lenis?: { scrollTo: (y: number, o?: object) => void } };

/** Lee un color del tema (theme.css) con un valor de respaldo. */
function themeColor(name: string, fallback: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

/** true si el color es oscuro: decide si el texto encima va claro u oscuro. */
function isDark(color: string) {
  const probe = document.createElement("canvas").getContext("2d")!;
  probe.fillStyle = color;
  const hex = probe.fillStyle; // el navegador lo normaliza a #rrggbb
  if (!hex.startsWith("#")) return true;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 < 150;
}

function makeFabric(base: string): HTMLCanvasElement {
  // Tesela de trama de cesta (nailon 1680D) con ruido fino, sobre el color del tema.
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 16, 16);
  for (let cell = 0; cell < 4; cell++) {
    const ox = (cell % 2) * 8;
    const oy = Math.floor(cell / 2) * 8;
    const horizontal = cell === 0 || cell === 3;
    for (let i = 0; i < 4; i++) {
      g.fillStyle = i % 2 ? "rgba(255,255,255,0.07)" : "rgba(0,0,0,0.16)";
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

const LABEL_W = 190;
const LABEL_H = 92;

/** Etiqueta tejida con pespunte rojo: solo el año de fundación de TOTTO. */
function drawLabel(ctx: CanvasRenderingContext2D, font: string, color: string) {
  ctx.shadowColor = "rgba(0,0,0,0.25)";
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  roundRect(ctx, 0, 0, LABEL_W, LABEL_H, 2);
  ctx.fillStyle = "#f7f6f2";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.setLineDash([4, 3]);
  ctx.strokeStyle = RED;
  ctx.lineWidth = 1;
  roundRect(ctx, 5, 5, LABEL_W - 10, LABEL_H - 10, 1);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.font = `400 66px ${font}`;
  ctx.textAlign = "center";
  // Centrado por el alto real de las cifras.
  const box = ctx.measureText("1987");
  const baseline = (LABEL_H + box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2;
  ctx.fillStyle = color;
  // Color de la tela sin transparencia (si el navegador no lo admite, queda el de arriba).
  ctx.fillStyle = `rgb(from ${color} r g b / 1)`;
  ctx.fillText("1987", LABEL_W / 2, baseline);
}

export function ZipperHero({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const handleRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ id: number; startY: number; grab: number; amount: number; moved: boolean } | null>(null);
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
      // Header oscuro sobre la tela; claro cuando aparece la introducción blanca.
      const onFabric = staticMode ? rect.top > -260 : p < ZIP_END + 0.04;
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
    const fabricColor = themeColor("--fabric", RED);
    const tapeColor = themeColor("--zip-tape", "#111111");
    const teethColor = themeColor("--zip-teeth", "#ffc72c");
    const pullColor = themeColor("--zip-pull", "#111111");
    const pullText = isDark(pullColor) ? teethColor : "#111111";
    const fabricIsDark = isDark(fabricColor);
    const fabric = ctx.createPattern(makeFabric(fabricColor), "repeat")!;
    const display = `${getComputedStyle(root).getPropertyValue("--font-poppins").trim() || "Arial"}, Arial, sans-serif`;
    const yearFont = `${getComputedStyle(root).getPropertyValue("--font-year").trim() || "Georgia"}, Georgia, serif`;
    // El lienzo no descarga fuentes por sí solo: se pide aquí y aparece al llegar.
    document.fonts.load(`400 66px ${yearFont}`, "1987").catch(() => {});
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
      // Con la mano en el tirador la tela responde casi al instante.
      shown += (target - shown) * (dragRef.current ? 0.5 : 0.14);
      if (Math.abs(target - shown) < 0.0005) shown = target;
      stage.style.setProperty("--zip", shown.toFixed(4));
      stage.toggleAttribute("data-open", shown > 0.15);
      // La tela es algo translúcida: la barra se enciende cuando ya no se nota a través de ella.
      stage.toggleAttribute("data-lit", shown > 0.5);

      const zip = clamp(shown / ZIP_END);
      const exit = easeOut(clamp((shown - ZIP_END) / (OPEN_END - ZIP_END)));
      canvas.style.visibility = exit >= 0.999 ? "hidden" : "visible";
      if (exit >= 0.999) return;

      const cx = W / 2;
      const sy = sliderStart(H) + easeInOut(zip) * sliderTravel(H);
      handleRef.current?.style.setProperty("--handle-y", `${sy.toFixed(1)}px`);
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
        shade.addColorStop(0, "rgba(0,0,0,0.3)");
        shade.addColorStop(0.5, "rgba(255,255,255,0.05)");
        shade.addColorStop(1, "rgba(0,0,0,0.3)");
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
        ctx.strokeStyle = tapeColor;
        ctx.lineWidth = 30;
        ctx.stroke(edgeLine);

        // Pespunte paralelo.
        ctx.save();
        ctx.translate(-side * 26, 0);
        ctx.setLineDash([7, 5]);
        ctx.strokeStyle = fabricIsDark ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.3)";
        ctx.lineWidth = 1.3;
        ctx.stroke(edgeLine);
        ctx.translate(-side * 6, 0);
        ctx.stroke(edgeLine);
        ctx.restore();

        // Etiqueta tejida cosida en el panel derecho, como en el frente de un morral.
        if (side > 0) {
          const labelY = H * 0.2;
          const margin = Math.max(14, W * 0.06);
          const scale = clamp((W / 2 - 30 - margin) / LABEL_W, 0.4, 1);
          const room = W / 2 - margin - LABEL_W * scale;
          // Se aparta con la tela; si el borde la alcanza, la empuja en vez de cortarla.
          const open = half(labelY + LABEL_H * scale * 0.5);
          const drift = Math.max(open * 0.55, open + 30 - room);
          ctx.save();
          ctx.translate(W - margin - LABEL_W * scale + drift, labelY);
          ctx.scale(scale, scale);
          ctx.rotate(0.015);
          drawLabel(ctx, yearFont, fabricColor);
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
          ctx.fillStyle = teethColor;
          roundRect(ctx, reach > 0 ? -6 : -7, -3, 13, 6, 2);
          ctx.fill();
          ctx.fillStyle = "rgba(0,0,0,0.28)";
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
        ctx.fillStyle = pullColor;
        roundRect(ctx, -17, 0, 34, 92, 9);
        ctx.fill();
        ctx.shadowColor = "transparent";
        ctx.fillStyle = fabricColor;
        ctx.beginPath();
        ctx.arc(0, 12, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.save();
        ctx.translate(5, 82);
        ctx.rotate(-Math.PI / 2);
        ctx.fillStyle = pullText;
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
      // Si se llega directo a una sala (recarga o enlace), la escena no se dibuja:
      // se deja en su estado final para que la barra de exposiciones sea visible.
      if (!visible) {
        shown = progress();
        stage.toggleAttribute("data-open", shown > 0.15);
        stage.toggleAttribute("data-lit", shown > 0.5);
      }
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

  /** Lleva el scroll a un punto de la escena (0 = cerrada, 1 = abierta). Sin duración, al instante. */
  const goTo = (progress: number, duration = 0) => {
    const stage = stageRef.current;
    if (!stage) return;
    const top = stage.getBoundingClientRect().top + window.scrollY;
    const y = top + (stage.offsetHeight - window.innerHeight) * progress;
    const lenis = (window as LenisWindow).__lenis;
    if (lenis && !staticMode) lenis.scrollTo(y, duration ? { duration } : { immediate: true });
    else window.scrollTo({ top: y, behavior: duration && !staticMode ? "smooth" : "instant" });
  };

  // Hasta el final de la escena: ahí se ven juntos «Museo TOTTO», el calendario y la barra de salas.
  const openZipper = () => goTo(1, 2.4);

  const onHandleDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || dragRef.current) return;
    const cover = event.currentTarget.parentElement!.getBoundingClientRect();
    const slider = parseFloat(event.currentTarget.style.getPropertyValue("--handle-y")) || sliderStart(cover.height);
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      id: event.pointerId,
      startY: event.clientY,
      grab: event.clientY - slider, // el tirador no salta: se conserva el punto de agarre
      amount: (slider - sliderStart(cover.height)) / sliderTravel(cover.height),
      moved: false,
    };
    stageRef.current?.setAttribute("data-dragging", "");
  };

  const endDrag = () => {
    dragRef.current = null;
    stageRef.current?.removeAttribute("data-dragging");
  };

  const onHandleMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.id) return;
    if (!drag.moved && Math.abs(event.clientY - drag.startY) < TAP_PX) return;
    drag.moved = true;
    const H = event.currentTarget.parentElement!.clientHeight;
    const slider = event.clientY - drag.grab;
    drag.amount = clamp((slider - sliderStart(H)) / sliderTravel(H));
    goTo(easeInOutInverse(drag.amount) * ZIP_END);
    if (slider > H * AUTO_FINISH) {
      endDrag();
      goTo(1, 1.2);
    }
  };

  const onHandleUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || event.pointerId !== drag.id) return;
    endDrag();
    if (!drag.moved) openZipper();
    else if (drag.amount > KEEP_OPEN) goTo(1, 1.6);
    else goTo(0, 0.7);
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
      </div>
      <div className="zip-cover">
        {!staticMode && (
          <canvas
            aria-hidden="true"
            className="zip-canvas"
            ref={canvasRef}
          />
        )}
        {/* Solo para mouse y dedo: con teclado o lector de pantalla está «Ingresa aquí». */}
        {!staticMode && (
          <div
            aria-hidden="true"
            className="zip-handle"
            data-lenis-prevent-touch
            onPointerCancel={onHandleUp}
            onPointerDown={onHandleDown}
            onPointerMove={onHandleMove}
            onPointerUp={onHandleUp}
            ref={handleRef}
          >
            <span className="zip-handle-hint">
              Baja la cremallera <span>↓</span>
            </span>
          </div>
        )}
        {/* Versión en texto de la etiqueta del lienzo; se ve en movimiento reducido. */}
        <p className={staticMode ? "zip-year" : "sr-only"}>
          1987
        </p>
        <div className="zip-copy">
          <p className="hud-label">
            <span className="hud-blink" /> FLAGSHIP STORE · ZONA T, BOGOTÁ
          </p>
          <h1 id="hero-title">
            Museo
            <br />
            <em>TOTTO.</em>
          </h1>
          
          <button className="zip-open" onClick={openZipper} type="button">
            <span className="zip-open-teeth" aria-hidden="true" />
            Ingresa aquí
          </button>
          <div aria-hidden="true" className="zip-tag-foot">
            <span className="zip-hint">
               <span></span>
            </span>
            <span className="zip-tag-code">
              REF. MT-2027
              <i className="zip-tag-barcode" />
            </span>
          </div>
        </div>
      </div>
      {/* Destino del enlace «Museo»: el punto del scroll donde la cremallera ya está abierta. */}
      <span aria-hidden="true" className="zip-anchor" id="museo" />
    </section>
  );
}
