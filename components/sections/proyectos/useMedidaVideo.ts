"use client";

import { useLayoutEffect, useState, type RefObject } from "react";
import { ANCHOS_VIDEO, type AnchoVideo } from "@/data/projects";

/*
  En escritorio, el recuadro se achica al ancho exacto de un archivo apenas más chico, para que cada punto del video
  caiga en un punto de la pantalla y el texto se vea nítido; para eso también tiene que empezar en un punto entero
  (con Windows al 125 % puede quedar por la mitad). Si no hay uno así, el más grande: achicado se ve mejor que
  agrandado. En celulares alcanza con el que lo cubra.
*/
interface Medida {
  archivo: AnchoVideo;
  ancho: number | null;
  dx: number;
  dy: number;
}

function medirVideo(columna: HTMLElement, seccion: HTMLElement): Medida {
  const dpr = window.devicePixelRatio;
  const px = columna.clientWidth * dpr;
  const justo = ANCHOS_VIDEO.findLast((a) => a <= px + 0.5 && a >= px * 0.9);
  if (!justo || !window.matchMedia("(min-width: 48rem)").matches) {
    return { archivo: ANCHOS_VIDEO.find((a) => a >= px * (dpr >= 2 ? 1 : 1.25)) ?? 1920, ancho: null, dx: 0, dy: 0 };
  }
  // Medido desde la sección, que fija queda en cero.
  const c = columna.getBoundingClientRect();
  const s = seccion.getBoundingClientRect();
  const x = (c.right - s.left) * dpr - justo;
  const y = ((c.top + c.bottom) / 2 - s.top) * dpr - (justo * 9) / 32;
  return { archivo: justo, ancho: justo / dpr, dx: (Math.round(x) - x) / dpr, dy: (Math.round(y) - y) / dpr };
}

export function useMedidaVideo(columnaRef: RefObject<HTMLElement | null>, seccionRef: RefObject<HTMLElement | null>) {
  const [medida, setMedida] = useState<Medida>({ archivo: 1120, ancho: null, dx: 0, dy: 0 });

  useLayoutEffect(() => {
    const el = columnaRef.current;
    const sec = seccionRef.current;
    if (!el || !sec) return;
    const medir = () =>
      setMedida((antes) => {
        const m = medirVideo(el, sec);
        return (Object.keys(m) as (keyof Medida)[]).every((k) => m[k] === antes[k]) ? antes : m;
      });
    medir();
    let espera = 0;
    const alCambiar = () => {
      window.clearTimeout(espera);
      espera = window.setTimeout(medir, 200);
    };
    const observador = new ResizeObserver(alCambiar);
    observador.observe(el);
    window.addEventListener("resize", alCambiar); // al pasar a otra pantalla puede cambiar solo la densidad
    return () => {
      window.clearTimeout(espera);
      observador.disconnect();
      window.removeEventListener("resize", alCambiar);
    };
  }, [columnaRef, seccionRef]);

  return medida;
}
