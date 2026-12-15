"use client";

import { useEffect, useRef } from "react";
import { PERSONAL } from "@/data/personal";

/*
  Nombre en la barra superior. Mientras se ve el nombre grande del inicio, se esconde (sería repetirlo);
  aparece al pasarlo. En páginas sin inicio se ve siempre.
*/
export function NombreBarra() {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    const nombre = document.querySelector("#hero h1");
    if (!el) return;
    if (!nombre) {
      delete el.dataset.oculto;
      return;
    }
    const observador = new IntersectionObserver(([entrada]) => {
      if (entrada.isIntersecting) el.dataset.oculto = "";
      else delete el.dataset.oculto;
    });
    observador.observe(nombre);
    return () => observador.disconnect();
  }, []);

  return (
    <a
      ref={ref}
      href="#hero"
      data-oculto=""
      className="text-xl leading-none font-display whitespace-nowrap transition-opacity duration-500 focus-visible:opacity-100 md:text-[22px] data-oculto:pointer-events-none data-oculto:opacity-0"
    >
      {PERSONAL.name}
    </a>
  );
}
