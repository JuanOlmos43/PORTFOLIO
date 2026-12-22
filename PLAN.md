# Plan — Portfolio 2027

Renovación del portfolio de Juan Emanuel Olmos. Este archivo es la fuente de verdad para todos los chats:
cada etapa se hace en un chat aparte que empieza con "leé `PLAN.md` y hacé la etapa N".

## Reglas de trabajo

- **Una etapa por chat.** Leer este archivo y `etapas/etapa-N.md` antes de tocar nada. Al terminar, resumen
  corto para Juan (qué se hizo, cómo probarlo, qué quedó pendiente). No pasar a la etapa siguiente.
- **Al cerrar cada etapa**, el mismo chat escribe `etapas/etapa-(N+1).md` con lo aprendido, y Juan lo
  aprueba antes de pasar.
- **Mostrar antes de aplicar** cuando haya una decisión de diseño o de texto. Ser crítico: no darle la razón
  a Juan por defecto.
- **Rama `feat/rediseno`.** `master` es lo publicado en Vercel; el trabajo pasa ahí cuando Juan lo pide. Commits chicos, en español, con prefijo convencional (`feat:`, `fix:`, `chore:`, `refactor:`, `docs:`), como el historial del repo.
  Trabajar en esta carpeta, sin worktree: `inspiracion/` no está en git.
- **Se prueba en la compu** (`npm run dev` y `npm run build`). Sin previews: se publica cuando Juan lo pide.
- **Textos** en español rioplatense, cortos y sin exagerar.
- **Documentación de librerías:** consultar Context7 antes de escribir código con una API (Next, GSAP,
  Lenis, Three.js…): las versiones cambian. Skills útiles: `frontend-design`, `modern-web-guidance`.
- **Confidencialidad** (proyecto de la gestión de óptica): se puede decir el rubro ("una óptica"),
  pero nunca el nombre del comercio, su marca ni la ciudad;
  sin datos reales (precios, stock, proveedores, clientes), capturas solo con datos inventados, sin enlazar
  el repo ni la app publicada. La carpeta del sistema es **solo lectura** (ruta en `inspiracion/privado.md`):
  no correr `npm`, tests ni el servidor ahí (escriben archivos y usan sus bases).

## Visión

- **Público:** reclutadores (Analista de Sistemas / Analista Funcional Jr / Desarrollo web; Paraná o remoto)
  y clientes freelance o cualquiera que quiera charlar.
- **Idea:** el sitio en sí es la prueba de que sabe hacer una web de nivel actual; el caso de estudio es la
  prueba de que sabe analizar. Tiene que impresionar sin perder claridad: nombre, qué hace y cómo
  contactarlo se entienden aunque la animación no haya cargado.
- **Referencias** (en `inspiracion/`, privada): `sitios.md` (los dos sitios principales) y `animaciones.md`
  (animaciones sueltas). No nombrar las fuentes en archivos versionados. Se toman ideas y efectos, no se
  copian. Lo que no encaje se adapta o se descarta.
- **Estética:** blanco y negro, fondo oscuro, tipografía grande. Un acento de color: naranja (ver Dirección visual).
- **Hilo conductor: partículas.** En el inicio forman la cara de Juan y reaccionan al mouse; al bajar se
  transforman en otras formas.

## Guion del sitio (borrador, se ajusta después del prototipo)

1. **Inicio:** partículas que forman la cara (es la entrada: no hay loader aparte). Nombre, "Analista de
   Sistemas | Analista Funcional | Desarrollo web", "Desarrollo de aplicaciones y soluciones
   de software.", la ubicación ("También remoto"), botones *Ver proyectos* y *Hablemos*.
2. **Sobre mí:** frase larga que se ilumina palabra por palabra al bajar.
3. **Cómo trabajo:** relevamiento → especificación → desarrollo por etapas → validación (las partículas
   arman el diagrama: un hilo con un nudo por paso).
4. **Proyectos:** sección fija; la rueda pasa los proyectos con pestañas y barra de progreso. Texto a un lado
   (nombre, rol, qué cambió para el cliente, link) y un video corto del sistema en uso al otro, con transición. Orden: gestión de óptica
   (caso de estudio), gestión inmobiliaria, generador de recibos.
5. **Formación** (corta) y **Stack** (franja compacta de texto; además, los chips de cada proyecto).
6. **Contacto:** LinkedIn y el formulario actual. Sin WhatsApp ni mail visible. Después, el **pie**.
7. ~~Página del caso de estudio~~ **Descartada** (se decidió en la etapa 7): la óptica es un sistema privado, no se
   muestra más que los videos con datos inventados dentro de Proyectos, y la tarjeta no lleva link ni aviso.

