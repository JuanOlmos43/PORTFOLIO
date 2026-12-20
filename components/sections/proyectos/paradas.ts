import gsap from "gsap";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { PARADAS } from "@/data/projects";

/* Una parada por video, todas a la misma distancia. Al final queda un tramito sin video para soltar la sección. */
export const ULTIMA = PARADAS.length - 1;
export const proyectoDe = (k: number) => PARADAS[k].proyecto;
export const TRAMO = 0.97; // parte de la sección que ocupan las paradas; el resto es el tramito final
export const SEGUNDOS_CAMBIO = 1.3;

const enPasos = (progreso: number) => (progreso * ULTIMA) / TRAMO;
/* Parada más cercana: cambia a mitad de camino, igual bajando que subiendo. */
export const paradaEn = (progreso: number) => gsap.utils.clamp(0, ULTIMA, Math.round(enPasos(progreso)));
export const lugarDe = (st: ScrollTrigger, k: number) => st.start + ((k * TRAMO) / ULTIMA) * (st.end - st.start);
