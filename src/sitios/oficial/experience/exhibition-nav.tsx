"use client";

import { useEffect, useRef, useState } from "react";

interface NavItem {
  id: string;
  label: string;
}

/** Barra negra de exposiciones (como en la presentación), fija bajo el header y con la sala activa resaltada. */
export function ExhibitionNav({ items }: { items: NavItem[] }) {
  const listRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => Boolean(el));
    const observer = new IntersectionObserver(
      (entries) => {
        // Al salir de todas las salas no queda ninguna marcada.
        const entered = entries.find((entry) => entry.isIntersecting);
        const left = entries.map((entry) => entry.target.id);
        setActive((current) => entered?.target.id ?? (current && left.includes(current) ? null : current));
      },
      { rootMargin: "-40% 0px -55% 0px" },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [items]);

  // En pantallas angostas la barra se desliza sola para mostrar la sala activa.
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !link) return;
    const bar = list.getBoundingClientRect();
    const item = link.getBoundingClientRect();
    list.scrollBy({ left: item.left - bar.left - (bar.width - item.width) / 2, behavior: "smooth" });
  }, [active]);

  return (
    <nav aria-label="Exposiciones del museo" className="expo-nav">
      <span aria-hidden="true" className="expo-nav-label">Ir a:</span>
      <ol ref={listRef}>
        {items.map((item, index) => (
          <li key={item.id}>
            <a aria-current={active === item.id ? "location" : undefined} href={`#${item.id}`}>
              <span aria-hidden="true" className="expo-nav-index">
                {String(index + 1).padStart(2, "0")}
              </span>
              {item.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