Descartado: loader de logo (las partículas cumplen ese papel), WhatsApp, mail visible, el proyecto Gestor
de gastos.

## Dirección visual (decidida en la etapa 3)

Los valores exactos están en `lib/particulas/valores.ts`.

- **Retrato:** puntillismo (puntos repartidos parejo con difusión de error, rasgos realzados). Se
  descartaron los puntos al azar (parecía estática) y la trama de semitono (se ve impresa y quieta).
  Hasta 18.000 puntos. En reposo se mecen, una onda lenta recorre la cara y titilan un poco.
- **Encuadre:** en escritorio, la foto ocupa el 80 % del alto posible, a la derecha, con pecho, hombros y
  brazos agregados que llegan al borde de abajo y se desvanecen. En celular, arriba y centrada, sin
  tapar el texto.
- **Mouse** (ajustado en la etapa 5): cada punto está atado a su lugar con un resorte; el cursor empuja y
  arrastra, y los puntos vuelven despacio y sin rebote, así que su paso deja una estela que se cierra
  sola. Se descartaron el rebote anterior (se veía gelatinoso) y un resorte firme que vuelve rápido.
  Los puntos que corre el cursor se tiñen de naranja y vuelven a blanco al asentarse (`TINTE_MOUSE`).
  Es el único lugar donde el acento toca las partículas.
- **Retrato, cuello:** en `public/retrato.webp`, la solapa izquierda del polo es la derecha espejada (el
  hombro izquierdo queda el original, porque el derecho cae más bajo), con una sombra fina en el borde
  de abajo de cada punta y otra más suave en el exterior (cerrada dentro de la foto, porque la esquina real queda
  debajo del corte) para que no se fundan con la remera, y la abertura del polo rellena.
  Retocado con canvas en el navegador; el original está en git (antes de la etapa 5).
- **Transformación al bajar:** la cara se deshace en una nube y se rearma como una **ola**, un terreno de
  puntos en perspectiva que ondula en la parte de abajo y se pierde en el horizonte; el centro queda
  libre para el texto. Termina al bajar el 85 % de una pantalla. Se descartaron la grilla plana (se leía
  como textura) y las estrellas (genéricas). El diagrama de "Cómo trabajo" (etapa 6) puede salir de la ola.
- **Proyectos:** la sección es transparente y las partículas siguen detrás. Mientras sube, la ola se junta
  en el recuadro y dibuja en puntos la imagen del primer proyecto; al fijarse, la imagen real aparece
  con una **trama de puntos** (máscara CSS, puntos cada 6 px) y las partículas se disuelven. Al cambiar
  de proyecto, la imagen se deshace en puntos, las partículas pasan por una nube y arman la siguiente
  (1,1 s, en `lib/coreografia.ts`). Se descartaron el barrido y la tinta en WebGL (un segundo efecto
  firma competiría con las partículas). El título de cada proyecto aparece con desenfoque letra por letra.
- **Acento:** naranja `#ff5a1f` (variable `--acento` en `app/globals.css`, clase `*-acento`). Solo en
  pocos lugares: botón principal, número y barra de avance de Proyectos, línea de resultado, foco y
  botón de Contacto, y el resaltado de texto. No en la barra superior (su modo de mezcla invierte el
  color). Las partículas siguen blancas; teñirlas se ve con el mouse en la etapa 5. Se descartaron
  lima (muy vista), azul (corporativo, poco contraste) y sin acento.
- **Tipografía:** títulos en **Instrument Serif** (clase `font-display`; solo peso 400, sin negrita),
  texto en Geist y etiquetas en Geist Mono. Escala: nombre `text-6xl / md:8xl / lg:9xl` (dos líneas
  en escritorio), proyectos `text-5xl / md:7xl`, secciones `text-4xl / md:5xl`. Se descartaron Geist
  en títulos (se ve de plantilla) y Archivo ancha (pesada, compite con las partículas).
- **Barra superior:** queda la actual (nombre, Sobre mí, Proyectos, Contacto y CV; en celular, Hablemos y
  CV), con `mix-blend-difference`. Se probó sumarle "Disponible para trabajar" y la hora local, y se
  descartó. La navegación lateral no vuelve: chocaría con el nombre del inicio.

