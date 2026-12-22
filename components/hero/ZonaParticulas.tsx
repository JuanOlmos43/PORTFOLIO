"use client";

import { useEffect, useRef, useState } from "react";
import { getImageProps } from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { RetratoParticulas } from "@/lib/particulas/motor";
import { RADIO_PULSO, RADIO_PULSO_ENVIO } from "@/lib/particulas/valores";
import { PARADAS } from "@/data/projects";
import {
  ALTURA_TRAZO_CELULAR,
  ATRIBUTO_PARTICULAS,
  EVENTO_CAPTURA,
  EVENTO_CUADRO,
  EVENTO_ENVIADO,
  EVENTO_PROYECTO,
  EVENTO_TRAZO,
  MEDIA_CELULAR,
  MEDIA_ESCRITORIO,
  inicioSalida,
  type DetalleProyecto,
  type Punto,
} from "@/lib/coreografia";

gsap.registerPlugin(ScrollTrigger);

const RETRATO = "/retrato.webp";
const TOQUE = 10; // px: si el dedo o el mouse se movió más, no es un toque

/* Las partículas leen unos 200 puntos de ancho: alcanza con la versión de 384 px. */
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

/* Le cede el turno al navegador entre dos tareas largas, para que atienda el scroll y los toques. */
function respiro() {
  if ("scheduler" in window && "yield" in window.scheduler) return window.scheduler.yield();
  return new Promise<void>((seguir) => setTimeout(seguir)); // Safari no tiene scheduler.yield
}

/*
  Envuelve toda la página menos el pie: el canvas queda sticky detrás de las secciones, que lo mueven con los
  eventos de lib/coreografia.ts. Con "reducir movimiento" o sin WebGL se ve la foto fija.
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

        const trigger = ScrollTrigger.create({
          trigger: zonaEl,
          start: "top top",
          end: () => `+=${window.innerHeight * 0.85}`,
          invalidateOnRefresh: true,
          onUpdate: (self) => retrato.setMorph(self.progress),
        });
        retrato.setMorph(trigger.progress);

        // El hilo termina de armarse: en escritorio, cuando "Cómo trabajo" queda fija; en celular, cuando el primer
        // nudo llega a donde empieza a iluminarse.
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

        // El atributo le avisa a Proyectos que puede esperar a las partículas.
        const onProyecto = (e: Event) => {
          const { captura, desde } = (e as CustomEvent<DetalleProyecto>).detail;
          retrato.cambiarProyecto(captura, desde);
        };
        window.addEventListener(EVENTO_PROYECTO, onProyecto);
        const onCaptura = (e: Event) => retrato.fijarImagen((e as CustomEvent<number>).detail);
        window.addEventListener(EVENTO_CAPTURA, onCaptura);
        const onCuadro = (e: Event) => retrato.tomarCuadro((e as CustomEvent<HTMLVideoElement | null>).detail);
        window.addEventListener(EVENTO_CUADRO, onCuadro);
        const onEnviado = (e: Event) => {
          const { x, y } = (e as CustomEvent<Punto>).detail;
          retrato.pulsar(x, y, RADIO_PULSO_ENVIO);
        };
        window.addEventListener(EVENTO_ENVIADO, onEnviado);
        // Con pointerdown y pointerup, no con click: en iPhone, click no llega si se toca algo que no es un botón.
        let apoyo: Punto | null = null;
        const onApoyar = (e: PointerEvent) => {
          const vale = e.isPrimary && e.button === 0 && !(e.target as Element).closest("a, button, input, textarea, label");
          apoyo = vale ? { x: e.clientX, y: e.clientY } : null;
        };
        const onSoltar = (e: PointerEvent) => {
          const { clientX: x, clientY: y } = e;
          if (apoyo && Math.hypot(x - apoyo.x, y - apoyo.y) < TOQUE) retrato.pulsar(x, y, RADIO_PULSO);
          apoyo = null;
        };
        const onCancelar = () => (apoyo = null); // el dedo pasó a mover la página
        window.addEventListener("pointerdown", onApoyar, { passive: true });
        window.addEventListener("pointerup", onSoltar, { passive: true });
        window.addEventListener("pointercancel", onCancelar, { passive: true });
        // Si se recargó en otro proyecto, el aviso ya pasó: la captura actual queda anotada en el recuadro.
        if (recuadro) retrato.fijarImagen(Number(recuadro.dataset.captura ?? 0));
        document.documentElement.setAttribute(ATRIBUTO_PARTICULAS, "");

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
          window.removeEventListener(EVENTO_ENVIADO, onEnviado);
          window.removeEventListener("pointerdown", onApoyar);
          window.removeEventListener("pointerup", onSoltar);
          window.removeEventListener("pointercancel", onCancelar);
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
        // El margen negativo hace que no sume alto.
        <div className="pointer-events-none sticky top-0 -mb-[100svh] h-svh w-full overflow-hidden">
          <div ref={lienzo} className="absolute inset-0" />
        </div>
      )}
      <div className="relative">{children}</div>
    </div>
  );
}
