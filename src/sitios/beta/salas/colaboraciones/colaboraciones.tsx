"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Guia } from "../../piezas/guia";
import type { SalaProps } from "../../tipos";
import css from "./colaboraciones.module.css";
import { COLORES, type Color, type Herramienta } from "./formas";
import { Deshacer, Dibujo, Limpiar } from "./iconos";
import { ALTO, sorprende } from "./sorpresas";
import { Taller } from "./taller";

const HERRAMIENTAS: [Herramienta, string][] = [
  ["brocha", "Brocha"],
  ["flor", "Sello de flor"],
  ["rayo", "Sello de rayo"],
  ["rueda", "Sello de rueda"],
  ["onda", "Sello de ondas"],
  ["estrella", "Sello de estrella"],
];
const NOMBRES = Object.keys(COLORES) as Color[];
/** Sellos o trazos para poder exhibir. */
const META = 8;
const RADIO = 0.1;
const PASO = 0.05;

const FLECHAS: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};

const azar = (a: number, b: number) => a + Math.random() * (b - a);

/** La persona es el artista invitado: estampa un morral en blanco y lo exhibe en la vitrina. */
export default function Colaboraciones({ activa, cerca, reducido, ganado, alGanar }: SalaProps) {
  const [herramienta, setHerramienta] = useState<Herramienta>("flor");
  const [color, setColor] = useState<Color>("rojo");
  const [marcas, setMarcas] = useState(0);
  const [pasos, setPasos] = useState(0);
  const [listo, setListo] = useState(false);
  const [vitrina, setVitrina] = useState(false);

  const taller = useRef<Taller | null>(null);
  const seca = useRef<HTMLCanvasElement>(null);
  const fresca = useRef<HTMLCanvasElement>(null);
  const encima = useRef<HTMLCanvasElement>(null);
  const morral = useRef<HTMLDivElement>(null);
  const superficie = useRef<HTMLButtonElement>(null);
  const cursor = useRef<HTMLDivElement>(null);
  const volver = useRef<HTMLButtonElement>(null);
  const antes = useRef<DOMRect | null>(null);
  const avisado = useRef(false);
  const lugar = useRef({ x: 0.33, y: 0.6 });
  const gesto = useRef<{ id: number; x: number; y: number; r: number } | null>(null);

  // La foto se convierte en tela una sola vez, cuando la sala está cerca.
  useEffect(() => {
    if (!cerca || taller.current || !seca.current || !fresca.current || !encima.current) return;
    const t = new Taller(seca.current, fresca.current, encima.current, (m, p) => {
      setMarcas(m);
      setPasos(p);
    });
    taller.current = t;
    t.carga().then(
      () => setListo(true),
      () => (taller.current = null),
    );
  }, [cerca]);

  useEffect(() => {
    const el = morral.current;
    if (!el) return;
    const mira = new ResizeObserver(() => taller.current?.ajusta());
    mira.observe(el);
    return () => mira.disconnect();
  }, []);

  useEffect(() => {
    if (taller.current) taller.current.quieto = reducido;
  }, [reducido, listo]);

  useEffect(() => {
    if (activa) return;
    if (gesto.current) taller.current?.terminaGesto();
    gesto.current = null;
    taller.current?.acaba();
  }, [activa]);

  // Del taller a la vitrina (y de regreso): el morral viaja desde donde estaba, dando una vuelta.
  useLayoutEffect(() => {
    const el = morral.current;
    const a = antes.current;
    if (!el || !a) return;
    antes.current = null;
    if (reducido) {
      el.animate([{ opacity: 0 }, { opacity: 1 }], 300);
    } else {
      const b = el.getBoundingClientRect();
      const x = a.left + a.width / 2 - b.left - b.width / 2;
      const y = a.top + a.height / 2 - b.top - b.height / 2;
      const k = a.width / b.width;
      const giro = vitrina ? 360 : -360;
      const cuadro = (dx: number, dy: number, e: number, g: number) => ({
        transform: `translate(${dx}px, ${dy}px) perspective(1400px) scale(${e}) rotateY(${g}deg)`,
      });
      el.animate(
        [
          { ...cuadro(x, y, k, 0), easing: "cubic-bezier(0.5, 0, 0.7, 0.6)" },
          { ...cuadro(x * 0.4, Math.min(y, 0) - b.height * 0.1, (k + 1) / 2, giro * 0.55), offset: 0.45, easing: "cubic-bezier(0.2, 0.5, 0.2, 1)" },
          cuadro(0, 0, 1, giro),
        ],
        vitrina ? 1300 : 800,
      );
    }
    (vitrina ? volver.current : superficie.current)?.focus({ preventScroll: true });
  }, [vitrina, reducido]);

  const cambia = (exhibe: boolean) => {
    taller.current?.acaba();
    morral.current?.getAnimations().forEach((a) => a.cancel());
    antes.current = morral.current?.getBoundingClientRect() ?? null;
    setVitrina(exhibe);
    if (exhibe && !avisado.current && !ganado) alGanar();
    if (exhibe) avisado.current = true;
  };

  const lleva = (x: number, y: number) => {
    lugar.current = { x, y };
    cursor.current?.style.setProperty("--x", `${x * 100}%`);
    cursor.current?.style.setProperty("--y", `${(y / ALTO) * 100}%`);
  };
  const punto = (e: { clientX: number; clientY: number }) => {
    const r = superficie.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.width };
  };

  const baja = (e: PointerEvent<HTMLButtonElement>) => {
    const t = taller.current;
    if (!t || !listo || gesto.current || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { x, y } = punto(e);
    lleva(x, y);
    t.empiezaGesto();
    const r = RADIO * azar(0.92, 1.12);
    gesto.current = { id: e.pointerId, x, y, r };
    if (herramienta === "brocha") t.brocha(color, x, y);
    else t.sella(herramienta, color, x, y, r, azar(-0.35, 0.35));
  };

  const mueve = (e: PointerEvent<HTMLButtonElement>) => {
    const { x, y } = punto(e);
    if (e.pointerType === "mouse") {
      // Mientras se estampa, el sello de muestra se aparta.
      if (gesto.current) delete cursor.current?.dataset.raton;
      else if (cursor.current) cursor.current.dataset.raton = "";
      lleva(x, y);
    }
    const g = gesto.current;
    const t = taller.current;
    if (!g || !t || g.id !== e.pointerId) return;
    if (herramienta === "brocha") {
      const juntos = e.nativeEvent.getCoalescedEvents?.() ?? [];
      for (const j of juntos.length ? juntos : [e.nativeEvent]) {
        const q = punto(j);
        t.brocha(color, q.x, q.y);
      }
      return;
    }
    // Rastro de sellos: cada uno sale con otro tamaño y otro giro, sin montarse.
    for (;;) {
      const r = RADIO * azar(0.45, 1.05);
      const d = Math.hypot(x - g.x, y - g.y);
      const paso = (g.r + r) * 0.98;
      if (d < paso) return;
      g.x += ((x - g.x) / d) * paso;
      g.y += ((y - g.y) / d) * paso;
      g.r = r;
      t.sella(herramienta, color, g.x, g.y, r, azar(-0.8, 0.8));
    }
  };

  const suelta = (e: PointerEvent<HTMLButtonElement>) => {
    if (gesto.current?.id !== e.pointerId) return;
    gesto.current = null;
    taller.current?.terminaGesto();
  };

  const tecla = (e: KeyboardEvent) => {
    const d = FLECHAS[e.key];
    if (!d) return;
    e.preventDefault();
    const { x, y } = lugar.current;
    lleva(Math.min(0.97, Math.max(0.03, x + d[0] * PASO)), Math.min(ALTO - 0.03, Math.max(0.03, y + d[1] * PASO)));
  };

  /** Enter, Espacio o el doble toque de un lector de pantalla. */
  const estampaEnCursor = () => {
    const t = taller.current;
    if (!t || !listo) return;
    const { x, y } = lugar.current;
    t.empiezaGesto();
    if (herramienta === "brocha") for (const u of [-0.07, -0.03, 0.03, 0.07]) t.brocha(color, x + u, y - Math.sin(u * 40) * 0.015);
    else t.sella(herramienta, color, x, y, RADIO, azar(-0.35, 0.35));
    t.terminaGesto();
  };

  const puede = marcas >= META;
  const tarea = vitrina
    ? "Tu diseño ya está en la vitrina del museo."
    : puede
      ? "Ya puedes exhibirlo, o seguir estampando."
      : marcas === 0
        ? "Elige una forma y un color, y estampa el morral."
        : "Sigue estampando hasta completar ocho.";

  return (
    <>
    <Guia ganado={ganado} hecho={vitrina ? META : Math.min(marcas, META)} listo={vitrina} sala="colaboraciones" tarea={tarea} total={META}>
      {vitrina ? (
        <button className="boton" data-volver onClick={() => cambia(false)} ref={volver} type="button">
          Seguir pintando
        </button>
      ) : (
        <>
          {puede && (
            <button className="boton" data-exhibir data-primario onClick={() => cambia(true)} type="button">
              Exhibir
            </button>
          )}
          <button className="boton" data-sorpresa disabled={!listo} onClick={() => taller.current?.sorpresa(sorprende())} type="button">
            Sorpréndeme
          </button>
        </>
      )}
    </Guia>
    <div
      className={`escena ${css.sala}`}
      data-activa={activa || undefined}
      data-quieto={reducido || undefined}
      data-vitrina={vitrina || undefined}
      style={{ "--pintura": COLORES[color] } as CSSProperties}
    >
      <div aria-hidden className={css.piso} />
      <div aria-hidden className={css.ventana}>
        <i />
        <b />
      </div>

      <div className={css.hueco}>
        <div className={css.morral} data-listo={listo || undefined} ref={morral}>
          <div className={css.balanceo}>
            <canvas aria-hidden ref={seca} />
            <canvas aria-hidden ref={fresca} />
            <canvas aria-hidden ref={encima} />
          </div>
          <button
            aria-label="Morral en blanco. Muévete con las flechas y estampa con Espacio"
            className={css.superficie}
            data-gesto
            data-lienzo-morral
            data-teclas
            inert={vitrina}
            onClick={(e) => e.detail === 0 && estampaEnCursor()}
            onContextMenu={(e) => e.preventDefault()}
            onKeyDown={tecla}
            onPointerCancel={suelta}
            onPointerDown={baja}
            onPointerLeave={() => delete cursor.current?.dataset.raton}
            onPointerMove={mueve}
            onPointerUp={suelta}
            ref={superficie}
            type="button"
          />
          <div aria-hidden className={css.cursor} data-brocha={herramienta === "brocha" || undefined} data-virgen={(listo && marcas === 0) || undefined} ref={cursor}>
            {herramienta !== "brocha" && <Dibujo h={herramienta} />}
          </div>
        </div>
      </div>

      <div className={css.mesa} inert={vitrina}>
        <div className={css.herramientas}>
          <div aria-label="Formas" className={css.formas} role="group">
            {HERRAMIENTAS.map(([h, nombre]) => (
              <button aria-label={nombre} aria-pressed={h === herramienta} data-forma={h} key={h} onClick={() => setHerramienta(h)} type="button">
                <Dibujo h={h} />
              </button>
            ))}
          </div>
          <div className={css.fila}>
            <div aria-label="Colores" className={css.colores} role="group">
              {NOMBRES.map((c) => (
                <button
                  aria-label={`Color ${c === "tinta" ? "negro" : c}`}
                  aria-pressed={c === color}
                  data-color={c}
                  key={c}
                  onClick={() => setColor(c)}
                  style={{ "--muestra": COLORES[c] } as CSSProperties}
                  type="button"
                />
              ))}
            </div>
            <div className={css.acciones}>
              <button aria-label="Deshacer" data-deshacer disabled={!pasos} onClick={() => taller.current?.deshace()} type="button">
                <Deshacer />
                <span>Deshacer</span>
              </button>
              <button aria-label="Empezar de nuevo" data-limpiar disabled={!pasos} onClick={() => taller.current?.limpia()} type="button">
                <Limpiar />
                <span>Empezar de nuevo</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={css.placa}>
        <h3>TOTTO × tú</h3>
        <p>En esta exposición conocerás también colecciones creadas con Karol{"\u00a0"}G, Mariana Pajón y artistas como Viviana Grondona.</p>
      </div>
    </div>
    </>
  );
}
