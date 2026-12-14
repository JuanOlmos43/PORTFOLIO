"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { PROJECTS, type Project } from "@/data/projects";
import { Letras } from "@/components/ui/Letras";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ETIQUETA } from "@/lib/estilos";
import { ATRIBUTO_PARTICULAS, EVENTO_PROYECTO, PAUSA_CAMBIO_PROYECTO } from "@/lib/coreografia";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const N = PROJECTS.length;
const PASO_TRAMA = 6; // px entre los puntos de la trama con que aparece cada imagen (escala de partícula)

/* Saca la máscara de la trama (cuando termina o la corta otra transición). */
function limpiarMascara(el: HTMLElement) {
  for (const prop of ["mask-image", "mask-size", "mask-repeat"]) {
    el.style.removeProperty(prop);
    el.style.removeProperty(`-webkit-${prop}`);
  }
}

/* Pinta la máscara de la trama: puntos de `radio` px y un frente (en %) que avanza desde un lado. */
function pintarTrama(el: HTMLElement, radio: number, frente: number, desdeAbajo: boolean) {
  const sentido = desdeAbajo ? "to top" : "to bottom";
  const mascara =
    `linear-gradient(${sentido}, #000 ${frente}%, transparent ${frente + 25}%), ` +
    `radial-gradient(circle, #000 ${radio}px, transparent ${radio + 0.6}px)`;
  el.style.setProperty("mask-image", mascara);
  el.style.setProperty("-webkit-mask-image", mascara);
  for (const [prop, valor] of [
    ["mask-size", `100% 100%, ${PASO_TRAMA}px ${PASO_TRAMA}px`],
    ["mask-repeat", "no-repeat, repeat"],
  ]) {
    el.style.setProperty(prop, valor);
    el.style.setProperty(`-webkit-${prop}`, valor);
  }
}

/*
  Trama de puntos: la imagen aparece primero como puntitos (como las partículas del inicio) que crecen,
  y un frente desde el lado del scroll la termina de cerrar. Es una máscara CSS de dos capas que se
  suman: los puntos y un degradé que avanza. Al terminar, la máscara se saca.
*/
function revelarConTrama(el: HTMLElement, desdeAbajo: boolean) {
  const estado = { radio: 0.4, frente: -25 };
  const pintar = () => pintarTrama(el, estado.radio, estado.frente, desdeAbajo);
  const tl = gsap.timeline({ onComplete: () => limpiarMascara(el) });
  tl.call(() => {
    pintar();
    gsap.set(el, { autoAlpha: 1, zIndex: 2 });
  });
  tl.to(estado, { radio: PASO_TRAMA * 0.75, duration: 0.9, ease: "power2.in", onUpdate: pintar }, 0);
  tl.to(estado, { frente: 100, duration: 0.85, ease: "power2.inOut", onUpdate: pintar }, 0.3);
  return tl;
}

/* Al revés: la imagen se deshace en puntos que se achican hasta desaparecer (las partículas toman su lugar). */
function ocultarConTrama(el: HTMLElement) {
  const estado = { radio: PASO_TRAMA * 0.75 };
  const pintar = () => pintarTrama(el, estado.radio, -25, true);
  const tl = gsap.timeline({
    onComplete: () => {
      gsap.set(el, { autoAlpha: 0 });
      limpiarMascara(el);
    },
  });
  tl.call(pintar);
  tl.to(estado, { radio: 0, duration: 0.45, ease: "power2.out", onUpdate: pintar }, 0);
  return tl;
}

const numero = (i: number) => String(i + 1).padStart(2, "0");

/* Entrada del texto de un proyecto: el nombre con desenfoque letra por letra, el resto sube suave. */
function entrarTexto(panel: Element) {
  gsap.fromTo(
    panel.querySelectorAll(".letra"),
    { opacity: 0, filter: "blur(12px)", yPercent: 30 },
    { opacity: 1, filter: "blur(0px)", yPercent: 0, duration: 0.7, stagger: 0.025, ease: "power3.out" },
  );
  gsap.fromTo(
    panel.querySelectorAll(".extra"),
    { opacity: 0, y: 14 },
    { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, delay: 0.15, ease: "power2.out" },
  );
}

