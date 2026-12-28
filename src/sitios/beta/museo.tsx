"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent as PointerDeReact } from "react";
import { Contexto } from "./contexto";
import { dibujaCierre, recorte } from "./piezas/cierre";
import { ORDEN_PARCHES, PARCHES, Parche, ParcheVacio } from "./piezas/parche";
import { SALAS } from "./salas";
import type { IdParche } from "./tipos";
import css from "./museo.module.css";

const ULTIMA = SALAS.length - 1;
const GUARDADO = "museo-totto-beta";
const DURACION = 1500;

interface Guardado {
  parches: IdParche[];
  calma: boolean;
}

function leeGuardado(): Guardado {
  try {
    const datos = JSON.parse(localStorage.getItem(GUARDADO) ?? "{}");
    const parches = Array.isArray(datos.parches) ? datos.parches : [];
    return { parches: ORDEN_PARCHES.filter((id) => parches.includes(id)), calma: datos.calma === true };
  } catch {
    return { parches: [], calma: false };
  }
}

const indiceDeHash = () => Math.max(0, SALAS.findIndex((s) => `#${s.id}` === window.location.hash));

/** Dos salas y cuánto está abierta la cremallera entre ellas. */
interface Paso {
  de: number;
  a: number;
  p: number;
}

/**
 * El museo: un recorrido a pantalla completa. Cada sala cubre la ventana y la siguiente
 * aparece al abrir la cremallera. Se avanza con el botón, arrastrando el tirador de abajo,
 * con la rueda, deslizando hacia arriba o con las flechas del teclado.
 */
