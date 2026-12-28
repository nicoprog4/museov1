# Mostrador 3D (archivado el 22 de diciembre de 2026)

Vitrina con maletas y morrales en 3D que giran sobre un podio. Se retiró de la página, pero aquí está completa. Nada de esta carpeta se publica en la web.

![Vista previa](vista-previa.png)

## Qué hay
| Archivo | Qué hace | Ubicación original |
|---|---|---|
| `showroom.tsx` | Componente `Showroom`: escenario, ficha, estante de 4 piezas y botón AR | `src/app/experience/` |
| `luggage.ts` | Datos de las piezas: código, color, uso, modelo y ángulo de cámara | `src/app/experience/` |
| `mostrador.css` | Todos los estilos, variables de color, animaciones y versión móvil | `experience.css` y `theme.css` |
| `model-viewer.d.ts` | Tipos de `<model-viewer>` para TypeScript | `src/types/` |
| `models/*.glb` | Los 4 modelos 3D | `public/models/` |
| `generate-luggage.mjs` | Genera los modelos con three.js | `scripts/` |

## Cómo funciona
- `useState(active)` guarda la pieza elegida. Al tocar una del estante cambian el modelo, la ficha y el podio.
- `useEffect` carga `@google/model-viewer` solo en el navegador; al terminar añade la clase `is-ready`.
- La pieza gira sola (`auto-rotate`), se arrastra para rotarla (`camera-controls`) y se ve en el espacio real con `ar`.

## Cómo reactivarlo
1. Copia `models/` a `public/models/`. Si vuelves a generar los modelos con `node archivo/mostrador/generate-luggage.mjs`, cópialos de nuevo.
2. En `src/app/page.tsx`, quita los comentarios del import y de la sección `#mostrador`, y apunta el import a `../../archivo/mostrador/showroom`.
3. En `src/app/layout.tsx`, agrega `import "../../archivo/mostrador/mostrador.css";` después de `experience.css`.

Las dependencias `@google/model-viewer` y `three` siguen en `package.json` para esto. No pesan en la página mientras no se importen.
El enlace «Entrar a las salas» apunta a `#salas`, que ya no existe: cámbialo por `#olimpicos`.
