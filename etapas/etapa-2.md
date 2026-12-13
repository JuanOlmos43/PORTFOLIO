# Etapa 2 — Prototipo

Un prototipo navegable para que Juan vea si la dirección es la correcta antes de hacer todo el sitio.
No tiene que quedar perfecto: tiene que mostrar el inicio, el scroll suave y cómo pasan los proyectos.
Se itera después. Requiere la etapa 1 terminada (rama `feat/rediseno`, librerías instaladas).

Leer antes: `inspiracion/sitios.md` y `inspiracion/animaciones.md` (sección 4, "Particle reveal").

## Qué se construye

1. **Scroll suave** con Lenis en todo el sitio, conectado a GSAP ScrollTrigger.
2. **Inicio con partículas (Three.js, un solo canvas, fondo negro):**
   - Preparar el retrato desde la foto (ruta en `inspiracion/privado.md`): recortar el fondo gris liso y
     guardar una versión liviana en `public/` (no subir la foto original de 2048 px).
   - Convertir la imagen en miles de puntos blancos/grises (más puntos donde la cara es más clara), que al
     cargar se juntan desde una nube hasta formar la cara (~1,5 s).
   - Los puntos cerca del mouse se apartan y vuelven solos (como en "Particle reveal").
   - Al bajar, las partículas se desarman y se rearman en otra forma simple (por ejemplo, una grilla o las
     iniciales "JO") para mostrar la idea de transformación.
   - Encima, en HTML real: nombre, "Analista de Sistemas | Analista Funcional | Desarrollo web",
     "Conecto los problemas reales de las personas con soluciones tecnológicas." y los botones
     *Ver proyectos* y *Hablemos*. Se leen aunque el canvas no haya cargado.
3. **Proyectos en sección fija:** al bajar, la sección queda fija y la rueda pasa los 3 proyectos, con
   pestañas abajo (01–03) y barra de progreso. Texto a un lado (nombre que aparece con desenfoque,
   descripción corta, tecnologías, link) e imagen al otro, con una transición entre proyectos.
   Datos de `data/projects.ts` + el sistema de inventario como primer proyecto (texto provisorio y una
   imagen de relleno neutra: todavía no hay capturas con datos inventados).
4. **El resto de las secciones** puede quedar como está o con texto de relleno, en blanco y negro.
   El formulario de contacto (Formspree) ya funciona: no se toca.

## Reglas

- Partículas y animaciones respetan "reducir movimiento" (`prefers-reduced-motion`): se ve la foto o la
  imagen fija y el texto, sin animación.
- Si WebGL no está disponible, se ve el retrato como imagen.
- El canvas se pausa cuando no está en pantalla o la pestaña está oculta.
- Nada de la marca del comercio del sistema de inventario (ver Reglas en `PLAN.md`).

## Se verifica con

- `npm run build` sin errores y `npm run dev` andando en la compu.
- Probar con mouse y con la vista de celular del navegador (aunque el celular se pule en otra etapa).
- Resumen para Juan: cómo verlo, qué está hecho de verdad y qué es relleno, y 2–3 preguntas concretas
  para decidir el rumbo (por ejemplo: densidad de partículas, velocidad, transición de proyectos).
