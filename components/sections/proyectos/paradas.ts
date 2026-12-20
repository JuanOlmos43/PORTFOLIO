import gsap from "gsap";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { PARADAS } from "@/data/projects";

/*
  Reparto del scroll de la sección fija: una parada por video (PARADAS), todas a la misma distancia. El que se ve es el de
  la parada más cercana; la rueda y el dedo saltan de una a la siguiente (ver useGestos.ts). Al final queda un tramito sin
  video nuevo para soltar la sección.
*/
export const ULTIMA = PARADAS.length - 1;
export const proyectoDe = (k: number) => PARADAS[k].proyecto;
export const TRAMO = 0.97; // parte de la sección que ocupan las paradas; el resto es el tramito final
export const SEGUNDOS_CAMBIO = 1.3; // lo que tarda el salto entre paradas (partículas incluidas)

/* Avance (0…1) de la sección → posición en pasos (0 = primera parada). */
const enPasos = (progreso: number) => (progreso * ULTIMA) / TRAMO;
/* Parada más cercana: cambia a mitad de camino, igual bajando que subiendo. */
export const paradaEn = (progreso: number) => gsap.utils.clamp(0, ULTIMA, Math.round(enPasos(progreso)));
/* Dónde está la parada k en la página, en px de scroll. */
export const lugarDe = (st: ScrollTrigger, k: number) => st.start + ((k * TRAMO) / ULTIMA) * (st.end - st.start);
