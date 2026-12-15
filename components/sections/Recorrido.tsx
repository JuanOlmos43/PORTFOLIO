"use client";

import { useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(useGSAP);

/*
  Tira horizontal de capturas de un proyecto: al avanzar con el scroll dentro del proyecto,
  desliza por pasos de derecha a izquierda para mostrar cada captura completa. El recuadro es 2:1 y
  las capturas van de 1,4 a 2,0: object-cover las llena sin franjas y recorta el sobrante abajo.
*/
export function Recorrido({
  imagenes,
  alts,
  titulo,
  paso,
  activo,
  cargar,
  ajuste = "cover",
}: {
  imagenes: string[];
  /* Qué muestra cada captura, para lectores de pantalla (mismo orden que imagenes). */
  alts?: string[];
  titulo: string;
  paso: number;
  activo: boolean;
  /* true = bajar todas las capturas ya (la sección está cerca). Antes, el navegador decide. */
  cargar: boolean;
  /* "contain": cada captura entera, con barras a los costados si hace falta. */
  ajuste?: "cover" | "contain";
}) {
  const pista = useRef<HTMLDivElement>(null);
  const montaje = useRef(true);
  const reduced = useReducedMotion();

  useGSAP(
    () => {
      const el = pista.current;
      if (!el) return;
      const destino = -paso * 100;
      if (reduced || montaje.current || !activo) {
        montaje.current = false;
        gsap.set(el, { xPercent: destino });
        return;
      }
      gsap.to(el, { xPercent: destino, duration: 0.45, ease: "power2.out", overwrite: true });
    },
    { scope: pista, dependencies: [paso, activo, reduced] },
  );

  return (
    <div className="absolute inset-0 overflow-hidden">
      <div ref={pista} className="flex h-full w-full will-change-transform">
        {imagenes.map((src, i) => (
          <div key={src} className="relative h-full w-full shrink-0">
            <Image
              src={src}
              alt={alts?.[i] ?? `Captura ${i + 1} de ${titulo}`}
              fill
              loading={cargar ? "eager" : "lazy"}
              sizes="(min-width: 768px) 58vw, 100vw"
              className={ajuste === "contain" ? "object-contain" : "object-cover object-top"}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
