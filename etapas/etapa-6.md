# Etapa 6 — Resto de las secciones

Rehacer las secciones que siguen con el diseño viejo, con la dirección visual de las etapas 3 y 5:
Sobre mí, Cómo trabajo (nueva), Formación, Stack, Contacto y el pie. Requiere la etapa 5 cerrada.

Leer antes: `PLAN.md` (Guion, Dirección visual y Datos), `etapas/etapa-3.md` y `etapas/etapa-5.md`.

## Estado del que se parte

- **Inicio y Proyectos** ya tienen el diseño nuevo (Instrument Serif, acento naranja, partículas detrás).
- **Sobre mí** (`components/sections/About.tsx`) muestra el texto provisorio de `data/personal.ts` dentro
  de una tarjeta vieja. Está entre el inicio y Proyectos, dentro de `ZonaParticulas`: detrás ya está la ola.
- **Stack, Formación y Contacto** (`components/sections/`) siguen con el diseño viejo: tarjetas con borde
  `zinc`, `SectionHeader` con subtítulo, Framer Motion e íconos de `lucide-react`. Van en una columna
  aparte (`Columna` en `app/page.tsx`), fuera de las partículas. Formación tiene los textos escritos en el
  componente; Stack los toma de `data/stack.ts`.
- **Pie:** `components/layout/Footer.tsx`, también con el diseño viejo.
- `data/navigation.ts` todavía lista Stack y Educación como secciones; la barra superior no los usa.

## Qué se decide (en este orden)

1. **Sobre mí:** la frase larga que se ilumina palabra por palabra al bajar (GSAP + ScrollTrigger, ya
   instalados). Pedirle antes a Juan el texto definitivo; si no lo tiene, se arma con el provisorio.
2. **Cómo trabajo** (sección nueva): relevamiento → especificación → desarrollo por etapas →
   validación. Ver si las partículas de la ola arman el diagrama o si alcanza con HTML. Los textos de
   cada paso se muestran antes de aplicarlos.
3. **Proyectos → resto:** qué pasa con las partículas cuando termina Proyectos (hoy se disuelven en la
   imagen) y si Formación, Stack y Contacto quedan sobre fondo negro liso.
4. **Formación:** corta (los tres títulos de `PLAN.md`, Datos), con sus textos pasados a `data/`.
5. **Stack:** franja compacta o dentro de cada proyecto (lo dejó abierto el Guion). Mostrar las dos.
6. **Contacto:** mail, LinkedIn y el formulario actual (sin WhatsApp), con el acento en el foco y el botón.
   Después, el pie.
7. **Framer Motion y `lucide-react`:** si después de rehacer las secciones siguen haciendo falta. Si no,
   sacarlos (menos peso y un solo sistema de animación con GSAP). No actualizarlos sin decidirlo.

## Lo que dejó la etapa 5

- **Comparar variantes en vivo funcionó:** un parámetro de URL solo en desarrollo (`?mouse=a|b|c`)
  para probar opciones con el mouse real, y sacarlo al decidir. Repetirlo cuando haya duda de movimiento.
- **El mouse** (`lib/particulas.ts`) vuelve despacio y sin rebote. Si una sección nueva usa las
  partículas con el cursor, mantener esa sensación.
- **El teñido naranja** de los puntos que corre el cursor está prendido (`TINTE_MOUSE = 1`): es el único
  acento en las partículas. No sumar más naranja a las partículas en las secciones nuevas.
- **Los roles del inicio** son una lista con el "|" recortado al cortar la línea: si se agrega un rol,
  no hace falta tocar nada.
- En el servidor de desarrollo, Tailwind a veces no genera las clases de un archivo en una carpeta nueva:
  reiniciar `npm run dev` antes de buscar otro error.

## Cómo se trabaja

- Mostrar cada diseño y cada texto antes de aplicarlo; dos opciones lado a lado cuando haya duda. Ser
  crítico: si algo se lee peor o pesa más, decirlo.
- Los textos van en `data/`. Español rioplatense, corto y sin frases de marketing.
- Animaciones: limpiar al desmontar y respetar `prefers-reduced-motion`. Todo el contenido (sobre todo
  Contacto) se tiene que leer aunque la animación no cargue.
- Consultar Context7 antes de usar una API de GSAP, Lenis o Three.js.

## Pendiente para más adelante (no es de esta etapa)

- **Videos por proyecto:** cuando haya material (ver `PLAN.md`, Dirección visual).
- **CV:** decidir qué versión se sube (la nueva nombra la ciudad del comercio). Etapa 9.
- **IA en el caso de estudio:** etapa 7.

## Resultado

- Commits chicos, uno por sección.
- Lo decidido se agrega a "Dirección visual" de `PLAN.md`.
- Al cerrar, escribir `etapas/etapa-7.md` (ver Reglas de trabajo en `PLAN.md`).

## Se verifica con

- `npm run lint`, `npx tsc --noEmit` y `npm run build` sin errores.
- `npm run dev` en escritorio (1280×800) y en celular (375×812), con la consola sin errores.
- Resumen para Juan: qué secciones quedaron y qué falta.
