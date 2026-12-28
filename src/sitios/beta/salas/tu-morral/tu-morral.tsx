"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { contactEmail, exhibitions, visitInfo } from "@/compartido/content";
import { useMuseo } from "../../contexto";
import { ORDEN_PARCHES, PARCHES, Parche, ParcheVacio } from "../../piezas/parche";
import { SALAS } from "../../salas";
import type { IdParche, SalaProps } from "../../tipos";
import { guardaImagen } from "./guarda-imagen";
import css from "./tu-morral.module.css";

const COMO_LLEGAR =
  "https://www.google.com/maps/dir/?api=1&destination=TOTTO+Flagship+Store%2C+Zona+T%2C+Bogot%C3%A1&destination_place_id=ChIJjWg5SPWaP44RTHDTnKWrnZ8";

export type Lugares = Record<IdParche, { x: number; y: number; giro: number }>;

/** Centro de cada parche, en % del morral. */
const INICIO: Lugares = {
  morrales: { x: 42, y: 29, giro: -8 },
  licencias: { x: 65, y: 26, giro: 9 },
  olimpicos: { x: 29, y: 68, giro: 6 },
  colaboraciones: { x: 67, y: 61, giro: -10 },
  simulador: { x: 43, y: 86, giro: -4 },
};

const limita = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** Final del recorrido: el morral con sus parches y todo lo necesario para ir en persona. */
export default function TuMorral({ cerca, reducido }: SalaProps) {
  const { parches, ve } = useMuseo();
  const [lugares, setLugares] = useState(INICIO);
  const [aviso, setAviso] = useState("");
  const morral = useRef<HTMLDivElement>(null);
  const visita = useRef<HTMLDivElement>(null);
  const agarre = useRef<{ id: IdParche; dx: number; dy: number } | null>(null);
  const faltan = ORDEN_PARCHES.length - parches.length;

  const mueve = (id: IdParche, x: number, y: number) =>
    setLugares((l) => ({ ...l, [id]: { ...l[id], x: limita(x, 14, 86), y: limita(y, 12, 94) } }));

  const punto = (e: PointerEvent) => {
    const r = morral.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };

  const agarra = (e: PointerEvent<HTMLButtonElement>, id: IdParche) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = punto(e);
    agarre.current = { id, dx: lugares[id].x - p.x, dy: lugares[id].y - p.y };
  };
  const arrastra = (e: PointerEvent) => {
    const a = agarre.current;
    if (!a) return;
    const p = punto(e);
    mueve(a.id, p.x + a.dx, p.y + a.dy);
  };
  const teclas = (e: KeyboardEvent, id: IdParche) => {
    const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[e.key];
    if (!d) return;
    e.preventDefault();
    mueve(id, lugares[id].x + d[0], lugares[id].y + d[1]);
  };

  const guarda = async () => {
    setAviso("Preparando tu imagen…");
    const resultado = await guardaImagen(morral.current!, parches, lugares);
    setAviso(
      { guardada: "Listo: la imagen quedó en tus descargas.", compartida: "", error: "No se pudo crear la imagen. Inténtalo otra vez." }[resultado],
    );
  };

  return (
    <div className={css.sala} data-scroll>
      <div className={css.lado}>
        <h2 className={css.titulo}>{faltan === 0 ? "Recorrido completo" : `Tienes ${parches.length} de ${ORDEN_PARCHES.length} parches`}</h2>
        <div className={css.morral} data-morral ref={morral}>
          <Image alt="Morral negro TOTTO Light con tus parches" height={587} loading={cerca ? "eager" : "lazy"} src="/beta/light.webp" width={485} />
          {ORDEN_PARCHES.map((id) => {
            const { x, y, giro } = lugares[id];
            const estilo = { left: `${x}%`, top: `${y}%`, rotate: `${giro}deg` };
            return parches.includes(id) ? (
              <button
                aria-label={`Parche ${PARCHES[id].nombre}. Usa las flechas para moverlo`}
                className={css.parche}
                data-gesto
                data-teclas
                key={id}
                onKeyDown={(e) => teclas(e, id)}
                onPointerCancel={() => (agarre.current = null)}
                onPointerDown={(e) => agarra(e, id)}
                onPointerMove={arrastra}
                onPointerUp={() => (agarre.current = null)}
                style={estilo}
                type="button"
              >
                <Parche id={id} />
              </button>
            ) : (
              <button
                aria-label={`Te falta el parche de ${PARCHES[id].nombre}. Ir a la sala`}
                className={css.parche}
                key={id}
                onClick={() => ve(SALAS.findIndex((s) => s.id === id))}
                style={estilo}
                type="button"
              >
                <ParcheVacio />
              </button>
            );
          })}
        </div>
        <p className={css.ayuda}>
          {parches.length > 0 && "Arrastra los parches para acomodarlos. "}
          {faltan > 0 && `Toca un círculo vacío para ir a ${faltan === 1 ? "la sala que falta" : "una sala pendiente"}.`}
        </p>
        <div className={css.botones}>
          {parches.length > 0 && (
            <button className="boton" onClick={guarda} type="button">
              Guardar mi morral
            </button>
          )}
          <button
            className={`boton ${css.bajar}`}
            data-primario
            onClick={() => visita.current?.scrollIntoView({ behavior: reducido ? "auto" : "smooth" })}
            type="button"
          >
            Planea tu visita
          </button>
        </div>
        <p aria-live="polite" className={css.ayuda}>{aviso}</p>
      </div>

      <div className={css.visita} ref={visita}>
        <h2>Planea tu visita</h2>
        <p className={css.entradilla}>Conoce estas piezas en la Flagship Store de la Zona T, según el calendario de exposiciones. La entrada es libre.</p>

        <figure className={css.foto}>
          <Image alt="Fachada de la Flagship Store TOTTO en la Zona T de Bogotá" fill loading={cerca ? "eager" : "lazy"} sizes="(max-width: 900px) 92vw, 40vw" src="/images/museo/flagship-zona-t.jpg" />
        </figure>

        <dl className={css.datos}>
          <div>
            <dt>Dónde</dt>
            <dd>
              {visitInfo.address}, Zona T, Bogotá
              <br />
              Flagship Store TOTTO, tercer piso
            </dd>
          </div>
          {visitInfo.hours.map((h) => (
            <div key={h.days}>
              <dt>{h.days}</dt>
              <dd>{h.time}</dd>
            </div>
          ))}
        </dl>
        <a className="boton" data-primario href={COMO_LLEGAR} rel="noreferrer" target="_blank">
          Cómo llegar
        </a>

        <h3>Calendario de exposiciones</h3>
        <ul className={css.calendario}>
          {exhibitions.map((e) => (
            <li key={e.id}>
              <span>{e.title}</span>
              <span>{e.start ? e.dates.replace("Fechas de exhibición: ", "") : "Todo el año"}</span>
            </li>
          ))}
        </ul>

        <h3>Visitas guiadas</h3>
        <p>
          Para empresas, colegios e instituciones de educación superior: {visitInfo.guided.schedule.toLowerCase()} Escríbenos a{" "}
          <a href={`mailto:${contactEmail}?subject=${encodeURIComponent("Visita guiada al Museo TOTTO")}`}>{contactEmail}</a>.
        </p>
      </div>
    </div>
  );
}
