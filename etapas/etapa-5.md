# Etapa 5 — Segunda vuelta de dirección visual

Vuelta corta sobre el diseño de la etapa 3, ahora con los textos reales de la etapa 4. Se itera en vivo
con Juan mirando `npm run dev`, como en la etapa 3. Si al empezar Juan no ve nada para cambiar, se salta.
Ni textos nuevos (salvo que un ajuste visual lo pida) ni secciones nuevas (etapa 6).

Leer antes: `PLAN.md` (Dirección visual y Datos), `etapas/etapa-3.md` y `etapas/etapa-4.md`.

## Estado del que se parte

- **Textos reales** en `data/`: proyectos (`projects.ts`), frase del inicio y Sobre mí (`personal.ts`),
  metadatos (`meta.ts`). Los componentes ya no tienen texto propio, salvo los encabezados de las secciones
  que se rehacen en la etapa 6 (Sobre mí, Formación, Stack, Contacto).
- **Proyectos:** "Gestión de óptica", "Gestión inmobiliaria" y "Generador de recibos". La línea naranja
  dice qué cambió para el cliente, no una métrica. "Gestión inmobiliaria" y "Generador de recibos"
  ocupan dos líneas a 1280×800.
- **Sobre mí** es provisorio: Juan lo va a refinar con tiempo (sobre todo la última oración).

## Qué se decide (en este orden)

1. **Mouse:** que convenza del todo (a Juan todavía no le cierra). Probar tamaño, fuerza, rebote y estela
   en vivo; dos opciones lado a lado si hay duda.
2. **Cuello del polo:** emparejar las dos solapas retocando la imagen del retrato, no en el código.
3. **Videos por proyecto** (si hay material): tipo GIF, 5–8 s, mudos, en bucle, recorriendo las pantallas
   principales. Las partículas arman su primer cuadro y el video arranca cuando aparece; en celular,
   imagen fija. Entre proyectos sigue la transición actual. El de la óptica se graba con datos
   inventados en la etapa 7: hasta entonces, la maqueta.
4. **Detalles que dejó la etapa 4:**
   - En celular, los roles del inicio se cortan y la segunda línea empieza con "|"
     ("| DESARROLLO WEB"). Resolverlo en el diseño (separador que no quede suelto, o un rol por línea).
   - En celular (375×812), el texto de "Gestión de óptica" queda a 24 px de las pestañas de abajo. Si
     algo crece (un video, un link más), revisar que no las tape.

## Cómo se trabaja

- Cada ajuste se prueba en vivo; los valores ajustables siguen al principio de `lib/particulas.ts`.
- Ser crítico: si algo se lee peor o pesa más, decirlo.
- Lo decidido se agrega a la sección "Dirección visual" de `PLAN.md`.

## Pendiente para más adelante (no es de esta etapa)

- **CV:** el PDF de `public/` es viejo (no tiene la gestión de óptica). El CV nuevo de Juan nombra la
  ciudad del comercio, y el sitio no lo hace: decidir con Juan qué versión se sube antes de publicar
  (etapa 9).
- **Sobre mí:** el texto definitivo, cuando Juan lo tenga, antes de la etapa 6.
- **IA:** contar cómo se trabajó con agentes de IA (specs por etapa, criterios de aceptación) en el caso
  de estudio (etapa 7), no en la tarjeta del proyecto.

## Resultado

- Commits chicos, uno por decisión.
- Al cerrar, escribir `etapas/etapa-6.md` (ver Reglas de trabajo en `PLAN.md`).

## Se verifica con

- `npm run lint`, `npx tsc --noEmit` y `npm run build` sin errores.
- `npm run dev` en escritorio y en vista de celular, con la consola sin errores.
- Resumen para Juan: qué se cambió y qué quedó igual.
