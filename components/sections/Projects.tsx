"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { CAPTURAS, PROJECTS, indiceCaptura, type Project } from "@/data/projects";
import { Letras } from "@/components/ui/Letras";
import { armarLetras, desarmarLetras } from "@/lib/letras";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ETIQUETA } from "@/lib/estilos";
import { ATRIBUTO_PARTICULAS, EVENTO_CAPTURA, EVENTO_PROYECTO, MEDIA_CELULAR, PAUSA_CAMBIO_PROYECTO } from "@/lib/coreografia";
import { Recorrido } from "@/components/sections/Recorrido";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const N = PROJECTS.length;
const PASO_TRAMA = 6; // px entre los puntos de la trama con que aparece cada imagen (escala de partícula)
/*
  Reparto del scroll de la sección fija: una parada por captura (de todos los proyectos, en el orden de
  CAPTURAS), todas a la misma distancia. La captura que se ve es la parada que se pasó último; la rueda salta
  de una parada a la siguiente (ver más abajo). Al final queda un tramito sin captura nueva para soltar la sección.
*/
const T = CAPTURAS.length;
const CANTIDAD = PROJECTS.map((p) => Math.max(1, p.images?.length ?? 1)); // capturas de cada proyecto
const INICIO = CANTIDAD.map((_, k) => CANTIDAD.slice(0, k).reduce((a, n) => a + n, 0)); // lugar de su primera captura
const ULTIMA = T - 1; // última captura (y última parada)
const PANTALLAS_POR_PASO = 0.6; // de scroll entre una parada y la siguiente
const PANTALLAS_POR_PASO_CELULAR = 0.35; // con el dedo no hay saltos: más corto, para no cansar
const TRAMO = 0.97; // parte de la sección que ocupan las paradas; el resto es el tramito final
/* Largo de la sección fija, en pantallas. */
const pantallasTotales = () =>
  (ULTIMA * (window.matchMedia(MEDIA_CELULAR).matches ? PANTALLAS_POR_PASO_CELULAR : PANTALLAS_POR_PASO)) / TRAMO;
const SEGUNDOS_PASO = 0.6; // lo que tarda el salto entre capturas
const SEGUNDOS_CAMBIO = 1.3; // lo que tarda si el salto cambia de proyecto (partículas incluidas)
const ESPERA_GESTO = 90; // ms sin ruedita para considerar que empezó otro gesto (trackpad con inercia)

/* Avance (0…1) de la sección → posición en pasos (0 = primera captura). */
const enPasos = (progreso: number) => (progreso * ULTIMA) / TRAMO;
/* Parada que se pasó último (un poco de margen para que aterrizar en la parada cuente como llegar). */
const paradaEn = (progreso: number) => gsap.utils.clamp(0, ULTIMA, Math.floor(enPasos(progreso) + 0.1));
/* Avance donde está la parada i. */
const paradaDe = (i: number) => (i * TRAMO) / ULTIMA;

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
function entrarTexto(panel: Element, retraso = 0) {
  const letras = panel.querySelectorAll(".letra");
  gsap.killTweensOf([...letras, ...panel.querySelectorAll(".extra")]);
  armarLetras(letras, letras.length, retraso);
  gsap.fromTo(
    panel.querySelectorAll(".extra"),
    { opacity: 0, y: 14 },
    { opacity: 1, y: 0, duration: 0.6, stagger: 0.06, delay: 0.15 + retraso, ease: "power2.out" },
  );
}

