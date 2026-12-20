"use client";

import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { armarLetras } from "@/lib/letras";

export function useRearmar(ref: RefObject<HTMLElement | null>) {
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || !window.matchMedia("(hover: hover)").matches) return;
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
  }, [ref, reduced]);
}
