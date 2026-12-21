# Museo TOTTO

Experiencia editorial y responsive construida con Next.js, React y TypeScript. El recorrido tiene cuatro salas: historia de la marca, Colombia en los Juegos Olímpicos, diseño y colaboraciones, y objetos con historia.

## Desarrollo

```bash
npm install
npm run dev
```

## Sistema visual y estructura

- La base visual es blanca y negra, con rojo y amarillo reservados para llamadas a la acción, estados y pequeños acentos. Los tokens están en `src/app/globals.css`.
- Las fuentes Manrope y DM Sans se sirven con `next/font` desde `src/app/layout.tsx`.
- `src/app/page.tsx` conserva la página editorial como Server Component. El carrusel y el formulario interactivo viven en `src/app/room-carousel.tsx` y `src/app/reservation-form.tsx`.
- Las fichas de exhibición se editan en `src/app/content.ts`; las imágenes locales están en `public/images/archive/`.
- No se presentan cifras de ventas ni tasas de conversión: requieren acceso a analítica real y una comparación controlada.

## Curaduría, imágenes y fuentes

- Las salas y sus fichas se centralizan en `src/app/content.ts`; los controles de carrusel están en `src/app/page.tsx`.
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

El formulario no almacena ni envía datos todavía y el botón permanece deshabilitado. Para habilitar el correo, configura `reservationEmail` en `src/app/page.tsx` con la dirección oficial autorizada y cambia `privacyNoticePublished` solo después de publicar el aviso de privacidad aprobado. En producción, se recomienda conectar un endpoint propio y validar los datos en servidor.

## Experiencia visual (v2): cremallera, mostrador 3D y capa de movimiento

### Recorrido
1. **Cremallera** (`src/app/experience/zipper-hero.tsx`): un `<canvas>` dibuja nailon balístico con una cremallera amarilla y un tirador rojo TOTTO. El scroll baja el cursor y las mitades se abren en V (con muelle, sombra proyectada y luz que sigue al puntero). El `h1` y el botón «Abrir la cremallera» están en el DOM.
2. **Mostrador** (`src/app/experience/showroom.tsx`): piezas 3D en formato **glTF/GLB** con [`<model-viewer>` de Google](https://modelviewer.dev/), giro automático sobre podio, arrastre para rotar y botón AR (Scene Viewer en Android, Quick Look en iOS, WebXR).
3. **Capa de movimiento** (`src/app/experience/motion-layer.tsx`): revelados al entrar en pantalla, barrido «rayos X» en las imágenes, cremallera de progreso bajo el header, cinta transportadora que acelera con el scroll y etiquetas de equipaje con el estado de procedencia de cada ficha.

### Metodología frontend
- **Capas de CSS** en `src/app/experience.css`: tokens (easing, duraciones, color) → primitivas HUD → cromo global → escenas → revelados → responsive y movimiento reducido.
- **Server first**: `page.tsx` sigue siendo un Server Component. Solo son cliente las islas interactivas: cremallera, mostrador y capa de movimiento.
- **Sin librerías de animación**: se usan `requestAnimationFrame`, IntersectionObserver, la Web Animations API y transiciones CSS. Los efectos se escriben como variables CSS (`--zip`, `--scroll`).
- **Mejora progresiva**: sin JS el contenido se ve completo. Con `prefers-reduced-motion` no hay lienzo ni scroll largo; el mostrador se muestra directamente.
- **Procedencia como diseño**: las etiquetas muestran «FUENTE PÚBLICA / MATERIAL APORTADO / POR CONFIRMAR».

### Modelos 3D
Los GLB de `public/models/` son **ilustrativos**: se generaron con primitivas de three.js mediante `node scripts/generate-luggage.mjs`. No son escaneos ni productos TOTTO. Para usar modelos oficiales, reemplaza los archivos (conservando el nombre) o edita `src/app/experience/luggage.ts`. No se muestran precios, medidas ni referencias.

## Museo blanco (v3): paleta, salas y preferencias de visita

### Dónde cambiar los colores
**Todos los colores viven en `src/app/theme.css`** (un solo bloque `:root`). Ejemplos:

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
