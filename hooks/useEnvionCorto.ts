"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import { PUNTOS_PROYECTOS } from "@/lib/coreografia";

/*
  Tope al envión del dedo. El scroll del teléfono, después de un deslizamiento fuerte, sigue tres o cuatro pantallas: sirve
  para listas largas, pero esta página tiene unas diez y se cruzaba de una. Mientras el dedo está apoyado, y en los
  deslizamientos suaves, no se toca nada. Si el envión iba a pasar el tope, se lo corta y sigue uno más corto que sale a
  la misma velocidad y frena de a poco, sin ir a ningún punto en particular (salvo Proyectos, que es donde se frena).
*/
const TOPE = 0.65; // pantallas que puede seguir la página, como mucho, después de soltar el dedo
const LIBRE = 0.3; // hasta acá, el envión es el del teléfono
const FRENO = 6; // qué tan rápido frena (1/s)
const VENTANA = 100; // ms finales del gesto con que se mide la velocidad

/* Lo que seguiría la página en Android (la cuenta de su OverScroller), en px, para una velocidad en px/s. */
function envionNatural(velocidad: number) {
  const FRICCION = 778;
  return FRICCION * Math.exp(1.736 * Math.log((0.35 * velocidad) / FRICCION));
}

export function useEnvionCorto(lenis: Lenis | undefined, apagado: boolean) {
  useEffect(() => {
    // En iPhone no se pudo probar cómo se corta el envión: queda el del teléfono.
    if (!lenis || apagado || lenis.isIos || !window.matchMedia("(pointer: coarse)").matches) return;
    const raiz = document.documentElement;
    let muestras: { t: number; y: number }[] = [];
    let alturaInicial = 0;
    let andando = false; // la página se está moviendo por el envión corto

    function alTocar(e: TouchEvent) {
      // Apoyar el dedo frena la página, como siempre.
      if (andando) lenis!.reset();
      andando = false;
      alturaInicial = window.scrollY;
      muestras = e.touches.length === 1 ? [{ t: e.timeStamp, y: e.touches[0].clientY }] : [];
    }
    function alMover(e: TouchEvent) {
      if (e.touches.length !== 1) muestras = [];
      else if (muestras.length) muestras.push({ t: e.timeStamp, y: e.touches[0].clientY });
    }
    function alSoltar(e: TouchEvent) {
      const fin = muestras.at(-1);
      const inicio = muestras.find((m) => m.t >= e.timeStamp - VENTANA);
      muestras = [];
      const desde = window.scrollY;
      // Si la página no se movió, el gesto era de otra cosa (un toque, el cuadro de texto, un cambio de video).
      if (!fin || !inicio || fin.t - inicio.t < 8 || Math.abs(desde - alturaInicial) < 2) return;
      const velocidad = ((inicio.y - fin.y) / (fin.t - inicio.t)) * 1000;
      const libre = window.innerHeight * LIBRE;
      const natural = envionNatural(Math.abs(velocidad));
      if (natural <= libre) return;

      // Desde `libre` crece cada vez menos, sin escalón, hasta el tope.
      const resto = window.innerHeight * TOPE - libre;
      const largo = libre + resto * (1 - Math.exp(-(natural - libre) / resto));
      let destino = limitar(0, lenis!.limit, desde + Math.sign(velocidad) * largo);
      // Al llegar a Proyectos desde afuera, hasta el video de ese borde y no más.
      const puntos = Array.from(document.querySelectorAll(PUNTOS_PROYECTOS), (p) => p.getBoundingClientRect().top + desde);
      const primero = puntos[0];
      const ultimo = puntos.at(-1);
      if (primero !== undefined && desde <= primero && destino > primero) destino = primero;
      if (ultimo !== undefined && desde >= ultimo && destino < ultimo) destino = ultimo;

      const distancia = Math.abs(destino - desde);
      if (distancia < 1) return;
      const k = Math.min(Math.abs(velocidad) / distancia, FRENO);
      const duration = Math.max(0.35, Math.log(Math.max(distancia, 2)) / k);
      const total = 1 - Math.exp(-k * duration);
      // No hay otra forma de cortar la inercia del teléfono: un scrollTo solo no alcanza.
      raiz.style.overflow = "hidden";
      requestAnimationFrame(() => requestAnimationFrame(() => raiz.style.removeProperty("overflow")));
      andando = true;
      lenis!.scrollTo(destino, {
        duration,
        easing: (t) => Math.min(1, (1 - Math.exp(-k * duration * t)) / total),
        onComplete: () => (andando = false),
      });
    }

    // En window: los cambios de video de Proyectos frenan sus eventos en document y no llegan acá.
    const pasivo = { passive: true };
    window.addEventListener("touchstart", alTocar, pasivo);
    window.addEventListener("touchmove", alMover, pasivo);
    window.addEventListener("touchend", alSoltar, pasivo);
    return () => {
      window.removeEventListener("touchstart", alTocar);
      window.removeEventListener("touchmove", alMover);
      window.removeEventListener("touchend", alSoltar);
      raiz.style.removeProperty("overflow");
    };
  }, [lenis, apagado]);
}

const limitar = (min: number, max: number, v: number) => Math.min(max, Math.max(min, v));