- **Roles del inicio:** cada rol lleva el "|" adelante y el que empieza una línea lo deja recortado
  fuera del borde: en celular la segunda línea no empieza con barra.

Decidido en la etapa 6 (resto de las secciones):

- **Encabezados de sección:** etiqueta chica en Geist Mono, en mayúsculas y gris (como en Proyectos). El
  contenido es lo grande. La excepción es Contacto, que cierra con "Hablemos" en serif grande
  (`text-6xl / md:8xl`).
- **Sobre mí:** la frase en Instrument Serif (`text-4xl / md:6xl`), que se ilumina palabra por palabra
  atada al scroll (de 0,18 a 1 de opacidad). Llega encendida del servidor: sin JavaScript o con
  "reducir movimiento" se lee igual. No cuenta el proceso: eso lo hace Cómo trabajo.
- **Cómo trabajo:** la ola se levanta y forma un **hilo** con un nudo (anillo de puntos) por paso. Al
  bajar, el hilo se ilumina del primer nudo al último; al llegar a un nudo se le enciende el centro y su
  paso pasa de apagado a encendido, como Sobre mí. En escritorio es horizontal y la sección queda fija
  (`200svh`; el hilo termina al 85 % del tramo, así los cuatro pasos se ven encendidos antes de soltarse); en celular es vertical y se ilumina el punto que cruza el 65 % de la pantalla. Los nudos
  salen de los elementos `data-nudo` de la página. Sin partículas, el hilo y los nudos son CSS.
- **Después de Proyectos:** la imagen del último proyecto se deshace en puntos que se sueltan como
  **polvo** (tenue, con profundidad: se corre con el scroll a distintas velocidades) detrás de Formación y
  Stack; en **Contacto** el polvo se junta y vuelve a ser la ola. Las partículas no desaparecen nunca.
  `ZonaParticulas` envuelve toda la página, pie incluido.
- **Mouse:** empuja y tiñe de naranja las partículas en toda la página (cara, ola, hilo y polvo), con
  una estela que se calma sola. No se cambia el cursor del sistema.
- **Formación y Stack:** lado a lado en escritorio (uno abajo del otro en celular), filas con una línea
  fina arriba, sin tarjetas ni íconos. Las dos con la misma fila: lo grande en serif (`text-2xl`) y el
  dato abajo en mono. Formación: título, y abajo institución y estado. Stack: las tecnologías separadas
  por "·", y abajo el grupo. Sin logos ni colores de marca.
- **Contacto y pie** comparten la última pantalla: el formulario centrado y la ola llenando el espacio de
  abajo, con el pie apoyado encima (degradé para leerse). "Hablemos", una línea y LinkedIn a la izquierda;
  el formulario (Formspree) a la derecha, con campos de fondo negro, foco y botón en naranja. Sin íconos.
- **Pie:** una línea en mono: año y nombre, "Hecho con Next.js, Three.js y GSAP", y GitHub, LinkedIn y CV.
- **Letras que se arman** (un solo idioma de animación para el texto): las letras llegan desenfocadas y se
  arman una por una. Se usa en el nombre del inicio al cargar (después aparecen roles, frase y botones),
  en los títulos de Proyectos (el primero también, al llegar), en "Hablemos" al llegar a Contacto, y al
  pasar el mouse por los botones y el menú (`components/ui/Letras`, `lib/letras.ts`, `useRearmar`). No se
  usa en Cómo trabajo, que ya tiene el hilo. Una sola receta en todos lados: 0,7 s, 40 ms entre letras,
  curva power3.out (el nombre del inicio la repite en CSS, `.letra-inicio`). Probados y descartados: texto
  que rueda y botón imán.
- **Botones y enlaces:** los de borde (CV, "Hablemos" del inicio) se llenan de blanco con letras negras al
  pasar el mouse; el naranja se aclara al instante y rearma las letras. Los enlaces subrayados (LinkedIn,
  el del proyecto) se subrayan en naranja. Todos los botones muestran la mano (Tailwind 4 la saca).
- **Barra superior:** degradé negro hacia abajo (sin `mix-blend-difference`, que se montaba sobre botones y
  textos) y se esconde al bajar; vuelve al subir. El menú y CV usan la letra de las etiquetas de sección
  (mono, mayúsculas). El nombre se esconde mientras se ve el del inicio y aparece al pasarlo. "Proyectos"
  apunta a un marcador antes de la sección fija (`#proyectos`), así siempre llega al primero.
