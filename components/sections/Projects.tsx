"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import { useLenis } from "lenis/react";
import { PARADAS, PROJECTS } from "@/data/projects";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ETIQUETA } from "@/lib/estilos";
import { Pestanas } from "@/components/sections/proyectos/Pestanas";
import { TextoProyecto } from "@/components/sections/proyectos/TextoProyecto";
import { VideoProyecto } from "@/components/sections/proyectos/VideoProyecto";
import { TRAMO, ULTIMA, paradaDe, proyectoDe } from "@/components/sections/proyectos/paradas";
import { useEscena } from "@/components/sections/proyectos/useEscena";
import { useGestos } from "@/components/sections/proyectos/useGestos";
import { useMedidaVideo } from "@/components/sections/proyectos/useMedidaVideo";

/*
  Largo del tramo fijo, reservado con CSS desde el HTML: --paso es la distancia entre una parada y la siguiente. Si lo
  agregara ScrollTrigger al cargar, al recargar en las últimas paradas la página todavía sería más corta que el scroll a
  restaurar, y el navegador caería en otro proyecto. Con el dedo es una pantalla entera, para que un envión no llegue a
  cruzar toda la sección.
*/
const LARGO = "relative [--paso:60svh] pointer-coarse:[--paso:100svh] h-[calc(100svh+var(--paso)*var(--pasos))]";
/*
  Con el dedo, cada parada es un punto donde el navegador frena la página sí o sí (scroll-snap, ver globals.css): por más
  fuerte que sea el envión con que se llega, no se cruza la sección entera de un solo deslizamiento.
*/
const PUNTO = "pointer-events-none absolute left-0 size-px snap-always";

const numero = (i: number) => String(i + 1).padStart(2, "0");

