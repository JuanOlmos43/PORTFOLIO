# Etapa 14 — Estructura del código

Requiere la etapa 13 cerrada. Leer antes: `PLAN.md`, `AGENTS.md` y `etapas/etapa-11.md` (el scroll con el dedo).

## Qué se busca

Que el código quede ordenado **sin que cambie nada de lo que se ve ni de cómo se mueve**.

## Qué se hace

1. **`components/sections/Projects.tsx`** (1116 líneas, unas 840 en un solo componente): separar por tema. Candidatos: la
   trama de puntos, la entrada y salida del texto, la medida del video, la rueda y el dedo, las pestañas.
2. **`lib/particulas.ts`** (1061 líneas): separar los shaders y el muestreo de imágenes del motor.
3. **Código repetido:** buscarlo en todo el proyecto. Todavía no se miró. Juntar solo lo que sea realmente lo mismo.
4. **Rendimiento en celular:** ver si el arranque de las partículas se puede repartir (ver `etapas/etapa-13.md`).
5. **`AGENTS.md`:** todavía dice que se publica al final y nombra la página del caso de estudio, que se descartó.

El layout ya está bien: la barra y el scroll suave están en `app/layout.tsx`.

## Cómo se trabaja

- Primero, mostrarle a Juan cómo quedarían repartidos los archivos. Después, un paso chico por commit.
- Proyectos es lo más delicado: mover el código sin reescribirlo, y al final que Juan lo pruebe en su teléfono.
- `lint`, `tsc` y `build` sin errores en cada commit. Las pruebas largas de scroll, una sola vez, al final.
