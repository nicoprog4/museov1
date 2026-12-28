"use client";

import { useEffect, useState } from "react";
import { applyPrefs, defaultPrefs, readPrefs, type VisitPrefs } from "./prefs";

const groups: {
  key: keyof VisitPrefs;
  legend: string;
  options: { value: string; label: string; hint: string }[];
}[] = [
  {
    key: "text",
    legend: "Tamaño del texto",
    options: [
      { value: "normal", label: "Normal", hint: "Tamaño original" },
      { value: "large", label: "Grande", hint: "Letra más grande en las salas y la información" },
    ],
  },
  {
    key: "contrast",
    legend: "Contraste",
    options: [
      { value: "normal", label: "Normal", hint: "Textos secundarios en gris" },
      { value: "high", label: "Alto", hint: "Todo el texto en negro" },
    ],
  },
  {
    key: "motion",
    legend: "Movimiento",
    options: [
      { value: "auto", label: "Automático", hint: "Sigue la configuración de tu dispositivo" },
      { value: "full", label: "Completo", hint: "Cremallera y transiciones" },
      { value: "reduced", label: "Reducido", hint: "Sin animaciones ni desplazamientos largos" },
    ],
  },
];

/** Panel "Tu visita": cada persona ajusta el museo a su manera. */
export function VisitPanel() {
  const [prefs, setPrefs] = useState<VisitPrefs>(defaultPrefs);

  useEffect(() => {
    // Sincroniza con lo guardado (el script de arranque ya lo aplicó al <html>).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setPrefs(readPrefs());
  }, []);

  const update = (key: keyof VisitPrefs, value: string) => {
    const next = { ...prefs, [key]: value } as VisitPrefs;
    setPrefs(next);
    applyPrefs(next);
  };

  return (
    <>
      <button className="visit-toggle" popoverTarget="tu-visita" type="button">
        <span aria-hidden="true" className="visit-toggle-icon">Aa</span>
        Accesibilidad
      </button>
      <div aria-labelledby="tu-visita-title" className="visit-panel" data-lenis-prevent id="tu-visita" popover="auto" role="dialog">
        <header>
          <p className="hud-label">Se guarda en este navegador</p>
          <h2 id="tu-visita-title">Ajusta la página para verla mejor</h2>
          <button aria-label="Cerrar preferencias" className="visit-close" popoverTarget="tu-visita" popoverTargetAction="hide" type="button">
            ×
          </button>
        </header>
        {groups.map((group) => (
          <fieldset key={group.key}>
            <legend>{group.legend}</legend>
            <div className="visit-options">
              {group.options.map((option) => (
                <label className="visit-option" key={option.value}>
                  <input
                    checked={prefs[group.key] === option.value}
                    name={`visita-${group.key}`}
                    onChange={() => update(group.key, option.value)}
                    type="radio"
                    value={option.value}
                  />
                  <span>
                    <strong>{option.label}</strong>
                    <small>{option.hint}</small>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </div>
    </>
  );
}
