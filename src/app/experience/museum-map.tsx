"use client";

import { useEffect, useState } from "react";

interface MapRoom {
  id: string;
  number: string;
  label: string;
}

/** Mapa lateral del museo: indica en qué sala estás y permite saltar a otra. */
export function MuseumMap({ rooms }: { rooms: MapRoom[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [inside, setInside] = useState(false);

  useEffect(() => {
    const hall = document.getElementById("salas");
    const sections = rooms
      .map((room) => document.getElementById(room.id))
      .filter((el): el is HTMLElement => Boolean(el));

    const roomObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setActive(entry.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((section) => roomObserver.observe(section));

    const hallObserver = new IntersectionObserver(([entry]) => setInside(entry.isIntersecting), {
      rootMargin: "-30% 0px -30% 0px",
    });
    if (hall) hallObserver.observe(hall);

    return () => {
      roomObserver.disconnect();
      hallObserver.disconnect();
    };
  }, [rooms]);

  return (
    <nav aria-label="Mapa del museo" className={`museum-map${inside ? " is-visible" : ""}`}>
      <span aria-hidden="true" className="museum-map-title">PLANO</span>
      <ol>
        {rooms.map((room) => (
          <li key={room.id}>
            <a aria-current={active === room.id ? "location" : undefined} href={`#${room.id}`}>
              <span className="museum-map-number">{room.number}</span>
              <span className="museum-map-label">{room.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
