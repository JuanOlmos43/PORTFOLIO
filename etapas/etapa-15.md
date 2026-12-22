# Etapa 15 — Revisión general

**En curso, sin publicar.** Leer antes: `PLAN.md` y `AGENTS.md`.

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

## Falta

- Probar el clic en el teléfono y publicar.
- Orden del código: separar la física del mouse de `motor.ts` y el formulario de `Contact.tsx`, juntar lo que se repite en
  `ZonaParticulas.tsx` y corregir donde dice que las partículas no incluyen el pie.
