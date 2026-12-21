"use client";

import Image from "next/image";
import { useRef } from "react";
import type { ExhibitCard, ExhibitRoom } from "./content";
import { ArrowIcon } from "./icons";

/** Estado de procedencia visible en la etiqueta de equipaje de cada ficha. */
function provenance(card: ExhibitCard) {
  if (!card.image) return { label: "POR CONFIRMAR", tone: "pending" } as const;
  if (card.sourceUrl) return { label: "FUENTE PÚBLICA", tone: "public" } as const;
  return { label: "MATERIAL APORTADO", tone: "provided" } as const;
}

export function RoomCarousel({ room }: { room: ExhibitRoom }) {
  const railRef = useRef<HTMLDivElement>(null);

  function moveRail(direction: -1 | 1) {
    const rail = railRef.current;
    if (!rail) return;

    const firstCard = rail.querySelector<HTMLElement>(".archive-card");
    const step = firstCard ? firstCard.offsetWidth + 18 : rail.clientWidth;
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";

    rail.scrollBy({ left: direction * step, behavior });
  }

  return (
    <div className="room-carousel">
      <div className="rail-toolbar">
        <p>Desliza las imágenes para recorrer la sala</p>
        <div className="rail-controls">
          <button
            aria-label={`Imágenes anteriores: ${room.title}`}
            className="round-button"
            onClick={() => moveRail(-1)}
            type="button"
          >
            ←
          </button>
          <button
            aria-label={`Más imágenes: ${room.title}`}
            className="round-button"
            onClick={() => moveRail(1)}
            type="button"
          >
            →
          </button>
        </div>
      </div>
      <div
        aria-label={`Fotografías y piezas de ${room.title}`}
        className="archive-rail"
        ref={railRef}
        role="region"
        tabIndex={0}
      >
        {room.cards.map((card, index) => (
          <article className="archive-card" data-reveal key={`${room.id}-${card.title}`}>
            <div className="archive-visual">
              {card.image ? (
                <Image
                  alt={card.imageAlt ?? ""}
                  className="archive-image"
                  fill
                  sizes="(max-width: 760px) 84vw, (max-width: 1100px) 48vw, 34vw"
                  src={card.image}
                />
              ) : (
                <div
                  aria-hidden="true"
                  className={`archive-placeholder archive-placeholder--${card.visual ?? "object"}`}
                >
                  <span>{card.visual === "record" ? "ORO" : "OBJETO"}</span>
                  <small>EN INVESTIGACIÓN</small>
                </div>
              )}
              <span className="archive-index">
                {room.number}.{String(index + 1).padStart(2, "0")}
              </span>
              <span className="archive-image-label">{card.imageLabel}</span>
              <span aria-hidden="true" className="xray-sweep" />
              <span className="luggage-tag">
                <span className="luggage-tag-route">BOG → SALA {room.number}</span>
                <span className={`luggage-tag-status luggage-tag-status--${provenance(card).tone}`}>
                  {provenance(card).label}
                </span>
              </span>
            </div>
            <div className="archive-card-copy">
              <h3>{card.title}</h3>
              <p>{card.description}</p>
              <div className="archive-credit">
                <span>{card.sourceLabel}</span>
                {card.sourceUrl && (
                  <a href={card.sourceUrl} rel="noreferrer" target="_blank">
                    Consultar fuente <ArrowIcon diagonal />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
