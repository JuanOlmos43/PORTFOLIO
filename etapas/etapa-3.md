# Etapa 3 — Dirección visual

Afinar la dirección visual del prototipo con Juan mirando `npm run dev`. Es la única etapa en la que se
itera en el mismo chat hasta que Juan quede conforme. Requiere la etapa 2 (prototipo en `feat/rediseno`).

Leer antes: `PLAN.md`, `etapas/etapa-2.md` e `inspiracion/sitios.md`.

## Estado del que se parte

- **Partículas** (`lib/particulas.ts`): entre 7.000 y 24.000 puntos según la pantalla; el mouse empuja en
  un radio de 95 px en escritorio y 70 px en celular; intro de 1,6 s; al bajar se rearman en una grilla
  de 18 px detrás de "Sobre mí".
- **Proyectos** (`components/sections/Projects.tsx`): una pantalla de scroll por proyecto; la imagen pasa
  con un barrido y zoom, y el nombre aparece con desenfoque letra por letra.
- **Barra superior** (`components/layout/Header.tsx`), en lugar de la navegación lateral.

## Qué se decide (en este orden)

1. **Retrato:** si se reconoce la cara. Cantidad de puntos, contraste de ojos, cejas y boca, tamaño y
   lugar de la cara, brillo y velocidad de la intro.
2. **Mouse:** tamaño y fuerza del empuje, y la estela.
3. **Transformación al bajar:** grilla u otra forma, cuánto scroll tarda y cómo se ve detrás de "Sobre mí".
4. **Proyectos:** scroll por proyecto, transición de imagen (el barrido actual o un efecto de tinta en
   WebGL) y animación del nombre.
5. **Color de acento:** 2 o 3 opciones aplicadas de verdad (botones, barra de progreso, detalles), para
   elegir viéndolas.
6. **Tipografía:** seguir con Geist o cambiar, y la escala de títulos.
7. **Barra superior:** si queda, si cambia o si vuelve la lateral. También si suma detalles de las
   referencias, como el estado "disponible para trabajar" o la hora local.

## Cómo se trabaja

- Cada ajuste se prueba en vivo. Cuando haya una duda real, se muestran dos opciones lado a lado.
- Ser crítico: si algo se lee peor o pesa más, decirlo.
- Los valores ajustables van juntos al principio de cada archivo, para iterar rápido.
- Ni textos nuevos (etapa 4) ni secciones nuevas (etapa 6).

## Resultado

- Una sección **"Dirección visual"** en `PLAN.md` con lo decidido (acento, tipografía, valores de
  partículas, transición). Las etapas siguientes la respetan.
- Commits chicos, uno por decisión.
- Al cerrar, escribir `etapas/etapa-4.md` (ver Reglas de trabajo en `PLAN.md`).

## Se verifica con

- `npm run lint`, `npx tsc --noEmit` y `npm run build` sin errores.
- `npm run dev` en escritorio y en vista de celular, con la consola sin errores.
- Resumen para Juan: qué se decidió y qué queda para la segunda vuelta (etapa 5).
