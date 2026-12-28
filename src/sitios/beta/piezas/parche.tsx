import type { ReactNode } from "react";
import type { IdParche } from "../tipos";

export const PARCHES: Record<IdParche, { nombre: string; frase: string }> = {
  morrales: { nombre: "El icónico", frase: "Conociste los morrales que marcaron generaciones." },
  licencias: { nombre: "La linterna", frase: "Encontraste a los personajes a oscuras." },
  olimpicos: { nombre: "La llama", frase: "Llevaste la llama por tres Juegos Olímpicos." },
  colaboraciones: { nombre: "El trazo", frase: "Creaste tu propio estampado." },
  simulador: { nombre: "La vuelta", frase: "Terminaste la carrera." },
};

export const ORDEN_PARCHES = Object.keys(PARCHES) as IdParche[];

/* Dibujos en una caja de 120 × 120. Todos comparten paleta: rojo TOTTO, negro y blanco. */
const R = "#d71920";
const N = "#141414";
const B = "#ffffff";
const DIBUJOS: Record<IdParche, { fondo: string; borde: string; arte: ReactNode }> = {
  morrales: {
    fondo: B,
    borde: R,
    arte: (
      <>
        <path d="M46 40c0-16 28-16 28 0" fill="none" stroke={N} strokeWidth="6" />
        <path d="M34 58c0-28 52-28 52 0v28c0 6-4 9-9 9H43c-5 0-9-3-9-9z" fill={R} />
        <path d="M34 72c16-10 36-10 52 0v14c0 6-4 9-9 9H43c-5 0-9-3-9-9z" fill={N} />
        <path d="M37 71c15-9 31-9 46 0" fill="none" stroke={B} strokeDasharray="4 2.5" strokeWidth="3" />
      </>
    ),
  },
  licencias: {
    fondo: N,
    borde: B,
    arte: (
      <>
        <path d="M60 58 28 26h64z" fill={B} />
        <path d="M46 56h28l-5 12H51z" fill={R} />
        <rect fill={B} height="28" rx="3" width="16" x="52" y="68" />
        <circle cx="60" cy="78" fill={R} r="3.5" />
      </>
    ),
  },
  olimpicos: {
    fondo: B,
    borde: N,
    arte: (
      <>
        <path d="M60 20c4 16 24 22 24 42 0 14-10 24-24 24S36 76 36 62c0-8 4-14 9-18 0 6 3 9 6 9 6-8 4-20 9-33z" fill={R} />
        <path d="M61 48c2 8 12 12 12 22 0 8-6 13-13 13s-13-5-13-12c0-9 12-12 14-23z" fill={B} />
        <path d="M44 90h32l-5 10H49z" fill={N} />
      </>
    ),
  },
  colaboraciones: {
    fondo: R,
    borde: B,
    arte: <path d="M26 74c8-34 22-40 26-34 5 8-14 34-6 38 9 4 16-44 28-42 10 2-8 36 2 40 6 2 12-8 18-18" fill="none" stroke={B} strokeLinecap="round" strokeWidth="10" />,
  },
  simulador: {
    fondo: B,
    borde: R,
    arte: (
      <>
        <circle cx="60" cy="60" fill="none" r="28" stroke={N} strokeWidth="13" />
        <circle cx="60" cy="60" fill="none" r="28" stroke={B} strokeDasharray="8 21.3" strokeWidth="3" />
        <circle cx="60" cy="60" fill={R} r="11" />
      </>
    ),
  },
};

/** Parche bordado. Sin título es decorativo; con título se anuncia como imagen. */
export function Parche({ id, titulo, className }: { id: IdParche; titulo?: string; className?: string }) {
  const { fondo, borde, arte } = DIBUJOS[id];
  const trama = `trama-${id}`;
  return (
    <svg
      aria-hidden={titulo ? undefined : true}
      aria-label={titulo}
      className={className}
      role={titulo ? "img" : undefined}
      viewBox="0 0 120 120"
    >
      <defs>
        <pattern height="3" id={trama} patternTransform="rotate(38)" patternUnits="userSpaceOnUse" width="3">
          <path d="M0 0h3" stroke="#000" strokeOpacity="0.16" strokeWidth="1.1" />
          <path d="M0 1.6h3" stroke="#fff" strokeOpacity="0.16" strokeWidth="0.9" />
        </pattern>
      </defs>
      <circle cx="60" cy="60" fill={fondo} r="54" />
      {arte}
      <circle cx="60" cy="60" fill={`url(#${trama})`} r="54" />
      <circle cx="60" cy="60" fill="none" r="54" stroke={borde} strokeWidth="9" />
      <circle cx="60" cy="60" fill="none" r="54" stroke="#000" strokeDasharray="1.4 2.2" strokeOpacity="0.28" strokeWidth="9" />
    </svg>
  );
}

/** Lugar vacío donde irá un parche. */
export function ParcheVacio({ className }: { className?: string }) {
  return (
    <svg aria-hidden className={className} viewBox="0 0 120 120">
      <circle cx="60" cy="60" fill="currentColor" fillOpacity="0.1" r="54" stroke="currentColor" strokeDasharray="9 7" strokeWidth="4" />
    </svg>
  );
}
