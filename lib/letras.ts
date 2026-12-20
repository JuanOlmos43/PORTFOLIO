import gsap from "gsap";

/*
  El efecto de los títulos de Proyectos, para reusar: las letras aparecen desenfocadas y se arman una
  por una. Con textos cortos (como "CV") el escalonado se estira, para que no pase de golpe.
*/
export const DURACION_LETRA = 0.7;
const ESCALON = 0.04; // segundos entre una letra y la siguiente
const MINIMO = 0.3; // tiempo mínimo entre la primera letra y la última
const MAXIMO = 1.2; // y máximo: los textos largos (como la frase del cierre) no tardan una eternidad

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
      stagger: Math.min(Math.max(ESCALON, MINIMO / Math.max(cantidad - 1, 1)), MAXIMO / Math.max(cantidad - 1, 1)),
      ease: "power3.out",
      clearProps: "filter",
    },
  );
}

/*
  Lo contrario de armarLetras: las letras se desenfocan y se van una por una (hacia arriba). Para cuando un
  título sale, con el mismo ritmo con que entró. Si había otra en curso,
  cortarla antes con kill() sobre lo que devolvió: gsap.killTweensOf no corta las animaciones escalonadas.
*/
export function desarmarLetras(letras: gsap.TweenTarget, cantidad: number, delay = 0) {
  return gsap.to(letras, {
    opacity: 0,
    filter: "blur(8px)",
    yPercent: -35,
    duration: DURACION_LETRA * 0.7,
    delay,
    stagger: Math.min(Math.max(ESCALON * 0.6, (MINIMO * 0.7) / Math.max(cantidad - 1, 1)), (MAXIMO * 0.6) / Math.max(cantidad - 1, 1)),
    ease: "power2.in",
  });
}
