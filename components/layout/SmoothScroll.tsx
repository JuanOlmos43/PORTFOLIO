"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { type LenisRef, ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { useEnvionCorto } from "@/hooks/useEnvionCorto";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* Lenis avisa a ScrollTrigger en cada scroll (tiene que estar dentro de ReactLenis). */
function ScrollTriggerSync() {
  useLenis(ScrollTrigger.update);
  return null;
}

/* Con el dedo el scroll es el del teléfono, pero un deslizamiento no sigue más de dos tercios de pantalla después de soltar. */
function EnvionCorto({ apagado }: { apagado: boolean }) {
  useEnvionCorto(useLenis(), apagado);
  return null;
}

/*
  Scroll suave en todo el sitio. Un solo bucle de animación: gsap.ticker mueve a Lenis.
  Con "reducir movimiento", la rueda vuelve a ser la del sistema y los anclas saltan sin animar.
*/
export function SmoothScroll({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<LenisRef>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    function update(time: number) {
      lenisRef.current?.lenis?.raf(time * 1000);
    }
    gsap.ticker.add(update);
    gsap.ticker.lagSmoothing(0);
    return () => gsap.ticker.remove(update);
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{
        autoRaf: false,
        smoothWheel: !reduced,
        anchors: reduced ? { immediate: true } : { duration: 1.4 },
      }}
    >
      <ScrollTriggerSync />
      <EnvionCorto apagado={reduced} />
      {children}
    </ReactLenis>
  );
}
