# Etapa 14 — Estructura del código

**Publicada el 20/12: falta que Juan la pruebe en su teléfono.** Leer antes: `PLAN.md`, `AGENTS.md` y
`etapas/etapa-11.md` (el scroll con el dedo).

## Qué se buscaba

Que el código quede ordenado **sin que cambie nada de lo que se ve ni de cómo se mueve**.

## Cómo quedó

- **Proyectos:** `components/sections/Projects.tsx` pasó de 1116 a 213 líneas. Tiene la estructura y el orden en que arranca
  todo; las partes están en `components/sections/proyectos/`:
  - `paradas.ts`: dónde cae cada video en el scroll.
  - `useEscena.ts`: la llegada, el cambio y la salida.
  - `useGestos.ts`: la rueda y el dedo.
  - `useMedidaVideo.ts`: el ancho exacto del video.
  - `trama.ts` y `animarTexto.ts`: las animaciones de la imagen y del texto.
  - `TextoProyecto.tsx`, `Pestanas.tsx` y `VideoProyecto.tsx`.
- **Partículas:** `lib/particulas/`, con los valores ajustables, los shaders, el muestreo de imágenes y el motor.
- **Repetido, ahora una sola vez:** el lugar de cada video en el scroll (`lugarDe`), el orden al azar y el brillo de un píxel,
  las clases de etiquetas, enlaces y filas, la opacidad de lo apagado (`lib/estilos.ts`), el "01" (`lib/numero.ts`) y el nombre
  en `app/layout.tsx`.
- **Borrado:** datos y opciones que nadie usaba.
- **Comentarios:** solo los que el código no dice (reglas, motivos y lo que se probó y falló). Pasaron de 711 a 453 líneas;
  el sitio compilado quedó idéntico.

## Qué se dejó como estaba

- **`useEscena` y `useGestos` no se separan más.** La llegada, el cambio y la salida se cortan entre sí, y la rueda y el dedo
  comparten las mismas variables: partirlos obliga a reescribir lo que se ajustó en el teléfono.
- **La entrada del texto de Contacto** se parece a la de Proyectos, pero arranca desde otra posición: juntarlas cambia el
  movimiento.

## Arranque en celular (simulado, procesador 4 veces más lento, mediana de 7)

| | Antes | Después |
|---|---|---|
| Tarea más larga de las partículas | 342 ms | 130 ms |
| Tiempo total en que la página no responde | 565 ms | 324 ms |
| Primer cuadro de la cara | 1150 ms | 997 ms |

- La foto se lee apenas llega, sin esperar a Three.js, y en una tarea aparte.
- Se sacaron dos cuentas de más al leerla. Los puntos quedan idénticos.
- Los shaders se compilan sin trabar la página (`compileAsync`).
- **Lighthouse sobre lo publicado** (20/12, tres corridas en celular): rendimiento 91, 95 y 98, contra 85 a 87 de la
  etapa 13; la página no responde entre 170 y 380 ms. Escritorio, 100. Accesibilidad sigue en 96: marca las palabras
  apagadas de Sobre mí y Cómo trabajo, que se encienden al bajar.

## Cómo se comprobó

- Contra la versión anterior: mismo HTML, mismos puntos y shaders, y 35 estados iguales de Proyectos (rueda, dedo, menú,
  pestañas, recarga, pausa y "reducir movimiento").
- Las pruebas de la etapa 11 de cambios rápidos y de salir en medio de un cambio, sin fallas.
- `desliz.mjs` y `colgado.mjs` (fuera de este repo) calculan mal dónde está Proyectos desde que la sección es `sticky`: toman
  el contenedor de toda la página. `desliz.mjs` se corrió con una copia corregida; los originales siguen igual.

## Falta

- Que Juan pruebe Proyectos en su teléfono.
