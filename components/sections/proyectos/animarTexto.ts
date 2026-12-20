import gsap from "gsap";
import { armarLetras, desarmarLetras } from "@/lib/letras";

/*
  Lo que se está moviendo en el texto de cada proyecto. Se guarda para cortarlo con kill(): gsap.killTweensOf no corta las
  animaciones escalonadas, y al salir rápido la entrada seguía por debajo y el texto volvía a aparecer.
*/
const enCurso = new WeakMap<Element, gsap.core.Tween[]>();
export function moverTexto(panel: Element, mover: (letras: NodeListOf<Element>, extras: NodeListOf<Element>) => gsap.core.Tween[]) {
  enCurso.get(panel)?.forEach((t) => t.kill());
  enCurso.set(panel, mover(panel.querySelectorAll(".letra"), panel.querySelectorAll(".extra")));
}

/* Entrada del texto de un proyecto: el nombre con desenfoque letra por letra, el resto sube suave. */
export function entrarTexto(panel: Element, retraso = 0) {
  moverTexto(panel, (letras, extras) => [
    armarLetras(letras, letras.length, retraso),
    gsap.fromTo(
      extras,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, delay: 0.15 + retraso, ease: "power2.out" },
    ),
  ]);
}

/* Al revés: el título se desarma letra por letra y el resto del texto se desvanece (para cuando el proyecto sale). */
export function salirTexto(panel: Element) {
  moverTexto(panel, (letras, extras) => [
    desarmarLetras(letras, letras.length),
    gsap.to(extras, { opacity: 0, y: -10, duration: 0.4, stagger: 0.04, ease: "power2.in" }),
  ]);
}

/* Todo el texto junto, sin escalonar: se desvanece en `duration` segundos o, con 0, se esconde ya. */
export function esconderTexto(panel: Element, duration = 0) {
  moverTexto(panel, (letras, extras) => [gsap.to([...letras, ...extras], { opacity: 0, duration, ease: "power2.out" })]);
}
