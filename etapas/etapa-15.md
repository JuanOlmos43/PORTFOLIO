# Etapa 15 — Revisión general

**Publicada el 22/12 y probada por Juan en su teléfono: anda bien.** Leer antes: `PLAN.md` y `AGENTS.md`.

## Hecho (22/12)

- **Formulario:** tiene `action` y `method`. Si se envía antes de que cargue el código, el mensaje va directo a Formspree;
  antes, los datos quedaban en la dirección de la página. En `npm run dev`, el envío se simula y no llega ningún mail.
- **Encabezados** (`next.config.ts`): reglas básicas de seguridad (CSP), sin reglas de scripts. Se sacó `X-XSS-Protection`,
  que ya no se usa.
- **Videos:** lo que está en `/projects/` se guarda para siempre en el navegador. Por eso un video regrabado va con otro nombre.
- **Ficha para buscadores** (`data/ficha.ts`): nombre, rol, ciudad, LinkedIn y GitHub. Sin teléfono ni mail.
- **Página de error** (`app/not-found.tsx`), sin el menú: sus enlaces solo funcionan en la página principal. Por eso la barra
  pasó de `app/layout.tsx` a `app/page.tsx`.
- **Botón principal:** texto más grueso. El negro sobre naranja se ve más fino que el blanco sobre negro.
- **Clic en las partículas:** se abre un hueco con el borde naranja y se vuelve a cerrar, en toda la página menos en los
  videos de Proyectos; al enviar un mensaje, alrededor del botón. Los valores (`PULSO`) están en `lib/particulas/valores.ts`.

## Se probó y no quedó

- **Una onda naranja que recorría las partículas** desde el clic: no terminó de convencer.
- **El hueco más grande** (radio de 110 px): se comía toda la cara. Quedó en 75.

## Orden del código

- **Partículas:** `motor.ts` pasó de 567 a 438 líneas. La física del mouse está en `lib/particulas/fisica.ts` y los lugares
  de la ola y del hilo, en `lib/particulas/lugares.ts`.
- **Contacto:** el formulario está en `components/sections/contacto/Formulario.tsx`.
- **`ZonaParticulas.tsx`:** los tramos de scroll se arman con una sola función, y los listeners se sacan todos juntos.
- **Cómo se comprobó:** el motor de antes y el de ahora, con los mismos movimientos, dan los mismos números en tamaño compu y
  celular; el HTML compilado es idéntico. El scroll, los clics y el formulario se probaron en el navegador.

## Falta (Juan)

- Mandar un mensaje de prueba por el formulario del sitio publicado (con `npm run dev` se simula).
