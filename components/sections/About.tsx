"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PERSONAL } from "@/data/personal";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ETIQUETA } from "@/lib/estilos";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const APAGADA = 0.18; // opacidad de las palabras que todavía no se iluminaron

/*
  Sobre mí: una frase larga que se ilumina palabra por palabra al bajar, atada al scroll.
  El texto llega del servidor entero y encendido: si el JavaScript no carga o se pidió "reducir
  movimiento", se lee igual. Detrás, las partículas ya son la ola (ver ZonaParticulas).
*/
export default function About() {
  const seccion = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const palabras = PERSONAL.about.split(" ");

  useGSAP(
    () => {
      if (reduced) return;
      gsap.fromTo(
        ".palabra",
        { opacity: APAGADA },
        {
          opacity: 1,
          ease: "none",
          stagger: 0.1,
          scrollTrigger: {
            trigger: ".frase",
            // Termina un poco antes de que la sección llegue arriba: desde el menú, la frase ya se lee entera.
            start: "top 90%",
            endTrigger: seccion.current,
            end: "top 10%",
            scrub: true,
          },
        },
      );
    },
    { scope: seccion, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <section
      ref={seccion}
      id="about"
      data-iman=""
      aria-labelledby="about-titulo"
      className="flex min-h-svh flex-col justify-center px-6 py-32 md:px-12 lg:px-20"
    >
      <h2 id="about-titulo" className={ETIQUETA}>
        Sobre mí
      </h2>
      <p className="frase mt-8 max-w-5xl text-4xl leading-[1.08] font-display text-balance md:text-6xl">
        {palabras.map((palabra, i) => (
          <span key={i}>
            <span className="palabra">{palabra}</span>
            {i < palabras.length - 1 && " "}
          </span>
        ))}
      </p>
    </section>
  );
}
