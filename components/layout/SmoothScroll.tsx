"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { type LenisRef, ReactLenis, useLenis } from "lenis/react";
import "lenis/dist/lenis.css";
import { useImanSuave } from "@/hooks/useImanSuave";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

/* Tiene que estar dentro de ReactLenis. */
function ScrollTriggerSync() {
  useLenis(ScrollTrigger.update);
  return null;
}

function ImanSuave({ apagado }: { apagado: boolean }) {
  useImanSuave(useLenis(), apagado);
  return null;
}

/* Un solo bucle de animación: gsap.ticker mueve a Lenis. */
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
      <ImanSuave apagado={reduced} />
      {children}
    </ReactLenis>
  );
}
