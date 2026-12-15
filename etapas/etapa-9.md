# Etapa 9 — Metadatos, dominio y publicación

Requiere la etapa 8 cerrada. Leer antes: `PLAN.md`, `AGENTS.md` y `etapas/etapa-8.md`.

## Antes de subir nada (bloquea el push)

El repo es público y `feat/rediseno` todavía no se subió.

1. **Capturas con datos a cubrir o rehacer** (las arregla Juan): las cinco de la óptica (sobre todo 2 y 3) y la 2 de
   recibos. Revisarlas a tamaño completo, también los fondos borrosos. Ver Confidencialidad en `AGENTS.md`.
2. **Historial:** las versiones actuales ya están en commits locales. Reemplazar los archivos no alcanza: hay que sacarlas
   de la historia antes del push. Reescribe commits: confirmar con Juan y hacer una copia de la rama antes.
3. En `master` (ya público) hay un `recibo.webp`: revisar si tiene los mismos datos.

## Qué se hace

1. **Metadatos:** `og:image`, `og:url`, canonical, robots y sitemap. Textos en `data/meta.ts`.
2. **Dominio:** decidirlo con Juan antes de compartir en LinkedIn.
3. **CV:** revisar que esté al día y que no nombre el comercio ni la ciudad de la óptica.
4. **Limpieza:** ver si `public/profile.webp` (360 KB) se usa; si no, borrarlo.
5. **Prueba real:** rueda de Proyectos con mouse y trackpad, y todo el sitio en un teléfono (hasta ahora, simulado).
   Enviar un mensaje de prueba por el formulario.
6. **Publicación:** pasar a `master` y revisar el sitio en Vercel (consola, Lighthouse, vista previa en LinkedIn).

## Fuera de esta etapa

- Cara en 2,5D: ver `PLAN.md`.

## Cómo se trabaja

Igual que antes: mostrar antes de aplicar, commits chicos, `lint`, `tsc` y `build` sin errores. Push y publicación, solo
cuando Juan lo pida.

## Estado (15/12)

Hecho, en local:

- Canonical, `og:url`, robots y sitemap. La dirección sale de `lib/sitio.ts`, que usa el dominio de producción de Vercel.
- `public/profile.webp` borrado (no se usaba) y README al día.
- Historial: las capturas de la óptica y de recibos entraron en un solo commit (`c67f934`), así que alcanza con reescribir
  desde ahí.
- `recibo.webp` de `master`: teléfono, dirección y CUIT están tapados, también en las versiones viejas. Se ven la marca
  y la localidad de la inmobiliaria.

Falta: aprobar la `og:image`, capturas, historial, CV, dominio, prueba en equipos reales y publicación.
