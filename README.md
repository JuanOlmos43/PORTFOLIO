# Portfolio — Juan Emanuel Olmos

Portfolio personal: quién soy, cómo trabajo, proyectos y contacto. El plan del rediseño está en `PLAN.md`.

## Stack

- **[Next.js 16](https://nextjs.org)** (App Router, Turbopack) con **React 19**
- **TypeScript 6**
- **Tailwind CSS 4**
- **[Lenis](https://lenis.darkroom.engineering)** (scroll suave), **[GSAP](https://gsap.com)** + `@gsap/react`
  (animaciones) y **[Three.js](https://threejs.org)** (partículas)
- **Vercel Analytics** y deploy en **Vercel**
- Formulario de contacto con **Formspree**

## Cómo correrlo

Necesitás Node.js 20.9 o superior (se desarrolla con Node 26).

```bash
npm install
npm run dev
```

Abrí [http://localhost:3000](http://localhost:3000).

Otros comandos:

```bash
npm run lint       # ESLint
npx tsc --noEmit   # chequeo de tipos
npm run build      # build de producción
```

## Estructura

- `app/` — layout, página principal y rutas
- `components/sections/` — secciones de la página (inicio, Sobre mí, Cómo trabajo, Proyectos, Formación, Stack y Contacto)
- `components/sections/proyectos/` — las partes de Proyectos (escena, gestos, trama, pestañas)
- `components/layout/`, `components/ui/` — barra superior, scroll suave, footer y piezas reutilizables
- `components/hero/` — canvas de partículas (motor en `lib/particulas/`)
- `data/` — textos, proyectos, stack y datos personales
- `hooks/`, `lib/` — hooks, motor de partículas y efectos de texto
- `public/` — imágenes, videos de los proyectos y CV
