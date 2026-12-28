"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { Vitrine } from "@/compartido/content";

/** Tres vitrinas sobre fondo blanco. Cada vitrina se abre en grande (dialog nativo). */
export function VitrineGallery({ items, room }: { items: Vitrine[]; room: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState<Vitrine | null>(null);

  const open = (item: Vitrine) => {
    setCurrent(item);
    dialogRef.current?.showModal();
  };

  return (
    <div className="vitrine-hall">
      <ul className="vitrine-grid">
        {items.map((item, index) => (
          <li className="vitrine" data-reveal key={item.title}>
            <button
              aria-label={`Ampliar ${item.title}`}
              className="vitrine-glass"
              onClick={() => open(item)}
              type="button"
            >
              <Image
                alt={item.alt}
                className="vitrine-image"
                fill
                sizes="(max-width: 760px) 88vw, 30vw"
                src={item.image}
              />
              <span aria-hidden="true" className="vitrine-zoom">＋</span>
            </button>
            <p className="vitrine-caption">
              <span>{room} · {String(index + 1).padStart(2, "0")}</span>
              {item.title}
            </p>
          </li>
        ))}
      </ul>

      <dialog
        aria-label={current?.title ?? "Vitrina"}
        className="vitrine-dialog"
        onClick={(event) => {
          if (event.target === dialogRef.current) dialogRef.current?.close();
        }}
        ref={dialogRef}
      >
        {current && (
          <figure>
            <div className="vitrine-dialog-image">
              <Image alt={current.alt} fill sizes="90vw" src={current.image} />
            </div>
            <figcaption>
              <span className="hud-label hud-label--light">{room.toUpperCase()}</span>
              <strong>{current.title}</strong>
            </figcaption>
          </figure>
        )}
        <form method="dialog">
          <button aria-label="Cerrar" className="vitrine-close" type="submit">×</button>
        </form>
      </dialog>
    </div>
  );
}
