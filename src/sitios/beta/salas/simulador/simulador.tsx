"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { Guia } from "../../piezas/guia";
import type { SalaProps } from "../../tipos";
import { BANDERA, pintaBandera } from "./bandera";
import { creaVista, haciaDonde, pintaCarrera, type Vista } from "./carretera";
import { creaDibujos, type Dibujos } from "./dibujos";
import { avanza, CARRO_Z, creaJuego, SEMAFORO, type Juego, type Mando } from "./fisica";
import { escribe, guardaMejor, leeMejor } from "./marca";
import { Meta, type Resultado } from "./meta";
import { Parrilla } from "./parrilla";
import { Semaforo } from "./semaforo";
import css from "./simulador.module.css";

/** parrilla → sale (el carro arranca) → semaforo → carrera → bandera → meta */
type Fase = "parrilla" | "sale" | "semaforo" | "carrera" | "bandera" | "meta";

const TECLAS: Record<string, number> = { ArrowLeft: -1, a: -1, A: -1, ArrowRight: 1, d: 1, D: 1 };

/** «La vuelta»: del hangar a la pista. Se maneja solo con izquierda y derecha, y siempre se llega. */
export default function Simulador({ activa, cerca, reducido, ganado, alGanar }: SalaProps) {
  const [fase, setFase] = useState<Fase>("parrilla");
  const [pausa, setPausa] = useState(false);
  const [luces, setLuces] = useState(0);
  const [consejo, setConsejo] = useState(true);
  const [dedo, setDedo] = useState(false);
  const [resultado, setResultado] = useState<Resultado | null>(null);

  const lienzo = useRef<HTMLCanvasElement>(null);
  const zona = useRef<HTMLDivElement>(null);
  const reloj = useRef<HTMLElement>(null);
  const cuenta = useRef<HTMLElement>(null);
  const seguir = useRef<HTMLButtonElement>(null);
  const juego = useRef<Juego | null>(null);
  const dibujos = useRef<Dibujos | null>(null);
  const vista = useRef<Vista | null>(null);
  const mando = useRef<Mando>({ hacia: null, tecla: 0 });
  const rumbo = useRef(0);
  const mejor = useRef<number | null>(null);
  const gano = useRef(false);
  const avisa = useRef(alGanar);
  useEffect(() => {
    avisa.current = alGanar;
  }, [alGanar]);

  const enPista = fase !== "parrilla" && fase !== "sale";
  const corriendo = fase === "semaforo" || fase === "carrera";

  const larga = useCallback(() => {
    juego.current = creaJuego(reducido);
    rumbo.current = 0;
    setPausa(false);
    setConsejo(true);
    setLuces(0);
    setDedo(window.matchMedia("(pointer: coarse)").matches);
    setFase("semaforo");
  }, [reducido]);

  const corre = useCallback(() => setFase((f) => (f === "parrilla" ? "sale" : f)), []);
  const sal = useCallback(() => {
    setPausa(false);
    setFase("parrilla");
  }, []);

  // El carro sale del hangar y la vista pasa a la pista.
  useEffect(() => {
    if (fase !== "sale" || !activa) return;
    const r = window.setTimeout(larga, reducido ? 150 : 750);
    return () => window.clearTimeout(r);
  }, [fase, activa, reducido, larga]);

  const pinta = useCallback(() => {
    const c = lienzo.current?.getContext("2d");
    const j = juego.current;
    const v = vista.current;
    if (!c || !j || !v || !dibujos.current) return;
    const llegada = j.final === null ? -1 : j.t - j.final;
    if (llegada < 0.8) pintaCarrera(c, v, dibujos.current, j, rumbo.current);
    if (llegada >= 0) pintaBandera(c, v.W, v.H, llegada, j.reducido);
  }, []);

  // Medidas del lienzo: siguen a la ventana y respetan la cabecera y la barra del museo.
  useEffect(() => {
    const l = lienzo.current;
    const caja = zona.current;
    if (!enPista || !l || !caja) return;
    dibujos.current ??= creaDibujos(getComputedStyle(caja).getPropertyValue("--letra") || "sans-serif");
    const mide = () => {
      const W = caja.clientWidth;
      const H = caja.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, Math.min(W, H) < 600 ? 1.5 : 2);
      l.width = Math.round(W * dpr);
      l.height = Math.round(H * dpr);
      l.getContext("2d")?.setTransform(dpr, 0, 0, dpr, 0, 0);
      vista.current = creaVista(W, H, dpr);
      pinta();
    };
    mide();
    const ojo = new ResizeObserver(mide);
    ojo.observe(caja);
    return () => ojo.disconnect();
  }, [enPista, pinta]);

  // El juego. Corre solo con la sala a la vista y sin pausa.
  const anda = enPista && fase !== "meta" && activa && !pausa;
  useEffect(() => {
    if (!anda) return;
    mando.current = { hacia: null, tecla: 0 };
    let cuadro = 0;
    let antes = performance.now();
    let escrito = -1;
    const tic = (ahora: number) => {
      const j = juego.current;
      if (!j) return;
      if (document.querySelector("dialog[open]")) {
        setPausa(true);
        return;
      }
      const dt = Math.min(0.05, Math.max(0, (ahora - antes) / 1000));
      antes = ahora;
      avanza(j, mando.current, dt);
      const curva = j.pista.curva[Math.floor(j.pos) + CARRO_Z] ?? 0;
      rumbo.current += curva * j.v * dt * (j.reducido ? 0.5 : 1);
      pinta();

      setLuces(j.t >= 0 ? 0 : Math.min(5, Math.floor((j.t + SEMAFORO) / 0.45) + 1));
      if (j.t >= 0 && j.final === null) setFase("carrera");
      if (j.t > 5) setConsejo(false);
      const decimas = Math.floor(Math.max(0, j.final ?? j.t) * 10);
      if (decimas !== escrito) {
        escrito = decimas;
        if (reloj.current) reloj.current.textContent = escribe(decimas / 10);
        if (cuenta.current) cuenta.current.textContent = String(j.morrales);
      }

      if (j.final !== null) {
        setFase("bandera");
        if (!gano.current) {
          gano.current = true;
          avisa.current();
        }
        if (j.t - j.final >= BANDERA) {
          const previo = mejor.current ?? leeMejor();
          const nuevo = previo === null || j.final < previo ? j.final : previo;
          mejor.current = nuevo;
          guardaMejor(nuevo);
          setResultado({ tiempo: j.final, mejor: nuevo, record: previo !== null && previo - j.final >= 0.05, morrales: j.morrales });
          setFase("meta");
          return;
        }
      }
      cuadro = requestAnimationFrame(tic);
    };
    cuadro = requestAnimationFrame(tic);
    return () => cancelAnimationFrame(cuadro);
  }, [anda, pinta]);

  // Pausa sola: al salir de la sala o al ocultar la pestaña.
  if (!activa && corriendo && !pausa) setPausa(true);
  useEffect(() => {
    if (!corriendo) return;
    const oculta = () => document.hidden && setPausa(true);
    document.addEventListener("visibilitychange", oculta);
    return () => document.removeEventListener("visibilitychange", oculta);
  }, [corriendo]);

  useEffect(() => {
    if (!activa) return;
    if (pausa) seguir.current?.focus({ preventScroll: true });
    else if (corriendo) zona.current?.focus({ preventScroll: true });
  }, [activa, pausa, corriendo]);

  // Teclado: Enter arranca; flechas o A y D dirigen.
  useEffect(() => {
    if (!activa) return;
    const hundidas: string[] = [];
    const baja = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || document.querySelector("dialog[open]")) return;
      if (fase === "parrilla" && e.key === "Enter" && !e.repeat) {
        const enControl = e.target instanceof Element && e.target.closest("button, a, input");
        if (!enControl) corre();
        return;
      }
      if (!corriendo || pausa || !(e.key in TECLAS)) return;
      e.preventDefault();
      if (!hundidas.includes(e.key)) hundidas.push(e.key);
      mando.current = { hacia: null, tecla: TECLAS[e.key] };
    };
    const alza = (e: KeyboardEvent) => {
      const i = hundidas.indexOf(e.key);
      if (i < 0) return;
      hundidas.splice(i, 1);
      mando.current.tecla = hundidas.length ? TECLAS[hundidas[hundidas.length - 1]] : 0;
    };
    // En captura: el museo ve la flecha ya atendida y no cambia de sala.
    window.addEventListener("keydown", baja, true);
    window.addEventListener("keyup", alza, true);
    return () => {
      window.removeEventListener("keydown", baja, true);
      window.removeEventListener("keyup", alza, true);
    };
  }, [activa, fase, corriendo, pausa, corre]);

  const senala = (e: PointerEvent<HTMLElement>) => {
    if (!vista.current) return;
    if (e.type === "pointerdown") e.currentTarget.setPointerCapture(e.pointerId);
    else if (e.pointerType !== "mouse" && !e.currentTarget.hasPointerCapture(e.pointerId)) return;
    const { left } = e.currentTarget.getBoundingClientRect();
    mando.current = { hacia: haciaDonde(vista.current, e.clientX - left), tecla: 0 };
  };
  const suelta = () => {
    mando.current.hacia = null;
  };

  const tarea =
    fase === "parrilla" || fase === "sale"
      ? "Corre una vuelta y mide tu tiempo en la pista."
      : fase === "bandera" || fase === "meta"
        ? "Ahora vive el simulador en el museo."
        : pausa
          ? "La carrera está en pausa."
          : consejo && fase === "semaforo"
            ? dedo
              ? "Mueve el dedo sobre la pista: el carro te sigue."
              : "Mueve el mouse sobre la pista o usa las flechas."
            : "Recoge los morrales rojos: te dan velocidad.";

  return (
    <>
    <Guia ganado={ganado} hecho={fase === "meta" ? 1 : 0} listo={fase === "meta"} sala="simulador" tarea={tarea} total={1}>
      {!enPista && (
        <button className="boton" data-primario disabled={fase === "sale"} onClick={corre} type="button">
          Correr
        </button>
      )}
      {corriendo && (
        <button aria-label="Salir de la carrera" className="boton" onClick={sal} type="button">
          Salir
        </button>
      )}
      {fase === "meta" && (
        <button className="boton" onClick={larga} type="button">
          Otra vuelta
        </button>
      )}
    </Guia>
    <div className={`escena ${css.simulador}`} data-activa={activa || undefined} data-fase={fase} data-quieto={reducido || undefined}>
      {!enPista && <Parrilla cerca={cerca} llega={activa} sale={fase === "sale"} />}

      {enPista && (
        <div
          aria-label="Pista de carreras. Usa las flechas izquierda y derecha."
          className={css.pista}
          data-gesto
          data-teclas
          ref={zona}
          role="group"
          tabIndex={-1}
        >
          <canvas
            aria-hidden
            className={css.lienzo}
            onPointerCancel={suelta}
            onPointerDown={senala}
            onPointerLeave={suelta}
            onPointerMove={senala}
            onPointerUp={(e) => e.pointerType !== "mouse" && suelta()}
            ref={lienzo}
          />
          {corriendo && (
            <>
              <div className={css.tablero}>
                <p className={css.dial}>
                  <span className={css.rotulo}>Tiempo</span>
                  <b data-tiempo ref={reloj}>0,0</b>
                </p>
                <p className={css.dial}>
                  <span className={css.rotulo}>Morrales</span>
                  <b data-morrales ref={cuenta}>0</b>
                </p>
              </div>
              {fase === "semaforo" && <Semaforo className={css.largada} luces={luces} />}
            </>
          )}
          {corriendo && pausa && (
            <div className={css.pausa}>
              <h3>Carrera en pausa</h3>
              <button className="boton" data-primario onClick={() => setPausa(false)} ref={seguir} type="button">
                Seguir
              </button>
            </div>
          )}
          {fase === "meta" && resultado && <Meta resultado={resultado} />}
        </div>
      )}
    </div>
    </>
  );
}
