"use client";

import { useEffect } from "react";
import type Lenis from "lenis";
import { ATRIBUTO_ENVION, IMANES, MEDIA_CELULAR, PUNTOS_PROYECTOS } from "@/lib/coreografia";

/*
  El scroll con el dedo. Mientras está apoyado no se toca nada: es el del teléfono. Al soltarlo se calcula dónde va a frenar
  la página, y ahí pasan dos cosas:
  - Tope: en el teléfono, un deslizamiento fuerte sigue tres o cuatro pantallas. Sirve para listas largas, pero esta página
    tiene unas diez y se cruzaba de una.
  - Imán suave: si iba a frenar cerca de una sección, frena justo en ella. Es el mismo movimiento, que termina un poco antes
    o un poco después: nunca va para atrás ni arranca solo desde quieto.
  Todo lo demás (deslizar despacio, quedarse entre dos secciones) sigue libre.
*/
// En pantallas:
const TOPE = 0.65; // lo que puede seguir la página, como mucho, después de soltar el dedo
const LIBRE = 0.3; // hasta acá, el envión es el del teléfono
const IMAN = 0.32; // qué tan cerca de una sección tiene que frenar para terminar en ella
const IMAN_LENTO = 0.15; // lo mismo, si se soltó sin envión
const IMAN_PROYECTOS = 0.3; // y hacia Proyectos: si falta un poco, parece que ya llegó pero el video no aparece
const FRENO = 5; // qué tan rápido frena un envión fuerte (1/s)
const VENTANA = 100; // ms finales del gesto con que se mide la velocidad

/* Lo que seguiría la página en Android (la cuenta de su OverScroller), en px, para una velocidad en px/s. */
function envionNatural(velocidad: number) {
  const FRICCION = 778;
  return velocidad < 1 ? 0 : FRICCION * Math.exp(1.736 * Math.log((0.35 * velocidad) / FRICCION));
}

/* Movimiento que sale a la velocidad que traía la página y frena de a poco. */
function frenada(distancia: number, velocidad: number) {
  const k = velocidad / distancia;
  if (k > 3) {
    const freno = Math.min(k, FRENO);
    const duration = Math.max(0.5, Math.log(distancia + 1) / freno);
    const total = 1 - Math.exp(-freno * duration);
    return { duration, easing: (t: number) => Math.min(1, (1 - Math.exp(-freno * duration * t)) / total) };
  }
  const duration = 0.55 + 0.55 * Math.min(1, distancia / window.innerHeight);
  const m = k * duration;
  return { duration, easing: (t: number) => m * t * (1 - t) ** 2 + t * t * (3 - 2 * t) };
}

export function useEnvionCorto(lenis: Lenis | undefined, apagado: boolean) {
  useEffect(() => {
    // En iPhone no se pudo probar cómo se corta el envión: queda el del teléfono.
    if (!lenis || apagado || lenis.isIos || !window.matchMedia("(pointer: coarse)").matches) return;
    const raiz = document.documentElement;
    raiz.setAttribute(ATRIBUTO_ENVION, ""); // apaga el imán del navegador (globals.css): dos a la vez se pelean
    let muestras: { t: number; y: number }[] = [];
    let alturaInicial = 0;
    let andando = false; // la página se está moviendo sola después de soltar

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
      // Si la página no se movió, el gesto era de otra cosa (un toque, un cambio de video). Escribiendo, tampoco se toca.
      if (!fin || Math.abs(desde - alturaInicial) < 2 || document.activeElement?.matches("input, textarea")) return;
      const conEnvion = inicio && fin.t - inicio.t >= 8;
      const velocidad = conEnvion ? ((inicio.y - fin.y) / (fin.t - inicio.t)) * 1000 : 0;
      const sentido = Math.sign(velocidad || desde - alturaInicial);
      const alto = window.innerHeight;
      const natural = envionNatural(Math.abs(velocidad));

      // Dónde va a frenar. Pasado `LIBRE` crece cada vez menos, sin escalón, hasta el tope.
      const libre = alto * LIBRE;
      const resto = alto * TOPE - libre;
      const largo = natural <= libre ? natural : libre + resto * (1 - Math.exp(-(natural - libre) / resto));
      const frena = desde + sentido * largo;
      let destino = frena;

      const lugar = (el: Element) => Math.round(el.getBoundingClientRect().top + desde);
      const puntos = Array.from(document.querySelectorAll(PUNTOS_PROYECTOS), lugar);
      const bordes = [puntos[0], puntos.at(-1)].filter((p) => p !== undefined);
      const secciones = window.matchMedia(MEDIA_CELULAR).matches ? Array.from(document.querySelectorAll(IMANES), lugar) : [];
      let cerca = Infinity;
      for (const p of [...secciones, ...bordes]) {
        const margen = natural > 20 ? IMAN : bordes.includes(p) ? IMAN_PROYECTOS : IMAN_LENTO;
        const falta = Math.abs(p - frena);
        if ((p - desde) * sentido < 1 || falta > alto * margen || falta >= cerca) continue;
        cerca = falta;
        destino = p;
      }
      // A Proyectos se entra por el video de ese borde: no se lo pasa de largo.
      const borde = sentido > 0 ? bordes[0] : bordes[1];
      if (borde !== undefined && (borde - desde) * sentido >= 0 && (destino - borde) * sentido > 0) destino = borde;

      if (destino === frena && natural <= libre) return; // el envión del teléfono alcanza
      destino = Math.min(lenis!.limit, Math.max(0, destino));
      const distancia = Math.abs(destino - desde);
      if (distancia < 1) return;
      if (natural > 5) {
        // No hay otra forma de cortar la inercia del teléfono: un scrollTo solo no alcanza.
        raiz.style.overflow = "hidden";
        requestAnimationFrame(() => requestAnimationFrame(() => raiz.style.removeProperty("overflow")));
      }
      andando = true;
      lenis!.scrollTo(destino, { ...frenada(distancia, Math.abs(velocidad)), onComplete: () => (andando = false) });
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
      raiz.removeAttribute(ATRIBUTO_ENVION);
    };
  }, [lenis, apagado]);
}
