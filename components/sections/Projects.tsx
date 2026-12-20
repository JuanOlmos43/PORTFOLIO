"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { PARADAS, PROJECTS } from "@/data/projects";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ETIQUETA } from "@/lib/estilos";
import {
  ATRIBUTO_PARTICULAS,
  EVENTO_CAPTURA,
  EVENTO_CUADRO,
  EVENTO_PROYECTO,
  PAUSA_CAMBIO_PROYECTO,
  inicioSalida,
  type DetalleProyecto,
} from "@/lib/coreografia";
import { Pestanas } from "@/components/sections/proyectos/Pestanas";
import { TextoProyecto } from "@/components/sections/proyectos/TextoProyecto";
import { VideoProyecto } from "@/components/sections/proyectos/VideoProyecto";
import { entrarTexto, esconderTexto, moverTexto, salirTexto } from "@/components/sections/proyectos/animarTexto";
import { SEGUNDOS_CAMBIO, TRAMO, ULTIMA, paradaDe, paradaEn, proyectoDe } from "@/components/sections/proyectos/paradas";
import { limpiarMascara, ocultarConTrama, revelarConTrama } from "@/components/sections/proyectos/trama";
import { useGestos } from "@/components/sections/proyectos/useGestos";
import { useMedidaVideo } from "@/components/sections/proyectos/useMedidaVideo";

gsap.registerPlugin(useGSAP, ScrollTrigger);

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

const ESPERA_LLEGADA = 0.4; // s que se le da a las partículas para terminar de acomodarse al llegar a la sección

const conParticulas = () => document.documentElement.hasAttribute(ATRIBUTO_PARTICULAS);

/* Deja los videos de una imagen escondida en el primer cuadro, que es el que arman las partículas. */
function rebobinar(img: Element) {
  img.querySelectorAll("video").forEach((v) => {
    if (v.currentTime > 0) v.currentTime = 0;
  });
}

