import Image from "next/image";
import css from "./simulador.module.css";

interface Props {
  llega: boolean;
  sale: boolean;
  cerca: boolean;
}

/** El hangar: el monoplaza derrapa hasta su puesto y espera la largada. */
export function Parrilla({ llega, sale, cerca }: Props) {
  return (
    <div className={css.parrilla} data-llega={llega || undefined} data-sale={sale || undefined}>
      <span aria-hidden className={css.piso} />
      <p className={css.anio}>
        <b>1996</b>
        <span>Juan Pablo Montoya en la Fórmula 3 británica</span>
      </p>

      <div className={css.puesto}>
        <span aria-hidden className={css.huella} />
        <div className={css.carro}>
          {cerca && (
            <>
              <svg aria-hidden className={css.sombra} viewBox="0 0 1274 399">
                <defs>
                  <radialGradient id="sombra-carro">
                    <stop offset="0.45" stopColor="#0b0c0f" stopOpacity="0.95" />
                    <stop offset="1" stopColor="#0b0c0f" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <g fill="url(#sombra-carro)">
                  <ellipse cx="640" cy="330" rx="560" ry="50" transform="rotate(-7 640 330)" />
                  <ellipse cx="190" cy="366" rx="150" ry="26" />
                  <ellipse cx="480" cy="396" rx="180" ry="28" />
                  <ellipse cx="1100" cy="280" rx="130" ry="20" />
                </g>
              </svg>
              <Image
                alt="Réplica del monoplaza azul y amarillo de TOTTO, visto desde atrás"
                height={399}
                loading="eager"
                src="/beta/monoplaza.webp"
                width={1274}
              />
              <svg aria-hidden className={css.casco} viewBox="0 0 1274 399">
                <path d="M590 84c-10-14-13-30-9-46 6-24 27-38 50-36 25 2 43 21 44 46 0 12-3 24-8 34-16 10-60 13-77 2z" fill="#ffc72c" />
                <path d="M581 38c2-9 7-17 13-23l80 24c1 6 1 12 0 17z" fill="#1f3f9a" />
                <path d="M640 38l34 5c2 11 1 20-3 29l-29-6c-6-9-7-19-2-28z" fill="#111" />
                <defs>
                  <radialGradient cx="0.42" cy="0.22" id="brillo-casco" r="0.85">
                    <stop offset="0" stopColor="#fff" stopOpacity="0.55" />
                    <stop offset="0.35" stopColor="#fff" stopOpacity="0" />
                    <stop offset="1" stopColor="#000" stopOpacity="0.55" />
                  </radialGradient>
                </defs>
                <path d="M590 84c-4-5-7-11-9-17l88 11-2 4c-16 10-60 13-77 2z" fill="#d71920" />
                <path d="M590 84c-10-14-13-30-9-46 6-24 27-38 50-36 25 2 43 21 44 46 0 12-3 24-8 34-16 10-60 13-77 2z" fill="url(#brillo-casco)" />
              </svg>
            </>
          )}
          <span aria-hidden className={css.humo}>
            <i /><i /><i /><i />
          </span>
        </div>
      </div>

    </div>
  );
}
