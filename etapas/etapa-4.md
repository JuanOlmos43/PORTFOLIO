# Etapa 4 — Contenido y textos

Escribir los textos reales del sitio con Juan, sobre el diseño que quedó en la etapa 3. Es una etapa de
palabras: no se cambia el diseño (eso es la etapa 5) ni se agregan secciones (etapa 6). Requiere la
etapa 3 cerrada (sección "Dirección visual" de `PLAN.md`).

Leer antes: `PLAN.md` (Visión, Guion, Dirección visual, Datos y Confidencialidad) y `etapas/etapa-3.md`.

## Estado del que se parte

- **Inicio** (`components/sections/Hero.tsx`, datos en `data/personal.ts`): nombre en Instrument Serif,
  en dos líneas en escritorio; debajo, los roles en mono, la frase y los botones *Ver proyectos* y
  *Hablemos*.
- **Sobre mí** (`components/sections/About.tsx`): un párrafo viejo escrito en el componente ("Soy un
  desarrollador orientado al…"), con frases de relleno. En la etapa 6 pasa a ser una frase larga que se
  ilumina palabra por palabra.
- **Proyectos** (`data/projects.ts`): textos provisorios. El sistema de inventario dice "Resultado
  medible: a confirmar." y usa una maqueta sin datos. La inmobiliaria y los recibos no tienen resultado.
- **Metadatos** (`app/layout.tsx`): todavía dicen "Analista de Sistemas en formación".

## Qué se escribe (en este orden)

1. **Proyectos**, uno por uno: título, rol, descripción, resultado y link.
   - **Sistema de inventario:** el resultado medible. El dato disponible es que la carga del inventario
     bajó de 750–900 ms a 110–150 ms al mudar el hosting. Confirmarlo con Juan antes de escribirlo y
     ver si hay otro resultado mejor, por ejemplo uno del análisis y no solo de rendimiento.
   - **Inmobiliaria y recibos:** preguntarle a Juan si hay un resultado real. Si no hay, no se inventa:
     se deja sin línea de resultado.
2. **Sobre mí:** la frase larga, de 2 a 4 oraciones (40 a 60 palabras), en primera persona y concreta:
   qué hace, cómo trabaja y qué busca. Pasa a `data/`, fuera del componente.
3. **Inicio:** revisar los roles, la frase y los botones. Solo cambia lo que Juan quiera cambiar.
4. **Metadatos de texto:** título, descripción y textos de Open Graph y Twitter, sin "en formación".
   La imagen de Open Graph, el dominio y el sitemap van en la etapa 9.

## Cómo se trabaja

- Mostrar cada texto antes de aplicarlo; cuando haya una duda real, dos versiones lado a lado. Ser
  crítico: si un texto exagera o no dice nada, decirlo.
- Los textos van en `data/`, no escritos en los componentes.
- Español rioplatense (vos), corto y sin frases de marketing. Nada de "apasionado", "soluciones
  innovadoras" ni parecidos.
- Confidencialidad del sistema de inventario: ni el comercio ni su marca, ni datos reales, ni enlaces.

## Lo que dejó la etapa 3 y afecta a los textos

- **Los títulos son grandes** (Instrument Serif a `text-7xl` en proyectos): un título de proyecto
  entra en dos líneas como mucho. "Sistema web para inmobiliaria" ya ocupa dos.
- **Proyectos es una sección fija de una pantalla:** título, descripción (2 o 3 líneas), resultado
  (una línea, en naranja), tecnologías y link tienen que entrar a 1280×800 y a 375×812 sin tapar las
  pestañas de abajo. Probarlo en las dos medidas con cada texto nuevo.
- **La línea de resultado va en el color de acento:** es lo que más se lee de cada proyecto. Tiene que
  ser un hecho, no una promesa.
- **En el servidor de desarrollo, Tailwind a veces no genera las clases de un archivo en una carpeta
  nueva.** Si una clase no aparece, reiniciar `npm run dev` antes de buscar otro error.

## Resultado

- Textos aprobados por Juan, en `data/`.
- Commits chicos, uno por bloque de texto.
- Al cerrar, escribir `etapas/etapa-5.md` (ver Reglas de trabajo en `PLAN.md`), con lo pendiente de la
  segunda vuelta visual que ya está anotado en `PLAN.md`: el mouse, las solapas del polo y el video
  corto por proyecto.

## Se verifica con

- `npm run lint`, `npx tsc --noEmit` y `npm run build` sin errores.
- `npm run dev` en escritorio y en vista de celular, con la consola sin errores.
- Resumen para Juan: qué textos quedaron y qué falta (por ejemplo, un resultado que no se pudo confirmar).
