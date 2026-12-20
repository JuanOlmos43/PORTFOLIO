/*
  Lo que comparten las partículas (components/hero/ZonaParticulas.tsx) y las secciones que las
  mueven: Proyectos (components/sections/Projects.tsx) y Cómo trabajo (components/sections/Proceso.tsx).
*/

/* Evento en window que avisa que cambió el video que se ve (otro proyecto, o la otra versión del mismo). */
export const EVENTO_PROYECTO = "proyecto-activo";
export interface DetalleProyecto {
  /* Lugar en PARADAS del video que se va a ver. */
  captura: number;
  /* Video que se estaba viendo: las partículas salen del cuadro en que quedó, no del primero. */
  desde?: HTMLVideoElement;
}

/* Evento en window con el video que corresponde a donde está el scroll (detail: lugar en PARADAS). Las partículas están
   disueltas detrás de la imagen real: solo anotan cuál armar si vuelven a verse. */
export const EVENTO_CAPTURA = "captura-activa";

/* Evento en window al salir de Proyectos (detail: el video que se veía) y al volver (detail: null). Las partículas
   reaparecen dibujando ese cuadro, y al volver, la primera imagen. */
export const EVENTO_CUADRO = "cuadro-video";

/* Evento en window con el avance del hilo de "Cómo trabajo" (detail: 0…1, del primer nudo al último). */
export const EVENTO_TRAZO = "proceso-trazo";

/* Atributo en <html> que indica que las partículas están andando (si no, Proyectos no las espera). */
export const ATRIBUTO_PARTICULAS = "data-particulas";

/* Los puntos donde frena cada video de Proyectos (Projects.tsx). El envión del dedo no los pasa (hooks/useEnvionCorto.ts). */
export const PUNTOS_PROYECTOS = "[data-punto-proyecto]";
/* En celular, las secciones donde la página frena con suavidad si iba a quedar cerca (hooks/useEnvionCorto.ts). */
export const IMANES = "[data-iman]";
/* Atributo en <html> cuando el envión del dedo lo maneja useEnvionCorto (apaga el imán del navegador). */
export const ATRIBUTO_ENVION = "data-envion";

/* Segundos que tardan las partículas en deshacer una imagen y armar la siguiente. */
export const PAUSA_CAMBIO_PROYECTO = 1.1;

/* Desde este ancho, "Cómo trabajo" es horizontal y queda fija mientras se dibuja el hilo. */
export const MEDIA_ESCRITORIO = "(min-width: 768px)";
export const MEDIA_CELULAR = "(max-width: 767.98px)";

/* En celular, el hilo se ilumina en el punto que cruza esta altura de la pantalla. */
export const ALTURA_TRAZO_CELULAR = "65%";

/*
  Dónde empieza a deshacerse la imagen del último proyecto al seguir bajando (start de ScrollTrigger, con Formación de
  trigger). En celular la imagen está arriba de todo y se va enseguida: empieza apenas la sección se suelta y se mueve (antes
  no: si la página descansa ahí, el proyecto tiene que verse). Va en px de scroll y no contra el borde de la pantalla, que
  cambia de lugar cuando se esconde la barra del navegador.
*/
export function inicioSalida(): string | number {
  const seccion = document.getElementById("projects");
  const tramo = document.querySelector(PUNTOS_PROYECTOS)?.parentElement;
  if (!seccion || !tramo || !window.matchMedia(MEDIA_CELULAR).matches) return "top bottom";
  return tramo.getBoundingClientRect().bottom + window.scrollY - seccion.offsetHeight + 2;
}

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
