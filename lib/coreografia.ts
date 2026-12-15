/*
  Lo que comparten las partículas (components/hero/ZonaParticulas.tsx) y las secciones que las
  mueven: Proyectos (components/sections/Projects.tsx) y Cómo trabajo (components/sections/Proceso.tsx).
*/

/* Evento en window que avisa que cambió el proyecto activo (detail: índice de la captura que se ve, en CAPTURAS). */
export const EVENTO_PROYECTO = "proyecto-activo";

/* Evento en window cuando cambia la captura dentro del mismo proyecto (detail: índice en CAPTURAS). Las partículas
   están disueltas detrás de la imagen real: solo anotan cuál armar si vuelven a verse. */
export const EVENTO_CAPTURA = "captura-activa";

/* Evento en window con el avance del hilo de "Cómo trabajo" (detail: 0…1, del primer nudo al último). */
export const EVENTO_TRAZO = "proceso-trazo";

/* Atributo en <html> que indica que las partículas están andando (si no, Proyectos no las espera). */
export const ATRIBUTO_PARTICULAS = "data-particulas";

/* Segundos que tardan las partículas en deshacer una imagen y armar la siguiente. */
export const PAUSA_CAMBIO_PROYECTO = 1.1;

/* Desde este ancho, "Cómo trabajo" es horizontal y queda fija mientras se dibuja el hilo. */
export const MEDIA_ESCRITORIO = "(min-width: 768px)";
export const MEDIA_CELULAR = "(max-width: 767.98px)";

/* En celular, el hilo se ilumina en el punto que cruza esta altura de la pantalla. */
export const ALTURA_TRAZO_CELULAR = "65%";

/*
  Lugar de cada nudo a lo largo del hilo (0 = primero, 1 = último), medido en la página. Lo usan
  las partículas y el texto de cada paso, para que se iluminen juntos.
*/
export function lugaresDeNudos(nudos: HTMLElement[]) {
  const centros = nudos.map((n) => {
    const r = n.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  const a = centros[0];
  const b = centros[centros.length - 1];
  if (!a || !b) return [];
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const largo2 = ex * ex + ey * ey || 1;
  return centros.map((c) => ((c.x - a.x) * ex + (c.y - a.y) * ey) / largo2);
}
