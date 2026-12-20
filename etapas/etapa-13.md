# Etapa 13 — Revisión de diseño con Impeccable

**Cerrada el 20/12, sin publicar.** Leer antes: `PLAN.md` y `AGENTS.md`.

## Qué se buscaba

Revisar el diseño entero con una herramienta externa (Impeccable): `critique` para el diseño y `audit` para lo técnico.

## Resultado

Antes de los cambios: 23/32 en diseño y 15/20 en lo técnico, las dos en "bueno". El puntaje lo puso el mismo asistente que
revisó, sin el segundo agente que pide la herramienta: sirve de orientación. No se volvió a puntuar después.

## Qué se cambió

- **Sobre mí:** al llegar desde el menú quedaban 19 de las 49 palabras apagadas. Ahora termina de encenderse cuando a la
  sección le falta un 10 % de pantalla para llegar arriba.
- **Contacto:** botón "Ver CV" al lado de LinkedIn. El de la barra queda.
- **Formulario:** después de enviar, el botón quedaba bloqueado hasta recargar. Vuelve a andar al escribir otra vez.
- **Títulos de Proyectos:** en ventanas de 1280 a 1600 px de ancho, dos se partían en dos renglones.
- **`globals.css`:** variables sin usar, borradas.

## Qué se dejó como estaba

- **Videos en celular:** se midió agrandar el recuadro con el espacio libre. Con las barras del navegador a la vista se gana
  entre 0 y 16 %: no vale la pena. Quedó como idea un botón para verlos en pantalla completa.
- **Texto que se ilumina** y **tipografías:** el detector los marca siempre; son decisiones tomadas.
- **"Stack"**, los puntos que separan las tecnologías y la pausa de los videos.

## Para tener en cuenta

- **Rendimiento en celular (simulado):** 85, 85 y 87 en tres corridas sobre lo publicado; el 15/12, antes de los videos, había
  dado 92. Escritorio, 100. Las dos tareas largas están en el archivo de Three.js con las partículas y en el de ScrollTrigger.
- Impeccable está instalado solo en esta compu, sin hooks: `.claude/`, `.impeccable/` y `PRODUCT.md` no están en git.
