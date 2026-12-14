# Etapa 7 — Caso de estudio

Hacer la página del caso de estudio de la gestión de óptica (`/proyectos/gestion-de-optica`): la prueba de
que Juan sabe analizar, no solo programar. Requiere la etapa 6 cerrada.

Leer antes: `PLAN.md` (Visión, Guion punto 7, Dirección visual, Datos y Confidencialidad), `AGENTS.md`
(Confidencialidad) y `etapas/etapa-6.md`.

## Estado del que se parte

- **La página principal está completa:** Inicio, Sobre mí, Cómo trabajo, Proyectos, Formación, Stack,
  Contacto y el pie, todo con la dirección visual de las etapas 3, 5 y 6.
- **Proyectos** (`data/projects.ts`): "Gestión de óptica" usa una maqueta sin datos
  (`/projects/inventario-maqueta.svg`) y en lugar del link dice "Caso de estudio · próximamente"
  (`linkPending`). Al terminar esta etapa, eso pasa a ser un link a la página nueva.
- **Cómo trabajo** (`data/proceso.ts`) ya cuenta el proceso en cuatro pasos (relevamiento,
  especificación, desarrollo por etapas con agentes de IA, validación). El caso de estudio lo muestra
  aplicado a un proyecto real: no repetir los mismos textos.
- **Partículas:** `ZonaParticulas` envuelve toda la página principal. La página nueva no la necesita
  entera; si se usan partículas, que sea poco (una forma, no el retrato).

## Qué se decide (en este orden)

1. **Material del sistema:** leer specs y código en la carpeta del sistema (ruta en
   `inspiracion/privado.md`), **solo lectura**: no correr `npm`, tests ni el servidor ahí. Armar con
   Juan la lista de qué se cuenta: problema, relevamiento, requerimientos, modelo de datos, decisiones,
   etapas con specs y criterios de aceptación, y resultado.
2. **Capturas con datos inventados:** la base de pruebas del sistema es una copia de datos reales, así que
   no sirve. Decidir con Juan cómo se hacen: que él cargue datos inventados en una base nueva y saque
   las capturas, o rehacer las pantallas principales como maquetas en HTML con datos inventados. Mostrar
   las dos opciones antes de elegir. Ninguna captura puede mostrar el nombre, la marca ni la ciudad.
3. **Estructura y textos de la página**, sección por sección, mostrados antes de aplicarlos. Cada
   número (tests incluidos) se confirma con Juan antes de publicarlo; el único confirmado hasta ahora es
   la carga del inventario (de 750–900 ms a 110–150 ms al mudar el hosting).
4. **IA:** cómo se trabajó con agentes de IA (specs por etapa, criterios de aceptación, revisión de
   cada cambio). Va acá, no en la tarjeta del proyecto.
5. **Modelo de datos:** diagrama simple (tablas y relaciones principales), sin nombres que identifiquen
   al comercio.
6. **Carrusel 3D de pantallas** (lo pide el Guion): con las capturas del punto 2. Ver si conviene o si
   alcanza con una galería simple; en celular, simple.
7. **Navegación:** link desde la tarjeta del proyecto, vuelta a la página principal, y metadatos de
   texto de la página nueva (la og:image va en la etapa 9).

## Lo que dejó la etapa 6

- **Encabezados:** etiqueta chica en mono para cada sección; lo grande es el contenido. Seguir igual.
- **Iluminar al bajar** (Sobre mí y Cómo trabajo): de 0,18 a 1 de opacidad atado al scroll. Si el caso
  de estudio lo usa, que sea para una sola frase, no para todo.
- **Filas con línea fina** (Formación, Stack): sirven para datos cortos, como requerimientos o etapas.
- **Letras que se arman** (`components/ui/Letras`, `lib/letras.ts`): el título del caso de estudio puede
  entrar así, como los de Proyectos. Botones y enlaces: usar `components/ui/Boton` y la etiqueta
  `ETIQUETA` de `lib/estilos.ts`, no clases sueltas.
- **Partículas:** después de Proyectos son polvo y en Contacto vuelven a ser la ola. Si el caso de
  estudio es otra página, decidir si lleva partículas o va sobre negro.
- **Variantes para comparar:** en la segunda vuelta se usó un panel (solo en desarrollo) que cambiaba
  opciones por parámetro de la URL. Sirvió para decidir rápido; se borró al decidir. Si hace falta otra
  vez, rehacerlo chico y borrarlo al terminar.
- **Sin Framer Motion ni librerías de íconos:** todo con GSAP. Si hace falta un ícono, SVG propio.
- **Pruebas en el navegador:** Proyectos está fijada con un pin-spacer, así que su `offsetTop` es 0; para
  ir a una sección por código usar `getBoundingClientRect().top + scrollY` del contenedor. La consola
  del panel guarda errores de cargas anteriores ("from an earlier page load"): no confundirlos con los
  actuales.
- **Hilo de Cómo trabajo:** el shader admite exactamente cuatro nudos. Si cambian los pasos, hay que
  tocar `lib/particulas.ts`.

## Cómo se trabaja

- Mostrar cada texto y cada diseño antes de aplicarlo; dos opciones lado a lado cuando haya duda. Ser
  crítico: un caso de estudio largo y vago es peor que uno corto y concreto.
- Los textos van en `data/`. Español rioplatense, corto y sin frases de marketing.
- Confidencialidad: revisar nombres de archivo, `alt`, metadatos y commits antes de cada commit.

## Pendiente para más adelante (no es de esta etapa)

- **Videos por proyecto:** cuando haya material (ver `PLAN.md`, Dirección visual), con la idea de
  adelantarlos con el mouse en escritorio.
- **Capturas de los proyectos en 16:10** (es la proporción del recuadro): las actuales son 1,8 y 2,03 y se
  recortan a la derecha. La de la inmobiliaria tiene textos de prueba ("enorme casa $ 1.000"): rehacerla
  con datos creíbles. La del generador de recibos es una ventana clara: enmarcarla para que no choque con
  el negro. Las tres con el mismo criterio de presentación. Es de esta etapa (la de la óptica) o de la 8.
- **De la revisión de diseño, para la etapa 8:** en celular, los roles del inicio pisan los puntos del
  retrato (extender el degradé o subir el retrato); el nombre de la barra en la serif del inicio (a probar);
  menos grises (blanco, `zinc-300`, `zinc-400`) y dos tamaños de texto corrido (16 y 20 px).
- **CV:** decidir qué versión se sube (la nueva nombra la ciudad del comercio). Etapa 9.
- **Revisar en celular** el formulario de Contacto sobre la ola. Etapa 8.

## Resultado

- Commits chicos, uno por sección de la página.
- Lo decidido se agrega a "Dirección visual" de `PLAN.md`.
- Al cerrar, escribir `etapas/etapa-8.md` (ver Reglas de trabajo en `PLAN.md`).

## Se verifica con

- `npm run lint`, `npx tsc --noEmit` y `npm run build` sin errores.
- `npm run dev` en escritorio (1280×800) y en celular (375×812), con la consola sin errores.
- Búsqueda en el repo del nombre del comercio y de la ciudad (sin resultados) antes de cerrar.
- Resumen para Juan: qué tiene la página y qué falta.