- **Etiquetas de sección:** en gris `zinc-400`, todas desde `ETIQUETA` (`lib/estilos.ts`). Se probaron más
  claras y compiten con el contenido.
- **Proyectos:** títulos a 60 px en escritorio, y de 47 a 60 según el ancho desde 1280 px (los tres entran en una línea). Barra de avance de 3 px, con el fondo gris
  visible y el relleno naranja. Las capturas en 2:1 que había acá se reemplazaron por videos en la etapa 11.
- **Revisión de diseño** (al cerrar la etapa 6, una propia y otra de otra IA sin contexto): de ahí salieron
  los arreglos y decisiones de arriba. Se probó subir la frase de Sobre mí para que la ola no la roce y
  se descartó (casi no cambia); se mantiene la entrada actual del inicio (botones a los 1,4 s).
- **Etapa 8:** el nombre de la barra va en la serif del inicio (22 px; 20 en celular). Texto corrido en 16 y 20 px, en blanco,
  `zinc-300` o `zinc-400`. En celular, la cara termina donde empieza el texto y Proyectos avanza una parada cada
  0,6 pantallas (una entera con el dedo, ver la etapa 11).
- **Dependencias:** se sacaron Framer Motion, `lucide-react` y `react-icons`. Toda la animación es GSAP
  (con Lenis y Three.js).

Decidido en la etapa 11 (reemplaza a las capturas de la etapa 7):

- **Videos en Proyectos:** cada proyecto muestra un video corto en 16:9, sin sonido, que arranca solo al llegar y se pausa
  con un clic en la imagen. Una vuelta de rueda, o un deslizamiento con el dedo = un video. La óptica tiene dos, escritorio y celular: la barra se parte
  en dos, y al terminar uno pasa solo al otro, en ciclo. Los demás se repiten.
- Se probó como idea que los tres proyectos pasaran solos, de corrido, y Juan prefirió dejarlo así: se avanza con la rueda.
- **Nitidez:** el recuadro se ajusta al ancho exacto del video (1120, 1536 o 1920 px), porque el reescalado del navegador
  ablanda el texto. Se baja un solo tamaño, y recién al acercarse a la sección.
- Cómo se grabaron y qué datos llevan: `etapas/etapa-11.md`.

Contacto: el texto y LinkedIn suben desde abajo como los textos secundarios.

Decidido en la etapa 12 (textos; el detalle está en `etapas/etapa-12.md`):

- **Cada proyecto cuenta qué es y para qué se usa,** en presente. El proceso va solo en Cómo trabajo.
- **No se dice "freelance"**, porque el dueño de un negocio puede no conocer la palabra: "Para un cliente" en Proyectos y
  "por mi cuenta" en Sobre mí.
- **Proyectos sin números repetidos:** queda solo el "01 / 03" de arriba. Las pestañas muestran el nombre; en celular, uno
  corto (`short` en `data/projects.ts`).

Decidido en la etapa 13 (revisión de diseño; el detalle está en `etapas/etapa-13.md`):

- **Sobre mí** se enciende más rápido y termina antes de que la sección llegue arriba: desde el menú ya se lee entera.
- **CV:** además de la barra, un botón "Ver CV" en Contacto, al lado de LinkedIn.
- **Videos en celular:** quedan del tamaño que tienen.

**Descartado en la etapa 10: dar volumen a la cara.** Se probó que girara con el mouse (con un mapa de profundidad, en
capas separadas y con relieve según la luz de la foto) y no convenció a Juan. Queda el retrato plano. Detalle en
`etapas/etapa-10.md`.

## Datos

- **LinkedIn:** https://www.linkedin.com/in/juan-olmos-sistemas (el sitio actual tiene el link viejo).
- **GitHub:** https://github.com/JuanOlmos43 — repo de la inmobiliaria: https://github.com/JuanOlmos43/Inmobiliaria
- **Foto:** ruta en `inspiracion/privado.md` (2048×2048, fondo gris liso).
- **Gestión de óptica** (antes "sistema de inventario"; incluye inventario, marcas, proveedores, contactología,
  fotos y copias, y sigue creciendo): antes no había control de stock, estaba todo en papel o en la memoria.
  Número publicable (si se usa en algún texto): la carga del inventario bajó de 750–900 ms a 110–150 ms al mudar
  el hosting. Antes de publicar cualquier número (tests incluidos), confirmarlo con Juan.
