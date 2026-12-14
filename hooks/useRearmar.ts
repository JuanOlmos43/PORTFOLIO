"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { armarLetras } from "@/lib/letras";

/*
  Al pasar el mouse por el elemento, sus letras (clase "letra-hover", ver components/ui/Letras) se
  desenfocan y se vuelven a armar una por una, como los títulos de Proyectos. Sin "reducir movimiento"
  y solo con mouse (en pantallas táctiles no hay hover).
*/
export function useRearmar(ref: RefObject<HTMLElement | null>, activo = true) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || !activo || reduced || !window.matchMedia("(hover: hover)").matches) return;
    const rearmar = () => {
      const letras = el.querySelectorAll(".letra-hover");
      gsap.killTweensOf(letras);
      armarLetras(letras, letras.length);
    };
    el.addEventListener("pointerenter", rearmar);
    return () => {
      el.removeEventListener("pointerenter", rearmar);
      gsap.killTweensOf(el.querySelectorAll(".letra-hover"));
    };
  }, [ref, activo, reduced]);
}
