"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { useLenis } from "lenis/react";
import { PARADAS, PROJECTS } from "@/data/projects";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { ETIQUETA } from "@/lib/estilos";
import { cortarInercia, siEstaQuieta } from "@/lib/inercia";
import {
  ATRIBUTO_PARTICULAS,
  EVENTO_CAPTURA,
  EVENTO_CUADRO,
  EVENTO_PROYECTO,
  IMANES,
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
const SEGUNDOS_ENTRADA = 0.6; // lo que tarda en acomodarse en la parada al entrar a la sección con la rueda
const SEGUNDOS_CENTRADO = 0.7; // lo mismo con el dedo, más hasta medio segundo según lo que falte
const ESPERA_ENTRADA = 1000; // ms que no se pasa de proyecto al entrar: el envión con que se venía no cuenta
const QUIETO = 140; // ms sin rueda (o, con el dedo, sin moverse) para dar por terminado el scroll
const CASI = 0.3; // parte de la pantalla que puede faltar para que la sección termine de acomodarse sola
const CASI_DEDO = 0.35; // lo mismo con el dedo
const MINIMO_DEDO = 30; // px que hay que deslizar el dedo para pasar de video
const ESPERA_DEDO = 1000; // ms entre un cambio con el dedo y el siguiente: con menos, se mezclaban dos imágenes a medio armar
const ADENTRO = 0.1; // parte de la pantalla que queda adentro de la sección al cortar un envión
const APENAS = 0.1; // lo mismo, si el dedo se estaba yendo de la sección: más que esto, se lo deja ir
const ATRIBUTO_SALIENDO = "data-saliendo"; // en <html>: el dedo se va de la sección y no hay que frenarlo (globals.css)
const LENTO = 0.6; // px/ms: si el dedo va más despacio que esto al llegar a la sección, no la acomoda el navegador
const ATRIBUTO_LEJOS = "data-lejos"; // en <html>: entre el dedo y la sección hay otra (globals.css)
const ATRIBUTO_LENTO = "data-lento"; // en <html>: el dedo viene despacio (globals.css)
const ESPERA_GESTO = 90; // ms sin ruedita para considerar que empezó otro gesto (trackpad con inercia)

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

  /*
    Rueda: mientras la sección está fija, cada vuelta salta exactamente al video siguiente (o al
    anterior), sin importar cuánto gire. Durante el salto se ignora la rueda, y también la inercia de un
    trackpad hasta que empieza otro gesto. En los bordes (antes de la primera o después de la última) no
    interviene: la página sigue sola. El teclado y la barra de scroll siguen igual.
    Dedo: lo mismo, un deslizamiento es un video, sin importar el largo ni la fuerza.
    Al entrar con envión (por ejemplo, volviendo rápido desde Formación) se frena en la parada de ese borde: si no,
    el envión seguía de largo y se caía en otro proyecto.
    Y si se queda corta, con la sección casi entera en pantalla, termina de acomodarse sola: si no, parecía que ya había
    llegado, pero el video esperaba otra vuelta de rueda.
  */
  useEffect(() => {
    let libreDesde = 0;
    let ultimo = { t: 0, d: 0 };
    let afuera = { t: -Infinity, sentido: 0 }; // última vuelta de rueda antes de entrar a la sección
    let estaba = true; // la sección estaba fija en el scroll anterior
    let conDedo = false; // el scroll viene del dedo
    let altura = window.scrollY;
    let sentido = 0; // hacia dónde va el scroll
    let quieto = 0;
    function alRueda(e: WheelEvent) {
      const st = triggerRef.current;
      if (!st || e.ctrlKey || e.deltaY === 0) return;
      conDedo = false;
      olvidarEntrada();
      // No sirve st.isActive: justo en el borde de arriba (donde deja el menú) todavía es false.
      if (window.scrollY < st.start - 1 || window.scrollY > st.end + 1) {
        sentido = Math.sign(e.deltaY);
        afuera = { t: performance.now(), sentido };
        window.clearTimeout(quieto);
        quieto = window.setTimeout(acomodar, QUIETO);
        return;
      }
      const largo = st.end - st.start;
      const actual = paradaEn((window.scrollY - st.start) / largo);
      const siguiente = actual + Math.sign(e.deltaY);
      if (siguiente < 0 || siguiente > ULTIMA) return; // en el borde: la página sigue sola

      e.preventDefault();
      e.stopPropagation();
      const ahora = performance.now();
      const otroGesto = ahora - ultimo.t > ESPERA_GESTO || Math.abs(e.deltaY) > ultimo.d * 1.5;
      ultimo = { t: ahora, d: Math.abs(e.deltaY) };
      if (ahora < libreDesde || !otroGesto) return;

      libreDesde = ahora + SEGUNDOS_CAMBIO * 1000;
      saltar(st, siguiente);
    }
    function saltar(st: ScrollTrigger, k: number) {
      entradaRef.current = null;
      const y = st.start + paradaDe(k) * (st.end - st.start);
      if (lenis) lenis.scrollTo(y, reduced ? { immediate: true, force: true } : { duration: SEGUNDOS_CAMBIO, force: true });
      else window.scrollTo({ top: y });
    }
    function alDesplazar() {
      const st = triggerRef.current;
      if (!st || !lenis) return;
      const y = lenis.scroll;
      if (y !== altura) sentido = Math.sign(y - altura);
      altura = y;
      if (conDedo) programarCentrado();
      const borde = entradaRef.current;
      if (borde !== null && !tocandoRef.current && lenis.isScrolling !== "smooth") {
        // Se soltó el dedo y el envión ya pasó la parada del borde: se lo corta ahí.
        const lugar = st.start + paradaDe(borde) * (st.end - st.start);
        // Un poco adentro y no justo en el borde: el navegador a veces retrocede unos píxeles, y ahí la sección se soltaba y
        // todo volvía a entrar. Adentro está fija y no se ve; después la acomoda centrar().
        const adentro = window.innerHeight * ADENTRO;
        if (borde === 0 ? y > lugar + 1 : y < lugar - 1) cortarEnvion(borde === 0 ? lugar + adentro : lugar - adentro);
      }
      const dentro = y >= st.start && y <= st.end;
      const entra = dentro && !estaba;
      estaba = dentro;
      const ahora = performance.now();
      if (entra && entradaRef.current !== null) libreDesde = ahora + ESPERA_DEDO; // primero que termine de aparecer
      if (!entra || reduced || ahora - afuera.t > 1500) return;
      const parada = afuera.sentido < 0 ? ULTIMA : 0;
      libreDesde = ahora + ESPERA_ENTRADA;
      afuera.t = -Infinity;
      lenis.scrollTo(st.start + paradaDe(parada) * (st.end - st.start), { duration: SEGUNDOS_ENTRADA, force: true });
    }
    /*
      Se soltó la rueda: si iba hacia la sección y le va a faltar poco, la lleva hasta la parada de ese borde.
      targetScroll ya dice dónde va a frenar: no hace falta esperar a que llegue.
    */
    function acomodar() {
      const st = triggerRef.current;
      if (!st || !lenis || reduced || tocandoRef.current) return;
      const falta = sentido > 0 ? st.start - lenis.targetScroll : lenis.targetScroll - st.end;
      if (falta < 0.5 || falta > window.innerHeight * CASI) return;
      libreDesde = performance.now() + ESPERA_ENTRADA;
      const y = st.start + paradaDe(sentido > 0 ? 0 : ULTIMA) * (st.end - st.start);
      lenis.scrollTo(y, { duration: SEGUNDOS_ENTRADA, force: true });
    }
    /* Frena la inercia del dedo y deja la página en `y`. */
    function cortarEnvion(y: number) {
      cortarInercia();
      lenis?.scrollTo(y, { immediate: true, force: true });
    }
    /* Terminó la entrada con el dedo: se vuelve a ver la parada que corresponde a donde está el scroll. */
    function olvidarEntrada() {
      const st = triggerRef.current;
      if (entradaRef.current === null) return;
      entradaRef.current = null;
      if (st) st.vars.onUpdate?.(st);
    }
    /*
      Terminó el scroll con el dedo: si quedó entre dos paradas, o el envión con que se entró siguió de largo, la lleva a la
      del video que se ve. No se nota, porque la sección está quieta. También si quedó apenas afuera: el freno del navegador
      a veces deja la página unos píxeles antes, y el proyecto no llegaba a aparecer.
    */
    function centrar() {
      mirarLejos();
      const st = triggerRef.current;
      if (!st || !lenis || tocandoRef.current || lenis.isScrolling === "smooth") return;
      const lugar = (k: number) => st.start + paradaDe(k) * (st.end - st.start);
      const y = window.scrollY;
      const destino = lugar(entradaRef.current ?? paradaEn((y - st.start) / (st.end - st.start)));
      const falta = Math.abs(y - destino);
      const margen = window.innerHeight * (document.documentElement.hasAttribute(ATRIBUTO_SALIENDO) ? APENAS : CASI_DEDO);
      const lejos = (y < st.start || y > lugar(ULTIMA)) && falta > margen;
      if (lejos || falta < 1) return olvidarEntrada();
      // Sale y llega despacio: la página ya estaba quieta.
      const duration = SEGUNDOS_CENTRADO + Math.min(0.5, (1.5 * falta) / window.innerHeight);
      lenis.scrollTo(destino, reduced ? { immediate: true } : { duration, easing: (t) => (1 - Math.cos(Math.PI * t)) / 2 });
    }
    function programarCentrado() {
      window.clearTimeout(quieto);
      quieto = window.setTimeout(() => siEstaQuieta(centrar, programarCentrado), QUIETO);
    }
    // Deslizamiento en curso: dónde empezó, y si pasa de video ("video"), si es de la página ("pagina") o no se sabe (null).
    let gesto = { x: 0, y: 0, dentro: false, lado: 0, es: null as "video" | "pagina" | null, listo: false };
    /*
      El freno del navegador a veces tiraba desde muy lejos: desde "Sobre mí" o Contacto llevaba directo a Proyectos, sin
      parar en la sección del medio. Si hay una en el medio, se apaga. Se mira al quedar quieta la página, para que ya esté
      al empezar el gesto. En iPhone no: ahí no hay otra cosa que frene un envión fuerte (hooks/useImanSuave.ts).
    */
    function mirarLejos() {
      const st = triggerRef.current;
      if (!st || lenis?.isIos) return;
      const y = window.scrollY;
      const aire = window.innerHeight * APENAS;
      const hay = Array.from(document.querySelectorAll(IMANES), (el) => el.getBoundingClientRect().top + y).some((p) =>
        y < st.start ? p > y + aire && p < st.start - 1 : p < y - aire && p > st.end + 1,
      );
      document.documentElement.toggleAttribute(ATRIBUTO_LEJOS, hay);
    }
    const alTocar = (e: TouchEvent) => {
      tocandoRef.current = true;
      mirarLejos();
      dedoY = e.touches[0].clientY;
      const st = triggerRef.current;
      const dentro = !!st && window.scrollY >= st.start - 1 && window.scrollY <= st.end + 1;
      dedoT = e.timeStamp;
      // Cada gesto empieza con el freno del navegador prendido: un envión fuerte lo necesita desde el primer momento.
      marcarLento(false);
      primerMovimiento = true;
      // De qué lado viene se mira acá: con el dedo ya en movimiento la página pudo haber pasado el borde, y parecía venir del otro.
      const lado = st && window.scrollY >= st.start ? ULTIMA : 0;
      gesto = { x: e.touches[0].clientX, y: e.touches[0].clientY, dentro, lado, es: e.touches.length > 1 ? "pagina" : null, listo: false };
    };
    // El freno es para llegar: si el dedo se está yendo de la sección, se apaga. Si no, tiraba para atrás y costaba salir.
    let dedoY = 0;
    /*
      Si el dedo llega despacio y suelta cerca, el freno del navegador arrancaba de golpe, con la página casi quieta. En ese
      caso se apaga y la acomoda centrar(), de a poco. Con envión queda el del navegador, que sigue la misma inercia.
    */
    let dedoT = 0;
    let pausa = 0;
    let cambioLento = 0;
    let velocidad = 0; // px/ms, del último movimiento
    let primerMovimiento = true; // no dice la velocidad: incluye lo que el dedo estuvo apoyado
    function marcarLento(lento: boolean) {
      window.clearTimeout(pausa);
      if (document.documentElement.hasAttribute(ATRIBUTO_LENTO) === lento) return;
      document.documentElement.toggleAttribute(ATRIBUTO_LENTO, lento);
      cambioLento = performance.now();
    }
    const alMoverDedo = (e: TouchEvent) => {
      const st = triggerRef.current;
      const dy = dedoY - e.touches[0].clientY;
      const dt = e.timeStamp - dedoT;
      dedoY = e.touches[0].clientY;
      dedoT = e.timeStamp;
      if (primerMovimiento) {
        primerMovimiento = false;
        velocidad = 0;
      } else if (!gesto.dentro && dt > 0) {
        // Para volver a contar como rápido tiene que ir bastante más rápido: si no, en el límite cambia a cada rato.
        const yaLento = document.documentElement.hasAttribute(ATRIBUTO_LENTO);
        velocidad = Math.abs(dy) / dt;
        marcarLento(velocidad < (yaLento ? 1.5 * LENTO : LENTO));
        pausa = window.setTimeout(() => marcarLento(true), 60); // el dedo se quedó quieto antes de soltar
      }
      if (!st || !dy) return;
      const y = window.scrollY;
      // Recién cuando arrastra la página: con un toque ("Hablemos", por ejemplo) no hay que frenar el viaje.
      if (!gesto.dentro) entradaRef.current ??= gesto.lado;
      const afuera = dy < 0 ? y <= st.start + 1 : y >= st.start + paradaDe(ULTIMA) * (st.end - st.start) - 1;
      document.documentElement.toggleAttribute(ATRIBUTO_SALIENDO, afuera);
    };
    function alDeslizar(e: TouchEvent) {
      const st = triggerRef.current;
      if (!st || !gesto.dentro || gesto.es === "pagina") return;
      const dx = gesto.x - e.touches[0].clientX;
      const dy = gesto.y - e.touches[0].clientY;
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 4) return; // todavía puede ser un toque
      const actual = entradaRef.current ?? paradaEn((window.scrollY - st.start) / (st.end - st.start));
      const siguiente = actual + Math.sign(dy);
      if (!gesto.es) {
        // Hay que decidir en el primer movimiento: después el navegador ya no deja frenar el scroll.
        const pasa = Math.abs(dy) > Math.abs(dx) && siguiente >= 0 && siguiente <= ULTIMA && e.cancelable;
        gesto.es = pasa ? "video" : "pagina";
        if (!pasa) return;
      }
      if (e.cancelable) e.preventDefault();
      e.stopPropagation(); // a Lenis no le llega: con cualquier movimiento del dedo cortaría el salto
      const ahora = performance.now();
      if (gesto.listo || Math.abs(dy) < MINIMO_DEDO || ahora < libreDesde || siguiente < 0 || siguiente > ULTIMA) return;
      gesto.listo = true;
      libreDesde = ahora + ESPERA_DEDO;
      saltar(st, siguiente);
    }
    const alSoltar = (e: TouchEvent) => {
      if (gesto.es === "video") e.stopPropagation();
      window.clearTimeout(pausa);
      if (!gesto.dentro) {
        // Con un envión fuerte, el freno del navegador va siempre: sin él se podía cruzar la sección entera. Se mira la hora
        // del gesto, porque si el teléfono se traba, `pausa` pudo haberlo tomado por un dedo quieto.
        const fuerte = velocidad >= 2 * LENTO && e.timeStamp - dedoT < 60;
        if (fuerte) marcarLento(false);
        // Recién prendido, no llega a este envión y tiraba al final, con la página ya quieta.
        else if (performance.now() - cambioLento < 50) marcarLento(true);
      }
      tocandoRef.current = false;
      conDedo = true;
      programarCentrado();
    };
    // Si se tocó algo (un enlace del menú, una tecla), el scroll ya no es el de la rueda.
    const olvidar = () => {
      afuera.t = -Infinity;
      conDedo = false;
      olvidarEntrada();
      window.clearTimeout(quieto);
    };
    const zona = seccionRef.current;
    const quitarScroll = lenis?.on("scroll", alDesplazar);
    document.addEventListener("pointerdown", olvidar, { capture: true });
    document.addEventListener("keydown", olvidar, { capture: true });
    document.addEventListener("touchstart", alTocar, { passive: true });
    zona?.addEventListener("touchmove", alDeslizar, { passive: false });
    document.addEventListener("touchmove", alMoverDedo, { passive: true });
    document.addEventListener("touchend", alSoltar, { passive: true });
    document.addEventListener("touchcancel", alSoltar, { passive: true });
    // En captura y antes que Lenis, que escucha la rueda en window.
    document.addEventListener("wheel", alRueda, { capture: true, passive: false });
    return () => {
      quitarScroll?.();
      window.clearTimeout(quieto);
      document.removeEventListener("touchstart", alTocar);
      zona?.removeEventListener("touchmove", alDeslizar);
      document.removeEventListener("touchmove", alMoverDedo);
      document.documentElement.removeAttribute(ATRIBUTO_SALIENDO);
      document.documentElement.removeAttribute(ATRIBUTO_LEJOS);
      marcarLento(false);
      document.removeEventListener("touchend", alSoltar);
      document.removeEventListener("touchcancel", alSoltar);
      document.removeEventListener("pointerdown", olvidar, { capture: true });
      document.removeEventListener("keydown", olvidar, { capture: true });
      document.removeEventListener("wheel", alRueda, { capture: true });
    };
  }, [lenis, reduced]);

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
