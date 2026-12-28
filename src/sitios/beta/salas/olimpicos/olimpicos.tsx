"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Guia } from "../../piezas/guia";
import type { SalaProps } from "../../tipos";
import { calcula, costura, enHilo, proyecta, type Geo } from "./geometria";
import { dibujaLlama, LIENZO, mueveChispas, type Chispa } from "./llama";
import { Pebetero } from "./pebetero";
import { INICIO, PODIO, SEDES } from "./sedes";
import css from "./olimpicos.module.css";


/** «Lleva la llama»: un hilo une tres sedes y cada pebetero encendido revela su uniforme. */
export default function Olimpicos({ activa, cerca, reducido, ganado, alGanar }: SalaProps) {
  const [geo, setGeo] = useState<Geo | null>(null);
  const [vista, setVista] = useState(INICIO);
  const [fin, setFin] = useState(false);
  const [viaja, setViaja] = useState(false);

  const sala = useRef<HTMLDivElement>(null);
  const mundo = useRef<HTMLDivElement>(null);
  const llama = useRef<HTMLButtonElement>(null);
  const cosido = useRef<SVGPathElement>(null);
  const lienzos = useRef<(HTMLCanvasElement | null)[]>([]);
  const avance = useRef(0);
  const viaje = useRef(0);
  const viento = useRef(0);
  const mano = useRef<{ id: number; dx: number; dy: number; x: number; y: number; movio: boolean } | null>(null);
  const callaClic = useRef(false);
  const avisado = useRef(false);

  useEffect(() => {
    const el = sala.current;
    if (!el) return;
    const mide = () => {
      const W = el.clientWidth;
      const H = el.clientHeight;
      if (W && H) setGeo(calcula(W, H));
    };
    const ojo = new ResizeObserver(mide);
    ojo.observe(el);
    return () => ojo.disconnect();
  }, []);

  /** Pone la llama en el hilo y cose hasta ahí. Corre en cada cuadro, sin pasar por React. */
  const pon = useCallback(
    (a: number) => {
      if (!geo) return;
      avance.current = a;
      const { x, y } = enHilo(geo, a);
      if (llama.current) llama.current.style.transform = `translate(${x}px, ${y}px)`;
      cosido.current?.setAttribute("stroke-dasharray", costura(geo, a));
    },
    [geo],
  );
  useEffect(() => pon(avance.current), [pon]);


  const enciende = useCallback(
    (i: number) => {
      mano.current = null;
      pon(i + 1);
      setViaja(false);
      setVista(i);
      navigator.vibrate?.(35);
    },
    [pon],
  );

  const alPodio = useCallback(() => {
    setFin(true);
    setVista(PODIO);
    if (avisado.current) return;
    avisado.current = true;
    alGanar();
  }, [alGanar]);

  const siguiente = vista + 1;
  const puedeLlevar = !fin && siguiente < 3;

  /** La llama viaja sola hasta el siguiente pebetero. */
  const lleva = () => {
    if (!puedeLlevar || viaja) return;
    if (reducido) return enciende(siguiente);
    setViaja(true);
    const desde = avance.current;
    const dura = 500 + 1100 * (siguiente + 1 - desde);
    let inicio = 0;
    const anda = (ahora: number) => {
      inicio ||= ahora;
      const t = Math.min(1, (ahora - inicio) / dura);
      pon(desde + (siguiente + 1 - desde) * (t < 0.5 ? 2 * t * t : 1 - 2 * (1 - t) ** 2));
      if (t < 1) viaje.current = requestAnimationFrame(anda);
      else enciende(siguiente);
    };
    viaje.current = requestAnimationFrame(anda);
  };

  // Al salir de la sala, el viaje se detiene donde iba.
  useEffect(() => {
    if (!activa) return;
    return () => {
      cancelAnimationFrame(viaje.current);
      setViaja(false);
      mano.current = null;
    };
  }, [activa]);

  // París se mira un momento antes de subir al podio.
  useEffect(() => {
    if (!activa || fin || vista !== 2) return;
    const reloj = window.setTimeout(alPodio, 3600);
    return () => window.clearTimeout(reloj);
  }, [activa, alPodio, fin, vista]);

  // Todas las llamas: la que se lleva (0) y las de los pebeteros (1 a 3).
  const listo = geo !== null;
  useEffect(() => {
    if (!activa || !listo) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pinceles = lienzos.current.map((c) => {
      if (!c) return null;
      c.width = LIENZO.ancho * dpr;
      c.height = LIENZO.alto * dpr;
      const ctx = c.getContext("2d");
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
      return ctx;
    });
    if (reducido) {
      pinceles.forEach((ctx, i) => ctx && dibujaLlama(ctx, 0.4, 0, [], i));
      return;
    }
    const chispas: Chispa[][] = pinceles.map(() => []);
    let cuadro = 0;
    let antes = performance.now();
    let previo = avance.current;
    const pinta = (ahora: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (ahora - antes) / 1000));
      antes = ahora;
      const vel = (avance.current - previo) / dt;
      previo = avance.current;
      viento.current += (Math.max(-1, Math.min(1, -vel * 1.1)) - viento.current) * Math.min(1, dt * 9);
      pinceles.forEach((ctx, i) => {
        if (!ctx || (i > 0 && !lienzos.current[i]?.dataset.viva)) return;
        const v = i ? 0 : viento.current;
        mueveChispas(chispas[i], dt, v);
        dibujaLlama(ctx, ahora / 1000, v, chispas[i], i);
      });
      cuadro = requestAnimationFrame(pinta);
    };
    cuadro = requestAnimationFrame(pinta);
    return () => cancelAnimationFrame(cuadro);
  }, [activa, listo, reducido]);

  const agarra = (e: PointerEvent<HTMLButtonElement>) => {
    callaClic.current = false;
    if (!geo || !puedeLlevar || viaja || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const m = mundo.current!.getBoundingClientRect();
    const p = enHilo(geo, avance.current);
    mano.current = { id: e.pointerId, dx: p.x - (e.clientX - m.left), dy: p.y - (e.clientY - m.top), x: e.clientX, y: e.clientY, movio: false };
  };
  const mueve = (e: PointerEvent<HTMLButtonElement>) => {
    const h = mano.current;
    if (!h || h.id !== e.pointerId || !geo) return;
    if (!h.movio && Math.hypot(e.clientX - h.x, e.clientY - h.y) < 6) return;
    h.movio = true;
    callaClic.current = true;
    const m = mundo.current!.getBoundingClientRect();
    const a = proyecta(geo, siguiente, e.clientX - m.left + h.dx, e.clientY - m.top + h.dy);
    if (a > siguiente + 0.95) enciende(siguiente);
    else pon(a);
  };
  const suelta = (e: PointerEvent<HTMLButtonElement>) => {
    if (mano.current?.id === e.pointerId) mano.current = null;
  };
  const teclas = (e: KeyboardEvent) => {
    const paso = { ArrowRight: 0.1, ArrowUp: 0.1, ArrowLeft: -0.1, ArrowDown: -0.1 }[e.key];
    if (!paso || !puedeLlevar || viaja) return;
    e.preventDefault();
    const a = Math.max(siguiente, avance.current + paso);
    if (a > siguiente + 0.95) enciende(siguiente);
    else pon(a);
  };

  const reinicia = () => {
    setFin(false);
    setVista(INICIO);
    pon(0);
  };

  const accion = fin
    ? vista === PODIO
      ? { texto: "Repetir", hace: reinicia }
      : { texto: "Volver al podio", hace: () => setVista(PODIO) }
    : vista === 2
      ? { texto: "Ver el podio", hace: alPodio }
      : { texto: "Llevar la llama", hace: lleva };

  const tarea = fin
    ? vista === PODIO
      ? "Toca un uniforme para verlo de cerca."
      : `${SEDES[vista].prenda} de ${SEDES[vista].ciudad} ${SEDES[vista].anio}.`
    : ["Arrastra la llama hasta el pebetero de Río 2016.", "Ahora lleva la llama a Tokio 2020.", "Falta una sede: lleva la llama a París 2024.", "Encendiste las tres sedes."][vista + 1];

  const nombre = vista === PODIO ? null : SEDES[vista];
  const iv = vista + 1;
  const medidas = geo
    ? ({ "--piso-y": `${geo.piso}px`, "--alto": `${geo.alto}px`, "--copa": `${geo.copa}px`, "--talla": Math.min(1.25, Math.max(0.6, geo.copa / 100)) } as CSSProperties)
    : undefined;

  return (
    <>
    <Guia ganado={ganado} hecho={fin ? 3 : siguiente} listo={fin} sala="olimpicos" tarea={tarea} total={3}>
      <button className="boton" data-accion data-primario={!fin || undefined} disabled={viaja} onClick={accion.hace} type="button">
        {accion.texto}
      </button>
    </Guia>
    <div
      className={`escena ${css.sala}`}
      data-quieto={reducido || undefined}
      data-vertical={geo?.vertical || undefined}
      data-vista={vista}
      ref={sala}
      style={medidas}
    >
      <div aria-hidden className={css.piso} />

      {nombre && (
        <p className={css.nombre} key={vista}>
          <b>{nombre.ciudad} {nombre.anio}</b>
          <span>{nombre.prenda}</span>
        </p>
      )}

      {geo && (
        <>
          <div aria-hidden className={css.podio} data-visible={vista === PODIO || undefined}>
            {geo.podio.map((p, i) => (
              <div className={css.puesto} key={i} style={{ left: p.x, width: p.ancho, height: p.escalon, "--arco": `${p.arco}px` } as CSSProperties}>
                <span>{SEDES[i].ciudad} <b>{SEDES[i].anio}</b></span>
              </div>
            ))}
          </div>

          <div className={css.mundo} ref={mundo} style={{ transform: `translateX(${-geo.camaras[iv]}px)` }}>
            {SEDES.map((s, i) => {
              const l = geo.prendas[iv][i];
              return (
                <button
                  aria-label={`Ver ${s.prenda} ${s.ciudad} ${s.anio}`}
                  className={css.prenda}
                  data-heroe={vista === i || undefined}
                  data-luz={vista >= i || fin || undefined}
                  disabled={vista !== PODIO}
                  key={s.ciudad}
                  onClick={() => setVista(i)}
                  style={
                    {
                      width: (geo.alto * s.ancho) / s.alto,
                      transform: `translate(${l.x}px, ${l.y}px) translate(-50%, -100%) scale(${l.escala})`,
                      "--foto": `url(${s.foto})`,
                    } as CSSProperties
                  }
                  type="button"
                >
                  {cerca && <Image alt="" draggable={false} height={s.alto} loading="eager" src={s.foto} unoptimized width={s.ancho} />}
                </button>
              );
            })}

            <svg aria-hidden className={css.hilo} data-oculto={vista === PODIO || undefined}>
              <path className={css.cinta} d={geo.hilo} />
              <path className={css.huecos} d={geo.hilo} />
              <path className={css.puntadas} d={geo.hilo} ref={cosido} />
            </svg>

            {SEDES.map((s, i) => {
              const l = geo.pebeteros[iv][i];
              const viva = vista >= i || fin;
              return (
                <button
                  aria-label={viva ? `Pebetero de ${s.ciudad}, encendido` : `Llevar la llama hasta ${s.ciudad} ${s.anio}`}
                  className={css.pebetero}
                  data-sede={i}
                  data-siguiente={(puedeLlevar && i === siguiente) || undefined}
                  disabled={fin || i !== siguiente}
                  key={s.ciudad}
                  onClick={lleva}
                  style={{ transform: `translate(${l.x}px, ${l.y}px) translate(-50%, -100%) scale(${l.escala})` }}
                  type="button"
                >
                  <canvas
                    className={css.fuego}
                    data-viva={viva || undefined}
                    ref={(c) => {
                      lienzos.current[i + 1] = c;
                    }}
                  />
                  <Pebetero />
                </button>
              );
            })}

            <button
              aria-label={puedeLlevar ? `Llama: llévala hasta ${SEDES[siguiente].ciudad}. Enter o flechas.` : "Llama"}
              className={css.llama}
              data-gesto
              data-invita={(puedeLlevar && !viaja) || undefined}
              data-teclas
              disabled={!puedeLlevar}
              hidden={fin}
              onClick={() => {
                if (!callaClic.current) lleva();
                callaClic.current = false;
              }}
              onKeyDown={teclas}
              onPointerCancel={suelta}
              onPointerDown={agarra}
              onPointerMove={mueve}
              onPointerUp={suelta}
              ref={llama}
              type="button"
            >
              <canvas
                ref={(c) => {
                  lienzos.current[0] = c;
                }}
              />
              <span aria-hidden className={css.boton} />
            </button>
          </div>
        </>
      )}

    </div>
    </>
  );
}
