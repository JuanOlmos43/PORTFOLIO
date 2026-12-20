"use client";

import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { PROCESO } from "@/data/proceso";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ETIQUETA } from "@/lib/estilos";
import {
  ALTURA_TRAZO_CELULAR,
  EVENTO_TRAZO,
  MEDIA_CELULAR,
  MEDIA_ESCRITORIO,
  lugaresDeNudos,
} from "@/lib/coreografia";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const APAGADO = 0.18; // opacidad de los pasos a los que todavía no llegó el hilo (como en Sobre mí)
// El hilo pasa un poco del último nudo (para que se encienda entero) y, en escritorio, termina antes de que
// la sección se suelte: el último tramo del scroll muestra los cuatro pasos encendidos.
const MARGEN = 0.04;
const FIN_ESCRITORIO = 0.85;

// Con las partículas andando, el hilo y los nudos los dibujan ellas: los de CSS se esconden.
const SIN_PARTICULAS = "[html[data-particulas]_&]:invisible";

/*
  Cómo trabajo: cuatro pasos unidos por un hilo. Las partículas de la ola se levantan y arman el hilo
  con un nudo por paso (data-nudo marca dónde va cada uno); al bajar, el hilo se ilumina del primero al
  último y cada paso se enciende cuando le llega. En escritorio la sección queda fija mientras tanto;
  en celular el hilo es vertical y se ilumina a medida que se lee.
  Sin partículas (sin WebGL o con "reducir movimiento"), el hilo y los nudos son CSS y todo se ve encendido.
*/
export default function Proceso() {
  const seccion = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      if (reduced) return;
      const q = gsap.utils.selector(seccion);
      const pasos = q(".paso") as HTMLElement[];
      const nudos = q("[data-nudo]") as HTMLElement[];
      let lugares = lugaresDeNudos(nudos);

      const aplicar = (progreso: number, fin: number) => {
        const avance = Math.min(1 + MARGEN, (progreso * (1 + MARGEN)) / fin);
        pasos.forEach((paso, k) => {
          const t = lugares[k] ?? 0;
          const luz = gsap.utils.clamp(0, 1, (avance - t + 0.01) / 0.04);
          paso.style.opacity = String(APAGADO + (1 - APAGADO) * luz);
        });
        window.dispatchEvent(new CustomEvent(EVENTO_TRAZO, { detail: avance }));
      };
      const opciones = (fin: number) => ({
        invalidateOnRefresh: true,
        onUpdate: (self: ScrollTrigger) => aplicar(self.progress, fin),
        onRefresh: (self: ScrollTrigger) => {
          lugares = lugaresDeNudos(nudos);
          aplicar(self.progress, fin);
        },
      });

      const mm = gsap.matchMedia();
      // Escritorio: la sección queda fija y el hilo se dibuja mientras se baja.
      mm.add(MEDIA_ESCRITORIO, () => {
        const st = ScrollTrigger.create({
          trigger: seccion.current,
          start: "top top",
          end: "bottom bottom",
          ...opciones(FIN_ESCRITORIO),
        });
        aplicar(st.progress, FIN_ESCRITORIO);
      });
      // Celular: se ilumina el punto del hilo que cruza esa altura de la pantalla.
      mm.add(MEDIA_CELULAR, () => {
        const st = ScrollTrigger.create({
          trigger: nudos[0],
          start: `center ${ALTURA_TRAZO_CELULAR}`,
          endTrigger: nudos[nudos.length - 1],
          end: `center ${ALTURA_TRAZO_CELULAR}`,
          ...opciones(1),
        });
        aplicar(st.progress, 1);
      });
      return () => {
        mm.revert();
        pasos.forEach((paso) => paso.style.removeProperty("opacity"));
      };
    },
    { scope: seccion, dependencies: [reduced], revertOnUpdate: true },
  );

  return (
    <section ref={seccion} id="proceso" aria-labelledby="proceso-titulo" className="max-md:snap-start max-md:snap-always relative md:h-[200svh]">
      <div className="flex flex-col justify-center px-6 py-32 md:sticky md:top-0 md:h-svh md:px-12 md:py-0 lg:px-20">
        <h2 id="proceso-titulo" className={ETIQUETA}>
          Cómo trabajo
        </h2>
        <ol className="relative mt-12 grid gap-y-12 md:mt-16 md:grid-cols-4 md:gap-x-10">
          {PROCESO.map((paso, i) => (
            <li key={paso.titulo} className="paso relative pl-14 md:pl-0">
              {/* Tramo de hilo de CSS hasta el nudo siguiente (vertical en celular, horizontal en escritorio). */}
              {i < PROCESO.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`absolute top-3.5 left-3.5 h-[calc(100%+3rem)] w-px bg-zinc-700 md:top-4 md:left-4 md:h-px md:w-[calc(100%+2.5rem)] ${SIN_PARTICULAS}`}
                />
              )}
              <span
                data-nudo
                aria-hidden="true"
                className={`absolute top-0 left-0 block size-7 rounded-full border border-zinc-500 bg-black md:relative md:size-8 ${SIN_PARTICULAS}`}
              />
              <p className="font-mono text-xs tracking-wider text-zinc-400 md:mt-8">
                {String(i + 1).padStart(2, "0")}
              </p>
              <h3 className="mt-2 text-3xl leading-none font-display md:text-4xl">{paso.titulo}</h3>
              <p className="mt-4 max-w-sm leading-relaxed text-zinc-300">{paso.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
