"use client";

import { useRef } from "react";
import { useLenis } from "lenis/react";

const UMBRAL = 8; // píxeles de scroll antes de cambiar, para que no tiemble

/*
  La barra se esconde al bajar y vuelve al subir (o cerca de arriba de todo): así no tapa el contenido
  mientras se lee. Marca data-oculta en el <header>.
*/
export function BarraAlBajar() {
  const ultimo = useRef(0);
  useLenis(({ scroll }) => {
    const header = document.querySelector("header");
    if (!header || Math.abs(scroll - ultimo.current) < UMBRAL) return;
    const bajando = scroll > ultimo.current && scroll > 120;
    if (bajando) header.dataset.oculta = "";
    else delete header.dataset.oculta;
    ultimo.current = scroll;
  });
  return null;
}
