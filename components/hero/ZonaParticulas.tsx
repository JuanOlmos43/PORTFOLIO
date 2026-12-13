"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { crearRetratoParticulas } from "@/lib/particulas";
import { PROJECTS } from "@/data/projects";
import { ATRIBUTO_PARTICULAS, EVENTO_PROYECTO } from "@/lib/coreografia";

gsap.registerPlugin(ScrollTrigger);

const RETRATO = "/retrato.webp";

function cargarImagen(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const imagen = new Image();
    imagen.decoding = "async";
    imagen.onload = () => resolve(imagen);
    imagen.onerror = reject;
    imagen.src = src;
  });
}

/*
  Envuelve el inicio, "Sobre mí" y Proyectos. El canvas queda fijo (sticky) detrás de las tres secciones:
  en el inicio forma la cara, al bajar se rearma como una ola de puntos detrás de "Sobre mí" y, al llegar
  a Proyectos, se junta en el recuadro de la primera imagen (marcado con data-destino-particulas).
  Al cambiar de proyecto (evento EVENTO_PROYECTO), deshace la imagen y arma la siguiente.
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

    const proyectosConImagen = PROJECTS.map((p) =>
      p.image ? cargarImagen(p.image).catch(() => null) : Promise.resolve(null),
    );
    Promise.all([cargarImagen(RETRATO), Promise.all(proyectosConImagen)])
      .then(([imagen, imagenesProyectos]) => {
        if (cancelado) return;
        const recuadro = document.querySelector<HTMLElement>("[data-destino-particulas]");
        let retrato: ReturnType<typeof crearRetratoParticulas>;
        try {
          retrato = crearRetratoParticulas(
            lienzoEl,
            imagen,
            recuadro ? { imagenes: imagenesProyectos, recuadro } : undefined,
          );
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

        // La ola se junta en la imagen mientras Proyectos sube, hasta que queda fija.
        const proyectos = document.getElementById("projects");
        const llegada = proyectos
          ? ScrollTrigger.create({
              trigger: proyectos,
              start: "top bottom",
              end: "top top",
              invalidateOnRefresh: true,
              onUpdate: (self) => retrato.setImagen(self.progress),
            })
          : null;
        if (llegada) retrato.setImagen(llegada.progress);

        // Cambio de proyecto: lo avisa Proyectos. El atributo le dice que puede esperar a las partículas.
        const onProyecto = (e: Event) => retrato.cambiarProyecto((e as CustomEvent<number>).detail);
        window.addEventListener(EVENTO_PROYECTO, onProyecto);
        document.documentElement.setAttribute(ATRIBUTO_PARTICULAS, "");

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
          llegada?.kill();
          window.removeEventListener(EVENTO_PROYECTO, onProyecto);
          document.documentElement.removeAttribute(ATRIBUTO_PARTICULAS);
          retrato.dispose();
        };
      })
      .catch(() => {
        if (!cancelado) setSinWebGL(true);
      });

    return () => {
      cancelado = true;
      limpiar();
    };
  }, [reduced]);

  return (
    <div ref={zona} className="relative">
      {mostrarFoto ? (
        // Sin partículas, la foto queda solo en el inicio (se va con el scroll).
        <div className="pointer-events-none absolute inset-x-0 top-0 h-svh overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- imagen de respaldo, ya liviana */}
          <img
            src={RETRATO}
            alt=""
            className="absolute top-[4svh] left-1/2 aspect-square w-[min(115vw,62svh)] -translate-x-1/2 opacity-70 grayscale md:top-auto md:bottom-0 md:left-auto md:right-[2vw] md:w-[min(98svh,56vw)] md:translate-x-0"
          />
        </div>
      ) : (
        // Capa fija detrás del contenido; ocupa una pantalla y no suma alto (margen negativo).
        <div className="pointer-events-none sticky top-0 -mb-[100svh] h-svh w-full overflow-hidden">
          <div ref={lienzo} className="absolute inset-0" />
        </div>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}
