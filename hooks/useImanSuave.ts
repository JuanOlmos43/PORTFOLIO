"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import { IMANES, MEDIA_CELULAR } from "@/lib/coreografia";

/*
  Imán mínimo del celular: si después de un envión la página frenó casi encima de una sección, la termina de acomodar.
  Espera a que el teléfono frene solo (el envión no se toca) y no actúa si se deslizó despacio, sin envión.
*/
const CERCA = 0.12; // en pantallas: a cuánto de una sección tiene que quedar
const ENVION = 40; // px que tiene que haber seguido la página después de soltar el dedo
const QUIETA = 120; // ms sin moverse para darla por frenada
const SEGUNDOS = 0.6;

export function useImanSuave(lenis: Lenis | undefined, apagado: boolean) {
  useEffect(() => {
    if (!lenis || apagado || !window.matchMedia(`${MEDIA_CELULAR} and (pointer: coarse)`).matches) return;
    let solto: number | null = null; // dónde estaba la página al soltar el dedo
    let espera = 0;

    function alTocar() {
      solto = null;
      window.clearTimeout(espera);
    }
    function alSoltar(e: TouchEvent) {
      if (e.touches.length) return;
      solto = window.scrollY;
      programar();
    }
    function programar() {
      if (lenis!.isScrolling === "smooth") solto = null; // la mueve el menú o Proyectos
      window.clearTimeout(espera);
      if (solto !== null) espera = window.setTimeout(acomodar, QUIETA);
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

    const pasivo = { passive: true };
    window.addEventListener("touchstart", alTocar, pasivo);
    window.addEventListener("touchend", alSoltar, pasivo);
    window.addEventListener("scroll", programar, pasivo);
    return () => {
      window.clearTimeout(espera);
      window.removeEventListener("touchstart", alTocar);
      window.removeEventListener("touchend", alSoltar);
      window.removeEventListener("scroll", programar);
    };
  }, [lenis, apagado]);
}
