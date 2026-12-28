# Dos sitios, un solo proyecto

| | Oficial | Beta |
|---|---|---|
| Qué es | El sitio que pidió la empresa | La propuesta: el museo como recorrido con juegos |
| Dónde está el código | `src/sitios/oficial/` | `src/sitios/beta/` |
| Verlo en tu computador | `npm run dev` → http://localhost:3000 | `npm run dev:beta` → http://localhost:3001 |
| Revisar que compila | `npm run build:oficial` | `npm run build:beta` |

Los textos (fechas, horarios, exposiciones) son los mismos para los dos y están en `src/compartido/content.ts`:
los cambias una vez y se actualizan ambos.

**La única diferencia al publicar es una variable: `SITIO`.** Vale `oficial` o `beta`. Si no la pones, sale el oficial.

## Publicar

Primero sube los cambios a GitHub. Después usa una de estas dos opciones.

### Opción A: Render (crea los dos sitios de una vez)

1. Entra a https://dashboard.render.com con tu cuenta de GitHub.
2. **New > Blueprint** y elige el repositorio `museov1`.
3. Pulsa **Apply**. Render lee `render.yaml` y crea `museo-totto-oficial` y `museo-totto-beta`, cada uno con su enlace.

En el plan gratuito el sitio se duerme si nadie entra y la primera visita tarda cerca de un minuto. Para el oficial, usa un plan de pago.

### Opción B: Vercel (dos proyectos del mismo repositorio)

1. En https://vercel.com, **Add New > Project** y elige `museov1`. Nombre: `museo-totto`. **Deploy**. Ese es el oficial.
2. Repite con el mismo repositorio. Nombre: `museo-totto-beta`. Antes de **Deploy**, abre **Environment Variables** y agrega `SITIO` = `beta`.

El plan gratuito de Vercel es para uso personal, no comercial: para la empresa hace falta el plan Pro.

## Día a día

- Cada vez que subes a `main`, los dos sitios se actualizan solos.
- Trabajar en la beta no toca el oficial, porque sus archivos están separados. Solo cuida `src/compartido/` y `public/`, que usan ambos.
- Si la empresa aprueba la beta, cambia `SITIO` a `beta` en el proyecto oficial y vuelve a desplegar. Para regresar, ponla en `oficial`.
