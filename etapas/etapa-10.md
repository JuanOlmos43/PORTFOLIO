# Etapa 10 — Cara en 2,5D

Requiere la etapa 9 cerrada (sitio publicado). Leer antes: `PLAN.md`, `AGENTS.md` y `etapas/etapa-9.md`.
Va en una rama nueva desde `master`: el sitio ya publicado no se toca hasta que Juan lo apruebe.

## Qué se busca

La cara del inicio gana volumen: cada partícula toma su profundidad de un mapa sacado de la foto (grises, claro =
cerca) y la cara gira unos 10–15° siguiendo al mouse. No más que eso: detrás no hay nada.

## Antes de empezar (lo decide Juan)

- **Cómo se saca el mapa:** con un modelo en su compu (privado; hay que descargar cientos de MB: pedir permiso antes) o
  con una herramienta web (rápida, pero la foto queda en un servicio de terceros). Recomendado: en la compu.

## Qué se hace

1. **Mapa de profundidad** de `public/retrato.webp`, con el mismo encuadre, en `.webp` chico. Revisar nariz, pelo,
   cuello y bordes antes de usarlo.
2. **Motor** (`lib/particulas.ts`): sumar la profundidad a cada punto y girar la cara en el shader. Tiene que convivir con
   el resorte del mouse, el vaivén y el paso a la ola (el giro se apaga al bajar).
3. **Intro:** los puntos se arman con volumen.
4. **Celular:** no hay mouse. Proponer un giro lento y automático, o dejarla quieta. Sin pedir el permiso del giroscopio.
5. **"Reducir movimiento":** sigue la foto fija.

## Cómo se prueba

- Que se parezca a Juan de frente y en los giros máximos, sin huecos ni puntos sueltos en los bordes.
- Rendimiento igual al de la etapa 8 (Lighthouse: 95 en celular y 100 en escritorio) y carga sin demora visible.
- Si no mejora claramente lo actual, no se aplica.

## Resultado (16/12): descartada

Se probó y no convenció a Juan. No quedó código en el repo; el sitio sigue con el retrato plano. Lo que se probó:

- **Mapa de profundidad** sacado de la foto con un modelo en la compu de Juan: giraba la cabeza hasta 12°.
- **Capas separadas** (pelo, cara, cuello, remera): se abrían al girar. Separar también los rasgos parecía una máscara rota.
- **Puntos en planos al azar:** la cara solo se formaba vista de frente.
- **Relieve según la luz** (lo claro, adelante), solo y sumado al mapa de profundidad, con giro de 14°.
- **Captura de un proyecto desarmada en capas** (CSS 3D), fuera de la cara.
