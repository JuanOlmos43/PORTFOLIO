# Etapa 8 — Celular, accesibilidad y rendimiento (cerrada)

Requiere la etapa 7 cerrada. Leer antes: `PLAN.md`, `AGENTS.md` y `etapas/etapa-7.md`.

## Qué se hace

1. **Celular (375×812):** probar todo el sitio. En Proyectos, la rueda por pasos solo existe en escritorio:
   revisar cómo avanzan las capturas con el dedo (scroll natural). Los roles del inicio pisan los puntos del
   retrato (extender el degradé o subir el retrato). Formulario de Contacto sobre la ola.
2. **Texto y color:** menos grises (blanco, `zinc-300`, `zinc-400`) y dos tamaños de texto corrido (16 y 20 px).
   Probar el nombre de la barra en la serif del inicio.
3. **Accesibilidad:** foco visible, orden de tabulación, `prefers-reduced-motion` en todo lo nuevo
   (rueda, tira de capturas, texto que entra y sale), contraste, `alt` de las capturas sin nombrar al comercio.
4. **Rendimiento:** las 14 capturas se cargan de entrada (`loading="eager"` y muestreo de partículas); medir
   peso y tiempo, y ver si se pueden cargar de a poco. Lighthouse en escritorio y celular.
5. **Probar con mouse y trackpad reales** la rueda de Proyectos (hasta ahora solo con eventos simulados).
6. **Revisión final de textos** (la pidió Juan): todos los de `data/`, en rioplatense, cortos, sin marketing.

## Fuera de esta etapa

- Metadatos, `og:image`, dominio y CV: etapa 9.
- Cara en 2,5D: ver `PLAN.md`.

## Cómo se trabaja

Igual que antes: mostrar antes de aplicar, ser crítico, commits chicos y `lint`, `tsc` y `build` sin errores.
Al cerrar, escribir `etapas/etapa-9.md`.


## Qué quedó

Hecho:

- **Peso:** de 1.275 KB a 91 KB de imágenes al cargar. Las partículas leen una versión de 384 px de cada captura, y
  la cara ya no espera a las 14. Las capturas visibles se bajan a pantalla y media de Proyectos. Three.js va aparte
  y con "reducir movimiento" no se baja.
- **Lighthouse** (build local): rendimiento 95 en celular (antes 89) y 100 en escritorio; accesibilidad 96. Lo único
  que resta en accesibilidad es el texto apagado de Sobre mí, que se ilumina al bajar: es a propósito.
- **Celular:** la cara termina donde empieza el texto, en cualquier alto (`data-texto-inicio`). En pantallas bajas
  Proyectos se compacta (variante `bajo` en `globals.css`): antes la imagen quedaba en 124 px de ancho a 375×667.
- **Barras de Proyectos:** no se llenaban (`scale-x-0` de Tailwind 4 anulaba el `transform`). Corregido.
- **"Reducir movimiento":** Sobre mí y Cómo trabajo quedaban apagados. Los `useGSAP` que dependen de `reduced` llevan
  `revertOnUpdate: true`.
- **Accesibilidad:** foco naranja, `alt` en las 14 capturas, la barra vuelve si el foco entra en ella, el formulario lleva
  el foco al primer error. Textos en blanco, `zinc-300` y `zinc-400`; texto corrido en 16 y 20 px.
- **Aprobado por Juan y aplicado:** textos de `data/`, nombre de la barra en serif y Proyectos más corto en celular
  (de unas 8 pantallas a menos de 5).
- **Inicio en celular:** el degradé que oscurece detrás del texto se desvanece también hacia abajo (sigue 8rem dentro
  de Sobre mí). Antes cortaba las partículas en una línea al bajar.

Pasa a la etapa 9:

- **Capturas con datos a cubrir** antes de subir la rama (Confidencialidad en `AGENTS.md`): óptica 2 y 3, y recibos 2.
  Como ya están en commits locales, hay que limpiar también la historia: el repo es público.
- Probar la rueda con mouse y trackpad reales, y el sitio en un teléfono real.
