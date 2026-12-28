# Beta del Museo TOTTO: guía de las salas

**Idea:** un museo de marca que se recorre y se toca. Formal y sobrio en la forma, interactivo en el contenido.
La persona visita cinco salas, completa una actividad en cada una, reúne cinco parches y planea su visita a la Zona T.

## El marco (igual en todas las salas)
1. **Cabecera:** logo, mapa del museo y parches ganados.
2. **Panel guía** (`piezas/guia.tsx`): sala n de 5, título, resumen, «Leer la historia», **Qué hacer**, avance y botones.
   Es el único lugar con instrucciones. Al completar dice «Sala completada» y el botón rojo pasa a ser «Continuar a …».
3. **Escena** (clase global `.escena`): solo la actividad. Adentro se mide con `cqw` y `cqh`.
4. **Barra:** el recorrido completo con nombres, anterior y siguiente.

En vertical el panel se parte: ficha sobre la escena y tarea debajo. Medidas en `base.css`.

## Estilo
- **Letra:** Poppins en todo (400, 500 y 600). También en los lienzos y en la imagen que se guarda.
- **Color:** blanco, negro y grises. El rojo TOTTO (`--rojo`) solo señala la acción principal y el avance. No se agregan más colores a la interfaz: el color lo ponen las piezas exhibidas.
- **Un solo botón rojo por pantalla:** es el paso que sigue. Los demás van con borde (`.boton`) o subrayados (`.enlace`).
- Textos cortos, de tú, sin signos de admiración. Mínimo 13 px; contraste AA. Al completar, la frase cabe en un renglón de celular (unos 38 caracteres).
- **No inventar datos** de TOTTO: fechas, cifras, nombres y anécdotas salen solo de `src/compartido/content.ts`.
- Para mostrar algo dentro de una sala se usa `visibility: inherit`, nunca `visible`: si no, se sigue viendo cuando la sala está oculta.
- Nada parpadea sin fin. El aviso del parche va en la cabecera, nunca sobre la sala.

## Contrato técnico
- Cada sala es `salas/<id>/<id>.tsx` (componente cliente, export default) + `<id>.module.css`, y recibe `SalaProps` (`tipos.ts`).
- `alGanar()` se llama al completar. Con `ganado` en true la actividad se puede repetir y el panel ofrece continuar.
- `requestAnimationFrame`, lienzos y temporizadores corren solo con `activa`; las imágenes pesadas, solo con `cerca`.
- Todo control que se arrastre lleva `data-gesto`; si usa flechas del teclado, `data-teclas`; si se desplaza, `data-scroll`.
- `reducido`: misma actividad, sin movimiento continuo.
- Todo se completa con Tab, Enter y Espacio.
- Lienzos: `devicePixelRatio` máximo 2. Sin dependencias nuevas.
- Probar 360×640, 390×844, 768×1024, 844×390, 1366×650, 1440×900 y 1920×1080.

## Recursos (`public/beta/`, recortes con transparencia)
afrika 422×534 · light 485×587 (negro) · tank 631×616 (azul) · canguro 512×181
kimono 507×807 · gabardina 455×831 · camiseta 513×819 (en maniquí) · monoplaza 1274×399. Fotos completas en `public/images/museo/`.

## Ver y probar
`npm run dev:beta` → http://localhost:3001/#<id>. El progreso se guarda en localStorage `museo-totto-beta`.
