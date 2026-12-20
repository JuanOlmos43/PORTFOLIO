"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import { IMANES, MEDIA_CELULAR, PUNTOS_PROYECTOS } from "@/lib/coreografia";
import { cortarInercia, siEstaQuieta, soltarInercia } from "@/lib/inercia";

/*
  El scroll con el dedo en celular es el del teléfono. Acá hay dos ayudas, las dos después de soltar:
  - Imán mínimo: si la página frenó casi encima de una sección, la termina de acomodar. Espera a que el teléfono frene solo
    y no actúa si se deslizó despacio, sin envión.
  - Freno: si el dedo iba muy rápido, un solo envión cruzaba media página. Ahí la página desacelera hasta la sección
    siguiente. Los deslizamientos normales no llegan a esa velocidad y no se tocan.
*/
const CERCA = 0.18; // en pantallas: a cuánto de una sección tiene que quedar
const ENVION = 40; // px que tiene que haber seguido la página después de soltar el dedo
const QUIETA = 120; // ms sin moverse para darla por frenada
const SEGUNDOS = 0.7;

const RAPIDO = 2.8; // px/ms: a esta velocidad el teléfono seguiría una pantalla y media
const VENTANA = 60; // ms finales del gesto con que se mide
const MINIMO_FRENO = 0.35; // en pantallas: una sección más cerca que esto se saltea, porque frenaría en seco

export function useImanSuave(lenis: Lenis | undefined, apagado: boolean) {
  useEffect(() => {
    if (!lenis || apagado || !window.matchMedia(`${MEDIA_CELULAR} and (pointer: coarse)`).matches) return;
    let solto: number | null = null; // dónde estaba la página al soltar el dedo
    let espera = 0;
    let muestras: { t: number; y: number }[] = [];
    let frenando = false;

    function alTocar(e: TouchEvent) {
      soltarInercia();
      if (frenando) lenis!.reset(); // apoyar el dedo para la página, como siempre
      frenando = false;
      muestras = e.touches.length === 1 ? [{ t: e.timeStamp, y: e.touches[0].clientY }] : [];
      solto = null;
      window.clearTimeout(espera);
    }
    function alMover(e: TouchEvent) {
      if (e.touches.length !== 1) muestras = [];
      else if (muestras.length) muestras.push({ t: e.timeStamp, y: e.touches[0].clientY });
    }
    function alSoltar(e: TouchEvent) {
      if (e.touches.length) return;
      // Contra la última muestra anterior a la ventana: si el navegador se trabó, todo el gesto llega en un solo movimiento.
      const fin = muestras.at(-1);
      const inicio = muestras.findLast((m) => m !== fin && m.t <= e.timeStamp - VENTANA) ?? muestras[0];
      const reciente = fin && e.timeStamp - fin.t < VENTANA; // si no, el dedo se quedó quieto antes de soltar
      const velocidad = fin && reciente && fin.t - inicio.t >= 8 ? (inicio.y - fin.y) / (fin.t - inicio.t) : 0;
      // En iPhone no se pudo probar cómo se corta la inercia: ahí no frena.
      if (Math.abs(velocidad) >= RAPIDO && !lenis!.isIos) return frenar(velocidad);
      solto = window.scrollY;
      programar();
    }

    /* Desacelera hasta la sección siguiente. A Proyectos se entra por el video de ese borde. */
    function frenar(velocidad: number) {
      const desde = window.scrollY;
      const sentido = Math.sign(velocidad);
      const alto = window.innerHeight;
      const falta = (el: Element) => Math.round(el.getBoundingClientRect().top) * sentido;
      // Los videos de los bordes de Proyectos, en el orden en que se los encuentra.
      const videos = Array.from(document.querySelectorAll(PUNTOS_PROYECTOS), falta);
      const [entrada, salida] = sentido > 0 ? [videos[0], videos.at(-1)] : [videos.at(-1), videos[0]];
      let distancia: number;
      if (entrada !== undefined && salida !== undefined && entrada <= 1 && salida >= -1) {
        distancia = entrada; // el dedo ya lo arrastró adentro: vuelve al video de entrada (no se ve, la sección está fija)
      } else {
        distancia = Math.min(
          ...[entrada, salida].filter((d) => d !== undefined && d > 1).map(Number),
          ...Array.from(document.querySelectorAll(IMANES), falta).filter((d) => d > alto * MINIMO_FRENO),
          sentido > 0 ? lenis!.limit - desde : desde,
        );
      }
      cortarInercia();
      // Sale a una velocidad parecida a la que traía y baja de a poco.
      const duration = 0.8 + (0.3 * Math.abs(distancia)) / alto;
      const curva = Math.min(4, Math.max(2, (Math.abs(velocidad) * 1000 * duration) / Math.max(1, distancia)));
      frenando = true;
      lenis!.scrollTo(desde + distancia * sentido, {
        duration,
        easing: (t) => 1 - (1 - t) ** curva,
        onComplete: () => (frenando = false),
      });
    }

    function programar() {
      if (lenis!.isScrolling === "smooth") solto = null; // la mueve el menú o Proyectos
      window.clearTimeout(espera);
      if (solto !== null) espera = window.setTimeout(() => siEstaQuieta(acomodar, programar), QUIETA);
    }
    function acomodar() {
      const desde = window.scrollY;
      if (solto === null || Math.abs(desde - solto) < ENVION) return;
      solto = null;
      for (const seccion of document.querySelectorAll(IMANES)) {
        const falta = seccion.getBoundingClientRect().top;
        if (Math.abs(falta) < 1 || Math.abs(falta) > window.innerHeight * CERCA) continue;
        lenis!.scrollTo(desde + falta, { duration: SEGUNDOS, easing: (t) => t * t * (3 - 2 * t) });
        return;
      }
    }

    // En window: los cambios de video de Proyectos frenan sus eventos antes y no llegan acá.
    const pasivo = { passive: true };
    window.addEventListener("touchstart", alTocar, pasivo);
    window.addEventListener("touchmove", alMover, pasivo);
    window.addEventListener("touchend", alSoltar, pasivo);
    window.addEventListener("scroll", programar, pasivo);
    return () => {
      window.clearTimeout(espera);
      window.removeEventListener("touchstart", alTocar);
      window.removeEventListener("touchmove", alMover);
      window.removeEventListener("touchend", alSoltar);
      window.removeEventListener("scroll", programar);
      soltarInercia();
    };
  }, [lenis, apagado]);
}
