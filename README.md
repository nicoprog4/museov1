# Museo TOTTO

Experiencia editorial y responsive construida con Next.js, React y TypeScript. El recorrido tiene cuatro salas: historia de la marca, Colombia en los Juegos Olímpicos, diseño y colaboraciones, y objetos con historia.

## Cómo iniciar cada sitio

Este proyecto tiene dos sitios. Funciona igual en Windows, Mac y Linux.

**Antes de empezar**, instala una sola vez en el equipo:

- [Git](https://git-scm.com/downloads)
- [Node.js](https://nodejs.org) 20.9 o superior (recomendado: 24)

**Descargar y abrir:**

```bash
git clone https://github.com/nicoprog4/museov1.git
cd museov1
npm run dev
```

La primera vez se instalan solas las dependencias y puede tardar unos minutos. Cuando termine, abre http://localhost:3000. No hace falta configurar claves ni variables.

| | Oficial | Beta |
|---|---|---|
| **Iniciar** | `npm run dev` | `npm run dev:beta` |
| **Abrir en el navegador** | http://localhost:3000 | http://localhost:3001 |
| **Código** | `src/sitios/oficial/` | `src/sitios/beta/` |
| **Compilar** | `npm run build:oficial` | `npm run build:beta` |
| **Ver lo compilado** | `npm run start` | `npm run start:beta` |

- **Los dos a la vez:** abre dos terminales y ejecuta un comando en cada una.
- **Detener un sitio:** `Ctrl + C` en su terminal.
- **Traer los últimos cambios:** `git pull` y luego `npm install`.
- **Si dice que el puerto está en uso:** ese sitio ya está abierto en otra terminal; ciérralo con `Ctrl + C`.
- **Celulares y tabletas:** no usan `git clone`; ábrelo desde un enlace publicado.
- **Publicar:** [DESPLEGAR.md](DESPLEGAR.md).

El resto de este documento habla del sitio oficial. La beta tiene su propia guía: [GUIA.md](src/sitios/beta/GUIA.md).

## Sistema visual y estructura

- La base visual es blanca y negra, con rojo y amarillo reservados para llamadas a la acción, estados y pequeños acentos. Los tokens están en `src/sitios/oficial/globals.css`.
- Las fuentes Manrope y DM Sans se sirven con `next/font` desde `src/sitios/oficial/layout.tsx`.
- `src/sitios/oficial/page.tsx` conserva la página editorial como Server Component. El carrusel y el formulario interactivo viven en `src/sitios/oficial/room-carousel.tsx` y `src/sitios/oficial/reservation-form.tsx`.
- Las fichas de exhibición se editan en `src/compartido/content.ts`; las imágenes locales están en `public/images/archive/`.
- No se presentan cifras de ventas ni tasas de conversión: requieren acceso a analítica real y una comparación controlada.

## Curaduría, imágenes y fuentes

- Las salas y sus fichas se centralizan en `src/compartido/content.ts`; los controles de carrusel están en `src/sitios/oficial/page.tsx`.
- Las cinco imágenes compartidas por el usuario se copiaron a `public/images/archive/` y se usan como material de referencia. La imagen titulada como concepto Gemini y la propuesta de sala no son documentación de una tienda o exposición existente.
- El anuncio de accesorios y la campaña outdoor están pendientes de cotejo con el archivo TOTTO para validar año, autoría y detalles de producto.
- La fotografía de Bogotá es de NASA Astronauts, tomada desde la ISS (ISS028-E-43831), de dominio público: [ficha Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bogota,_Colombia.jpg).
- La tienda oficial TOTTO Colombia ha publicado productos dedicados al Comité Olímpico Colombiano y colecciones de apoyo a París 2024: [Colección Olímpicos](https://co.totto.com/olimpicos), [Juegos Paralímpicos](https://co.totto.com/juegos-paralimpicos). Estas páginas no demuestran que los productos sean uniformes oficiales de competencia.
- El Comité Olímpico Colombiano documenta que Mariana Pajón obtuvo dos medallas de oro y una de plata en cuatro Juegos Olímpicos: [El legado de Mariana Pajón](https://olimpicocol.co/web/el-legado-de-mariana-pajon/). No se presenta esto como prueba de patrocinio de TOTTO ni de que la marca haya entregado su bicicleta.
- No se encontró una fuente pública fiable que confirme una colaboración TOTTO x Karol G, la procedencia de la bicicleta mencionada o un disco de oro ligado a la marca. Se muestran como ideas por investigar, no como objetos confirmados.
- Wikipedia registra 1987 como año de fundación de TOTTO; verificar la fecha y la cronología con fuentes corporativas antes de publicar: [artículo sobre TOTTO](https://es.wikipedia.org/wiki/Totto).
- La fotografía de Mariana Pajón del COC y la imagen del catálogo TOTTO se cargan desde sus sitios de origen para el prototipo. Confirmar permisos y créditos editoriales antes de publicar en producción.
- La ficha de Google Maps lista el TOTTO Flagship Store, Zona T, en Cl. 83 #12-49; esta sede fue confirmada para el proyecto. Horarios y disponibilidad de la muestra todavía están pendientes.
- Referencia de estructura narrativa y navegación: [Nike Diseño en movimiento](https://nikedisenoenmovimiento.com/).

## Solicitudes de grupos

El formulario no almacena ni envía datos todavía y el botón permanece deshabilitado. Para habilitar el correo, configura `reservationEmail` en `src/sitios/oficial/page.tsx` con la dirección oficial autorizada y cambia `privacyNoticePublished` solo después de publicar el aviso de privacidad aprobado. En producción, se recomienda conectar un endpoint propio y validar los datos en servidor.

## Experiencia visual (v2): cremallera, mostrador 3D y capa de movimiento

### Recorrido
1. **Cremallera** (`src/sitios/oficial/experience/zipper-hero.tsx`): un `<canvas>` dibuja nailon balístico con una cremallera amarilla y un tirador rojo TOTTO. El scroll baja el cursor y las mitades se abren en V (con muelle, sombra proyectada y luz que sigue al puntero). El `h1` y el botón «Ingresa Aquí» están en el DOM.
2. **Mostrador** (`archivo/mostrador/showroom.tsx`): piezas 3D en formato **glTF/GLB** con [`<model-viewer>` de Google](https://modelviewer.dev/), giro automático sobre podio, arrastre para rotar y botón AR (Scene Viewer en Android, Quick Look en iOS, WebXR).
3. **Capa de movimiento** (`src/sitios/oficial/experience/motion-layer.tsx`): revelados al entrar en pantalla, barrido «rayos X» en las imágenes, cremallera de progreso bajo el header, cinta transportadora que acelera con el scroll y etiquetas de equipaje con el estado de procedencia de cada ficha.

### Metodología frontend
- **Capas de CSS** en `src/sitios/oficial/experience.css`: tokens (easing, duraciones, color) → primitivas HUD → cromo global → escenas → revelados → responsive y movimiento reducido.
- **Server first**: `page.tsx` sigue siendo un Server Component. Solo son cliente las islas interactivas: cremallera, mostrador y capa de movimiento.
- **Sin librerías de animación**: se usan `requestAnimationFrame`, IntersectionObserver, la Web Animations API y transiciones CSS. Los efectos se escriben como variables CSS (`--zip`, `--scroll`).
- **Mejora progresiva**: sin JS el contenido se ve completo. Con `prefers-reduced-motion` no hay lienzo ni scroll largo; el mostrador se muestra directamente.
- **Procedencia como diseño**: las etiquetas muestran «FUENTE PÚBLICA / MATERIAL APORTADO / POR CONFIRMAR».

### Modelos 3D
Los GLB de `archivo/mostrador/models/` son **ilustrativos**: se generaron con primitivas de three.js mediante `node archivo/mostrador/generate-luggage.mjs`. No son escaneos ni productos TOTTO. Para usar modelos oficiales, reemplaza los archivos (conservando el nombre) o edita `archivo/mostrador/luggage.ts`. No se muestran precios, medidas ni referencias.

## Museo blanco (v3): paleta, salas y preferencias de visita

### Dónde cambiar los colores
**Todos los colores viven en `src/sitios/oficial/theme.css`** (un solo bloque `:root`). Ejemplos:

| Quiero… | Cambia |
|---|---|
| Fondo general más cálido | `--paper: #fffdf8;` |
| Rojo TOTTO más profundo | `--brand-red: #b5121b;` |
| Sala olímpica azul noche en vez de negra | `--hall-dark: #0e1a2b;` y `--hall-dark-2: #16243a;` |
| Marcos con paspartú marfil | `--mat: #f7f3ea;` |
| Mostrador 3D gris perla | `--showroom-top: #f4f4f2;` `--showroom-bottom: #e2e1dc;` |
| Muro de la sala 03 | `--wall-stone: #efeee9;` |

### Archivos de estilo (en orden de carga)
`globals.css` (base editorial) → `theme.css` (paleta) → `experience.css` (cremallera, mostrador, cinta, HUD) → `museum.css` (salas, marcos, mapa, panel «Tu visita», pase de visita).

### Librerías
- **GSAP + ScrollTrigger + SplitText** (`experience/gallery-motion.tsx`): títulos línea a línea, parallax dentro de los marcos, números de sala en otra capa y contadores de medallas.
- **Lenis**: scroll inercial, sincronizado con ScrollTrigger.
- **`<model-viewer>`** de Google: mostrador 3D y AR.

### Para cada persona: panel «Tu visita»
Pestaña en el borde izquierdo (`experience/visit-panel.tsx`, popover nativo). Opciones:
- **Movimiento:** automático, completo o suave. «Suave» desactiva Lenis, GSAP, el lienzo y la cinta.
- **Contraste:** galería o alto.
- **Texto:** normal o grande.

Se guarda en `localStorage` y se aplica antes del primer pintado (`prefsBootScript` en `layout.tsx`).

## Versión PPTX (v4): la web sigue la presentación «Página web museo_dic 2026_v3»

El contenido oficial (textos, logo, fotos, fechas, aliados, correo) sale de la presentación y vive en `src/compartido/content.ts`. La versión anterior (salas de archivo) quedó en GitHub con la etiqueta `v1.0`.

### Recorrido de la página
1. **Cremallera** (`experience/zipper-hero.tsx`): la etiqueta tejida lleva el logo Totto Factory; al abrir, aparece el **mostrador 3D** (`archivo/mostrador/showroom.tsx`).
2. **Museo TOTTO** (`#museo`): texto de introducción + **tablero de salidas** del calendario 2027 (`experience/departure-board.tsx`; el estado se calcula con la fecha del visitante).
3. **Seis exposiciones**, con una barra fija de navegación (`experience/exhibition-nav.tsx`): Olímpicos, Morrales icónicos, Licencias, Colaboraciones, Simulador y Tienda. Las vitrinas se abren en un lightbox (`experience/vitrine-gallery.tsx`), las licencias pasan en una cinta de logos y el simulador usa el panel con bordillo.
4. **Planea tu visita** (`#visita`), con la foto de la tienda y el mapa enlazado a Google Maps. Luego **Grupos**, **Aliados**, **Preguntas frecuentes** y el pie «CONTÁCTANOS.».

### Imágenes
Todas están en `public/images/museo/`, con las subcarpetas `licencias/` y `aliados/`. Para cambiar una foto, reemplaza el archivo con el mismo nombre o edita la ruta en `content.ts`.

### Pendiente con la marca
- Un logo en SVG o en PNG de alta resolución: el actual se recortó de la presentación.
- Contenido para «Concurso» e «Historias», que hoy aparecen como «Pronto».
- El correo oficial de reservas y el aviso de privacidad, para activar el formulario de grupos.

### Portada: frente de morral + etiqueta colgante
La cremallera ya no va sobre tela negra: es el frente de un morral TOTTO rojo. El título cuelga en una etiqueta blanca de producto, con ojal, cordón, referencia y código de barras. Los colores se cambian en `src/sitios/oficial/theme.css`, sin tocar el código:

| Variable | Qué pinta | Valor actual |
|---|---|---|
| `--fabric` | nailon de la tela | `#d71920` (rojo TOTTO) |
| `--zip-tape` | cinta de la cremallera | `#111111` |
| `--zip-teeth` | dientes | `#ffc72c` |
| `--zip-pull` | tirador «TOTTO» | `#111111` |
| `--tag` | etiqueta del título | `#ffffff` |

El lienzo lee estos valores al cargar la página. El texto del tirador cambia solo a claro u oscuro según el color.

## v5: interfaz blanca, nuevo orden y nada que se mueva solo
- **Orden de la página:**
  1. Cremallera.
  2. Detrás de la cremallera, «Museo TOTTO» con el calendario (`FitBox` lo escala para que quepa en cualquier pantalla).
  3. Mostrador 3D (`#mostrador`).
  4. Exposiciones.
- El enlace «Museo» del menú baja hasta el punto en que la cremallera ya está abierta (`.zip-anchor`).
- **Todo en blanco, sin sombras ni marcos.** Solo la tela de la cremallera y el mostrador conservan su color. `--gallery-shadow` está en `none` en `theme.css`.
- **Mismo encuadre para todas las exposiciones:** 4:3.
- **Licencias:** logos quietos y flechas para pasarlos (`experience/logo-carousel.tsx`). Los archivos son blancos y se muestran en negro.
- **Simulador:** la franja roja y blanca ya no se mueve.
- **Aliados y licencias** se ven con el mismo peso visual. Los archivos se recortaron sin márgenes y `experience/logo-size.ts` les da a todos la misma área.

## v6: sin mostrador, fotos completas y logos sin recuadro
Lo que sigue reemplaza lo dicho en las versiones anteriores:
- **Mostrador 3D:** archivado en `archivo/mostrador/`, con su guía para reactivarlo. En `page.tsx` quedó comentado.
- **Fotos de exposiciones:** cada una conserva su proporción y no se recorta. Al cambiar una foto, actualiza `imageWidth` e `imageHeight` en `content.ts`. Ya no hay parallax.
- **Números de sala:** van en su propia fila, encima del contenido.
- **Simulador:** vuelve el panel negro redondeado. Colores en `theme.css` (`--panel*`).
- **Franja «Planea tu visita / Flagship Store…»:** quieta y en grises (`--strip-*`).
- **Aliados y licencias:** solo el logo. Los originales de Compensar, Hyatt Place y Marvel, que traían fondo propio, están en `archivo/logos-originales/`.
- **Disney:** `licencias/disney-letras.png` (sin el «+»); el archivo de Disney+ quedó en `archivo/logos-originales/disney-plus.png`.
- **1987:** la etiqueta de la cremallera se dibuja en `drawLabel` (`zipper-hero.tsx`), solo con el año, en DM Serif Display y el color `--fabric`.
