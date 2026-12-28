"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { exhibitions } from "@/compartido/content";
import { Guia } from "../../piezas/guia";
import type { SalaProps } from "../../tipos";
import { FOTO, PERSONAJES, UTIL, VITRINAS, enX, enY } from "./galeria";
import css from "./licencias.module.css";

const { image: SRC, logos: LOGOS = [] } = exhibitions.find((e) => e.id === "licencias")!;
const SOSTENER = 0.5; // segundos de luz sobre un personaje
const AYUDA = 8000;
const SOBRE_EL_DEDO = 74;

type Fase = "busca" | "enciende" | "marquesina";

const limita = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const suave = (t: number) => t * t * (3 - 2 * t);

/** Lo que cambia en cada cuadro: no pasa por React. */
const estadoInicial = () => ({
  W: 0, H: 0, muro: 0, arriba: 0, escala: 1, rango: 0, radio: 100, bordes: false,
  x: 0, y: 0, vx: 0, vy: 0, mx: 0, my: 0,
  pan: 0, vpan: 0,
  /** Destino fijo del paneo: lo usan el teclado y la secuencia final. */
  viaje: null as number | null,
  dentro: false,
  tocado: false,
  carga: {} as Record<string, number>,
  baja: null as { x: number; y: number; t: number; movio: boolean } | null,
});

