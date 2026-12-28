import type { ComponentType } from "react";

export type IdParche = "morrales" | "licencias" | "olimpicos" | "colaboraciones" | "simulador";
export type IdSala = "entrada" | IdParche | "tu-morral";

/** Lo que el museo le entrega a cada sala. */
export interface SalaProps {
  /** La sala está a la vista. Las animaciones continuas y los lienzos solo corren si es true. */
  activa: boolean;
  /** La sala es la actual o una vecina: se pueden cargar imágenes y preparar cosas pesadas. */
  cerca: boolean;
  /** La persona prefiere menos movimiento: sin animaciones continuas ni desplazamientos largos. */
  reducido: boolean;
  /** Ya ganó el parche de esta sala (en esta visita o en una anterior). */
  ganado: boolean;
  /** Se llama UNA vez, al completar el juego de la sala. El museo muestra y guarda el parche. */
  alGanar: () => void;
}

export interface DefSala {
  id: IdSala;
  nombre: string;
  Sala: ComponentType<SalaProps>;
}
