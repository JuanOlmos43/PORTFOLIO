/*
  Lo que comparten las partículas (components/hero/ZonaParticulas.tsx) y Proyectos
  (components/sections/Projects.tsx) para coordinar el cambio de proyecto.
*/

/* Evento en window que avisa el proyecto activo (detail: índice). */
export const EVENTO_PROYECTO = "proyecto-activo";

/* Atributo en <html> que indica que las partículas están andando (si no, Proyectos no las espera). */
export const ATRIBUTO_PARTICULAS = "data-particulas";

/* Segundos que tardan las partículas en deshacer una imagen y armar la siguiente. */
export const PAUSA_CAMBIO_PROYECTO = 1.1;