/*
  Proyectos en sección fija: al bajar, la sección queda quieta y la rueda pasa de un video
  al siguiente: uno por proyecto, o dos si también se grabó en el celular. Abajo, pestañas con una barra de progreso por
  video.
*/
export default function Projects() {
  const seccionRef = useRef<HTMLElement>(null);
  const largoRef = useRef<HTMLDivElement>(null); // todo el tramo de scroll que la sección queda fija
  const columnaRef = useRef<HTMLDivElement>(null); // el lugar que hay para el video
  const triggerRef = useRef<ScrollTrigger | null>(null);
  const tocandoRef = useRef(false); // hay un dedo en la pantalla
  // Parada del borde por donde se está entrando con el dedo (null = no se está entrando). Mientras tanto se ve esa, aunque
  // el envión siga de largo: la sección está quieta y no se nota. Al frenar, la página se acomoda ahí (ver centrar).
  const entradaRef = useRef<number | null>(null);
  const lenis = useLenis();
  const reduced = useReducedMotion();
  const [cerca, setCerca] = useState(false);
  const [fija, setFija] = useState(false); // la sección se ve entera

  // Los videos se bajan recién cuando falta poco para llegar (pantalla y media), así no compiten con el inicio. Y no todos:
  // el que se ve y los de al lado (ver precargar).
  useEffect(() => {
    const el = seccionRef.current;
    if (!el) return;
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        setCerca(true);
        observador.disconnect();
      },
      { rootMargin: "150% 0px" },
    );
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const medida = useMedidaVideo(columnaRef, seccionRef);

  // El video anda solo mientras la sección se ve entera. No alcanza con mirar si está fija: al llegar desde el menú
  // se cae justo en el borde, y ahí ScrollTrigger todavía no la da por activa.
  useEffect(() => {
    const el = seccionRef.current;
    if (!el) return;
    const observador = new IntersectionObserver(([entrada]) => setFija(entrada.intersectionRatio >= 0.95), {
      threshold: 0.95,
    });
    observador.observe(el);
    return () => observador.disconnect();
  }, []);

  const { parada, pausa, setPausa, armada, anotarBarra, alAvanzar, alTerminar } = useEscena({
    seccionRef,
    largoRef,
    triggerRef,
    entradaRef,
    tocandoRef,
    lenis,
    reduced,
  });
  useGestos({ seccionRef, triggerRef, entradaRef, tocandoRef, lenis, reduced });
  const activo = proyectoDe(parada);
  const enPausa = pausa ?? reduced; // con "reducir movimiento", el video espera a que lo reproduzcan
  const lista = reduced ? parada : armada;
  const alBloquear = useCallback(() => setPausa(true), [setPausa]);

  function irA(k: number) {
    const st = triggerRef.current;
    if (!st) return;
    const destino = st.start + paradaDe(k) * (st.end - st.start);
    if (lenis) lenis.scrollTo(destino, reduced ? { immediate: true } : { duration: 1.2 });
    else window.scrollTo({ top: destino });
  }

  return (
    <div ref={largoRef} className={LARGO} style={{ "--pasos": ULTIMA / TRAMO } as React.CSSProperties}>
      {PARADAS.map(({ video }, k) => (
        <span
          key={video.src}
          aria-hidden="true"
          data-punto-proyecto=""
          className={`${PUNTO} snap-start`}
          style={{ top: `calc(var(--paso) * ${k})` }}
        />
      ))}
      <section
        ref={seccionRef}
        id="projects"
        aria-label="Proyectos"
        className="sticky top-0 flex h-svh flex-col overflow-hidden px-6 pt-16 pb-6 bajo:pt-14 bajo:pb-3 md:px-12 md:pt-24 md:pb-8 petiso:pt-16 petiso:pb-4 lg:px-20"
      >
        <div data-marco className={`flex items-baseline justify-between ${ETIQUETA}`}>
          <h2>Proyectos</h2>
          <p aria-live="polite">
            <span className="text-acento">{numero(activo)}</span> / {numero(PROJECTS.length - 1)}
          </p>
        </div>

        <div className="mt-4 grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-3 bajo:gap-2 md:mt-8 petiso:mt-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-1 md:items-center md:gap-14 xl:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
          {/*
            Imagen (arriba en celular, a la derecha en escritorio), en 16:9. Ocupa el ancho de su
            columna, salvo que no entre en el alto que queda: ahí se achica entera. En escritorio, los rem que se restan
            son lo que ocupa el resto de la sección (márgenes, encabezado y pestañas).
          */}
          <div
            ref={columnaRef}
            style={
              medida.ancho
                ? ({
                    "--ancho-video": `${medida.ancho}px`,
                    "--dx": `${medida.dx}px`,
                    "--dy": `${medida.dy}px`,
                  } as React.CSSProperties)
                : undefined
            }
            className="grid min-h-0 md:order-2 md:w-[min(100%,calc((100svh-17.5rem)*16/9))] md:justify-self-end petiso:w-[min(100%,calc((100svh-13.5rem)*16/9))]"
          >
            <div
              data-destino-particulas
              data-captura={parada}
              className="relative aspect-video h-[min(100%,calc((100vw-3rem)*9/16))] min-h-0 place-self-center md:h-auto md:w-full md:top-(--dy) md:left-(--dx) md:max-w-(--ancho-video) md:justify-self-end"
            >
              {PARADAS.map(({ proyecto, vista, video }, k) => (
                <div
                  key={video.src}
                  data-imagen={k}
                  // El video de celular va suelto sobre la página: sin borde ni fondo.
                  className={`imagen absolute inset-0 overflow-hidden rounded-lg ${
                    vista === "celular" ? "text-transparent" : "bg-zinc-950 text-zinc-800"
                  } ${k === 0 ? "" : "invisible"}`}
                >
                  <div className="absolute inset-0">
                    <VideoProyecto
                      parada={k}
                      video={video}
                      activa={parada === k}
                      visible={fija && parada === k && lista === k}
                      enPausa={enPausa}
                      ancho={cerca ? medida.archivo : null}
                      precargar={Math.abs(parada - k) <= 1}
                      alBloquear={alBloquear}
                      alAvanzar={alAvanzar}
                      alTerminar={alTerminar}
                    />
                  </div>
                  {/* El borde va encima y no achica el recuadro: el video tiene que entrar con su tamaño exacto. */}
                  <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-lg border border-current" />
                  {/* Toda la imagen es el botón: un clic pausa o sigue, como en cualquier reproductor. */}
                  <button
                    type="button"
                    aria-label={`${enPausa ? "Reproducir" : "Pausar"} el video de ${PROJECTS[proyecto].title}`}
                    onClick={lista === k ? () => setPausa(!enPausa) : undefined}
                    className="absolute inset-0 grid cursor-pointer place-items-center rounded-lg focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-acento"
                  >
                    <span
                      aria-hidden="true"
                      className={`grid size-12 place-items-center rounded-full bg-black/75 text-white transition-opacity duration-200 md:size-16 ${
                        enPausa && lista === k ? "" : "opacity-0"
                      }`}
                    >
                      {/* El triángulo, centrado por su peso y no por su caja: si no, parece corrido. */}
                      <svg viewBox="0 0 24 24" fill="currentColor" className="size-1/2">
                        <path d="M8.2 4.5v15l12-7.5z" />
                      </svg>
                    </span>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Texto: todos los proyectos apilados en la misma celda; se ve el activo */}
          <div className="grid [grid-template-areas:'pila'] md:order-1">
            {PROJECTS.map((project, i) => (
              <TextoProyecto key={project.title} project={project} i={i} />
            ))}
          </div>
        </div>

        <Pestanas parada={parada} irA={irA} anotarBarra={anotarBarra} />
      </section>
    </div>
  );
}
