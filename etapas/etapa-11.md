# Etapa 11 — Videos en Proyectos

**Publicada el 20/12. Después, ajustes para el dedo (ver "En el celular").** Leer antes: `PLAN.md`, `AGENTS.md` y `etapas/etapa-7.md`.

## Qué se busca

Cambiar las 14 capturas por **un video corto por proyecto** que muestre el sistema en uso. Las capturas se achicaban
tanto que el texto no se leía, y había que girar la rueda 13 veces para pasar la sección.

## Cómo queda la sección

- Una parada de rueda por video (4 en lugar de 14): la óptica tiene dos, primero en escritorio y después en celular. Siguen el texto a la izquierda, las pestañas y las partículas,
  que arman la primera imagen del video.
- El recuadro es 16:9 (antes 2:1, que cortaba la pantalla) y ocupa dos tercios del ancho en escritorio.
- El video arranca solo y sin sonido al llegar, se repite y se puede pausar. Al repetirse se deshace y se rearma con la
  trama de puntos, y la barra del proyecto muestra por dónde va. Se baja recién al acercarse a la sección.
- Con "reducir movimiento": imagen quieta; se reproduce con un clic.
- **Escritorio y celular:** la barra de la óptica está partida en dos. Antes era un selector
  junto al video, pero era fácil pasar de largo sin ver la versión de celular. El video de celular también es 16:9, con
  el teléfono dibujado adentro: al cambiar, el recuadro no se mueve y el texto queda igual.
  Cuando termina un video pasa solo al otro, con las partículas, y así en ciclo. La rueda sigue yendo de a una parada.

## Guiones

1. **Óptica, escritorio (23 s):** filtrar por marca y categoría → ver la foto → cambiar el costo (el precio se actualiza
   solo) → restar uno del stock. Siempre a pantalla completa, sin acercamientos. Se ven las barras de desplazamiento, y la
   sesión es de "Usuario 1", para que se note que lo usan varias personas.
2. **Óptica, celular (30 s):** cargar un anteojo, girar el teléfono, sacarle la foto y verlo primero en la lista. La
   carga con foto va acá porque es lo que se hace con el celular. Al girar el teléfono, el anteojo queda derecho; después la
   persona se acerca y lo encuadra en el marco. Guardada la foto, el teléfono vuelve rápido y la lista ya aparece parada.
3. **Inmobiliaria (34 s):** la página entera con el carrusel pasando; zoom solo para elegir los filtros y vuelta atrás antes
   de buscar; resultados, una ficha y los cinco paneles con menos margen a los costados (así se leen en 1080), que pasan como discos en una batea. Cada panel llega de
   cerca, con el nombre del perfil en grande, y después se aleja. Se graba en una
   ventana de 2208 px, como las capturas viejas. Sin versión de celular: ahí los resultados quedan debajo de los filtros.
4. **Recibos (17 s):** completar el formulario con un clic en cada campo (el monto de cada servicio aparece al tildarlo), tocar
   Imprimir y ver el recibo en PDF, que se abre desde el centro. Sin versión de celular.
   La inmobiliaria del recibo es inventada (Alero), con logo propio y el CUIT y el teléfono en cero. Fecha: agosto de 2024.

## Cómo se muestran

- El video arranca recién cuando su imagen terminó de aparecer: las partículas arman el primer cuadro y tienen que coincidir.
  Al cambiar de proyecto, las partículas salen del cuadro en que quedó el video; al salir de la sección, también.
- Entre escritorio y celular, las partículas también deshacen una versión y arman la otra. El texto no se mueve.
- Se pausa con un clic en la imagen, que es toda un botón (también con teclado); en pausa se ve un triángulo en el centro.
- La barra del proyecto que entra arranca siempre de cero.
- Al volver desde Formación con envión, la rueda se frena en Recibos y no sigue de largo al proyecto anterior.
- Si la rueda (o el dedo) deja la sección casi entera en pantalla, termina de acomodarse sola. Antes quedaba a unos píxeles
  de llegar y el video no arrancaba hasta la siguiente vuelta de rueda.