/* Título partido en letras (para el desenfoque letra por letra). Los lectores de pantalla leen el texto entero. */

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
      <h3 className="mt-4 text-5xl leading-[0.95] font-display md:text-7xl">
        <Letras texto={project.title} />
      </h3>
      <p className="extra mt-5 max-w-md leading-relaxed text-zinc-300">{project.description}</p>
      {project.result && (
        <p className="extra mt-3 max-w-md font-semibold text-acento">{project.result}</p>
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
            className="border-b border-zinc-600 pb-0.5 transition-colors hover:border-acento"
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
  const tramaActiva = useRef<gsap.core.Timeline | null>(null); // trama en curso (se corta si cambia otra vez)
  const llegada = useRef(true); // la primera imagen ya está visible (sin partículas, desde el principio)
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

  /*
    Llegada: mientras la sección sube, las partículas de la ola se juntan en el recuadro de la primera
    imagen (ver ZonaParticulas). Cuando queda fija, la imagen real aparece con la trama y el texto entra
    como en los demás proyectos; si se vuelve a subir, los dos se esconden y las partículas reaparecen.
  */
  useGSAP(
    () => {
      if (reduced) return;
      const q = gsap.utils.selector(seccion);
      const primera = q('[data-imagen="0"]')[0] as HTMLElement | undefined;
      const panel = q('[data-panel="0"]')[0] as HTMLElement | undefined;
      if (!primera || !panel) return;
      const texto = [...panel.querySelectorAll(".letra"), ...panel.querySelectorAll(".extra")];
      const sincronizar = (progreso: number) => {
        const llego = progreso >= 0.995;
        if (llego === llegada.current) return;
        llegada.current = llego;
        if (activoRef.current !== 0) return;
        tramaActiva.current?.kill();
        limpiarMascara(primera);
        gsap.killTweensOf(primera);
        gsap.killTweensOf(texto);
        if (llego) {
          tramaActiva.current = revelarConTrama(primera, true);
          entrarTexto(panel);
        } else {
          gsap.to(primera, { autoAlpha: 0, duration: 0.35, ease: "power2.out" });
          gsap.to(texto, { opacity: 0, duration: 0.3, ease: "power2.out" });
        }
      };
      llegada.current = false;
      gsap.set(primera, { autoAlpha: 0 });
      gsap.set(texto, { opacity: 0 });
      const st = ScrollTrigger.create({
        trigger: seccion.current,
        start: "top bottom",
        end: "top top",
        invalidateOnRefresh: true,
        onUpdate: (self) => sincronizar(self.progress),
        onRefresh: (self) => sincronizar(self.progress),
      });
      sincronizar(st.progress);
      return () => {
        llegada.current = true;
      };
    },
    { scope: seccion, dependencies: [reduced] },
  );

  /*
    Salida: cuando termina Proyectos y sube Formación, la imagen real del último proyecto se deshace en
    puntos y las partículas (que reaparecen sobre ella) se sueltan como polvo (ver ZonaParticulas). Si se
    vuelve a subir, la imagen se rearma. Sin partículas, la imagen queda como está.
  */
  useGSAP(
    () => {
      const siguiente = document.getElementById("education");
      if (reduced || !siguiente) return;
      const imagenActiva = () => seccion.current?.querySelector<HTMLElement>(`[data-imagen="${activoRef.current}"]`);
      const conParticulas = () => document.documentElement.hasAttribute(ATRIBUTO_PARTICULAS);
      const st = ScrollTrigger.create({
        trigger: siguiente,
        start: "top bottom",
        onEnter: () => {
          const img = imagenActiva();
          if (!img || !conParticulas()) return;
          tramaActiva.current?.kill();
          limpiarMascara(img);
          tramaActiva.current = ocultarConTrama(img);
        },
        onLeaveBack: () => {
          const img = imagenActiva();
          if (!img || !conParticulas()) return;
          tramaActiva.current?.kill();
          limpiarMascara(img);
          // Espera a que las partículas vuelvan a juntarse en la imagen.
          tramaActiva.current = gsap.timeline().add(revelarConTrama(img, false), 0.5);
        },
      });
      return () => st.kill();
    },
    { scope: seccion, dependencies: [reduced] },
  );

  // Transición entre proyectos.
  useGSAP(
    () => {
      const de = anterior.current;
      const a = activo;
      if (de === a) return;
      anterior.current = a;
      // Avisa a las partículas (ZonaParticulas) para que deshagan la imagen y armen la siguiente.
      window.dispatchEvent(new CustomEvent(EVENTO_PROYECTO, { detail: a }));

      const q = gsap.utils.selector(seccion);
      const panelIn = q(`[data-panel="${a}"]`);
      const imgIn = q(`[data-imagen="${a}"]`);
      const imgOut = q(`[data-imagen="${de}"]`);

      gsap.killTweensOf([...q(".panel"), ...q(".panel .letra"), ...q(".panel .extra"), ...q(".imagen"), ...q(".imagen > *")]);
      tramaActiva.current?.kill();
      q(".imagen").forEach(limpiarMascara);
      gsap.set(q(".panel"), { autoAlpha: 0 });
      gsap.set(q(".imagen"), { autoAlpha: 0, zIndex: 0 });
      gsap.set(panelIn, { autoAlpha: 1 });

      if (reduced) {
        gsap.set(imgIn, { autoAlpha: 1, zIndex: 2, clipPath: "inset(0% 0% 0% 0%)" });
        return;
      }

      entrarTexto(panelIn[0]);

      const desdeAbajo = a > de;
      const conParticulas = document.documentElement.hasAttribute(ATRIBUTO_PARTICULAS) && llegada.current;
      if (conParticulas) {
        // Con partículas: la imagen actual se deshace en puntos, las partículas viajan y arman la
        // siguiente, y recién ahí aparece la imagen real.
        const tl = gsap.timeline();
        if (!(de === 0 && !llegada.current)) {
          gsap.set(imgOut, { autoAlpha: 1, zIndex: 1 });
          tl.add(ocultarConTrama(imgOut[0]), 0);
        }
        tl.add(revelarConTrama(imgIn[0], desdeAbajo), PAUSA_CAMBIO_PROYECTO);
        tramaActiva.current = tl;
        return;
      }

      // Sin partículas: la nueva se descubre con la trama sobre la anterior, que se achica.
      if (de === 0 && !llegada.current) gsap.set(imgOut, { autoAlpha: 0 });
      else gsap.set(imgOut, { autoAlpha: 1, zIndex: 1 });
      gsap.fromTo(imgOut[0].firstElementChild, { scale: 1 }, { scale: 0.92, duration: 1, ease: "power3.inOut" });
      gsap.fromTo(imgIn[0].firstElementChild, { scale: 1.25 }, { scale: 1, duration: 1.3, ease: "power3.out" });
      tramaActiva.current = revelarConTrama(imgIn[0], desdeAbajo);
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
      className="relative flex h-svh flex-col overflow-hidden px-6 pt-20 pb-6 md:px-12 md:pt-24 md:pb-10 lg:px-20"
    >
      <div className={`flex items-baseline justify-between ${ETIQUETA}`}>
        <h2>Proyectos</h2>
        <p aria-live="polite">
          <span className="text-acento">{numero(activo)}</span> / {numero(N - 1)}
        </p>
      </div>

      <div className="mt-6 grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-6 md:mt-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-1 md:items-center md:gap-14">
        {/*
          Imagen (arriba en celular, a la derecha en escritorio), siempre en 16:10 para no recortar las capturas.
          En celular ocupa el ancho, salvo que no entre en el alto que queda: ahí se achica entera.
        */}
        <div
          data-destino-particulas
          className="relative aspect-16/10 h-[min(100%,calc((100vw-3rem)/1.6))] min-h-0 justify-self-center md:order-2 md:h-auto md:w-full md:justify-self-stretch"
        >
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
            className="group py-2 text-left md:py-0"
          >
            <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-zinc-500/60">
              <span
                ref={(el) => {
                  barras.current[i] = el;
                }}
                className="absolute inset-0 origin-left scale-x-0 bg-acento"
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
