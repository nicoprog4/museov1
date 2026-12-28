import { createContext, useContext } from "react";
import type { IdParche } from "./tipos";

/** Lo que necesitan la entrada y la sala final: los parches ganados y cómo ir a otra sala. */
export const Contexto = createContext<{ parches: IdParche[]; ve: (sala: number) => void }>({ parches: [], ve: () => {} });
export const useMuseo = () => useContext(Contexto);
