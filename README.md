# Portfolio — Juan Emanuel Olmos

Portfolio personal: quién soy, cómo trabajo, proyectos y contacto. Está en pleno rediseño
(rama `feat/rediseno`, plan en `PLAN.md`).

## Stack

- **[Next.js 16](https://nextjs.org)** (App Router, Turbopack) con **React 19**
- **TypeScript 6**
- **Tailwind CSS 4**
- **Framer Motion** para las animaciones actuales
- Para el rediseño: **[Lenis](https://lenis.darkroom.engineering)** (scroll suave),
  **[GSAP](https://gsap.com)** + `@gsap/react` (ScrollTrigger) y **[Three.js](https://threejs.org)** (partículas)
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

En desarrollo también está `/prueba-librerias`, una página mínima que prueba Lenis, GSAP y Three.js
juntos. En producción devuelve 404.

## Estructura

- `app/` — layout, página principal y rutas
- `components/sections/` — secciones de la página (Hero, About, Stack, Projects, Education, Contact)
- `components/layout/`, `components/ui/` — navegación, footer y piezas reutilizables
- `data/` — textos, proyectos, stack y datos personales
- `hooks/`, `lib/` — hooks y variantes de animación
- `public/` — imágenes y CV
