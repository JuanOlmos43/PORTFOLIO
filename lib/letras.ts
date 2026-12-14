import gsap from "gsap";

/*
  El efecto de los títulos de Proyectos, para reusar: las letras aparecen desenfocadas y se arman una
  por una. Con textos cortos (como "CV") el escalonado se estira, para que no pase de golpe.
*/
export const DURACION_LETRA = 0.7;
const ESCALON = 0.04; // segundos entre una letra y la siguiente
const MINIMO = 0.3; // tiempo mínimo entre la primera letra y la última

export function armarLetras(letras: gsap.TweenTarget, cantidad: number, delay = 0) {
  return gsap.fromTo(
    letras,
    { opacity: 0, filter: "blur(8px)", yPercent: 35 },
    {
      opacity: 1,
      filter: "blur(0px)",
      yPercent: 0,
      duration: DURACION_LETRA,
      delay,
      stagger: Math.max(ESCALON, MINIMO / Math.max(cantidad - 1, 1)),
      ease: "power3.out",
      clearProps: "filter",
    },
  );
}