/** Noche en el museo: una linterna, cinco personajes escondidos y una galería por encender. */
export default function Licencias({ activa, cerca, reducido, ganado, alGanar }: SalaProps) {
  const [hallados, setHallados] = useState<string[]>([]);
  const [fase, setFase] = useState<Fase>("busca");
  const [ayuda, setAyuda] = useState<string | null>(null);
  const [foto, setFoto] = useState("");

  const escena = useRef<HTMLDivElement>(null);
  const mundo = useRef<HTMLDivElement>(null);
  const encima = useRef<HTMLDivElement>(null);
  const galeria = useRef<HTMLDivElement>(null);
  const haz = useRef<HTMLCanvasElement>(null);
  const imagen = useRef<HTMLImageElement>(null);
  const flechas = useRef<(HTMLSpanElement | null)[]>([]);
  const anillos = useRef<Record<string, SVGCircleElement | null>>({});
  const m = useRef(estadoInicial());
  const halladosRef = useRef<string[]>([]);
  const gano = useRef(false);
  const avisa = useRef(alGanar);

  useEffect(() => {
    avisa.current = alGanar;
  }, [alGanar]);

  const encuentra = useCallback((id: string) => {
    if (halladosRef.current.includes(id)) return;
    const todos = [...halladosRef.current, id];
    halladosRef.current = todos;
    setHallados(todos);
    setAyuda(null);
    navigator.vibrate?.(30);
    if (todos.length === PERSONAJES.length) setFase("enciende");
  }, []);

  // Medidas de la escena.
  useEffect(() => {
    const el = escena.current!;
    const mide = () => {
      const s = m.current;
      const g = galeria.current!;
      const primera = s.W === 0;
      const antes = s.rango ? s.pan / s.rango : 0;
      s.W = el.clientWidth;
      s.H = el.clientHeight;
      s.muro = g.offsetLeft;
      s.arriba = g.offsetTop;
      s.escala = g.offsetHeight / FOTO.alto;
      s.rango = Math.max(0, s.muro + UTIL * s.escala - s.W);
      s.bordes = s.rango > s.W * 0.6;
      s.radio = limita(Math.min(s.W, s.H) * 0.19 + 30, 88, 220);
      s.pan = antes * s.rango;
      s.viaje = null;
      if (primera || !s.tocado) {
        s.x = s.mx = s.W * 0.5;
        s.y = s.my = s.arriba + 480 * s.escala;
      }
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const lado = Math.round(s.radio * 2);
      const c = haz.current!;
      c.width = c.height = lado * dpr;
      c.style.width = c.style.height = `${lado}px`;
    };
    mide();
    const ojo = new ResizeObserver(mide);
    ojo.observe(el);
    return () => ojo.disconnect();
  }, []);

  // La linterna: resorte, paneo, anillo de cada personaje y dibujo del haz.
  useEffect(() => {
    if (!activa) return;
    const ctx = haz.current!.getContext("2d")!;
    let cuadro = 0;
    let previo = performance.now();
    const inicio = previo;

    const dibuja = (s: typeof m.current) => {
      const c = haz.current!;
      const r = s.radio;
      const k = c.width / (r * 2);
      const img = imagen.current;
      ctx.setTransform(k, 0, 0, k, 0, 0);
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#2b2622";
      ctx.fillRect(0, 0, r * 2, r * 2);
      const gx = s.muro - s.pan - (s.x - r);
      const gy = s.arriba - (s.y - r);
      if (img?.complete && img.naturalWidth) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(gx, gy, UTIL * s.escala, FOTO.alto * s.escala);
        ctx.clip();
        ctx.drawImage(img, gx - FOTO.corte * s.escala, gy, FOTO.ancho * s.escala, FOTO.alto * s.escala);
        ctx.restore();
      }
      // Calor del bombillo y borde suave.
      ctx.globalCompositeOperation = "soft-light";
      ctx.fillStyle = "rgba(255,236,214,0.35)";
      ctx.fillRect(0, 0, r * 2, r * 2);
      ctx.globalCompositeOperation = "destination-in";
      const g = ctx.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, "#000");
      g.addColorStop(0.6, "rgba(0,0,0,0.96)");
      g.addColorStop(0.78, "rgba(0,0,0,0.5)");
      g.addColorStop(0.9, "rgba(0,0,0,0.14)");
      g.addColorStop(1, "transparent");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, r * 2, r * 2);
    };

    const paso = (ahora: number) => {
      const s = m.current;
      const dt = Math.min(0.04, Math.max(0, (ahora - previo) / 1000));
      const t = (ahora - inicio) / 1000;
      previo = ahora;

      // Mientras nadie la toca, la linterna se pasea sola.
      if (!s.tocado && !reducido) {
        s.mx = s.W * (0.5 + 0.24 * Math.sin(t * 0.7));
        s.my = s.arriba + (470 + 50 * Math.sin(t * 1.1)) * s.escala;
      }

      if (reducido) {
        const f = 1 - Math.exp(-30 * dt);
        s.x += (s.mx - s.x) * f;
        s.y += (s.my - s.y) * f;
      } else {
        s.vx += ((s.mx - s.x) * 190 - s.vx * 24) * dt;
        s.vy += ((s.my - s.y) * 190 - s.vy * 24) * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
      }

      // ¿Qué hay bajo la luz?
      const fx = (s.x + s.pan - s.muro) / s.escala + FOTO.corte;
      const fy = (s.y - s.arriba) / s.escala;
      let bajo = "";
      for (const p of PERSONAJES) {
        const bajoLuz =
          fase === "busca" && s.tocado && !halladosRef.current.includes(p.id) &&
          Math.abs(fx - p.x) < p.w * 0.58 && Math.abs(fy - p.y) < p.h * 0.62;
        if (bajoLuz) bajo = p.id;
        const antes = s.carga[p.id] ?? 0;
        const carga = limita(antes + (bajoLuz ? dt / SOSTENER : -dt * 3), 0, 1);
        if (carga !== antes) {
          s.carga[p.id] = carga;
          const anillo = anillos.current[p.id];
          if (anillo) {
            anillo.style.strokeDashoffset = String(1 - carga);
            anillo.style.opacity = carga > 0.02 ? "1" : "0";
          }
          if (carga === 1) encuentra(p.id);
        }
      }

      // Paneo.
      if (s.viaje !== null) {
        s.vpan = 0;
        s.pan += (s.viaje - s.pan) * (reducido ? 1 : 1 - Math.exp(-(fase === "enciende" ? 1.5 : 7) * dt));
      } else if (s.bordes) {
        // Galería más ancha que la pantalla: los bordes empujan la vista.
        const zona = s.W * 0.27;
        const empuje = s.x < zona ? -(1 - s.x / zona) : s.x > s.W - zona ? 1 - (s.W - s.x) / zona : 0;
        const meta = s.dentro && s.tocado ? Math.sign(empuje) * suave(limita(Math.abs(empuje) * 1.15, 0, 1)) * limita(s.W * 1.25, 420, 820) : 0;
        s.vpan += (meta * (bajo ? 0.12 : 1) - s.vpan) * (1 - Math.exp(-(bajo ? 12 : 5) * dt));
        s.pan += s.vpan * dt;
      } else if (s.tocado || fase !== "busca") {
        const meta = s.rango * suave(limita((s.x / s.W - 0.12) / 0.76, 0, 1));
        s.pan += (meta - s.pan) * (1 - Math.exp(-5 * dt));
      }
      s.pan = limita(s.pan, 0, s.rango);

      const corre = `translate3d(${-s.pan}px,0,0)`;
      mundo.current!.style.transform = corre;
      encima.current!.style.transform = corre;
      flechas.current[0]!.style.opacity = s.bordes && s.pan > 12 ? "1" : "0";
      flechas.current[1]!.style.opacity = s.bordes && s.pan < s.rango - 12 ? "1" : "0";

      if (fase === "busca") {
        dibuja(s);
        haz.current!.style.transform = `translate3d(${s.x - s.radio}px,${s.y - s.radio}px,0)`;
        haz.current!.style.opacity = reducido ? "1" : String(0.97 + 0.03 * Math.sin(t * 13) * Math.sin(t * 5.3));
      }
      cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [activa, reducido, fase, encuentra]);

  // Ayuda: si pasa un rato sin hallazgos, titila el pendiente más cercano a la vista.
  useEffect(() => {
    if (!activa || fase !== "busca") return;
    let apaga = 0;
    const reloj = window.setInterval(() => {
      const s = m.current;
      const centro = (s.pan + s.W / 2 - s.muro) / s.escala + FOTO.corte;
      const [cerquita] = PERSONAJES.filter((p) => !hallados.includes(p.id)).sort(
        (a, b) => Math.abs(a.x - centro) - Math.abs(b.x - centro),
      );
      setAyuda(cerquita?.id ?? null);
      apaga = window.setTimeout(() => setAyuda(null), 2600);
    }, AYUDA);
    return () => {
      window.clearInterval(reloj);
      window.clearTimeout(apaga);
    };
  }, [activa, fase, hallados]);

  // Final: luces de izquierda a derecha, marquesina y parche.
  useEffect(() => {
    if (!activa || fase === "busca") return;
    const s = m.current;
    if (fase === "enciende") {
      if (!reducido) s.viaje = 0;
      const cruza = window.setTimeout(() => {
        if (!reducido) s.viaje = s.rango;
      }, 700);
      const sigue = window.setTimeout(() => {
        s.viaje = null;
        s.dentro = false;
        setFase("marquesina");
      }, reducido ? 700 : 3000);
      return () => {
        window.clearTimeout(cruza);
        window.clearTimeout(sigue);
      };
    }
    if (gano.current) return;
    const premia = window.setTimeout(() => {
      gano.current = true;
      avisa.current();
    }, reducido ? 1200 : 2600);
    return () => window.clearTimeout(premia);
  }, [activa, fase, reducido]);

  const repite = () => {
    halladosRef.current = [];
    m.current.carga = {};
    m.current.tocado = false;
    m.current.dentro = false;
    setHallados([]);
    setFase("busca");
  };

  const apunta = (e: PointerEvent, sobre = e.pointerType === "mouse" ? 0 : SOBRE_EL_DEDO) => {
    const s = m.current;
    const caja = escena.current!.getBoundingClientRect();
    s.mx = limita(e.clientX - caja.left, 0, s.W);
    s.my = limita(e.clientY - caja.top - sobre, 0, s.H);
    s.viaje = fase === "enciende" ? s.viaje : null;
    s.dentro = true;
    s.tocado = true;
  };

  const baja = (e: PointerEvent) => {
    m.current.baja = { x: e.clientX, y: e.clientY, t: e.timeStamp, movio: false };
    apunta(e);
  };
  const mueve = (e: PointerEvent) => {
    const { baja: b } = m.current;
    if (e.pointerType !== "mouse" && !b) return;
    if (b && Math.hypot(e.clientX - b.x, e.clientY - b.y) > 10) b.movio = true;
    apunta(e);
  };
  const sube = (e: PointerEvent) => {
    const s = m.current;
    if (e.pointerType === "mouse" || !s.baja) return;
    // Un toque corto pone la luz justo ahí: el dedo ya no tapa.
    if (!s.baja.movio && e.timeStamp - s.baja.t < 300) apunta(e, 0);
    s.dentro = false;
  };

  const ilumina = (id: string) => {
    const s = m.current;
    const p = PERSONAJES.find((x) => x.id === id)!;
    const enMundo = s.muro + (p.x - FOTO.corte) * s.escala;
    s.viaje = limita(enMundo - s.W / 2, 0, s.rango);
    s.mx = enMundo - s.viaje;
    s.my = s.arriba + p.y * s.escala;
    s.tocado = true;
  };

  const pendiente = PERSONAJES.find((p) => p.id === (ayuda ?? "")) ?? PERSONAJES.find((p) => !hallados.includes(p.id));
  const ultimo = PERSONAJES.find((p) => p.id === hallados.at(-1));
  const a = (n?: string) => (n === "Minion" ? "al Minion" : `a ${n}`);
  const tarea =
    fase !== "busca" ? "Encendiste toda la galería."
    : ayuda ? `Una luz te ayuda: busca ${a(pendiente?.nombre)}.`
    : ultimo ? `Encontraste ${a(ultimo.nombre)}. Ahora busca ${a(pendiente?.nombre)}.`
    : "Mueve la linterna y encuentra los cinco personajes.";

  return (
    <>
    <Guia ganado={ganado} hecho={hallados.length} listo={fase === "marquesina"} sala="licencias" tarea={tarea} total={PERSONAJES.length}>
      {fase === "marquesina" && (
        <button className="boton" onClick={repite} type="button">
          Repetir
        </button>
      )}
    </Guia>
    <div
      className={`escena ${css.sala}`}
      data-activa={activa || undefined}
      data-fase={fase}
      data-gesto
      data-quieto={reducido || undefined}
      onPointerCancel={() => {
        m.current.dentro = false;
      }}
      onPointerDown={baja}
      onPointerLeave={() => {
        m.current.dentro = false;
      }}
      onPointerMove={mueve}
      onPointerUp={sube}
      ref={escena}
      style={{ "--foto": foto ? `url("${foto}")` : "none" } as CSSProperties}
    >
      <div className={css.mundo} ref={mundo}>
        <div className={css.galeria} ref={galeria}>
          <div className={css.penumbra}>
            {cerca && (
              <Image
                alt=""
                className={css.foto}
                height={FOTO.alto}
                loading="eager"
                onLoad={(e) => setFoto(e.currentTarget.currentSrc)}
                ref={imagen}
                sizes="1672px"
                src={SRC}
                width={FOTO.ancho}
              />
            )}
          </div>
          {fase !== "busca" &&
            VITRINAS.slice(0, -1).map((x, i) => (
              <span
                aria-hidden
                className={css.vitrina}
                key={x}
                style={{ left: `${enX(x)}%`, width: `${enX(VITRINAS[i + 1]) - enX(x)}%`, "--x": x, "--i": i } as CSSProperties}
              />
            ))}
          {PERSONAJES.map((p) => (
            <span
              aria-hidden
              className={css.foco}
              data-ayuda={ayuda === p.id || undefined}
              data-prendido={hallados.includes(p.id) || undefined}
              key={p.id}
              style={{ left: `${enX(p.x)}%`, "--x": p.x } as CSSProperties}
            />
          ))}
        </div>
      </div>

      <canvas aria-hidden className={css.haz} ref={haz} />
      <div aria-hidden className={css.velo} />

      {/* Va encima del haz y se desplaza igual que la foto. */}
      <div className={css.mundo} data-morrales ref={encima}>
        <div className={css.galeria}>
          {PERSONAJES.map((p) => {
            const listo = hallados.includes(p.id);
            return (
              <button
                aria-label={listo ? `${p.nombre}, encontrado` : `Iluminar a ${p.nombre}`}
                aria-pressed={listo}
                className={css.morral}
                data-hallado={listo || undefined}
                data-personaje={p.id}
                key={p.id}
                onClick={(e) => {
                  // Soltar el dedo tras arrastrar no cuenta como toque.
                  if (e.detail > 0 && m.current.baja?.movio) return;
                  if (fase !== "busca" || listo) return;
                  if (e.detail === 0) ilumina(p.id);
                  m.current.tocado = true;
                  encuentra(p.id);
                }}
                onFocus={(e) => {
                  if (fase === "busca" && e.currentTarget.matches(":focus-visible")) ilumina(p.id);
                }}
                style={{
                  left: `${enX(p.x)}%`,
                  top: `${enY(p.y)}%`,
                  width: `${(p.w / UTIL) * 100}%`,
                  height: `${enY(p.h)}%`,
                }}
                type="button"
              >
                <svg aria-hidden className={css.anillo} viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    pathLength={1}
                    r="46"
                    ref={(el) => {
                      anillos.current[p.id] = el;
                    }}
                  />
                </svg>
                {listo && fase === "busca" && (
                  <svg aria-hidden className={css.destello} viewBox="0 0 100 100">
                    {Array.from({ length: 12 }, (_, i) => (
                      <path d="M50 14V3" key={i} transform={`rotate(${i * 30} 50 50)`} />
                    ))}
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {(["izq", "der"] as const).map((lado, i) => (
        <span
          aria-hidden
          className={css.flecha}
          data-lado={lado}
          key={lado}
          ref={(el) => {
            flechas.current[i] = el;
          }}
        >
          <svg fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24">
            <path d="M9 5l7 7-7 7" />
          </svg>
        </span>
      ))}

      {fase === "marquesina" && (
        <div aria-label={`Licencias: ${LOGOS.map((l) => l.name).join(", ")}`} className={css.marquesina} role="img">
          <div className={css.ventana}>
            <div className={css.cinta}>
              {(reducido ? LOGOS : [...LOGOS, ...LOGOS]).map((l, i) => (
                // Mismo peso visual: el alto baja cuando el logo es muy ancho.
                <span className={css.logo} key={`${l.name}-${i}`} style={{ "--r": l.width / l.height } as CSSProperties}>
                  <Image alt="" fill sizes="160px" src={l.src} />
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {fase !== "marquesina" && (
        <div className={css.pie}>
          <ul className={css.lista}>
            {PERSONAJES.map((p) => {
              const [x, y, r] = p.cara;
              return (
                <li data-hallado={hallados.includes(p.id) || undefined} key={p.id}>
                  <span
                    aria-hidden
                    className={css.cara}
                    style={{ "--cx": x - r, "--cy": y - r, "--d": r * 2 } as CSSProperties}
                  />
                  <span>
                    {p.nombre}
                    <span className="solo-lector">{hallados.includes(p.id) ? ", encontrado" : ", por encontrar"}</span>
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
    </>
  );
}
