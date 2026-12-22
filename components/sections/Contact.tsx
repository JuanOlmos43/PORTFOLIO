"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { CONTACTO } from "@/data/contacto";
import { PERSONAL } from "@/data/personal";
import { Formulario } from "@/components/sections/contacto/Formulario";
import { Boton } from "@/components/ui/Boton";
import { Letras } from "@/components/ui/Letras";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { armarLetras, desarmarLetras } from "@/lib/letras";
import { ENLACE, ETIQUETA } from "@/lib/estilos";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export default function Contact() {
  const titulo = useRef<HTMLHeadingElement>(null);
  const bloque = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  // "Hablemos" se desarma al subir para volver a armarse en la próxima bajada. Sin JavaScript se ve entero.
  useGSAP(
    () => {
      if (reduced) return;
      const letras = gsap.utils.toArray<HTMLElement>(".letra", titulo.current);
      // Parecido a animarTexto de Proyectos, pero arranca de otra posición: juntarlos cambia el movimiento.
      const extras = gsap.utils.toArray<HTMLElement>(".extra", bloque.current);
      gsap.set(letras, { opacity: 0 });
      gsap.set(extras, { opacity: 0, y: 14 });
      // Se guardan para cortarlas con kill(): gsap.killTweensOf no corta las escalonadas.
      let enCurso: gsap.core.Tween[] = [];
      ScrollTrigger.create({
        trigger: titulo.current,
        start: "top 80%",
        onEnter: () => {
          enCurso.forEach((t) => t.kill());
          enCurso = [
            armarLetras(letras, letras.length),
            gsap.to(extras, { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, delay: 0.15, ease: "power2.out" }),
          ];
        },
        onLeaveBack: () => {
          enCurso.forEach((t) => t.kill());
          enCurso = [
            desarmarLetras(letras, letras.length),
            gsap.to(extras, { opacity: 0, y: -10, duration: 0.4, ease: "power2.in" }),
          ];
        },
      });
    },
    { scope: bloque, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <section
      id="contact"
      aria-labelledby="contact-titulo"
      className="grid flex-1 content-center gap-16 px-6 pt-28 pb-16 md:grid-cols-2 md:gap-20 md:px-12 lg:px-20"
    >
      <div ref={bloque}>
        <p className={ETIQUETA}>Contacto</p>
        <h2 ref={titulo} id="contact-titulo" className="mt-6 text-6xl leading-[0.9] font-display md:text-8xl">
          <Letras texto={CONTACTO.titulo} />
        </h2>
        <p className="extra mt-8 max-w-sm text-xl leading-snug text-pretty text-zinc-300">{CONTACTO.texto}</p>
        <div className="extra mt-8 flex flex-wrap items-center gap-6">
          <Boton href={PERSONAL.cvPath} target="_blank" rel="noopener noreferrer" estilo="borde">
            Ver CV
          </Boton>
          <a
            href={PERSONAL.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={ENLACE}
          >
            LinkedIn ↗
          </a>
        </div>
      </div>

      <Formulario />
    </section>
  );
}
