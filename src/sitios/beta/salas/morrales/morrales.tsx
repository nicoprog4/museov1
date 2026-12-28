"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as TeclaDeReact,
  type PointerEvent as PunteroDeReact,
} from "react";
import { Guia } from "../../piezas/guia";
import type { SalaProps } from "../../tipos";
import { avanza, fija, limita, resorte, type Resorte } from "./fisica";
import { META, NIVELES, PIEZAS, foto, siluetas } from "./piezas";
import css from "./morrales.module.css";

/** Grados con los que cuelgan: en pantallas angostas van más de canto para que quepan. */
const CANTO = 34;
const CANTO_ANGOSTO = 58;
const TOPE = 38; // giro máximo de la pieza al frente
const CAPAS = 18;
const PASO = 1 / 120;
const NINGUNO = PIEZAS.map(() => false);

type Eje = "x" | "y" | "d" | "s" | "giro" | "rolido" | "vaiven" | "velo" | "gancho";
type Estado = Record<Eje, Resorte>;

/** Dónde va cada pieza colgada y al frente, en px de la sala. */
interface Medida {
  x: number;
  d: number;
  s: number;
  /** Ancho del puesto en la barra. */
  hueco: number;
  /** Grosor del cuerpo. */
  T: number;
  W: number;
  H: number;
}
interface Plano {
  canto: number;
  barra: number;
  izq: number;
  der: number;
  frente: { x: number; y: number };
  piezas: Medida[];
}

