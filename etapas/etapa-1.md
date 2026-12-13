# Etapa 1 — Base

Deja el proyecto listo para el rediseño: rama nueva, stack actualizado y librerías de animación instaladas.
No cambia nada visible del sitio salvo arreglos chicos. Sin diseño nuevo.

## Tareas

1. **Rama y git:** crear la rama `feat/rediseno` desde `master`. Agregar `inspiracion/` al `.gitignore`
   (tiene material privado). Primer commit: `PLAN.md` y `etapas/`.
2. **Actualizar** a la última versión estable (consultar Context7 / guías de migración de cada una):
   - `next` y `eslint-config-next` (misma versión), `react`, `react-dom`, `@types/react`, `@types/react-dom`.
   - `tailwindcss` y `@tailwindcss/postcss`.
   - `typescript` a la **6** (no a la 7: typescript-eslint todavía no la soporta y `npm run lint` no arrancaría).
   - `@types/node` acorde a la versión de Node instalada (26).
   - NO actualizar todavía `framer-motion`, `lucide-react` ni `eslint` 10 (se decide en el diseño).
   - Si Next trae codemods para la versión, previsualizarlos y aplicar solo los necesarios.
3. **Librerías del rediseño** (verificar en Context7 el paquete y la forma de uso actual con React/Next):
   - `lenis` (scroll suave), `gsap` + `@gsap/react` (ScrollTrigger para secciones fijas), `three` + `@types/three`.
   - Solo instalarlas y dejar una prueba mínima que compile; el uso real es en la etapa 2.
4. **Arreglos chicos** que no dependen del diseño:
   - `<Analytics />` dentro de `<body>` en `app/layout.tsx`.
   - Error de lint en `components/sections/Contact.tsx` (`Date.now()` durante el render).
   - Link de LinkedIn nuevo en `data/personal.ts`; "Código" de la inmobiliaria al repo real.
   - Footer: sacar "próximo" (ya es Técnico Analista de Sistemas, graduado).
   - README: reflejar el stack nuevo.

## Se verifica con

- `npm run lint`, `npx tsc --noEmit` y `npm run build` sin errores.
- `npm run dev`: el sitio se ve igual que antes (salvo los arreglos) y la consola no tiene errores.
- Resumen para Juan: versiones antes → después, qué se arregló y cualquier cosa que haya cambiado sola.

## Fuera de esta etapa

Diseño nuevo, textos nuevos, metadatos/og:image, dominio.
