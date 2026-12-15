# Etapa 8 — Celular, accesibilidad y rendimiento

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
