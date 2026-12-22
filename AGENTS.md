# AGENTS.md — Portfolio de Juan Emanuel Olmos

Instrucciones para asistentes de código (Claude Code, Codex, Cursor…). Claude Code lo lee directamente
(v2.1.277 o más): no agregar un `CLAUDE.md`, porque si existe Claude Code lee ese y no este.
El repo es **público**: nada de este archivo puede tener datos privados.

## Qué es

Portfolio personal en Next.js, de una sola página. Está publicado y se sigue mejorando por etapas:
**`PLAN.md` es la fuente de verdad** (visión, guion, datos, etapas) y cada etapa se detalla en
`etapas/etapa-N.md`. Leé los dos antes de tocar nada.

## Cómo trabajar

- **Una etapa por chat.** No pasar a la siguiente sin el OK de Juan. Al terminar: resumen corto
  (qué se hizo, cómo probarlo, qué quedó pendiente).
- **Mostrar antes de aplicar** cualquier decisión de diseño o de texto. Ser crítico: no darle la razón
  a Juan por defecto; si algo no conviene, decirlo y proponer otra cosa.
- **Ramas:** `master` es lo publicado en Vercel. El trabajo va en `feat/rediseno` y pasa a `master` cuando Juan lo pide.
  No hacer push ni publicar sin que Juan lo pida.
- **Commits** chicos, en español, con prefijo convencional (`feat:`, `fix:`, `chore:`, `refactor:`, `docs:`).
- Trabajar en esta carpeta, sin worktree: `inspiracion/` no está en git.

## Comandos

Node 26 (Next pide 20.9 o más).

```bash
npm run dev        # desarrollo en http://localhost:3000
npm run lint       # ESLint
npx tsc --noEmit   # tipos
npm run build      # build de producción
```

Antes de cada commit: `lint`, `tsc` y `build` sin errores. Si cambia algo visible, probarlo en
`npm run dev` y revisar la consola del navegador. No hay previews: se prueba en la compu y se publica cuando Juan lo pide.

## Stack y versiones

- Next 16 (App Router, Turbopack), React 19, TypeScript 6, Tailwind CSS 4.
- Animación: Lenis (scroll suave), GSAP + `@gsap/react` (ScrollTrigger),
  Three.js (partículas).
- **TypeScript queda en 6.0.x** (`~6.0`): typescript-eslint todavía no soporta la 7 y `npm run lint`
  dejaría de andar.
- Sin Framer Motion ni librerías de íconos (se sacaron en la etapa 6): no volver a sumarlas.
- No actualizar a `eslint` 10 sin decidirlo antes.
- Documentación: antes de escribir código con una API (Next, GSAP, Lenis, Three…), consultar Context7.
- Buenas prácticas: al escribir o revisar código, usar las skills que haya para el lenguaje y las librerías (por ejemplo,
  `react-best-practices` para React y Next, y `modern-web-guidance` para HTML, CSS y JavaScript del navegador).
  Para Next, la doc de la versión instalada está en `node_modules/next/dist/docs/`.
- Lenis + GSAP: un solo bucle de animación. Lenis con `autoRaf: false`, movido desde `gsap.ticker`, y
  `ScrollTrigger.update` en el scroll de Lenis (ver `components/layout/SmoothScroll.tsx`).
- No aprobar scripts de instalación de npm (`npm install-scripts approve`) sin preguntar.

## Estructura

- `app/` — layout, página principal y rutas.
- `components/sections/` — secciones de la página; `components/layout/` — piezas comunes;
  `components/sections/proyectos/` — las partes de Proyectos: `paradas.ts` (dónde cae cada video en el scroll), `useEscena.ts`
  (llegada, cambio y salida), `useGestos.ts` (la rueda y el dedo; antes de tocarlo, leer `etapas/etapa-11.md`), la trama, el
  texto, la medida del video y las pestañas;
  `components/sections/contacto/` — el formulario;
  `components/ui/` — botón, enlace del menú y texto en letras (`Letras`), reusados en varias secciones;
  `components/hero/` — canvas de partículas (envuelve toda la página, pie incluido).
- `data/` — textos, datos personales, proyectos y stack. Los datos van acá, no escritos en los componentes.
- `hooks/`, `lib/` — hooks, lo que coordina las partículas con las secciones (`lib/coreografia.ts`), el
  scroll con el dedo (`hooks/useImanSuave.ts`, `lib/inercia.ts`; antes de tocarlo, leer `etapas/etapa-11.md`), el
  motor de partículas (`lib/particulas/`: valores ajustables, shaders, muestreo de imágenes, lugares de la
  ola y el hilo, física del mouse y motor), el efecto de letras
  (`lib/letras.ts`) y estilos compartidos (`lib/estilos.ts`).
- `public/` — imágenes (en `.webp`), videos de los proyectos y CV. Un video regrabado va con otro nombre (`-v2`, `-v3`…):
  con el mismo, Next y el navegador siguen mostrando el anterior.

## Convenciones de código

- Una ref que se le pasa a un hook propio termina en `Ref` (`seccionRef`): si no, ESLint no deja modificarla.
- TypeScript estricto. Alias `@/` para importar desde la raíz.
- Comentarios, los mínimos: solo reglas del negocio y lo que el código no dice (por qué se hace así, qué se probó y
  falló). Nada que repita lo que hace el código.
- `"use client"` solo en los componentes que lo necesitan (estado, efectos, animación, APIs del navegador).
- Estilos con clases de Tailwind; nada de CSS suelto salvo en `app/globals.css`.
- Código con WebGL o animaciones: limpiar todo al desmontar (`dispose`, quitar listeners y tickers) y
  respetar `prefers-reduced-motion`.
- El contenido principal (nombre, qué hace, cómo contactarlo) tiene que entenderse aunque la animación
  no cargue.

## Textos del sitio

Español rioplatense (vos), cortos y sin exagerar. Nada de frases de marketing ni títulos inflados.

## Confidencialidad (proyecto de la gestión de óptica)

- Nunca nombrar el comercio, su marca ni su ciudad, ni en textos, ni en nombres de archivo, ni en metadatos.
  El rubro sí se puede decir ("una óptica").
- Sin datos reales (precios, stock, proveedores, clientes). Capturas solo con datos inventados: la base
  de pruebas de ese sistema es una copia de datos reales, así que tampoco sirve.
- No enlazar el repo ni la app publicada del sistema.
- La carpeta del sistema es **solo lectura** (ruta en `inspiracion/privado.md`): leer specs y código,
  pero no correr `npm`, tests ni el servidor ahí (escriben archivos y usan sus bases).
- Antes de publicar cualquier número del sistema, confirmarlo con Juan.
- `inspiracion/` es privada (está en `.gitignore`): no copiar su contenido a archivos versionados ni
  nombrar las fuentes (sitios de referencia) en commits, código o documentación.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
