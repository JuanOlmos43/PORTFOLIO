"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { PROJECTS, type Project } from "@/data/projects";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const N = PROJECTS.length;
const numero = (i: number) => String(i + 1).padStart(2, "0");

/* Título partido en letras (para el desenfoque letra por letra). Los lectores de pantalla leen el texto entero. */
function TituloEnLetras({ texto }: { texto: string }) {
  return (
    <>
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {texto.split(" ").map((palabra, i) => (
          <span key={i} className="inline-block whitespace-nowrap">
            {palabra.split("").map((letra, j) => (
              <span key={j} className="letra inline-block">
                {letra}
              </span>
            ))}
            {i < texto.split(" ").length - 1 && <span className="inline-block">&nbsp;</span>}
          </span>
        ))}
      </span>
    </>
  );
}

function Relleno() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-zinc-950 bg-[radial-gradient(circle,#3f3f46_1px,transparent_1.5px)] bg-size-[18px_18px]">
      <p className="rounded-full border border-zinc-800 bg-black px-4 py-2 font-mono text-xs tracking-wider text-zinc-400 uppercase">
        Capturas con datos de prueba · en preparación
      </p>
    </div>
  );
}

function Texto({ project, i }: { project: Project; i: number }) {
  return (
    <div
      data-panel={i}
      className={`panel flex flex-col [grid-area:pila] ${i === 0 ? "" : "invisible opacity-0"}`}
    >
      <p className="extra font-mono text-xs tracking-wider text-zinc-500 uppercase">
        {numero(i)} — {project.role}
      </p>
      <h3 className="mt-4 text-4xl leading-none font-semibold tracking-tight md:text-6xl">
        <TituloEnLetras texto={project.title} />
      </h3>
      <p className="extra mt-5 max-w-md leading-relaxed text-zinc-300">{project.description}</p>
      {project.result && (
        <p className="extra mt-3 max-w-md font-semibold text-white">{project.result}</p>
      )}
      <ul className="extra mt-5 flex flex-wrap gap-2" aria-label="Tecnologías">
        {project.tech.map((t) => (
          <li
            key={t}
            className="rounded-full border border-zinc-700 px-3 py-1 font-mono text-xs text-zinc-300"
          >
            {t}
          </li>
        ))}
      </ul>
      <div className="extra mt-6 text-sm">
        {project.link ? (
          <a
            href={project.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="border-b border-zinc-600 pb-0.5 transition-colors hover:border-white"
          >
            {project.link.label} →
          </a>
        ) : project.linkPending ? (
          <span className="text-zinc-500">{project.linkPending}</span>
        ) : null}
      </div>
    </div>
  );
}

/*
  Proyectos en sección fija: al bajar, la sección queda quieta y la rueda pasa de un proyecto
  al siguiente. Cada proyecto ocupa una pantalla de scroll. Abajo, pestañas con barra de progreso.
*/
export default function Projects() {
  const seccion = useRef<HTMLElement>(null);
  const barras = useRef<(HTMLSpanElement | null)[]>([]);
  const trigger = useRef<ScrollTrigger | null>(null);
  const activoRef = useRef(0);
  const anterior = useRef(0);
  const [activo, setActivo] = useState(0);
  const lenis = useLenis();
  const reduced = useReducedMotion();

  // Fija la sección y traduce el avance del scroll en proyecto activo + barras.
  useGSAP(
    () => {
      trigger.current = ScrollTrigger.create({
        trigger: seccion.current,
        pin: true,
        start: "top top",
        end: () => `+=${window.innerHeight * N}`,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const x = self.progress * N;
          barras.current.forEach((barra, i) => {
            if (barra) barra.style.transform = `scaleX(${gsap.utils.clamp(0, 1, x - i)})`;
          });
          const i = Math.min(N - 1, Math.floor(x));
          if (i !== activoRef.current) {
            activoRef.current = i;
            setActivo(i);
          }
        },
      });
    },
    { scope: seccion },
  );

  // Transición entre proyectos.
  useGSAP(
    () => {
      const de = anterior.current;
      const a = activo;
      if (de === a) return;
      anterior.current = a;

      const q = gsap.utils.selector(seccion);
      const panelIn = q(`[data-panel="${a}"]`);
      const imgIn = q(`[data-imagen="${a}"]`);
      const imgOut = q(`[data-imagen="${de}"]`);

      gsap.killTweensOf([...q(".panel"), ...q(".panel .letra"), ...q(".panel .extra"), ...q(".imagen"), ...q(".imagen > *")]);
      gsap.set(q(".panel"), { autoAlpha: 0 });
      gsap.set(q(".imagen"), { autoAlpha: 0, zIndex: 0 });
      gsap.set(panelIn, { autoAlpha: 1 });

      if (reduced) {
        gsap.set(imgIn, { autoAlpha: 1, zIndex: 2, clipPath: "inset(0% 0% 0% 0%)" });
        return;
      }

      // Texto: el nombre aparece con desenfoque letra por letra, el resto sube suave.
      gsap.fromTo(
        panelIn[0].querySelectorAll(".letra"),
        { opacity: 0, filter: "blur(12px)", yPercent: 30 },
        { opacity: 1, filter: "blur(0px)", yPercent: 0, duration: 0.7, stagger: 0.025, ease: "power3.out" },
      );
      gsap.fromTo(
        panelIn[0].querySelectorAll(".extra"),
        { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, delay: 0.15, ease: "power2.out" },
      );

      // Imagen: la nueva se descubre desde el lado del scroll, sobre la anterior que se achica.
      const desdeAbajo = a > de;
      gsap.set(imgOut, { autoAlpha: 1, zIndex: 1 });
      gsap.fromTo(imgOut[0].firstElementChild, { scale: 1 }, { scale: 0.92, duration: 1, ease: "power3.inOut" });
      gsap.fromTo(
        imgIn,
        { autoAlpha: 1, zIndex: 2, clipPath: desdeAbajo ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1, ease: "power3.inOut" },
      );
      gsap.fromTo(imgIn[0].firstElementChild, { scale: 1.25 }, { scale: 1, duration: 1.3, ease: "power3.out" });
    },
    { scope: seccion, dependencies: [activo, reduced] },
  );

  function irA(i: number) {
    const st = trigger.current;
    if (!st) return;
    const destino = st.start + ((i + 0.02) / N) * (st.end - st.start);
    if (lenis) lenis.scrollTo(destino, { duration: 1.2 });
    else window.scrollTo({ top: destino });
  }

  return (
    <section
      ref={seccion}
      id="projects"
      aria-label="Proyectos"
      className="relative flex h-svh flex-col overflow-hidden bg-black px-6 pt-20 pb-6 md:px-12 md:pt-24 md:pb-10 lg:px-20"
    >
      <div className="flex items-baseline justify-between font-mono text-xs tracking-wider text-zinc-500 uppercase">
        <h2>Proyectos</h2>
        <p aria-live="polite">
          <span className="text-white">{numero(activo)}</span> / {numero(N - 1)}
        </p>
      </div>

      <div className="mt-6 grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-6 md:mt-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-1 md:items-center md:gap-14">
        {/* Imagen (arriba en celular, a la derecha en escritorio) */}
        <div className="relative h-full min-h-0 md:order-2 md:h-auto md:aspect-16/10">
          {PROJECTS.map((project, i) => (
            <div
              key={project.title}
              data-imagen={i}
              className={`imagen absolute inset-0 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 ${i === 0 ? "" : "invisible"}`}
            >
              <div className="absolute inset-0">
                {project.image ? (
                  <Image
                    src={project.image}
                    alt={`Captura de ${project.title}`}
                    fill
                    sizes="(min-width: 768px) 58vw, 100vw"
                    className="object-cover object-top-left"
                  />
                ) : (
                  <Relleno />
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Texto: todos los proyectos apilados en la misma celda; se ve el activo */}
        <div className="grid [grid-template-areas:'pila'] md:order-1">
          {PROJECTS.map((project, i) => (
            <Texto key={project.title} project={project} i={i} />
          ))}
        </div>
      </div>

      {/* Pestañas con barra de progreso */}
      <div className="mt-6 grid gap-4 md:mt-10" style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}>
        {PROJECTS.map((project, i) => (
          <button
            key={project.title}
            type="button"
            onClick={() => irA(i)}
            aria-label={`Ir al proyecto ${numero(i)}: ${project.title}`}
            aria-current={activo === i ? "true" : undefined}
            className="group text-left"
          >
            <span className="relative block h-0.5 w-full overflow-hidden bg-zinc-800">
              <span
                ref={(el) => {
                  barras.current[i] = el;
                }}
                className="absolute inset-0 origin-left scale-x-0 bg-white"
              />
            </span>
            <span
              className={`mt-3 flex gap-3 font-mono text-xs tracking-wider uppercase transition-colors ${
                activo === i ? "text-white" : "text-zinc-500 group-hover:text-zinc-300"
              }`}
            >
              <span>{numero(i)}</span>
              <span className="hidden truncate md:inline">{project.title}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
