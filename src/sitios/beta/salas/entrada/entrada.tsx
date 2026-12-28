"use client";

import Image from "next/image";
import { useMuseo } from "../../contexto";
import { ORDEN_PARCHES, Parche, ParcheVacio } from "../../piezas/parche";
import { SALAS } from "../../salas";
import type { SalaProps } from "../../tipos";
import css from "./entrada.module.css";

const PASOS = [
  ["Recorre", "las cinco salas del museo"],
  ["Completa", "la actividad de cada una"],
  ["Reúne", "cinco parches y planea tu visita"],
] as const;

/** La bienvenida: qué es, cómo funciona y por dónde se empieza. */
export default function Entrada({ activa, reducido }: SalaProps) {
  const { parches, ve } = useMuseo();
  const falta = ORDEN_PARCHES.find((id) => !parches.includes(id));
  const destino = SALAS.findIndex((s) => s.id === (falta ?? "tu-morral"));

  return (
    <div className={css.entrada} data-activa={activa || undefined} data-quieto={reducido || undefined}>
      <div className={css.texto}>
        <h1>Museo TOTTO</h1>
        <p className={css.frase}>Más de 30 años de historia de la marca, en un recorrido interactivo.</p>
        <ol className={css.pasos}>
          {PASOS.map(([verbo, resto], i) => (
            <li key={verbo}>
              <span aria-hidden>{i + 1}</span>
              <p><b>{verbo}</b> {resto}</p>
            </li>
          ))}
        </ol>
        <div className={css.botones}>
          <button className="boton" data-empezar data-primario onClick={() => ve(destino)} type="button">
            {parches.length === 0 ? "Comenzar el recorrido" : falta ? `Continuar en ${SALAS[destino].nombre}` : "Planear mi visita"}
          </button>
          {falta && (
            <button className="boton" onClick={() => ve(SALAS.length - 1)} type="button">
              Planear mi visita
            </button>
          )}
        </div>
      </div>

      <div className={css.vitrina}>
        <div className={css.morral}>
          <Image alt="Morral negro TOTTO Light con lugar para cinco parches" height={587} priority src="/beta/light.webp" width={485} />
          {ORDEN_PARCHES.map((id, i) => (
            <span className={css.lugar} data-lugar={i} key={id}>
              {parches.includes(id) ? <Parche id={id} /> : <ParcheVacio />}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
