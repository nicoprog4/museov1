"use client";

import { useEffect, useState } from "react";
import { luggagePieces } from "./luggage";

/**
 * El mostrador: piezas 3D girando sobre podios, con <model-viewer> de Google
 * (formato glTF/GLB, el mismo que usa la Búsqueda de Google para objetos 3D y AR).
 * El componente web solo se registra en el navegador.
 */
export function Showroom() {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const piece = luggagePieces[active];

  useEffect(() => {
    let alive = true;
    import("@google/model-viewer").then(() => alive && setReady(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className={`showroom${ready ? " is-ready" : ""}`} aria-labelledby="showroom-title" role="region">
      <div aria-hidden="true" className="showroom-grid" />
      <div aria-hidden="true" className="showroom-spot" />

      <header className="showroom-head">
        <p className="hud-label">
          <span className="hud-blink" /> MOSTRADOR · EN VIVO
        </p>
        <h2 id="showroom-title">
          El mostrador.
          <br />
          <em>Piezas icónicas en 360°.</em>
        </h2>
      </header>

      <div className="showroom-stage">
        <span aria-hidden="true" className="hud-corner hud-corner--tl" />
        <span aria-hidden="true" className="hud-corner hud-corner--tr" />
        <span aria-hidden="true" className="hud-corner hud-corner--bl" />
        <span aria-hidden="true" className="hud-corner hud-corner--br" />
        <div className="showroom-hero" key={piece.id}>
          <model-viewer
            alt={piece.alt}
            ar
            ar-modes="webxr scene-viewer quick-look"
            auto-rotate
            auto-rotate-delay={2500}
            camera-controls
            camera-orbit={piece.orbit}
            className="showroom-model"
            disable-pan
            disable-zoom
            environment-image="neutral"
            exposure={1.1}
            interaction-prompt="none"
            loading="eager"
            rotation-per-second="22deg"
            shadow-intensity={1.3}
            shadow-softness={0.8}
            src={piece.src}
            touch-action="pan-y"
          >
            <button className="ar-button" slot="ar-button" type="button">
              Ver en tu espacio · AR
            </button>
          </model-viewer>
          <span aria-hidden="true" className="scan-line" />
        </div>
        <div aria-hidden="true" className="podium podium--hero">
          <span className="podium-ring" />
          <span className="podium-code">{piece.code}</span>
        </div>
        <p className="hud-readout" aria-live="polite">
          <span>PIEZA {String(active + 1).padStart(2, "0")} / {String(luggagePieces.length).padStart(2, "0")}</span>
          <span>GIRO AUTOMÁTICO · ARRASTRA PARA GIRAR</span>
        </p>
      </div>

      <aside className="showroom-sheet">
        <p className="hud-label">FICHA {piece.code}</p>
        <h3>{piece.type}</h3>
        <p className="sheet-color">
          <span style={{ background: piece.swatch }} /> {piece.color}
        </p>
        <dl>
          <div>
            <dt>TIPO</dt>
            <dd>{piece.type}</dd>
          </div>
          <div>
            <dt>USO SUGERIDO</dt>
            <dd>{piece.use}</dd>
          </div>
          <div>
            <dt>FICHA TÉCNICA</dt>
            <dd>Por confirmar con el archivo TOTTO</dd>
          </div>
        </dl>
        <p className="sheet-disclaimer">
          MODELO 3D ILUSTRATIVO · NO ES UN ESCANEO NI UN PRODUCTO EN VENTA
        </p>
      </aside>

      <div aria-label="Elige una pieza del mostrador" className="showroom-shelf" role="group">
        {luggagePieces.map((item, index) => (
          <button
            aria-label={`Ver ${item.type}, ${item.color}`}
            aria-pressed={index === active}
            className="shelf-item"
            key={item.id}
            onClick={() => setActive(index)}
            type="button"
          >
            <model-viewer
              alt=""
              aria-hidden="true"
              auto-rotate
              auto-rotate-delay={0}
              camera-orbit={item.orbit}
              className="shelf-model"
              environment-image="neutral"
              interaction-prompt="none"
              loading="lazy"
              rotation-per-second={`${index % 2 ? -30 : 30}deg`}
              shadow-intensity={1}
              src={item.src}
            />
            <span className="shelf-podium" />
            <span className="shelf-meta">
              <span>{item.code}</span>
              <strong>{item.color}</strong>
            </span>
          </button>
        ))}
      </div>

      <a className="showroom-cta" href="#salas">
        Entrar a las salas <span aria-hidden="true">↓</span>
      </a>
    </div>
  );
}
