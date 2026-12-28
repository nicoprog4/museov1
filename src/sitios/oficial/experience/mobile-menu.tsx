"use client";

import { useRef } from "react";

interface MenuLink {
  href: string;
  label: string;
}

/** Menú del celular: las mismas secciones del menú de escritorio, en una lista de botones grandes. */
export function MobileMenu({ links }: { links: MenuLink[] }) {
  const menuRef = useRef<HTMLElement>(null);

  return (
    <>
      <button className="mobile-menu" popoverTarget="menu-movil" type="button">
        <span aria-hidden="true" className="mobile-menu-icon" />
        Menú
      </button>
      <nav aria-label="Menú" className="mobile-menu-panel" id="menu-movil" popover="auto" ref={menuRef}>
        <ul>
          {links.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => menuRef.current?.hidePopover()}>
                {link.label}
              </a>
            </li>
          ))}
          <li>
            <button onClick={() => menuRef.current?.hidePopover()} popoverTarget="tu-visita" popoverTargetAction="show" type="button">
              Accesibilidad
            </button>
          </li>
        </ul>
      </nav>
    </>
  );
}