- La pausa es de cada video: al pasar a otro proyecto o versión, el nuevo arranca solo (con "reducir movimiento", espera).
- Al recargar en un proyecto, aparece directamente ese. Para eso, el largo del tramo fijo está reservado en el HTML.
- Si se regraba un video, va con otro nombre (`-v2`, `-v3`…): con el mismo, Next y el navegador muestran el anterior.

## Cómo se graban

- **Copias fuera de este repo**, en una carpeta aparte. Al sitio llegan solo los videos y su primera imagen.
- **Óptica:** se copia el código de las pantallas, sin `.env`, datos ni copias de seguridad, y la base se reemplaza por
  datos inventados en memoria. No se usa una rama en su carpeta: es de solo lectura y tiene las claves de las bases reales.
- **Inmobiliaria:** se baja el repo público y se simulan las respuestas del servidor. Las fotos de ejemplo del
  repo no se usan (parecen de avisos reales): van fotos CC0.
- **Recibos:** se rehace la ventana de escritorio en web, igual a la original, solo para grabarla.
- **Herramientas:** Playwright maneja la página y graba; Remotion suma cursor suave, acercamientos y marco, y exporta.
  Así se regraba igual si cambia algo. Ventana de unos 1280 px, para que el texto se lea.
- Plan B: grabar a mano con una app con zoom automático.

## Confidencialidad

Nombre, logo, marcas, proveedores, precios y fotos inventados. Revisar cada video cuadro por cuadro antes de sumarlo.

## Rendimiento (20/12, versión de producción)

- 120 cuadros por segundo constantes en 1080 y en 1440 (el tope del monitor), con el video andando y en los cambios.
  De cada video se pierden entre 1 y 3 cuadros.
- Al abrir la página no se baja ningún video. Después, un solo tamaño de cada uno: entre 0,7 y 6,5 MB en 1080.
- Al recargar no se vuelven a bajar.
- Si se mide con un juego u otra cosa usando la placa de video, cae a 15 cuadros por segundo: no es el sitio.

## En el celular (20/12, después de que Juan lo probara en su teléfono)

- **Un deslizamiento = un video**, sin importar el largo ni la fuerza. Antes uno solo cruzaba todos los proyectos.
- **Al llegar con envión frena en Proyectos**, desde arriba y desde abajo: ya no se cruza la página entera de una vez. El
  resto de la página sigue con el scroll propio del teléfono.
- **Para salir** alcanza con deslizar unos 100 px; con menos, vuelve a acomodarse.
- El encabezado ("Proyectos 01 / 03"), el texto, la imagen y las barras **entran y salen juntos**, en los dos sentidos y
  también en la computadora.
- Al salir rápido volvía a aparecer el texto: `gsap.killTweensOf` no corta las animaciones escalonadas. Hay que guardarlas y
  cortarlas con `kill()`. Contacto tenía lo mismo.

## Scroll en el celular (20/12)

En Android, un deslizamiento fuerte sigue unas 3 pantallas después de soltar: sirve para listas largas, pero acá cruzaba
Formación y Stack de una. No hay una medida oficial para esto.

- **El envión es el del teléfono,** salvo los muy rápidos. Se probó acortarlos todos con código (un tope y un imán propio): pasaba las pruebas,
  pero en el teléfono de Juan se sentía peor. No volver a hacerlo.
- **Imán mínimo en las secciones** (`hooks/useImanSuave.ts`): si después de un envión la página frenó a menos de 0,18
  pantallas de una sección, la termina de acomodar. El del navegador (`scroll-snap`) se probó y se sentía muy fuerte: no
  se puede regular. Queda solo en los videos de Proyectos, y solo si se llega con envión: llegando despacio arrancaba de
  golpe, así que ahí la página se acomoda con un movimiento de alrededor de un segundo.
