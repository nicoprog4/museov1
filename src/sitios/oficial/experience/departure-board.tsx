"use client";

import { useEffect, useRef, useState } from "react";
import { byStart } from "@/compartido/content";
import { isReducedMotion } from "./prefs";

export interface BoardRow {
  id: string;
  title: string;
  when: string;
  start?: string;
  end?: string;
}

type Status = { label: string; tone: "now" | "next" | "later" | "done" | "always" };

const FLAP = "ABCDEFGHIJKLMNÑOPQRSTUVWXYZ0123456789–· ";

function statusFor(row: BoardRow, today: Date, nextId: string | undefined): Status {
  if (!row.start || !row.end) return { label: "Permanente", tone: "always" };
  const [sy, sm] = row.start.split("-").map(Number);
  const [ey, em] = row.end.split("-").map(Number);
  const start = new Date(sy, sm - 1, 1);
  const end = new Date(ey, em, 0, 23, 59);
  if (today > end) return { label: "Finalizada", tone: "done" };
  if (today >= start) return { label: "En exhibición", tone: "now" };
  return row.id === nextId ? { label: "Próxima", tone: "next" } : { label: "Programada", tone: "later" };
}

/** Texto con efecto de tablero de aeropuerto (split-flap) al entrar en pantalla. */
function Flap({ text, delay, run }: { text: string; delay: number; run: boolean }) {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (!run) return;
    let frame = 0;
    const total = 16;
    let timer: number;
    const step = () => {
      frame++;
      setShown(
        text
          .split("")
          .map((char, i) => {
            if (char === " " || frame > total * (0.4 + (i / text.length) * 0.6)) return char;
            return FLAP[Math.floor(Math.random() * FLAP.length)];
          })
          .join(""),
      );
      if (frame <= total) timer = window.setTimeout(step, 42);
    };
    const start = window.setTimeout(step, delay);
    return () => {
      window.clearTimeout(start);
      window.clearTimeout(timer);
    };
  }, [run, text, delay]);

  return <span className="flap">{shown}</span>;
}

/** Tablero de salidas: calendario de exposiciones 2027 con estado calculado según la fecha. */
export function DepartureBoard({ rows }: { rows: BoardRow[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  const [today, setToday] = useState<Date | null>(null);

  useEffect(() => {
    // La fecha se toma en el navegador para que el estado no quede congelado en el build.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setToday(new Date());
    const el = ref.current;
    if (!el || isReducedMotion()) return;
    // Detrás de la cremallera: el tablero «gira» justo cuando la cremallera se abre.
    const stage = el.closest(".zip-stage");
    if (stage) {
      const watch = new MutationObserver(() => {
        if (stage.hasAttribute("data-open")) {
          setRun(true);
          watch.disconnect();
        }
      });
      watch.observe(stage, { attributes: true, attributeFilter: ["data-open"] });
      return () => watch.disconnect();
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setRun(true);
        observer.disconnect();
      }
    }, { threshold: 0.35 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const ordered = [...rows].sort(byStart);
  const now = today ?? new Date(2026, 11, 1);
  const nextId = ordered.find((row) => row.start && new Date(`${row.start}-01T00:00`) > now)?.id;

  return (
    <div className="board" ref={ref}>
      <div className="board-head">
        <p className="hud-label">
          <span className="hud-blink" /> CALENDARIO DE EXPOSICIONES 2027
        </p>
        <p className="board-gate">FLAGSHIP TOTTO · 3ER PISO</p>
      </div>
      <table>
        <caption className="sr-only">Calendario de exposiciones del Museo TOTTO</caption>
        <thead>
          <tr>
            <th scope="col">Exposición</th>
            <th scope="col">Fechas</th>
            <th scope="col">Estado</th>
          </tr>
        </thead>
        <tbody>
          {ordered.map((row, index) => {
            const status = statusFor(row, now, nextId);
            return (
              <tr key={row.id}>
                <td>
                  <a href={`#${row.id}`}>
                    <Flap delay={index * 120} run={run} text={row.title.toUpperCase()} />
                  </a>
                </td>
                <td>
                  <Flap delay={index * 120 + 200} run={run} text={row.when.toUpperCase()} />
                </td>
                <td>
                  <span className={`board-status board-status--${status.tone}`}>{status.label}</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
