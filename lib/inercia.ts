/*
  Corta la inercia del scroll con el dedo. No hay otra forma: un scrollTo solo no la frena. Se mantiene un momento porque con
  la página recién abierta (o el teléfono trabado) dos cuadros no alcanzaban, y la inercia seguía por debajo.
*/
const MINIMO = 120; // ms
let pendiente = 0;

export function cortarInercia() {
  document.documentElement.style.overflow = "hidden";
  window.clearTimeout(pendiente);
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      window.clearTimeout(pendiente);
      pendiente = window.setTimeout(soltarInercia, MINIMO);
    }),
  );
}

export function soltarInercia() {
  window.clearTimeout(pendiente);
  document.documentElement.style.removeProperty("overflow");
}

/*
  Llama a `seguir` si la página está quieta de verdad, o a `esperar` si se sigue moviendo. Cuando el navegador se traba, un
  temporizador puede vencer antes de que se entere del scroll que pasó mientras tanto: se mira dos cuadros después.
*/
export function siEstaQuieta(seguir: () => void, esperar: () => void) {
  const y = window.scrollY;
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - y) < 1) seguir();
      else esperar();
    }),
  );
}