const videoDe = (img: Element) => img.querySelector("video");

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

  const barras = useRef<(HTMLSpanElement | null)[]>([]);
  const paradaRef = useRef(0);
  const anterior = useRef(0);
  const tramaActiva = useRef<gsap.core.Timeline | null>(null); // trama en curso (se corta si cambia otra vez)
  const llegada = useRef(true); // la sección ya llegó arriba y se ve la imagen real (sin partículas, desde el principio)
  const salida = useRef(false); // ya se pasó de largo: se está viendo Formación
  const enEscena = useRef<number | null>(0); // parada cuya imagen real se está viendo (null = ninguna)
  const [parada, setParada] = useState(0);
  const [pausa, setPausa] = useState<boolean | null>(null); // null = nadie la tocó
  const [armada, setArmada] = useState<number | null>(null); // parada cuya imagen terminó de aparecer: arranca su video

  const anotarBarra = (k: number) => (el: HTMLSpanElement | null) => {
    barras.current[k] = el;
  };

  /* La barra de la parada activa se llena con el video: al repetirse, vuelve a empezar. */
  const llenarBarra = (k: number, avance: number) => {
    const barra = barras.current[k];
    if (barra) barra.style.transform = `scaleX(${avance})`;
  };
  // El video que sale sigue avisando hasta que React lo apaga: eso no cuenta, porque la barra ya volvió a cero.
  const alAvanzar = useCallback((k: number, avance: number) => {
    if (k === paradaRef.current && k === enEscena.current) llenarBarra(k, avance);
  }, []);

  /*
    Fin del video. Si el proyecto tiene otra versión, pasa sola a esa y después vuelve (escritorio, celular, escritorio…):
    mueve el scroll a su parada, así la rueda sigue desde ahí. Si no, se deshace en puntos y vuelve a armarse desde el
    principio, para que se note que se repite. También se repite, sin pasar a la otra, si justo se está moviendo la página.
  */
  const alTerminar = useCallback(
    (reiniciar: () => void) => {
      const k = paradaRef.current;
      const img = seccionRef.current?.querySelector<HTMLElement>(`[data-imagen="${k}"]`);
      if (reduced || !img) return reiniciar();
      const suyas = PARADAS.flatMap((p, j) => (p.proyecto === proyectoDe(k) ? [j] : []));
      const otra = suyas[(suyas.indexOf(k) + 1) % suyas.length];
      const st = triggerRef.current;
      const quieta = st && window.scrollY >= st.start - 1 && window.scrollY <= st.end + 1 && !tocandoRef.current;
      if (otra !== k && quieta && lenis && !lenis.isScrolling) {
        lenis.scrollTo(st.start + paradaDe(otra) * (st.end - st.start), { duration: SEGUNDOS_CAMBIO, force: true });
        return;
      }
      tramaActiva.current?.kill();
      tramaActiva.current = gsap
        .timeline()
        .add(ocultarConTrama(img))
        .call(reiniciar, undefined, "+=0.25")
        .add(revelarConTrama(img, true));
    },
    [reduced, lenis],
  );

  /* Cambia la parada activa. La pausa y la barra son de cada video: el que entra arranca solo y de cero. */
  const activar = (k: number) => {
    paradaRef.current = k;
    llenarBarra(k, 0);
    setParada(k);
    setPausa(null);
  };

  /* El encabezado ("Proyectos 01 / 03") y las pestañas, que entran y salen con el proyecto. */
  const mostrarMarco = (ver: boolean, duration = 0.4) => {
    const marco = gsap.utils.toArray<HTMLElement>("[data-marco]", seccionRef.current);
    gsap.set(marco, { pointerEvents: ver ? "auto" : "none" });
    gsap.to(marco, { opacity: ver ? 1 : 0, duration, ease: "power2.out", overwrite: true });
  };

  /* Aparece la imagen de una parada y, recién cuando está entera, arranca su video. */
  const aparecer = (k: number, img: HTMLElement, desdeAbajo: boolean) => {
    const tl = gsap.timeline();
    tl.call(() => {
      enEscena.current = k;
    });
    tl.add(revelarConTrama(img, desdeAbajo), 0);
    tl.call(() => setArmada(k));
    return tl;
  };

  // Fija la sección y traduce el avance del scroll en parada activa y barras.
  useGSAP(
    () => {
      triggerRef.current = ScrollTrigger.create({
        // El tramo y no la sección, que es sticky. La fija el navegador y no ScrollTrigger: con un envión rápido, el código
        // llegaba tarde y la sección aparecía corrida.
        trigger: largoRef.current,
        start: "top top",
        end: () => `+=${(largoRef.current?.offsetHeight ?? 0) - (seccionRef.current?.offsetHeight ?? 0)}`,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          const k = entradaRef.current ?? paradaEn(self.progress);
          // La de la parada que se ve la mueve el video (ver alAvanzar).
          PARADAS.forEach((_, j) => {
            if (j !== k) llenarBarra(j, j < k ? 1 : 0);
          });
          if (k !== paradaRef.current) activar(k);
        },
      });
    },
    { scope: seccionRef },
  );

  /*
    Llegada: mientras la sección sube, las partículas de la ola se juntan en el recuadro de la primera
    imagen (ver ZonaParticulas). Cuando queda fija, la imagen real aparece con la trama y el texto entra
    como en los demás proyectos, con el encabezado y las pestañas; si se vuelve a subir, todo se esconde junto y las
    partículas reaparecen.
    Si la página se abre ya en otra parada (al recargar), aparece directamente esa.
  */
  useGSAP(
    () => {
      if (reduced) return;
      const q = gsap.utils.selector(seccionRef);
      const imagen = (k: number) => q(`[data-imagen="${k}"]`)[0] as HTMLElement;
      const panel = (k: number) => q(`[data-panel="${proyectoDe(k)}"]`)[0] as HTMLElement;
      /* Parada que corresponde a donde está el scroll. */
      const paradaAca = () => {
        const fijo = triggerRef.current;
        if (!fijo) return 0;
        if (entradaRef.current !== null) return entradaRef.current;
        return paradaEn(gsap.utils.clamp(0, 1, (window.scrollY - fijo.start) / (fijo.end - fijo.start)));
      };
      /* Deja una parada en su lugar, con todas las imágenes y su texto escondidos. */
      const colocar = (k: number) => {
        if (k !== paradaRef.current) activar(k);
        anterior.current = k; // sin la transición entre paradas
        gsap.killTweensOf(q(".imagen"));
        q(".imagen").forEach((el) => limpiarMascara(el as HTMLElement));
        gsap.set(q(".imagen"), { autoAlpha: 0, zIndex: 0 });
        gsap.set(q(".panel"), { autoAlpha: 0 });
        gsap.set(panel(k), { autoAlpha: 1 });
        q(".panel").forEach((el) => esconderTexto(el));
        rebobinar(imagen(k));
        llenarBarra(k, 0);
      };
      const sincronizar = (progreso: number) => {
        const llego = progreso >= 0.995;
        if (llego === llegada.current) return;
        llegada.current = llego;
        tramaActiva.current?.kill();
        if (llego) {
          const k = paradaAca();
          colocar(k);
          if (salida.current) return; // de un salto hasta más abajo: no hay nada que mostrar
          mostrarMarco(true);
          tramaActiva.current = gsap.timeline().add(aparecer(k, imagen(k), true), conParticulas() ? ESPERA_LLEGADA : 0);
          entrarTexto(panel(k));
        } else {
          const k = paradaRef.current;
          enEscena.current = null;
          setArmada(null);
          mostrarMarco(false, 0.3);
          limpiarMascara(imagen(k));
          gsap.killTweensOf(q(".imagen"));
          gsap.to(q(".imagen"), { autoAlpha: 0, duration: 0.35, ease: "power2.out" }); // todas: la anterior puede estar yéndose
          esconderTexto(panel(k), 0.3);
        }
      };
      llegada.current = false;
      enEscena.current = null;
      colocar(paradaRef.current);
      mostrarMarco(false, 0);
      const st = ScrollTrigger.create({
        trigger: largoRef.current,
        start: "top bottom",
        end: "top top",
        invalidateOnRefresh: true,
        onUpdate: (self) => sincronizar(self.progress),
        onRefresh: (self) => sincronizar(self.progress),
      });
      sincronizar(st.progress);
      return () => {
        llegada.current = true;
        enEscena.current = paradaRef.current;
      };
    },
    { scope: seccionRef, dependencies: [reduced], revertOnUpdate: true },
  );

  /*
    Salida: cuando termina Proyectos y sube Formación, la imagen real del último proyecto se deshace en
    puntos y las partículas (que reaparecen sobre ella) se sueltan como polvo (ver ZonaParticulas). A la par, el
    texto del proyecto se desarma (título letra por letra, el resto se desvanece) y se van el encabezado y las pestañas.
    Si se vuelve a subir, todo se rearma. Sin partículas, la imagen queda como está.
  */
  useGSAP(
    () => {
      const siguiente = document.getElementById("education");
      if (reduced || !siguiente) return;
      const imagenActiva = () => seccionRef.current?.querySelector<HTMLElement>(`[data-imagen="${paradaRef.current}"]`);
      const panelActivo = () => seccionRef.current?.querySelector<HTMLElement>(`[data-panel="${proyectoDe(paradaRef.current)}"]`);
      const st = ScrollTrigger.create({
        trigger: siguiente,
        start: inicioSalida,
        onEnter: () => {
          salida.current = true;
          const panel = panelActivo();
          if (panel) salirTexto(panel);
          mostrarMarco(false);
          const img = imagenActiva();
          if (!img || !conParticulas()) return;
          tramaActiva.current?.kill();
          limpiarMascara(img);
          // Si justo estaba cambiando, la anterior quedó a medio deshacer.
          gsap.to(gsap.utils.toArray(".imagen", seccionRef.current).filter((el) => el !== img), { autoAlpha: 0, duration: 0.2 });
          tramaActiva.current = ocultarConTrama(img);
          const video = videoDe(img);
          if (video && enEscena.current !== null) window.dispatchEvent(new CustomEvent(EVENTO_CUADRO, { detail: video }));
          enEscena.current = null;
          setArmada(null);
        },
        onLeaveBack: () => {
          salida.current = false;
          if (!llegada.current) return; // de un salto hasta más arriba
          // Vuelve el texto, esperando a que las partículas junten la imagen (como al llegar).
          const panel = panelActivo();
          if (panel) entrarTexto(panel, conParticulas() ? 0.5 : 0);
          mostrarMarco(true);
          const img = imagenActiva();
          if (!img || !conParticulas()) return;
          tramaActiva.current?.kill();
          limpiarMascara(img);
          // Espera a que las partículas vuelvan a juntarse en la imagen.
          rebobinar(img);
          llenarBarra(paradaRef.current, 0);
          window.dispatchEvent(new CustomEvent(EVENTO_CUADRO, { detail: null }));
          tramaActiva.current = gsap.timeline().add(aparecer(paradaRef.current, img, false), 0.5);
        },
      });
      return () => {
        st.kill();
        salida.current = false;
      };
    },
    { scope: seccionRef, dependencies: [reduced], revertOnUpdate: true },
  );

  // Transición entre paradas.
  useGSAP(
    () => {
      const de = anterior.current;
      const a = parada;
      const q = gsap.utils.selector(seccionRef);
      const panelIn = q(`[data-panel="${proyectoDe(a)}"]`)[0] as HTMLElement;
      // Con "reducir movimiento" no hay llegada ni transición: se deja todo puesto, venga de donde venga.
      if (reduced) {
        anterior.current = a;
        enEscena.current = a;
        tramaActiva.current?.kill();
        gsap.killTweensOf([...q(".panel"), ...q(".imagen")]);
        q(".imagen").forEach(limpiarMascara);
        rebobinar(q(`[data-imagen="${a}"]`)[0]);
        gsap.set([...q(".panel"), ...q(".imagen")], { autoAlpha: 0, zIndex: 0 });
        gsap.set([panelIn, ...q(`[data-imagen="${a}"]`)], { autoAlpha: 1, zIndex: 2 });
        q(".panel").forEach((el) => moverTexto(el, () => []));
        gsap.set(q(".panel .letra, .panel .extra"), { clearProps: "opacity,visibility,filter,transform" });
        mostrarMarco(true, 0);
        return;
      }
      if (de === a) return;
      anterior.current = a;
      const otroProyecto = proyectoDe(de) !== proyectoDe(a); // si no, el texto queda como está
      const imgIn = q(`[data-imagen="${a}"]`)[0] as HTMLElement;
      const imgOut = q(`[data-imagen="${de}"]`)[0] as HTMLElement;
      const seVeia = enEscena.current === de;
      enEscena.current = null;
      setArmada(null);
      // Avisa a las partículas (ZonaParticulas) para que deshagan la imagen y armen la que se va a ver.
      window.dispatchEvent(
        new CustomEvent<DetalleProyecto>(EVENTO_PROYECTO, {
          detail: { captura: a, desde: (seVeia && videoDe(imgOut)) || undefined },
        }),
      );

      gsap.killTweensOf([...q(".imagen"), ...q(".imagen > *")]);
      tramaActiva.current?.kill();
      q(".imagen").forEach(limpiarMascara);
      gsap.set(q(".imagen"), { autoAlpha: 0, zIndex: 0 });
      rebobinar(imgIn);
      if (otroProyecto) {
        gsap.killTweensOf(q(".panel"));
        gsap.set(q(".panel"), { autoAlpha: 0 });
        gsap.set(panelIn, { autoAlpha: 1 });
      }

      // Ya se fue de la sección (de un salto con el menú, o de un envión): la imagen y el texto aparecen al volver.
      if (!llegada.current || salida.current) {
        esconderTexto(panelIn);
        return;
      }

      if (otroProyecto) entrarTexto(panelIn);

      const desdeAbajo = a > de;
      if (conParticulas()) {
        // Con partículas: la imagen actual se deshace en puntos, las partículas viajan y arman la
        // siguiente, y recién ahí aparece la imagen real.
        const tl = gsap.timeline();
        if (seVeia) {
          gsap.set(imgOut, { autoAlpha: 1, zIndex: 1 });
          tl.add(ocultarConTrama(imgOut), 0);
        }
        tl.add(aparecer(a, imgIn, desdeAbajo), PAUSA_CAMBIO_PROYECTO);
        tramaActiva.current = tl;
        return;
      }

      // Sin partículas: la nueva se descubre con la trama sobre la anterior, que se achica.
      if (seVeia) gsap.set(imgOut, { autoAlpha: 1, zIndex: 1 });
      gsap.fromTo(imgOut.firstElementChild, { scale: 1 }, { scale: 0.92, duration: 1, ease: "power3.inOut" });
      gsap.fromTo(imgIn.firstElementChild, { scale: 1.25 }, { scale: 1, duration: 1.3, ease: "power3.out" });
      tramaActiva.current = aparecer(a, imgIn, desdeAbajo);
    },
    { scope: seccionRef, dependencies: [parada, reduced] },
  );

  // Hasta acá, al recargar en otro proyecto se vería un instante el primero, que es el que viene en el HTML (ver
  // globals.css).
  useLayoutEffect(() => {
    seccionRef.current?.setAttribute("data-lista", "");
  }, []);

  // Si no hubo transición (al recargar o al volver de un salto), las partículas anotan qué imagen armarían.
  useEffect(() => {
    window.dispatchEvent(new CustomEvent(EVENTO_CAPTURA, { detail: parada }));
  }, [parada]);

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