export function Museo() {
  const [sala, setSala] = useState(0);
  const [parches, setParches] = useState<IdParche[]>([]);
  const [calma, setCalma] = useState(false);
  const [sistema, setSistema] = useState(false);
  const [premio, setPremio] = useState<IdParche | null>(null);
  const [mapa, setMapa] = useState(false);
  const reducido = calma || sistema;

  const raiz = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLCanvasElement>(null);
  const capas = useRef<(HTMLElement | null)[]>([]);
  const riel = useRef<HTMLDivElement>(null);
  const tirador = useRef<HTMLDivElement>(null);
  const dialogoMapa = useRef<HTMLDialogElement>(null);
  const paso = useRef<Paso>({ de: 0, a: 1, p: 0 });
  const actual = useRef(0);
  const cuadro = useRef(0);
  const reducidoRef = useRef(false);
  const arrastre = useRef<number | null>(null);

  useEffect(() => {
    reducidoRef.current = reducido;
  }, [reducido]);

  /** Pinta el estado de la cremallera. No pasa por React: corre en cada cuadro. */
  const pinta = useCallback(() => {
    const { de, a, p } = paso.current;
    const W = window.innerWidth;
    const H = window.innerHeight;
    const abre = p > 0 && p < 1;
    capas.current.forEach((capa, i) => {
      if (!capa) return;
      const visible = (i === de && p < 1) || (i === a && p > 0);
      capa.style.visibility = visible ? "visible" : "hidden";
      capa.style.zIndex = i === a ? "2" : "1";
      const fundido = reducidoRef.current && i === a && abre;
      capa.style.clipPath = i === a && abre && !fundido ? recorte(p, W, H) : "none";
      capa.style.opacity = fundido ? String(p) : "1";
    });
    const ctx = lienzo.current?.getContext("2d");
    if (ctx) dibujaCierre(ctx, reducidoRef.current ? 0 : p, W, H, getComputedStyle(document.body).fontFamily);
    raiz.current?.style.setProperty("--avance", String((de + (a - de) * p) / ULTIMA));
  }, []);

  /** Lleva la cremallera hasta p = 0 o 1 y avisa al terminar. */
  const anima = useCallback(
    (meta: 0 | 1, ms: number) => {
      cancelAnimationFrame(cuadro.current);
      const desde = paso.current.p;
      const dura = Math.max(1, ms * Math.abs(meta - desde));
      const inicio = performance.now();
      const avanza = (ahora: number) => {
        const t = Math.min(1, Math.max(0, (ahora - inicio) / dura));
        paso.current.p = t === 1 ? meta : desde + (meta - desde) * t;
        pinta();
        if (t < 1) cuadro.current = requestAnimationFrame(avanza);
      };
      cuadro.current = requestAnimationFrame(avanza);
    },
    [pinta],
  );

  const ve = useCallback(
    (destino: number, historial = true) => {
      const meta = Math.min(ULTIMA, Math.max(0, destino));
      const origen = actual.current;
      if (meta === origen) return;
      actual.current = meta;
      setSala(meta);
      setPremio(null);
      paso.current = meta > origen ? { de: origen, a: meta, p: 0 } : { de: meta, a: origen, p: 1 };
      anima(meta > origen ? 1 : 0, reducidoRef.current ? 260 : DURACION);
      if (historial) window.history.pushState(null, "", `#${SALAS[meta].id}`);
    },
    [anima],
  );

  // Estado inicial: parches guardados, preferencia del sistema y sala del enlace.
  useEffect(() => {
    const guardado = leeGuardado();
    const inicial = indiceDeHash();
    actual.current = inicial;
    paso.current = inicial === ULTIMA ? { de: ULTIMA - 1, a: ULTIMA, p: 1 } : { de: inicial, a: inicial + 1, p: 0 };
    // Se lee después de hidratar: el servidor no conoce ni el enlace ni lo guardado.
    /* eslint-disable react-hooks/set-state-in-effect */
    setParches(guardado.parches);
    setCalma(guardado.calma);
    setSala(inicial);
    /* eslint-enable react-hooks/set-state-in-effect */

    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sincroniza = () => setSistema(media.matches);
    sincroniza();
    media.addEventListener("change", sincroniza);

    const ajusta = () => {
      const c = lienzo.current;
      if (!c) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(window.innerWidth * dpr);
      c.height = Math.round(window.innerHeight * dpr);
      c.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      pinta();
    };
    ajusta();
    window.addEventListener("resize", ajusta);
    const vuelve = () => ve(indiceDeHash(), false);
    window.addEventListener("popstate", vuelve);
    return () => {
      cancelAnimationFrame(cuadro.current);
      media.removeEventListener("change", sincroniza);
      window.removeEventListener("resize", ajusta);
      window.removeEventListener("popstate", vuelve);
    };
  }, [pinta, ve]);

  const guarda = (datos: Guardado) => {
    try {
      localStorage.setItem(GUARDADO, JSON.stringify(datos));
    } catch {
      /* sin almacenamiento: los parches duran solo esta visita */
    }
  };

  const gana = (id: IdParche) => {
    if (parches.includes(id)) return;
    const nuevos = ORDEN_PARCHES.filter((x) => x === id || parches.includes(x));
    setParches(nuevos);
    setPremio(id);
    guarda({ parches: nuevos, calma });
    navigator.vibrate?.(60);
  };

  // Rueda, deslizamiento vertical y teclado.
  useEffect(() => {
    const el = raiz.current;
    if (!el) return;
    let suma = 0;
    let ultimaRueda = 0;
    let bloqueo = 0;
    const ocupado = (objetivo: EventTarget | null) =>
      objetivo instanceof Element && Boolean(objetivo.closest("dialog, input, textarea, select"));

    const rueda = (e: WheelEvent) => {
      if (ocupado(e.target) || e.ctrlKey) return;
      const zona = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-scroll]") : null;
      if (zona) {
        const tope = e.deltaY > 0 ? zona.scrollTop + zona.clientHeight >= zona.scrollHeight - 2 : zona.scrollTop <= 1;
        if (!tope) {
          bloqueo = e.timeStamp + 500;
          return;
        }
      }
      if (e.timeStamp - ultimaRueda > 180) suma = 0;
      ultimaRueda = e.timeStamp;
      if (e.timeStamp < bloqueo) return;
      suma += e.deltaY;
      if (Math.abs(suma) < 60) return;
      // La inercia del trackpad no debe saltarse salas.
      bloqueo = e.timeStamp + DURACION + 200;
      ve(actual.current + Math.sign(suma));
      suma = 0;
    };

    let toque: { x: number; y: number } | null = null;
    const baja = (e: TouchEvent) => {
      const libre = e.touches.length === 1 && e.target instanceof Element && !e.target.closest("[data-gesto], [data-scroll], dialog");
      toque = libre ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
    };
    const sube = (e: TouchEvent) => {
      if (!toque) return;
      const dx = e.changedTouches[0].clientX - toque.x;
      const dy = e.changedTouches[0].clientY - toque.y;
      toque = null;
      if (Math.abs(dy) > 70 && Math.abs(dy) > Math.abs(dx) * 1.4) ve(actual.current - Math.sign(dy));
    };

    const tecla = (e: KeyboardEvent) => {
      if (ocupado(e.target) || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target instanceof Element && e.target.closest("[data-teclas]") && e.key.startsWith("Arrow")) return;
      if (e.key === "PageDown" || e.key === "ArrowRight") ve(actual.current + 1);
      else if (e.key === "PageUp" || e.key === "ArrowLeft") ve(actual.current - 1);
    };

    el.addEventListener("wheel", rueda, { passive: true });
    el.addEventListener("touchstart", baja, { passive: true });
    el.addEventListener("touchend", sube, { passive: true });
    window.addEventListener("keydown", tecla);
    return () => {
      el.removeEventListener("wheel", rueda);
      el.removeEventListener("touchstart", baja);
      el.removeEventListener("touchend", sube);
      window.removeEventListener("keydown", tecla);
    };
  }, [ve]);

  useEffect(() => {
    if (!premio) return;
    const reloj = window.setTimeout(() => setPremio(null), 4200);
    return () => window.clearTimeout(reloj);
  }, [premio]);

  useEffect(() => {
    const d = dialogoMapa.current;
    if (mapa && !d?.open) d?.showModal();
    if (!mapa && d?.open) d.close();
  }, [mapa]);

  // Tirador de la barra: moverlo abre y cierra las salas con la mano.
  const enRiel = (e: PointerDeReact) => {
    const r = riel.current!.getBoundingClientRect();
    return Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * ULTIMA;
  };
  const agarra = (e: PointerDeReact<HTMLDivElement>) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(cuadro.current);
    e.currentTarget.setPointerCapture(e.pointerId);
    arrastre.current = e.pointerId;
    setPremio(null);
  };
  const mueve = (e: PointerDeReact<HTMLDivElement>) => {
    if (arrastre.current !== e.pointerId) return;
    const pos = enRiel(e);
    const de = Math.min(ULTIMA - 1, Math.floor(pos));
    paso.current = { de, a: de + 1, p: pos - de };
    const cercana = Math.round(pos);
    if (cercana !== actual.current) {
      actual.current = cercana;
      setSala(cercana);
    }
    pinta();
  };
  const suelta = (e: PointerDeReact<HTMLDivElement>) => {
    if (arrastre.current !== e.pointerId) return;
    arrastre.current = null;
    const { de } = paso.current;
    anima(actual.current > de ? 1 : 0, reducidoRef.current ? 200 : 900);
    window.history.pushState(null, "", `#${SALAS[actual.current].id}`);
  };

  const cambiaCalma = () => {
    setCalma(!calma);
    guarda({ parches, calma: !calma });
  };

  const anterior = SALAS[sala - 1];
  const siguiente = SALAS[sala + 1];
  const gano = (id: string) => (parches as string[]).includes(id);

  return (
    <div className={css.museo} data-reducido={reducido || undefined} ref={raiz}>
      <header className={css.cabecera}>
        <a
          aria-label="Museo TOTTO, volver a la entrada"
          className={css.logo}
          href="#entrada"
          onClick={(e) => {
            e.preventDefault();
            ve(0);
          }}
        >
          <Image alt="Totto Factory" height={84} loading="eager" src="/images/museo/totto-factory-logo.png" width={179} />
        </a>
        <div className={css.acciones}>
          <button className={css.accion} onClick={() => setMapa(true)} type="button">
            Mapa del museo
          </button>
          <button aria-label={`Tu morral: ${parches.length} de 5 parches`} className={css.accion} onClick={() => ve(ULTIMA)} type="button">
            Parches <b>{parches.length}/5</b>
          </button>
        </div>
      </header>

      <main>
        {SALAS.map(({ id, nombre, Sala }, i) => (
          <section
            aria-label={nombre}
            className={css.sala}
            inert={i !== sala}
            key={id}
            ref={(el) => {
              capas.current[i] = el;
            }}
            style={{ visibility: i === 0 ? "visible" : "hidden" }}
          >
            <Contexto.Provider value={{ parches, ve }}>
              <Sala
                activa={i === sala}
                alGanar={() => (ORDEN_PARCHES as string[]).includes(id) && gana(id as IdParche)}
                cerca={Math.abs(i - sala) <= 1}
                ganado={gano(id)}
                reducido={reducido}
              />
            </Contexto.Provider>
          </section>
        ))}
      </main>
      <canvas aria-hidden className={css.lienzo} ref={lienzo} />

      <div aria-live="polite" className={css.premio} data-visible={premio ? "" : undefined}>
        {premio && (
          <>
            <Parche id={premio} />
            <p>
              <strong>Ganaste un parche</strong>
              <span>{PARCHES[premio].frase}</span>
            </p>
          </>
        )}
      </div>

      <nav aria-label="Recorrido del museo" className={css.barra}>
        <button
          aria-label={anterior ? `Anterior: ${anterior.nombre}` : "Anterior"}
          className={css.paso}
          disabled={!anterior}
          onClick={() => ve(sala - 1)}
          type="button"
        >
          <Flecha atras />
          <span>Anterior</span>
        </button>
        <div className={css.riel} ref={riel}>
          <span aria-hidden className={css.linea} />
          <span aria-hidden className={css.avance} />
          {SALAS.map((s, i) => (
            <button
              aria-current={i === sala ? "location" : undefined}
              aria-label={`Ir a ${s.nombre}${gano(s.id) ? ", completada" : ""}`}
              className={css.parada}
              data-hecha={gano(s.id) || undefined}
              key={s.id}
              onClick={() => ve(i)}
              style={{ "--i": i / ULTIMA } as CSSProperties}
              type="button"
            >
              <span>{s.nombre}</span>
            </button>
          ))}
          <div
            aria-hidden
            className={css.tirador}
            data-gesto
            onPointerCancel={suelta}
            onPointerDown={agarra}
            onPointerMove={mueve}
            onPointerUp={suelta}
            ref={tirador}
          />
        </div>
        <button
          aria-label={siguiente ? `Siguiente sala: ${siguiente.nombre}` : "Siguiente"}
          className={css.paso}
          disabled={!siguiente}
          onClick={() => ve(sala + 1)}
          type="button"
        >
          <span>Siguiente</span>
          <Flecha />
        </button>
      </nav>

      <dialog
        aria-label="Mapa del museo"
        className={css.mapa}
        onClick={(e) => e.target === dialogoMapa.current && setMapa(false)}
        onClose={() => setMapa(false)}
        ref={dialogoMapa}
      >
        <div className={css.mapaCaja}>
          <h2>Mapa del museo</h2>
          <ol>
            {SALAS.map((s, i) => {
              const juego = (ORDEN_PARCHES as string[]).includes(s.id);
              return (
                <li key={s.id}>
                  <button
                    aria-current={i === sala ? "location" : undefined}
                    onClick={() => {
                      setMapa(false);
                      ve(i);
                    }}
                    type="button"
                  >
                    <span>
                      {juego && <i>{i}</i>}
                      {s.nombre}
                    </span>
                    <small>{i === sala ? "Estás aquí" : !juego ? "" : gano(s.id) ? "Completada" : "Por visitar"}</small>
                    {juego && (gano(s.id) ? <Parche id={s.id as IdParche} /> : <ParcheVacio />)}
                  </button>
                </li>
              );
            })}
          </ol>
          <label className={css.calma}>
            <input checked={calma} onChange={cambiaCalma} type="checkbox" />
            Reducir el movimiento
          </label>
          <button className="boton" onClick={() => setMapa(false)} type="button">
            Cerrar
          </button>
        </div>
      </dialog>
    </div>
  );
}

function Flecha({ atras }: { atras?: boolean }) {
  return (
    <svg aria-hidden fill="none" height="20" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" width="20">
      <path d={atras ? "M20 12H4M11 5l-7 7 7 7" : "M4 12h16M13 5l7 7-7 7"} />
    </svg>
  );
}
