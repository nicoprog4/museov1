import { SELLOS, type Herramienta } from "./formas";

/** El mismo dibujo que se estampa, para botones y cursor. */
export function Dibujo({ h, className }: { h: Herramienta; className?: string }) {
  return (
    <svg aria-hidden className={className} viewBox="-52 -52 104 104">
      {h === "brocha" ? (
        <path d="M-40 22C-34-18-16-34-10-22-2-6-20 22-6 24 10 26 10-26 24-22 36-18 22 14 40 10" fill="none" stroke="currentColor" strokeLinecap="round" strokeWidth="19" />
      ) : (
        SELLOS[h].map(({ d, g }, i) => (
          <path d={d} fill={g ? "none" : "currentColor"} fillRule="evenodd" key={i} stroke={g ? "currentColor" : "none"} strokeLinecap="round" strokeLinejoin="round" strokeWidth={g} />
        ))
      )}
    </svg>
  );
}

const trazo = { fill: "none", stroke: "currentColor", strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 2.4 } as const;

export const Deshacer = () => (
  <svg aria-hidden viewBox="0 0 24 24"><path d="M9 5 4 10l5 5M4.5 10H14a5.5 5.5 0 0 1 0 11h-3" {...trazo} /></svg>
);
export const Limpiar = () => (
  <svg aria-hidden viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10.5 11v5M13.5 11v5" {...trazo} /></svg>
);
