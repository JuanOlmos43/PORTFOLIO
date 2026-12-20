"use client";

import { useEffect, type RefObject } from "react";
import type { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { cortarInercia, siEstaQuieta } from "@/lib/inercia";
import { IMANES } from "@/lib/coreografia";
import { SEGUNDOS_CAMBIO, ULTIMA, paradaDe, paradaEn } from "@/components/sections/proyectos/paradas";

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

/*
  La rueda y el dedo en Proyectos. Antes de tocarlo, leer etapas/etapa-11.md. Van juntos porque comparten el estado: cuándo
  se puede volver a cambiar, por dónde se entró y hacia dónde va la página.
*/
export function useGestos({
  seccionRef,
  triggerRef,
  entradaRef,
  tocandoRef,
  lenis,
  reduced,
}: {
  seccionRef: RefObject<HTMLElement | null>;
  triggerRef: RefObject<ScrollTrigger | null>;
  entradaRef: RefObject<number | null>;
  tocandoRef: RefObject<boolean>;
  lenis: Lenis | undefined;
  reduced: boolean;
}) {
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
  }, [seccionRef, triggerRef, entradaRef, tocandoRef, lenis, reduced]);
}