- **Un envión no se saltea secciones** (mismo archivo): al soltar se calcula dónde terminaría y, si pasa de largo la
  siguiente, la página desacelera hasta ella. Los demás no se tocan. Mirar solo la velocidad no alcanzaba, y pedírselo al
  navegador en el momento tampoco: llega tarde. En iPhone no actúa.
- **El imán del navegador de Proyectos se apaga si hay otra sección en el medio:** a veces tiraba desde muy lejos y llevaba
  de Sobre mí o de Contacto directo a Proyectos.
- **Proyectos queda fijo con CSS** (`sticky`) y no con el `pin` de ScrollTrigger: con un envión rápido, el código llegaba
  tarde, la sección aparecía corrida y se veían pantallas superpuestas.
- **Entre un cambio de video y otro pasa al menos un segundo:** con menos, deslizando rápido se mezclaban las imágenes.
- **Formación y Stack van juntos en una pantalla.** Se probó darle casi una a cada uno y quedaban muy separados.
- **Sin íconos de monitor y teléfono** sobre la barra de la óptica: queda solo la barra partida en dos.
- **La imagen del último proyecto se deshace apenas se empieza a salir.** Antes empezaba cuando ya casi no se veía.
- En la computadora no cambia nada.

## Pendiente

- **Que Juan pruebe en su teléfono el imán mínimo.**
- Las pruebas son simuladas, en Chromium; en iPhone no se probó.
- **Versión vertical para teléfonos:** ahí el recuadro mide unos 330 px de ancho y el texto de los videos casi no se lee.
  Sin decidir.
- **Publicar:** pasar a `master` cuando Juan lo pida.

## Decidido (19/12)

- La óptica de los videos se llama **Óptica Mirador**: inventada, con logo propio y otro color.
- Fotos de anteojos de uso libre, sin marcas visibles, de frente y con fondo blanco.
- Arranque (corregido el 20/12): **ningún video empieza quieto**, porque parecía una foto y se podía seguir de largo. En la
  óptica y en recibos, el cursor sale de la esquina inferior derecha y va al primer clic en 1,9 s: acelera enseguida y frena
  al llegar. En inmobiliaria primero pasa el carrusel (a los 0,4 s) y al segundo sale el cursor. En la óptica celular, el
  teléfono se acerca apenas. Una versión con el cursor más lento y menos recorrido se veía poco natural.
- Ritmo: cada pantalla nueva se ve entera antes de cualquier acercamiento. En escritorio, la óptica va
  sin acercamientos; en celular, al cargar los datos y en el cartel de la foto. Al final, sin acercamiento:
  alcanza con el resaltado verde de recién agregado.
- Escritorio se graba a 1280×720 (más angosta, la tabla se corta) y celular a 390×770 (más corto, se ve más grande).
- **Nitidez:** cada video se exporta a 60 cuadros por segundo en tres anchos (1120, 1536 y 1920) y en escritorio el
  recuadro se ajusta justo a uno de ellos. Medido: cuando el navegador reescala el video, el texto pierde entre un 15 y un
  20 % de definición; a tamaño exacto no pierde nada. 1120 es para pantallas de 1080 y 1536 para las de 1440.
  Los videos con acercamientos se exportan sin los ahorros de x264 en lo que se mueve (`mbtree=0`, `qcomp=0.75`), que
  ablandaban el texto durante el zoom.
- El video de celular va sobre negro, sin recuadro, para que el teléfono se funda con la página. De cerca se corta en el
  borde, sin degradé: se veía como una franja negra.
- Margen de ejemplo: 100 % (el precio es el doble del costo).
- Playwright y Remotion se instalan en la carpeta aparte, no en este repo.
- El cliente sabe que se muestra el sistema.

## Fuera de esta etapa

- Demo para usar el sistema: se ve después, si los videos no alcanzan.
- Las frases del sitio: `etapas/etapa-12.md`.
- Que los tres proyectos pasen solos, de corrido: se propuso y Juan prefirió dejarlo como está.
