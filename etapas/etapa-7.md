# Etapa 7 — Capturas en Proyectos (cerrada)

El plan original era una página de caso de estudio. Juan la descartó: la óptica es un sistema privado. Lo que
se hizo fue que cada proyecto muestre varias capturas que avanzan y retroceden.

## Qué quedó

- **Capturas:** `public/projects/{optica,inmobiliaria,recibos}/N.webp` (5, 7 y 2). La óptica usa datos
  inventados. Lista plana `CAPTURAS` e `indiceCaptura` en `data/projects.ts`; `ajuste: "contain"` en recibos
  (se ven enteros, con barras a los costados).
- **Rueda:** una vuelta = una captura (`Projects.tsx`: paradas parejas, secuestro de la rueda mientras la
  sección está fija, sin intervenir en los bordes). Tira de capturas en `Recorrido.tsx`.
- **Partículas:** siempre arman la captura que se ve (`EVENTO_PROYECTO` animado, `EVENTO_CAPTURA` silencioso
  en `lib/coreografia.ts`; `fijarImagen` en `lib/particulas.ts`), también al volver atrás o subir desde Contacto.
- **Salida:** al aparecer Formación, la imagen se deshace en puntos y a la par el título se desarma
  (`desarmarLetras` en `lib/letras.ts`), el resto del texto y la barra de pestañas se desvanecen. Al subir, vuelven.
- **Contacto:** "Hablemos" se arma y desarma en cada pasada; el texto y LinkedIn suben desde abajo.
- **Tarjeta de la óptica:** sin link ni aviso (`linkPending` se borró).

## Pendiente

- **Revisión de textos** de todo el sitio (la pidió Juan, al final).
- Capturas de la óptica: restos de la marca en un logo casi igual, nombres que parecen reales y textos
  deformados. Revisarlas antes de publicar (Confidencialidad en `AGENTS.md`).
- No probado: rueda con mouse y trackpad reales, y todo Proyectos en celular.
