# Etapa 9 — Metadatos, dominio y publicación

Requiere la etapa 8 cerrada. Leer antes: `PLAN.md`, `AGENTS.md` y `etapas/etapa-8.md`.

## Capturas

Juan las revisó (15/12) y quedan como están. No hace falta reescribir el historial.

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
- `og:image` (`app/opengraph-image.png`, 1200×630): el inicio real con la cara en partículas, sin botones ni barra.
- Favicon: la "J" en la serif del inicio con un punto naranja (`app/favicon.ico` y `app/apple-icon.png`). Se descartaron
  "JO" (muy finita en chico) y la cara (a 16 px no se distingue).
- `public/profile.webp` borrado (no se usaba) y README al día.

Falta, en este orden:

1. **Título de la página:** elegir uno más corto.
2. **Dominio:** sin pagar. Un nombre más claro en `vercel.app` (Settings → Domains), con el viejo redirigido al nuevo.
3. **CV:** lo sube Juan al final, con el link nuevo del portfolio, el LinkedIn actual y las erratas corregidas.
4. **Prueba real** en un teléfono, con mouse y trackpad, y un mensaje por el formulario.
5. **Publicación**, cuando Juan lo pida.
