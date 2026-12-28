import dynamic from "next/dynamic";
import type { DefSala } from "./tipos";

/** Orden del recorrido. Cada sala vive en su carpeta, con su propio código y estilos. */
export const SALAS: DefSala[] = [
  { id: "entrada", nombre: "Inicio", Sala: dynamic(() => import("./salas/entrada/entrada")) },
  { id: "morrales", nombre: "Morrales icónicos", Sala: dynamic(() => import("./salas/morrales/morrales")) },
  { id: "licencias", nombre: "Licencias", Sala: dynamic(() => import("./salas/licencias/licencias")) },
  { id: "olimpicos", nombre: "Olímpicos", Sala: dynamic(() => import("./salas/olimpicos/olimpicos")) },
  { id: "colaboraciones", nombre: "Colaboraciones", Sala: dynamic(() => import("./salas/colaboraciones/colaboraciones")) },
  { id: "simulador", nombre: "Simulador", Sala: dynamic(() => import("./salas/simulador/simulador")) },
  { id: "tu-morral", nombre: "Tu visita", Sala: dynamic(() => import("./salas/tu-morral/tu-morral")) },
];
