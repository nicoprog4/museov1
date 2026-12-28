import { exhibitions } from "@/compartido/content";
import { escribe } from "./marca";
import css from "./simulador.module.css";

export interface Resultado {
  tiempo: number;
  mejor: number;
  record: boolean;
  morrales: number;
}

const nota = exhibitions.find((e) => e.id === "simulador")?.note;

/** El resultado de la vuelta y cómo subirse al simulador real. */
export function Meta({ resultado: { tiempo, mejor, record, morrales } }: { resultado: Resultado }) {
  return (
    <div className={css.meta}>
      <h3>{record ? "Tu mejor vuelta" : "Tu tiempo"}</h3>
      <p className={css.tiempo}>
        {escribe(tiempo)}
        <small> s</small>
      </p>
      <dl className={css.detalle}>
        <div><dt>Mejor tiempo</dt><dd>{escribe(mejor)} s</dd></div>
        <div><dt>Morrales recogidos</dt><dd>{morrales}</dd></div>
      </dl>
      <p className={css.nota}>{nota}</p>
    </div>
  );
}
