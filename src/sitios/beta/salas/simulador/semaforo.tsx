import css from "./simulador.module.css";

/** Semáforo de largada: cinco luces rojas que se encienden y se apagan juntas. */
export function Semaforo({ luces, className }: { luces: number; className?: string }) {
  return (
    <div aria-hidden className={`${css.semaforo} ${className ?? ""}`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span data-prendida={n <= luces || undefined} key={n} />
      ))}
    </div>
  );
}
