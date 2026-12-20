import gsap from "gsap";

const PASO_TRAMA = 6; // px, a la escala de las partículas

export function limpiarMascara(el: HTMLElement) {
  for (const prop of ["mask-image", "mask-size", "mask-repeat"]) {
    el.style.removeProperty(prop);
    el.style.removeProperty(`-webkit-${prop}`);
  }
}

function pintarTrama(el: HTMLElement, radio: number, frente: number, desdeAbajo: boolean) {
  const sentido = desdeAbajo ? "to top" : "to bottom";
  const mascara =
    `linear-gradient(${sentido}, #000 ${frente}%, transparent ${frente + 25}%), ` +
    `radial-gradient(circle, #000 ${radio}px, transparent ${radio + 0.6}px)`;
  el.style.setProperty("mask-image", mascara);
  el.style.setProperty("-webkit-mask-image", mascara);
  for (const [prop, valor] of [
    ["mask-size", `100% 100%, ${PASO_TRAMA}px ${PASO_TRAMA}px`],
    ["mask-repeat", "no-repeat, repeat"],
  ]) {
    el.style.setProperty(prop, valor);
    el.style.setProperty(`-webkit-${prop}`, valor);
  }
}

/* Máscara CSS de dos capas que se suman: los puntos y un degradé que avanza desde el lado del scroll. */
export function revelarConTrama(el: HTMLElement, desdeAbajo: boolean) {
  const estado = { radio: 0.4, frente: -25 };
  const pintar = () => pintarTrama(el, estado.radio, estado.frente, desdeAbajo);
  const tl = gsap.timeline({ onComplete: () => limpiarMascara(el) });
  tl.call(() => {
    pintar();
    gsap.set(el, { autoAlpha: 1, zIndex: 2 });
  });
  tl.to(estado, { radio: PASO_TRAMA * 0.75, duration: 0.9, ease: "power2.in", onUpdate: pintar }, 0);
  tl.to(estado, { frente: 100, duration: 0.85, ease: "power2.inOut", onUpdate: pintar }, 0.3);
  return tl;
}

export function ocultarConTrama(el: HTMLElement) {
  const estado = { radio: PASO_TRAMA * 0.75 };
  const pintar = () => pintarTrama(el, estado.radio, -25, true);
  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(el, { autoAlpha: 0 });
      limpiarMascara(el);
    },
  });
  tl.call(pintar);
  tl.to(estado, { radio: 0, duration: 0.45, ease: "power2.out", onUpdate: pintar }, 0);
  return tl;
}