/* Al revés: el título se desarma letra por letra y el resto del texto se desvanece (para cuando el proyecto sale). */
function salirTexto(panel: Element) {
  const letras = panel.querySelectorAll(".letra");
  const extras = panel.querySelectorAll(".extra");
  gsap.killTweensOf([...letras, ...extras]);
  desarmarLetras(letras, letras.length);
  gsap.to(extras, { opacity: 0, y: -10, duration: 0.4, stagger: 0.04, ease: "power2.in" });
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
      <p className="extra font-mono text-xs tracking-wider text-zinc-400 uppercase">
        {numero(i)} — {project.role}
      </p>
      <h3 className="mt-4 text-5xl leading-[0.95] font-display bajo:mt-2 bajo:text-4xl md:text-6xl">
        <Letras texto={project.title} />
      </h3>
      <p className="extra mt-5 max-w-md leading-relaxed text-zinc-300 bajo:mt-3 bajo:leading-normal">{project.description}</p>
      {project.result && (
        <p className="extra mt-3 max-w-md font-semibold text-acento">{project.result}</p>
      )}
      <ul className="extra mt-5 flex flex-wrap gap-2 bajo:mt-3 bajo:gap-1.5" aria-label="Tecnologías">
        {project.tech.map((t) => (
          <li
            key={t}
            className="rounded-full border border-zinc-700 px-3 py-1 font-mono text-xs text-zinc-300 bajo:px-2 bajo:py-0.5"
          >
            {t}
          </li>
        ))}
      </ul>
      {project.link && (
        <div className="extra mt-6 bajo:mt-3">
          <a
            href={project.link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="border-b border-zinc-600 pb-0.5 transition-colors hover:border-acento"
          >
            {project.link.label} →
          </a>
        </div>
      )}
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
  const pasosRef = useRef<number[]>(PROJECTS.map(() => 0));
  const pestanas = useRef<HTMLDivElement>(null);
  const tramaActiva = useRef<gsap.core.Timeline | null>(null); // trama en curso (se corta si cambia otra vez)
  const llegada = useRef(true); // la primera imagen ya está visible (sin partículas, desde el principio)
  const [activo, setActivo] = useState(0);
  const [pasos, setPasos] = useState<number[]>(() => PROJECTS.map(() => 0));
  const lenis = useLenis();
  const reduced = useReducedMotion();
  const [cerca, setCerca] = useState(false);

  // Las capturas se bajan recién cuando falta poco para llegar (pantalla y media), todas juntas: así no compiten
  // con el inicio y ya están cuando se pasan.
  useEffect(() => {
    const el = seccion.current;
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

  // Fija la sección y traduce el avance del scroll en proyecto activo, pasos de captura y barras.
  useGSAP(
    () => {
      trigger.current = ScrollTrigger.create({
        trigger: seccion.current,
        pin: true,
        start: "top top",
        end: () => `+=${window.innerHeight * pantallasTotales()}`,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const x = enPasos(self.progress);
          const idx = paradaEn(self.progress);
          let cambioPaso = false;
          CANTIDAD.forEach((n, k) => {
            const barra = barras.current[k];
            if (barra) barra.style.transform = `scaleX(${n > 1 ? gsap.utils.clamp(0, 1, (x - INICIO[k]) / (n - 1)) : x >= INICIO[k] ? 1 : 0})`;
            const paso = gsap.utils.clamp(0, n - 1, idx - INICIO[k]);
            if (paso !== pasosRef.current[k]) {
              pasosRef.current[k] = paso;
              cambioPaso = true;
            }
          });
          if (cambioPaso) setPasos([...pasosRef.current]);

          const i = CAPTURAS[idx].proyecto;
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
    { scope: seccion, dependencies: [reduced], revertOnUpdate: true },
  );

  /*
    Salida: cuando termina Proyectos y sube Formación, la imagen real del último proyecto se deshace en
    puntos y las partículas (que reaparecen sobre ella) se sueltan como polvo (ver ZonaParticulas). A la par, el
    texto del proyecto se desarma (título letra por letra, el resto se desvanece) y la barra de pestañas se va.
    Si se vuelve a subir, todo se rearma. Sin partículas, la imagen queda como está.
  */
  useGSAP(
    () => {
      const siguiente = document.getElementById("education");
      if (reduced || !siguiente) return;
      const imagenActiva = () => seccion.current?.querySelector<HTMLElement>(`[data-imagen="${activoRef.current}"]`);
      const conParticulas = () => document.documentElement.hasAttribute(ATRIBUTO_PARTICULAS);
      const panelActivo = () => seccion.current?.querySelector<HTMLElement>(`[data-panel="${activoRef.current}"]`);
      const st = ScrollTrigger.create({
        trigger: siguiente,
        start: "top bottom",
        onEnter: () => {
          const panel = panelActivo();
          if (panel) salirTexto(panel);
          if (pestanas.current) gsap.to(pestanas.current, { autoAlpha: 0, duration: 0.4, overwrite: true });
          const img = imagenActiva();
          if (!img || !conParticulas()) return;
          tramaActiva.current?.kill();
          limpiarMascara(img);
          tramaActiva.current = ocultarConTrama(img);
        },
        onLeaveBack: () => {
          // Vuelve el texto, esperando a que las partículas junten la imagen (como al llegar).
          const panel = panelActivo();
          if (panel) entrarTexto(panel, conParticulas() ? 0.5 : 0);
          if (pestanas.current) gsap.to(pestanas.current, { autoAlpha: 1, duration: 0.4, overwrite: true });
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
    { scope: seccion, dependencies: [reduced], revertOnUpdate: true },
  );

  // Transición entre proyectos.
  useGSAP(
    () => {
      const de = anterior.current;
      const a = activo;
      if (de === a) return;
      anterior.current = a;
      // Avisa a las partículas (ZonaParticulas) para que deshagan la imagen y armen la captura que se va a ver.
      window.dispatchEvent(new CustomEvent(EVENTO_PROYECTO, { detail: indiceCaptura(a, pasosRef.current[a] ?? 0) }));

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
    const destino = st.start + paradaDe(INICIO[i]) * (st.end - st.start);
    if (lenis) lenis.scrollTo(destino, reduced ? { immediate: true } : { duration: 1.2 });
    else window.scrollTo({ top: destino });
  }

  // Dentro del mismo proyecto las partículas están disueltas: solo anotan qué captura armarían al volver a verse.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(EVENTO_CAPTURA, { detail: indiceCaptura(activo, pasos[activo] ?? 0) }));
  }, [activo, pasos]);

  /*
    Rueda: mientras la sección está fija, cada vuelta salta exactamente a la captura siguiente (o a la
    anterior), sin importar cuánto gire. Durante el salto se ignora la rueda, y también la inercia de un
    trackpad hasta que empieza otro gesto. En los bordes (antes de la primera o después de la última) no
    interviene: la página sigue sola. El teclado, la barra de scroll y el táctil siguen igual.
  */
  useEffect(() => {
    let libreDesde = 0;
    let ultimo = { t: 0, d: 0 };
    function alRueda(e: WheelEvent) {
      const st = trigger.current;
      if (!st || !st.isActive || e.ctrlKey || e.deltaY === 0) return;
      const largo = st.end - st.start;
      const actual = paradaEn((window.scrollY - st.start) / largo);
      const siguiente = actual + Math.sign(e.deltaY);
      if (siguiente < 0 || siguiente > ULTIMA) return; // en el borde: la página sigue sola

      e.preventDefault();
      e.stopPropagation();
      const ahora = performance.now();
      const gesto = ahora - ultimo.t > ESPERA_GESTO || Math.abs(e.deltaY) > ultimo.d * 1.5;
      ultimo = { t: ahora, d: Math.abs(e.deltaY) };
      if (ahora < libreDesde || !gesto) return;

      const proyectoDe = (i: number) => CAPTURAS[Math.min(i, T - 1)].proyecto;
      const segundos = proyectoDe(siguiente) !== proyectoDe(actual) ? SEGUNDOS_CAMBIO : SEGUNDOS_PASO;
      libreDesde = ahora + segundos * 1000;
      const y = st.start + paradaDe(siguiente) * largo;
      if (lenis) lenis.scrollTo(y, reduced ? { immediate: true, force: true } : { duration: segundos, force: true });
      else window.scrollTo({ top: y });
    }
    // En captura y antes que Lenis, que escucha la rueda en window.
    document.addEventListener("wheel", alRueda, { capture: true, passive: false });
    return () => document.removeEventListener("wheel", alRueda, { capture: true });
  }, [lenis, reduced]);

  return (
    <section
      ref={seccion}
      id="projects"
      aria-label="Proyectos"
      className="relative flex h-svh flex-col overflow-hidden px-6 pt-20 pb-6 bajo:pt-14 bajo:pb-3 md:px-12 md:pt-24 md:pb-10 lg:px-20"
    >
      <div className={`flex items-baseline justify-between ${ETIQUETA}`}>
        <h2>Proyectos</h2>
        <p aria-live="polite">
          <span className="text-acento">{numero(activo)}</span> / {numero(N - 1)}
        </p>
      </div>

      <div className="mt-6 grid min-h-0 flex-1 grid-rows-[minmax(0,1fr)_auto] gap-6 bajo:mt-4 bajo:gap-4 md:mt-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:grid-rows-1 md:items-center md:gap-14">
        {/*
          Imagen (arriba en celular, a la derecha en escritorio), en 2:1, la proporción de casi todas las capturas (1,8 a 2,0); las demás se recortan abajo.
          En celular ocupa el ancho, salvo que no entre en el alto que queda: ahí se achica entera.
        */}
        <div
          data-destino-particulas
          className="relative aspect-2/1 h-[min(100%,calc((100vw-3rem)/2))] min-h-0 justify-self-center md:order-2 md:h-auto md:w-full md:justify-self-stretch"
        >
          {PROJECTS.map((project, i) => (
            <div
              key={project.title}
              data-imagen={i}
              className={`imagen absolute inset-0 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950 ${i === 0 ? "" : "invisible"}`}
            >
              <div className="absolute inset-0">
                {project.images && project.images.length > 1 ? (
                  <Recorrido
                    imagenes={project.images}
                    alts={project.alts}
                    titulo={project.title}
                    paso={pasos[i]}
                    activo={activo === i}
                    cargar={cerca}
                    ajuste={project.ajuste}
                  />
                ) : project.image ? (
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
      <div
        ref={pestanas}
        className="mt-6 grid gap-4 bajo:mt-3 md:mt-10"
        style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}
      >
        {PROJECTS.map((project, i) => (
          <button
            key={project.title}
            type="button"
            onClick={() => irA(i)}
            aria-current={activo === i ? "true" : undefined}
            className="group py-2 text-left md:py-0"
          >
            <span className="relative block h-[3px] w-full overflow-hidden rounded-full bg-zinc-500/60">
              <span
                ref={(el) => {
                  barras.current[i] = el;
                }}
                // Con transform y no con scale-x-0: en Tailwind 4 esa clase usa la propiedad scale, que se multiplica
                // con el transform que pone el scroll y deja la barra siempre vacía.
                style={{ transform: "scaleX(0)" }}
                className="absolute inset-0 origin-left bg-acento"
              />
            </span>
            <span
              className={`mt-3 flex gap-3 font-mono text-xs tracking-wider uppercase transition-colors ${
                activo === i ? "text-white" : "text-zinc-400 group-hover:text-zinc-300"
              }`}
            >
              <span>{numero(i)}</span>
              <span className="hidden truncate md:inline">{project.title}</span>
              <span className="sr-only md:hidden">{project.title}</span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
