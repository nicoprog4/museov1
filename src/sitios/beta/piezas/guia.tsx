"use client";

import { useRef, type ReactNode } from "react";
import { exhibitions } from "@/compartido/content";
import { useMuseo } from "../contexto";
import type { IdParche } from "../tipos";
import { ORDEN_PARCHES } from "./parche";
import css from "./guia.module.css";

interface Props {
  sala: IdParche;
  /** Qué hacer ahora: una sola acción, en palabras simples. */
  tarea: string;
  hecho: number;
  total: number;
  /** La actividad se completó en esta visita. */
  listo: boolean;
  /** Ya tenía el parche: puede seguir sin repetir. */
  ganado: boolean;
  /** Botones propios de la actividad. */
  children?: ReactNode;
}

/** La frase que mejor resume cada sala, tomada del texto oficial. */
const RESUMEN: Record<IdParche, (p: string[]) => string> = {
  morrales: (p) => p[1],
  licencias: (p) => p[1],
  olimpicos: (p) => p[0].split(/(?<=\.)\s+/)[0],
  colaboraciones: (p) => p[1],
  simulador: (p) => p[0],
};

/**
 * El panel guía: siempre en el mismo lugar y con el mismo orden. Responde qué sala es,
 * qué cuenta, qué hay que hacer, cuánto se lleva y a dónde se sigue.
 */
export function Guia({ sala, tarea, hecho, total, listo, ganado, children }: Props) {
  const { ve } = useMuseo();
  const ficha = useRef<HTMLDialogElement>(null);
  const expo = exhibitions.find((e) => e.id === sala)!;
  const n = ORDEN_PARCHES.indexOf(sala) + 1;
  const sigue = exhibitions.find((e) => e.id === ORDEN_PARCHES[n])?.title;
  const fechas = expo.dates.replace("Fechas de exhibición: ", "");
  const cierra = () => ficha.current?.close();

  return (
    <div className={css.guia}>
      <div className={css.ficha}>
        <p className={css.numero}>Sala {n} de {ORDEN_PARCHES.length}</p>
        <h2>{expo.title}</h2>
        <p className={css.resumen}>{RESUMEN[sala](expo.paragraphs)}</p>
        <button className={`enlace ${css.historia}`} onClick={() => ficha.current?.showModal()} type="button">
          Leer la historia
        </button>
      </div>

      <div className={css.tarea} data-listo={listo || undefined}>
        <h3>{listo ? "Sala completada" : "Qué hacer"}</h3>
        <p aria-live="polite" className={css.instruccion}>{tarea}</p>
        <div aria-label="Avance de la sala" aria-valuemax={total} aria-valuemin={0} aria-valuenow={hecho} className={css.progreso} role="progressbar">
          <span aria-hidden className={css.tramos}>
            {Array.from({ length: total }, (_, i) => (
              <i data-hecho={i < hecho || undefined} key={i} />
            ))}
          </span>
          <span>{hecho} de {total}</span>
        </div>
        <div className={css.botones}>
          {children}
          {(listo || ganado) && (
            <button
              aria-label={`Continuar a ${sigue ?? "tu visita"}`}
              className="boton"
              data-continuar
              data-primario={listo || undefined}
              onClick={() => ve(n + 1)}
              type="button"
            >
              <span>Continuar<span className={css.destino}> a {sigue ?? "tu visita"}</span></span>
            </button>
          )}
        </div>
      </div>

      <dialog aria-label={expo.title} className={css.dialogo} data-gesto onClick={(e) => e.target === ficha.current && cierra()} ref={ficha}>
        <div className={css.hoja}>
          <h3>{expo.title}</h3>
          <p className={css.fechas}>{expo.start ? `En el museo: ${fechas}` : "En el museo todo el año"}</p>
          {expo.paragraphs.map((p) => (
            <p key={p.slice(0, 24)}>{p}</p>
          ))}
          {expo.note && <p className={css.nota}>{expo.note}</p>}
          <button className="boton" onClick={cierra} type="button">
            Volver a la sala
          </button>
        </div>
      </dialog>
    </div>
  );
}
