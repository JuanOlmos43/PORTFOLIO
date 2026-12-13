"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { crearRetratoParticulas } from "@/lib/particulas";

gsap.registerPlugin(ScrollTrigger);

const RETRATO = "/retrato.webp";

/*
  Envuelve el inicio y "Sobre mí". El canvas queda fijo (sticky) detrás de las dos secciones:
  en el inicio forma la cara y, al bajar, se rearma como una ola de puntos detrás de "Sobre mí".
  Cuando la zona sale de pantalla o la pestaña se oculta, el canvas se pausa.
  Con "reducir movimiento" o sin WebGL se ve la foto fija (el texto es HTML y no depende de esto).
*/
export function ZonaParticulas({ children }: { children: React.ReactNode }) {
  const zona = useRef<HTMLDivElement>(null);
  const lienzo = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [sinWebGL, setSinWebGL] = useState(false);
  const mostrarFoto = reduced || sinWebGL;

  useEffect(() => {
    const zonaEl = zona.current;
    const lienzoEl = lienzo.current;
    if (reduced || !zonaEl || !lienzoEl) return;

    let cancelado = false;
    let limpiar = () => {};
    const imagen = new Image();
    imagen.decoding = "async";
    imagen.src = RETRATO;

    imagen.onload = () => {
      if (cancelado) return;
      let retrato: ReturnType<typeof crearRetratoParticulas>;
      try {
        retrato = crearRetratoParticulas(lienzoEl, imagen);
      } catch {
        setSinWebGL(true);
        return;
      }

      // El morph avanza mientras el inicio sale de pantalla.
      const trigger = ScrollTrigger.create({
        trigger: zonaEl,
        start: "top top",
        end: () => `+=${window.innerHeight * 0.85}`,
        invalidateOnRefresh: true,
        onUpdate: (self) => retrato.setMorph(self.progress),
      });
      retrato.setMorph(trigger.progress);

      // Pausa fuera de pantalla o con la pestaña oculta.
      let enPantalla = true;
      const actualizar = () => retrato.setActivo(enPantalla && !document.hidden);
      const observador = new IntersectionObserver(([entrada]) => {
        enPantalla = entrada.isIntersecting;
        actualizar();
      });
      observador.observe(zonaEl);
      document.addEventListener("visibilitychange", actualizar);
      actualizar();

      limpiar = () => {
        observador.disconnect();
        document.removeEventListener("visibilitychange", actualizar);
        trigger.kill();
        retrato.dispose();
      };
    };
    imagen.onerror = () => {
      if (!cancelado) setSinWebGL(true);
    };

    return () => {
      cancelado = true;
      imagen.onload = null;
      imagen.onerror = null;
      limpiar();
    };
  }, [reduced]);

  return (
    <div ref={zona} className="relative">
      {/* Capa fija detrás del contenido; ocupa una pantalla y no suma alto (margen negativo). */}
      <div className="pointer-events-none sticky top-0 -mb-[100svh] h-svh w-full overflow-hidden">
        {mostrarFoto ? (
          // eslint-disable-next-line @next/next/no-img-element -- imagen de respaldo, ya liviana
          <img
            src={RETRATO}
            alt=""
            className="absolute top-[4svh] left-1/2 aspect-square w-[min(115vw,62svh)] -translate-x-1/2 opacity-70 grayscale md:top-auto md:bottom-0 md:left-auto md:right-[2vw] md:w-[min(98svh,56vw)] md:translate-x-0"
          />
        ) : (
          <div ref={lienzo} className="absolute inset-0" />
        )}
      </div>
      <div className="relative">{children}</div>
    </div>
  );
}