export default function Morrales({ activa, cerca, reducido, ganado, alGanar }: SalaProps) {
  const [mesa, setMesa] = useState<number | null>(null);
  /** La última pieza al frente: su etiqueta sigue puesta mientras se despide. */
  const [vista, setVista] = useState(0);
  const [conocidos, setConocidos] = useState<boolean[]>(NINGUNO);
  const [sombras, setSombras] = useState<string[][]>([]);

  const cuantos = PIEZAS.filter((p, i) => p.cuenta && conocidos[i]).length;
  const completo = cuantos === META;

  // Al volver a la sala el perchero está ordenado; si ya se completó, el juego empieza de nuevo.
  const [antes, setAntes] = useState(activa);
  if (antes !== activa) {
    setAntes(activa);
    if (activa) {
      setMesa(null);
      if (completo) setConocidos(NINGUNO);
    }
  }

  const sala = useRef<HTMLDivElement>(null);
  const perchero = useRef<HTMLDivElement>(null);
  const frente = useRef<HTMLDivElement>(null);
  const etiqueta = useRef<HTMLDivElement>(null);
  const colgar = useRef<HTMLButtonElement>(null);
  const puestos = useRef<(HTMLButtonElement | null)[]>([]);
  const ganchos = useRef<(SVGSVGElement | null)[]>([]);
  const nodos = useRef<(HTMLDivElement | null)[]>([]);

  const plano = useRef<Plano | null>(null);
  const estados = useRef<Estado[]>([]);
  const mesaRef = useRef<number | null>(null);
  const puntero = useRef({ x: 0, vel: 0, t: 0, hasta: 0 });
  const mano = useRef({ meta: 0, vel: 0, id: -1, x: 0, t: 0 });
  const enfoca = useRef<"colgar" | number | null>(null);
  const avisado = useRef(false);
  const alGanarRef = useRef(alGanar);
  useEffect(() => {
    alGanarRef.current = alGanar;
  }, [alGanar]);

  /* ---------- Pintar ---------- */

  const pinta = useCallback(() => {
    const p = plano.current;
    if (!p) return;
    estados.current.forEach((e, i) => {
      const nodo = nodos.current[i];
      if (!nodo) return;
      const m = p.piezas[i];
      const alFrente = mesaRef.current === i;
      const [sombra, cuerpo] = nodo.children as unknown as HTMLElement[];
      const giro = e.giro.v;
      const rad = (giro * Math.PI) / 180;
      const aire = limita((e.s.v - m.s) / Math.max(0.05, 1 - m.s), 0, 1); // 0 colgado, 1 al frente

      // Colgada, gira alrededor del asa, que está en la cara de adelante y no siempre al centro.
      const eje = 1 - aire;
      const ox = eje * e.s.v * ((0.5 - PIEZAS[i].asa) * m.W * Math.cos(rad) - (m.T / 2) * Math.sin(rad));

      nodo.style.transform = `translate3d(${e.x.v.toFixed(2)}px,${e.y.v.toFixed(2)}px,0) rotate(${e.vaiven.v.toFixed(3)}deg) translate(${ox.toFixed(2)}px,${e.d.v.toFixed(2)}px) scale(${e.s.v.toFixed(4)})`;
      nodo.style.opacity = limita(e.velo.v, 0, 1).toFixed(3);
      nodo.style.zIndex = alFrente || aire > 0.12 ? "4" : giro < p.canto / 2 ? "2" : "1";
      cuerpo.style.transform = `rotateY(${giro.toFixed(2)}deg) rotateZ(${e.rolido.v.toFixed(2)}deg)`;
      sombra.style.transform = `translate(${(m.W * (0.1 + aire * 0.05)).toFixed(1)}px,${(m.H * 0.05).toFixed(1)}px) scaleX(${Math.max(0.34, Math.cos(rad)).toFixed(3)}) rotate(${e.rolido.v.toFixed(2)}deg)`;

      const penumbra = cuerpo.querySelector<HTMLElement>("[data-penumbra]");
      const brillo = cuerpo.querySelector<HTMLElement>("[data-brillo]");
      if (penumbra) penumbra.style.opacity = limita(Math.sin(rad) * 0.42, 0, 0.42).toFixed(3);
      if (brillo) {
        brillo.style.opacity = aire.toFixed(2);
        (brillo.firstElementChild as HTMLElement).style.transform = `translateX(${(giro * -2.1).toFixed(1)}%) skewX(-16deg)`;
      }

      const g = ganchos.current[i];
      if (g) g.style.transform = `translate3d(${m.x.toFixed(1)}px,${p.barra.toFixed(1)}px,0) rotate(${e.gancho.v.toFixed(2)}deg)`;
      if (alFrente) {
        frente.current?.setAttribute("aria-valuenow", String(Math.round(limita(giro, -TOPE, TOPE))));
        if (etiqueta.current) etiqueta.current.style.rotate = `${limita(e.giro.vel * 0.02 + e.vaiven.v, -9, 9).toFixed(2)}deg`;
      }
    });
  }, []);

  /* ---------- Medir: el CSS manda, aquí solo se leen los huecos ---------- */

  const mide = useCallback(() => {
    if (!sala.current || !perchero.current || !frente.current) return;
    const base = sala.current.getBoundingClientRect();
    const r = perchero.current.getBoundingClientRect();
    const f = frente.current.getBoundingClientRect();
    if (!r.width || !f.width) return;
    const gancho = limita(r.height * 0.1, 24, 50);
    sala.current.style.setProperty("--gancho", `${gancho}px`);
    const previo = plano.current;
    const angosto = r.width < 620;
    const canto = angosto ? CANTO_ANGOSTO : CANTO;

    const piezas = PIEZAS.map((p, i): Medida => {
      const e = Math.min((f.width * 0.9) / p.ancho, f.height / p.alto);
      const W = p.ancho * e;
      const H = p.alto * e;
      const tumbado = p.cuelga !== 0;
      const largo = tumbado ? W : H; // lo que mide hacia abajo cuando cuelga
      const grueso = tumbado ? H : W;
      const T = tumbado ? H * 0.36 : W * 0.2;
      const b = puestos.current[i]!.getBoundingClientRect();
      const hueco = b.width;
      const s = Math.min(((r.height - gancho) * p.talla) / largo, (hueco * (angosto ? 1.6 : 1.12)) / grueso);
      const nodo = nodos.current[i];
      if (nodo) {
        nodo.style.width = `${W}px`;
        nodo.style.height = `${H}px`;
        nodo.style.margin = `${-H / 2}px 0 0 ${-W / 2}px`;
        nodo.style.perspective = `${Math.max(W, H) * 2.6}px`;
        nodo.style.setProperty("--grueso", `${T / CAPAS}px`);
      }
      return {
        x: b.left - base.left + b.width / 2,
        d: gancho * 0.98 + largo * s * (0.485 - p.baja),
        s,
        hueco,
        T,
        W,
        H,
      };
    });
    const nuevo: Plano = {
      canto,
      barra: r.top - base.top,
      izq: r.left - base.left,
      der: r.right - base.left,
      frente: { x: f.left - base.left + f.width / 2, y: f.top - base.top + f.height / 2 },
      piezas,
    };
    plano.current = nuevo;

    if (!estados.current.length) {
      estados.current = piezas.map((m, i) => ({
        x: resorte(m.x, 150, 19),
        y: resorte(nuevo.barra, 150, 19),
        d: resorte(m.d, 150, 19),
        s: resorte(m.s, 150, 18),
        giro: resorte(canto, 95, 9.5),
        rolido: resorte(PIEZAS[i].cuelga, 95, 13),
        vaiven: resorte(0, 42, 3.2),
        velo: resorte(1, 120, 22),
        gancho: resorte(0, 60, 2.6),
      }));
    } else if (previo) {
      // Cambió la ventana: las piezas saltan a su nuevo lugar, sin viajar por la pantalla.
      estados.current.forEach((e, i) => {
        const quieta = Math.abs(e.s.vel) < 0.02;
        if (quieta && mesaRef.current !== i) {
          fija(e.x, piezas[i].x);
          fija(e.y, nuevo.barra);
          fija(e.d, piezas[i].d);
          fija(e.s, piezas[i].s);
        } else e.s.v *= previo.piezas[i].W / piezas[i].W;
      });
    }
    pinta();
  }, [pinta]);

  useEffect(() => {
    mide();
    const ojo = new ResizeObserver(mide);
    for (const el of [sala.current, perchero.current, frente.current]) if (el) ojo.observe(el);
    return () => ojo.disconnect();
  }, [mide]);

  // Siluetas para el grosor: se preparan al acercarse a la sala, una sola vez.
  const hechas = sombras.length > 0;
  useEffect(() => {
    if (!cerca || hechas) return;
    let vivo = true;
    Promise.all(PIEZAS.map(siluetas))
      .then((s) => (vivo ? setSombras(s) : s.flat().forEach((u) => URL.revokeObjectURL(u))))
      .catch(() => {
        /* sin siluetas el morral se ve plano, pero el juego sigue */
      });
    return () => {
      vivo = false;
    };
  }, [cerca, hechas]);
  useEffect(() => () => sombras.flat().forEach((u) => URL.revokeObjectURL(u)), [sombras]);

  /* ---------- Movimiento ---------- */

  useEffect(() => {
    if (!activa) return;
    let cuadro = 0;
    let previo = performance.now();
    let resto = 0;

    // Al abrirse la cremallera, el perchero se mece.
    if (!reducido)
      estados.current.forEach((e, i) => {
        e.vaiven.vel += 46 - i * 7;
        e.giro.vel -= 240 - i * 40;
      });

    const metas = (ahora: number) => {
      const p = plano.current!;
      const m = mesaRef.current;
      const dedo = puntero.current;
      const cerca = m === null && ahora < dedo.hasta;
      estados.current.forEach((e, i) => {
        const q = p.piezas[i];
        if (m === i) {
          e.x.meta = p.frente.x;
          e.d.meta = q.H / 2;
          e.y.meta = p.frente.y - q.H / 2;
          e.s.meta = 1;
          e.rolido.meta = 0;
          e.giro.meta = mano.current.meta;
          e.vaiven.meta = 0;
          e.velo.meta = 1;
          e.gancho.meta = 0;
          return;
        }
        const dx = q.x - dedo.x;
        const influye = cerca ? Math.exp(-Math.pow(dx / (q.hueco * 0.62), 2)) : 0;
        const aparta = cerca ? 0.42 * dx * Math.exp(-Math.pow(dx / (q.hueco * 1.1), 2)) : 0;
        const lejos = m === null ? 0 : Math.sign(i - m);
        // De frente es más ancha que su puesto: se corre para no salirse.
        const media = influye * ((PIEZAS[i].cuelga ? q.H : q.W) * q.s * 0.53);
        e.x.meta = limita(q.x + aparta, Math.min(q.x, p.izq) + media, Math.max(q.x, p.der) - media) + lejos * q.hueco * 0.35;
        e.y.meta = p.barra;
        e.d.meta = q.d;
        e.s.meta = q.s * (m === null ? 1 + influye * 0.05 : 0.8);
        e.rolido.meta = PIEZAS[i].cuelga;
        e.giro.meta = p.canto * (1 - influye) + influye * limita((dx / q.hueco) * 30, -16, 16);
        e.vaiven.meta = reducido ? 0 : Math.sin(ahora / 1150 + i * 1.3) * 0.7;
        e.velo.meta = m === null ? 1 : 0;
        e.gancho.meta = e.vaiven.v;
        if (cerca && !reducido) e.vaiven.vel -= dedo.vel * Math.exp(-Math.pow(dx / (q.hueco * 1.2), 2)) * 0.055;
      });
      dedo.vel *= 0.8;
    };

    const corre = (ahora: number) => {
      cuadro = requestAnimationFrame(corre);
      if (!plano.current) return;
      const dt = limita((ahora - previo) / 1000, 0, 0.05);
      previo = ahora;

      const h = mano.current;
      if (h.id < 0 && h.vel) {
        // Inercia: sigue girando y rebota suave en el tope.
        h.meta += h.vel * dt;
        h.vel *= Math.exp(-2.6 * dt);
        if (Math.abs(h.meta) > TOPE) {
          h.meta = Math.sign(h.meta) * TOPE;
          h.vel *= -0.45;
        }
        if (Math.abs(h.vel) < 2) h.vel = 0;
      }
      metas(ahora);
      resto += dt;
      while (resto >= PASO) {
        resto -= PASO;
        for (const e of estados.current)
          for (const eje in e) {
            const r = e[eje as Eje];
            if (!reducido || eje === "velo") avanza(r, PASO);
            else if (eje === "giro") r.v += (r.meta - r.v) * 0.08;
            else fija(r);
          }
      }
      pinta();
    };
    cuadro = requestAnimationFrame(corre);
    return () => cancelAnimationFrame(cuadro);
  }, [activa, reducido, pinta]);

  useEffect(() => {
    const anterior = mesaRef.current;
    mesaRef.current = mesa;
    const e = estados.current;
    if (reducido) {
      // Sin viaje: la pieza aparece en su lugar.
      if (mesa !== null && e[mesa]) e[mesa].velo.v = 0;
      if (anterior !== null && e[anterior]) e[anterior].velo.v = 0;
    } else {
      if (mesa !== null && e[mesa]) {
        e[mesa].gancho.vel += 260;
        e[mesa].vaiven.vel -= 30;
      }
      if (anterior !== null && e[anterior]) e[anterior].vaiven.vel += 60;
    }
    if (enfoca.current === "colgar") colgar.current?.focus({ preventScroll: true });
    else if (enfoca.current !== null) puestos.current[enfoca.current]?.focus({ preventScroll: true });
    enfoca.current = null;
  }, [mesa, reducido]);

  // El parche: al ver el tercero, o apenas se vuelve a colgar.
  useEffect(() => {
    if (!completo) avisado.current = false;
    if (!activa || !completo || avisado.current) return;
    const reloj = window.setTimeout(() => {
      avisado.current = true;
      alGanarRef.current();
    }, mesa === null ? 250 : 900);
    return () => window.clearTimeout(reloj);
  }, [activa, completo, mesa]);

  /* ---------- Acciones ---------- */

  const descuelga = (i: number) => {
    mano.current = { meta: -15, vel: 0, id: -1, x: 0, t: 0 };
    if (mesa === null) enfoca.current = "colgar";
    setMesa(i);
    setVista(i);
    setConocidos((c) => c.map((v, j) => v || j === i));
  };

  const cuelga = () => {
    if (mesa === null) return;
    enfoca.current = mesa;
    puntero.current.hasta = 0;
    setMesa(null);
  };

  const pasa = (sentido: 1 | -1) => {
    if (mesa !== null) descuelga((mesa + sentido + PIEZAS.length) % PIEZAS.length);
  };

  const teclas = (e: TeclaDeReact) => {
    if (e.target instanceof Element && e.target.closest("dialog")) return;
    const lado = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (mesa === null) {
      if (!lado) return;
      const i = puestos.current.indexOf(document.activeElement as HTMLButtonElement);
      if (i >= 0) puestos.current[limita(i + lado, 0, PIEZAS.length - 1)]?.focus();
    } else if (e.key === "Escape") cuelga();
    else if (lado && e.target === frente.current) {
      mano.current.vel = 0;
      mano.current.meta = limita(mano.current.meta + lado * 9, -TOPE, TOPE);
    } else if (lado) pasa(lado);
  };

  const recorre = (e: PunteroDeReact) => {
    const x = e.clientX - sala.current!.getBoundingClientRect().left;
    const p = puntero.current;
    const dt = Math.max(8, e.timeStamp - p.t);
    p.vel = e.timeStamp - p.t < 120 ? limita(((x - p.x) / dt) * 16, -40, 40) : 0;
    p.x = x;
    p.t = e.timeStamp;
    // Con el dedo, la pieza se queda mirando un momento después de soltar.
    p.hasta = e.pointerType === "mouse" ? Infinity : performance.now() + 1300;
  };

  const agarra = (e: PunteroDeReact<HTMLDivElement>) => {
    if (e.button !== 0 || mesa === null) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    mano.current = { ...mano.current, vel: 0, id: e.pointerId, x: e.clientX, t: e.timeStamp };
  };
  const gira = (e: PunteroDeReact<HTMLDivElement>) => {
    const h = mano.current;
    if (h.id !== e.pointerId) return;
    const grados = ((e.clientX - h.x) / e.currentTarget.clientWidth) * 105;
    const dt = Math.max(4, e.timeStamp - h.t) / 1000;
    h.vel = h.vel * 0.6 + (grados / dt) * 0.4;
    h.meta = limita(h.meta + grados, -TOPE, TOPE);
    h.x = e.clientX;
    h.t = e.timeStamp;
  };
  const suelta = (e: PunteroDeReact<HTMLDivElement>) => {
    const h = mano.current;
    if (h.id !== e.pointerId) return;
    h.id = -1;
    h.vel = reducido || e.timeStamp - h.t > 80 ? 0 : limita(h.vel, -260, 260);
  };

  const pieza = PIEZAS[vista];
  const tarea = completo
    ? "Conociste los tres morrales icónicos."
    : mesa !== null
      ? "Arrástralo para girarlo. Luego pasa al siguiente."
      : cuantos === 0
        ? "Toca un morral para verlo de cerca."
        : "Toca otro morral para conocerlo.";

  return (
    <>
    <Guia ganado={ganado} hecho={cuantos} listo={completo} sala="morrales" tarea={tarea} total={META} />
    <div
      className={`escena ${css.sala}`}
      data-activa={activa || undefined}
      data-mesa={mesa !== null || undefined}
      data-quieto={reducido || undefined}
      data-teclas
      onKeyDown={teclas}
      ref={sala}
    >
      <div aria-hidden className={css.piso} />

      {PIEZAS.map((p, i) => (
        <div aria-hidden className={css.pieza} key={p.id} ref={(el) => void (nodos.current[i] = el)}>
          <div className={css.sombra} style={fondo(sombras[i]?.[0])} />
          <div className={css.cuerpo}>
            {sombras[i] &&
              Array.from({ length: CAPAS }, (_, k) => {
                const n = CAPAS - k; // de atrás hacia adelante
                return (
                  <div
                    className={css.capa}
                    key={k}
                    style={{
                      ...fondo(sombras[i][1 + Math.floor(((n - 1) / CAPAS) * NIVELES)]),
                      transform: `translateZ(calc(var(--grueso) * ${CAPAS / 2 - n})) scale(${(1 - 0.05 * Math.pow(n / CAPAS, 2)).toFixed(4)})`,
                    }}
                  />
                );
              })}
            <div className={css.cara}>
              {(cerca || activa) && (
                <Image
                  alt=""
                  draggable={false}
                  height={p.alto}
                  loading="eager"
                  sizes="(max-aspect-ratio: 1/1) 80vw, 45vw"
                  src={foto(p.id)}
                  width={p.ancho}
                />
              )}
              <div className={css.brillo} data-brillo style={{ maskImage: `url(${foto(p.id)})` }}>
                <i />
              </div>
              <div className={css.penumbra} data-penumbra style={fondo(sombras[i]?.[0])} />
            </div>
          </div>
        </div>
      ))}

      <div className={css.guion} inert={mesa !== null}>
        <div
          className={css.perchero}
          data-gesto
          onPointerDown={recorre}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") puntero.current.hasta = 0;
          }}
          onPointerMove={recorre}
          ref={perchero}
        >
          <i aria-hidden className={css.barra} />
          {PIEZAS.map((p, i) => (
            <button
              aria-label={`Descolgar: ${p.nombre}${conocidos[i] ? " (ya lo conoces)" : ""}`}
              className={css.puesto}
              data-pieza={p.id}
              key={p.id}
              onBlur={() => {
                puntero.current.hasta = 0;
              }}
              onClick={() => descuelga(i)}
              onFocus={(e) => {
                const m = plano.current?.piezas[i];
                if (m && e.currentTarget.matches(":focus-visible")) puntero.current = { x: m.x, vel: 0, t: 0, hasta: Infinity };
              }}
              ref={(el) => void (puestos.current[i] = el)}
              type="button"
            >
              <span>{p.corto}</span>
            </button>
          ))}
        </div>
      </div>

      {PIEZAS.map((p, i) => (
        <svg
          aria-hidden
          className={css.gancho}
          data-conocido={conocidos[i] || undefined}
          key={p.id}
          ref={(el) => void (ganchos.current[i] = el)}
          viewBox="-20 -14 40 74"
        >
          <path d="M-10 4A10.500 10.500 0 1 1 6 8.500Q0 13 0 22V34C12 35 12 55 0 55C-7 55-10 50-9.500 44" />
        </svg>
      ))}

      <div
        className={css.mostrador}
        inert={mesa === null}
        onClick={(e) => {
          if (e.target === e.currentTarget) cuelga();
        }}
      >
        <div
          aria-label={`Girar: ${pieza.nombre}`}
          aria-valuemax={38}
          aria-valuemin={-38}
          aria-valuenow={0}
          className={css.frente}
          data-gesto
          onPointerCancel={suelta}
          onPointerDown={agarra}
          onPointerMove={gira}
          onPointerUp={suelta}
          ref={frente}
          role="slider"
          tabIndex={0}
        />
        <div className={css.colgante} key={pieza.id}>
          <div className={css.etiqueta} ref={etiqueta}>
            <h3>{pieza.nombre}</h3>
            <p>{pieza.frase}</p>
          </div>
        </div>
        <div className={css.mandos}>
          <button aria-label="Morral anterior" onClick={() => pasa(-1)} type="button">
            <Flecha />
          </button>
          <button onClick={cuelga} ref={colgar} type="button">
            Colgar de nuevo
          </button>
          <button aria-label="Morral siguiente" onClick={() => pasa(1)} type="button">
            <Flecha />
          </button>
        </div>
      </div>

    </div>
    </>
  );
}

const fondo = (url?: string): CSSProperties | undefined => (url ? { backgroundImage: `url(${url})` } : undefined);

function Flecha() {
  return (
    <svg aria-hidden fill="none" height="22" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" viewBox="0 0 24 24" width="22">
      <path d="M4 12h16M13 5l7 7-7 7" />
    </svg>
  );
}