- **Inmobiliaria:** proyecto final de UADER, en equipo, aprobado con 9. **Recibos:** freelance (2024), para
  una inmobiliaria; reemplazó los recibos hechos a mano.
- **Formación:** Técnico Analista de Sistemas (UADER, graduado); Licenciatura en Sistemas de Información
  (UADER, 77 %, en curso); Técnico Electrónico (E.E.T. N°1).

## Pendiente e ideas (20/12)

- **Falta (Juan):** mandar un mensaje de prueba por el formulario y ver la vista previa del link en LinkedIn.
- **Frases:** revisarlas otra vez; la del inicio no termina de convencer (etapa 12). Cómo trabaja con IA lo cuenta Juan en
  una entrevista; a lo sumo, una mención corta: que se apoya en la IA y controla lo que hace.
- **Ideas que quedan:** versión vertical de los videos para teléfonos y un botón para verlos en pantalla completa.
- **Sin probar en dispositivos reales:** un trackpad de notebook en Proyectos y un iPhone.
- **Descartado por ahora:** una demo para usar los sistemas. **Descartado:** que "Inmobiliaria" se corte en la pestaña en
  teléfonos de 320 px.
- **Datos que vencen:** "último año" en Sobre mí y "77 %" en Formación están al día; revisarlos juntos cuando cambien.

## Etapas

- [x] **1. Base:** rama, actualización del stack, librerías de animación, limpieza. → `etapas/etapa-1.md`
- [x] **2. Prototipo:** inicio con partículas + scroll suave + proyectos fijos. Aprobado como primera
      versión el 13/12. → `etapas/etapa-2.md`
- [x] **3. Dirección visual:** retrato y mouse, transformación al bajar, transición de proyectos, color
      de acento, tipografía y barra superior. Se itera en vivo. → `etapas/etapa-3.md`
- [x] **4. Contenido y textos:** proyectos (con "qué cambió para el cliente" en naranja), Sobre mí
      (provisorio: Juan lo refina), frase del inicio y metadatos de texto, todo en `data/`. → `etapas/etapa-4.md`
- [x] **5. Segunda vuelta de dirección visual:** mouse con estela sin rebote, solapas del polo parejas y
      roles del inicio en celular. Los videos quedan para cuando haya material. → `etapas/etapa-5.md`
- [x] **6. Resto de las secciones:** Sobre mí con palabras que se iluminan, Cómo trabajo con un hilo
      de partículas, Formación y Stack en filas, Contacto con la ola de vuelta y el pie. Segunda vuelta:
      polvo después de Proyectos, mouse en todas las partículas, letras que se arman en botones y menú,
      Formación y Stack lado a lado, Contacto y pie en una pantalla. → `etapas/etapa-6.md`
- [x] **7. Capturas en Proyectos:** varias capturas por proyecto con la rueda (sin página de caso de estudio,
      que se descartó), partículas que arman la captura visible, salida coordinada del texto. → `etapas/etapa-7.md`
- [x] **8. Celular, accesibilidad y rendimiento:** retrato y Proyectos adaptados a celular, carga más liviana,
      "reducir movimiento", foco, contraste y revisión final de textos. → `etapas/etapa-8.md`
- [ ] **9. Metadatos y og:image, dominio y publicación.** Falta un mensaje por el formulario y la vista previa en
      LinkedIn. → `etapas/etapa-9.md`
- [x] ~~**10. Cara en 2,5D**~~ **Descartada** (16/12): se probó y no convenció. → `etapas/etapa-10.md`
- [x] **11. Videos en Proyectos:** un video corto por proyecto en lugar de las capturas. Publicado el 20/12.
      → `etapas/etapa-11.md`
- [x] **12. Las frases del sitio:** inicio, Sobre mí, Cómo trabajo, Proyectos, Google y la imagen para compartir.
      Publicado el 20/12. → `etapas/etapa-12.md`
- [x] **13. Revisión de diseño con Impeccable:** Sobre mí, CV en Contacto, títulos de Proyectos y formulario. Publicado el 20/12.
      → `etapas/etapa-13.md`
- [x] **14. Estructura del código:** Proyectos y las partículas separados por tema, código repetido, arranque más liviano y
      `AGENTS.md` al día. Publicada el 20/12 y probada en el teléfono. → `etapas/etapa-14.md`
- [x] **15. Revisión general:** formulario, seguridad, página de error, ficha para buscadores y el hueco que se abre con el clic; orden del código.
      Publicada el 22/12 y probada en el teléfono. → `etapas/etapa-15.md`
