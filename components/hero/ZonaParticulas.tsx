"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { RetratoParticulas } from "@/lib/particulas/motor";
import { PARADAS } from "@/data/projects";
import {
  ALTURA_TRAZO_CELULAR,
  ATRIBUTO_PARTICULAS,
  EVENTO_CAPTURA,
  EVENTO_CUADRO,
  EVENTO_PROYECTO,
  EVENTO_TRAZO,
  MEDIA_CELULAR,
  MEDIA_ESCRITORIO,
  inicioSalida,
  type DetalleProyecto,
} from "@/lib/coreografia";

gsap.registerPlugin(ScrollTrigger);

const RETRATO = "/retrato.webp";

/* Versión chica de una captura (384 px): las partículas leen unos 200 puntos de ancho, no hace falta la original. */
const versionChica = (src: string) => getImageProps({ src, alt: "", width: 192, height: 96 }).props.src;

function cargarImagen(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const imagen = new Image();
    imagen.decoding = "async";
    imagen.onload = () => resolve(imagen);
    imagen.onerror = reject;
    imagen.src = src;
  });
}

/* Corta una tarea larga en dos: en el medio, el navegador atiende el scroll y los toques. */
function respiro() {
  if ("scheduler" in window && "yield" in window.scheduler) return window.scheduler.yield();
  return new Promise<void>((seguir) => setTimeout(seguir)); // Safari
}

/*
  Envuelve toda la página (menos el pie). El canvas queda fijo (sticky) detrás de las secciones:
  en el inicio forma la cara, al bajar se rearma como una ola de puntos detrás de "Sobre mí", en
  "Cómo trabajo" se levanta y arma un hilo con un nudo por paso (marcados con data-nudo; el avance llega
  con el evento EVENTO_TRAZO) y, al llegar a Proyectos, se junta en el recuadro de la primera imagen
  (marcado con data-destino-particulas). Al cambiar de proyecto (evento EVENTO_PROYECTO), deshace la
  imagen y arma la que sigue; EVENTO_CAPTURA solo anota cuál armar, porque las partículas están disueltas detrás de la
  imagen real. Después se disuelve (Formación y Stack van sobre negro) y en Contacto
  vuelve como la ola.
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

    // Three.js se baja aparte: no demora la página, y con "reducir movimiento" no se baja nunca. La foto se lee apenas
    // llega, sin esperarlo.
    const leida = Promise.all([cargarImagen(RETRATO), import("@/lib/particulas/muestreo")]).then(
      ([imagen, { leerFoto }]) => leerFoto(imagen),
    );
    Promise.all([leida, import("@/lib/particulas/motor")])
      .then(async ([foto, { crearRetratoParticulas }]) => {
        await respiro();
        if (cancelado) return;
        const recuadro = document.querySelector<HTMLElement>("[data-destino-particulas]");
        const nudos = Array.from(document.querySelectorAll<HTMLElement>("[data-nudo]"));
        let retrato: RetratoParticulas;
        try {
          retrato = crearRetratoParticulas(
            lienzoEl,
            foto,
            recuadro ? { cantidad: PARADAS.length, recuadro } : undefined,
            nudos,
            document.querySelector<HTMLElement>("[data-texto-inicio]"),
          );
        } catch {
          setSinWebGL(true);
          return;
        }

        // La primera imagen de cada video (en el orden de PARADAS) llega después de la cara, de a una.
        if (recuadro) {
          PARADAS.forEach((p, i) => {
            cargarImagen(versionChica(p.video.primera))
              .then((img) => {
                if (!cancelado) retrato.cargarCaptura(i, img);
              })
              .catch(() => {}); // sin esa captura, las partículas no la dibujan; la imagen real se ve igual
          });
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

        // La ola se levanta y forma el hilo mientras sube "Cómo trabajo". En escritorio termina cuando
        // la sección queda fija; en celular, cuando el primer nudo llega a donde empieza a iluminarse.
        const mm = gsap.matchMedia();
        const proceso = document.getElementById("proceso");
        if (proceso && nudos.length > 0) {
          const hilo = { invalidateOnRefresh: true, onUpdate: (self: ScrollTrigger) => retrato.setHilo(self.progress) };
          mm.add(MEDIA_ESCRITORIO, () => {
            const st = ScrollTrigger.create({ trigger: proceso, start: "top bottom", end: "top top", ...hilo });
            retrato.setHilo(st.progress);
          });
          mm.add(MEDIA_CELULAR, () => {
            const st = ScrollTrigger.create({
              trigger: nudos[0],
              start: "center bottom",
              end: `center ${ALTURA_TRAZO_CELULAR}`,
              ...hilo,
            });
            retrato.setHilo(st.progress);
          });
        }
        const onTrazo = (e: Event) => retrato.setTrazo((e as CustomEvent<number>).detail);
        window.addEventListener(EVENTO_TRAZO, onTrazo);

        // El hilo se junta en la imagen mientras Proyectos sube, hasta que queda fija.
        const proyectos = document.getElementById("projects")?.parentElement; // el tramo: la sección es sticky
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

        // Al salir de Proyectos, la imagen vuelve a ser puntos que se sueltan como polvo (detrás de
        // Formación y Stack); en Contacto, el polvo se junta y vuelve a ser la ola.
        const formacion = document.getElementById("education");
        const polvo = formacion
          ? ScrollTrigger.create({
              trigger: formacion,
              start: inicioSalida,
              end: () => (window.matchMedia(MEDIA_CELULAR).matches ? `+=${window.innerHeight * 0.5}` : "top 50%"),
              invalidateOnRefresh: true,
              onUpdate: (self) => retrato.setPolvo(self.progress),
            })
          : null;
        if (polvo) retrato.setPolvo(polvo.progress);
        const contacto = document.getElementById("contact");
        const vuelta = contacto
          ? ScrollTrigger.create({
              trigger: contacto,
              start: "top bottom",
              end: "top 30%",
              invalidateOnRefresh: true,
              onUpdate: (self) => retrato.setVuelta(self.progress),
            })
          : null;
        if (vuelta) retrato.setVuelta(vuelta.progress);

        // Cambio de proyecto: lo avisa Proyectos. El atributo le dice que puede esperar a las partículas.
        const onProyecto = (e: Event) => {
          const { captura, desde } = (e as CustomEvent<DetalleProyecto>).detail;
          retrato.cambiarProyecto(captura, desde);
        };
        window.addEventListener(EVENTO_PROYECTO, onProyecto);
        const onCaptura = (e: Event) => retrato.fijarImagen((e as CustomEvent<number>).detail);
        window.addEventListener(EVENTO_CAPTURA, onCaptura);
        const onCuadro = (e: Event) => retrato.tomarCuadro((e as CustomEvent<HTMLVideoElement | null>).detail);
        window.addEventListener(EVENTO_CUADRO, onCuadro);
        // Si se recargó en otro proyecto, el aviso ya pasó: la captura actual queda anotada en el recuadro.
        if (recuadro) retrato.fijarImagen(Number(recuadro.dataset.captura ?? 0));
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
          vuelta?.kill();
          polvo?.kill();
          mm.revert();
          window.removeEventListener(EVENTO_TRAZO, onTrazo);
          window.removeEventListener(EVENTO_PROYECTO, onProyecto);
          window.removeEventListener(EVENTO_CAPTURA, onCaptura);
          window.removeEventListener(EVENTO_CUADRO, onCuadro);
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
